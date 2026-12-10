import { NextRequest, NextResponse, after } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/validation";
import { isRateLimited } from "@/lib/ratelimit";
import { saveBookingInquiry } from "@/lib/crm";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (isRateLimited(`contact:${ip}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { name, email, eventDate, eventType, location, guestCount, preferredDj, budget, musicNotes, message } = parsed.data;

  // Save to the customer list (HubSpot) after the response is sent, whether or not the
  // email below succeeds, so the inquiry is never lost. Skipped if HubSpot isn't configured.
  after(() => saveBookingInquiry(parsed.data));
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (!process.env.RESEND_API_KEY || !toEmail) {
    console.error("Contact form submitted but RESEND_API_KEY or CONTACT_TO_EMAIL is not configured", {
      name,
      email,
      eventDate,
      eventType,
      location,
      guestCount,
      preferredDj,
      budget,
      musicNotes,
      message,
    });
    return NextResponse.json(
      { error: "Contact form is not fully configured yet. Please email us directly in the meantime." },
      { status: 503 }
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const submissionSummary = [
    `Name: ${name}`,
    `Email: ${email}`,
    eventType ? `Event type: ${eventType}` : null,
    eventDate ? `Event date: ${eventDate}` : null,
    location ? `Venue / city: ${location}` : null,
    guestCount ? `Guest count: ${guestCount}` : null,
    preferredDj ? `Preferred DJ: ${preferredDj}` : null,
    budget ? `Budget: ${budget}` : null,
    musicNotes ? `Music notes: ${musicNotes}` : null,
    "",
    message,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const { data, error } = await resend.emails.send({
      from: "inKey DJ Collective <noreply@inkeydjcollective.com>",
      to: toEmail,
      replyTo: email,
      subject: `New consultation request from ${name}${preferredDj && preferredDj !== "No preference" ? ` for ${preferredDj}` : ""}`,
      text: submissionSummary,
    });

    if (error) {
      console.error("Resend rejected the contact email", error);
      return NextResponse.json({ error: "Something went wrong sending your message. Please try again." }, { status: 502 });
    }

    console.log("Contact email sent", data?.id);
  } catch (error) {
    console.error("Failed to send contact email", error);
    return NextResponse.json({ error: "Something went wrong sending your message. Please try again." }, { status: 502 });
  }

  try {
    const { error: autoReplyError } = await resend.emails.send({
      from: "inKey DJ Collective <noreply@inkeydjcollective.com>",
      to: email,
      replyTo: toEmail,
      subject: "We got your request — inKey DJ Collective",
      text: [
        `Hi ${name},`,
        "",
        "Thanks for reaching out to inKey DJ Collective! We've received your request and will be in touch shortly to set up your free consultation.",
        "",
        "Here's a copy of what you sent us:",
        "",
        submissionSummary,
        "",
        "Talk soon,",
        "inKey DJ Collective",
      ].join("\n"),
    });

    if (autoReplyError) {
      console.error("Resend rejected the auto-reply email", autoReplyError);
    }
  } catch (autoReplyError) {
    console.error("Failed to send auto-reply email", autoReplyError);
  }

  return NextResponse.json({ ok: true });
}
