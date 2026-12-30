import { NextRequest, NextResponse, after } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/content/placeholders";
import { contactSchema } from "@/lib/validation";
import { isRateLimited } from "@/lib/ratelimit";
import { saveBookingInquiry } from "@/lib/crm";
import { buildBookingEmail, cityLead } from "@/lib/bookingEmail";
import { buildConfirmationEmail } from "@/lib/confirmationEmail";

// First-contact emails come from the address clients already see on the site. Replies go to whoever owns the request.
const FROM = `inKey DJ Collective <${siteConfig.email}>`;

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  eventDate: "Event date",
  eventType: "Event type",
  location: "Venue or city",
  guestCount: "Guest count",
  preferredDj: "Preferred DJ",
  budget: "Budget range",
  musicNotes: "Must-plays",
  message: "Tell us about your event",
};

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (isRateLimited(`contact:${ip}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = typeof issue?.path[0] === "string" ? issue.path[0] : null;
    // zod's own messages ("Invalid input", "Expected string, received null") mean nothing
    // to a visitor, so name the field instead unless the schema gave a custom message.
    const custom = issue && !/^(Invalid|Expected|Required)/.test(issue.message);
    const message = custom ? issue.message : field ? `Please check the ${FIELD_LABELS[field] ?? field} field.` : "Please check the form and try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const { name, email, eventDate, eventType, location, guestCount, preferredDj, budget, musicNotes, message, website, elapsedMs } = parsed.data;

  // Likely a bot (filled the hidden field, skipped the form, or submitted instantly).
  // Pretend it worked so bots get no signal, but send and save nothing.
  if (website || elapsedMs === undefined || elapsedMs < 3000) {
    return NextResponse.json({ ok: true });
  }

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
      { error: "Contact form is not fully configured yet. Please call us in the meantime." },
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

  // The city's lead owns the client until they're booked, with James copied. Everything else goes to James.
  const lead = cityLead(location);
  const bookingEmail = buildBookingEmail(parsed.data, submissionSummary, lead);

  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to: lead?.email ?? toEmail,
      cc: lead ? toEmail : undefined,
      replyTo: email,
      subject: `New consultation request from ${name}${preferredDj && preferredDj !== "No preference" ? ` for ${preferredDj}` : ""}`,
      text: bookingEmail.text,
      html: bookingEmail.html,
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
    const confirmation = buildConfirmationEmail({ name, eventType, eventDate, preferredDj, summary: submissionSummary });
    const { error: autoReplyError } = await resend.emails.send({
      from: FROM,
      to: email,
      replyTo: lead ? [lead.email, toEmail] : toEmail,
      subject: confirmation.subject,
      text: confirmation.text,
      html: confirmation.html,
    });

    if (autoReplyError) {
      console.error("Resend rejected the auto-reply email", autoReplyError);
    }
  } catch (autoReplyError) {
    console.error("Failed to send auto-reply email", autoReplyError);
  }

  return NextResponse.json({ ok: true });
}
