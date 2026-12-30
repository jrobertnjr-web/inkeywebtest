import { NextRequest, NextResponse, after } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/content/placeholders";
import { reviewSchema } from "@/lib/validation";
import { isRateLimited } from "@/lib/ratelimit";
import { saveReview } from "@/lib/crm";

// Reviews are emailed to the inKey inbox for approval. Nothing is published automatically.
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (isRateLimited(`review:${ip}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { name, email, eventType, eventDate, dj, rating, review, publishOk } = parsed.data;

  // Save to the customer list (HubSpot) after the response is sent, whether or not the
  // email below succeeds, so the inquiry is never lost. Skipped if HubSpot isn't configured.
  after(() => saveReview(parsed.data));
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (!process.env.RESEND_API_KEY || !toEmail) {
    console.error("Review submitted but RESEND_API_KEY or CONTACT_TO_EMAIL is not configured");
    return NextResponse.json(
      { error: "Reviews aren't set up yet. Please email us your review instead." },
      { status: 503 }
    );
  }

  const summary = [
    `Rating: ${"★".repeat(rating)}${"☆".repeat(5 - rating)} (${rating}/5)`,
    `Name: ${name}`,
    `Email: ${email}`,
    eventType ? `Event type: ${eventType}` : null,
    eventDate ? `Event date: ${eventDate}` : null,
    dj ? `DJ: ${dj}` : null,
    `OK to publish on the website: ${publishOk ? "YES" : "no"}`,
    "",
    review,
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: `inKey DJ Collective <${siteConfig.email}>`,
      to: toEmail,
      replyTo: email,
      subject: `New ${rating}-star review from ${name}`,
      text: summary,
    });
    if (error) {
      console.error("Resend rejected the review email", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
    }
  } catch (error) {
    console.error("Failed to send review email", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
