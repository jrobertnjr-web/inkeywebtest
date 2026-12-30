import { consultationMethods, siteConfig } from "@/content/placeholders";

// Auto-reply sent to someone who submits the booking form.
// Each paragraph is ONE line of text: never hard-wrap these strings, or phones will break lines mid-sentence.
// The HTML version reflows on any screen; the plain-text version is a fallback for text-only mail apps.

type Details = {
  name: string;
  eventType?: string;
  eventDate?: string;
  preferredDj?: string;
  summary: string;
};

const methods = new Intl.ListFormat("en", { style: "long", type: "disjunction" }).format(
  consultationMethods.map((m) => (m === "Phone" ? "a phone call" : m === "In-person" ? "in person" : m))
);

export function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildConfirmationEmail({ name, eventType, eventDate, preferredDj, summary }: Details) {
  const firstName = name.trim().split(/\s+/)[0];
  const when = formatDate(eventDate);
  const what = eventType ? eventType.toLowerCase() : "event";
  const dj = preferredDj && preferredDj !== "No preference" ? preferredDj : null;

  const paragraphs = [
    `Thanks for thinking of us for your ${what}${when ? ` on ${when}` : ""}. Your request is in, and we'd love to be part of it.`,
    `Here's what happens next: within 24 hours, we'll email you from our inKey address to set up your free consultation. You pick the format: ${methods}.`,
    `After we talk, we'll check that ${dj ?? "the right DJ for you"} is available and send your custom quote. Want to meet your DJ before you sign? Just ask. Once you're booked, you two plan the music together.`,
    `Want to speed things up? Just reply to this email with a few times that work for you, or call or text us at ${siteConfig.phone}.`,
    `Can't find our emails later? Check your spam or promotions folder and mark us as "not spam" so nothing gets lost.`,
  ];

  const subject = "Your inKey consultation request: here's what happens next";

  const text = [
    `Hi ${firstName},`,
    ...paragraphs,
    "Here's a copy of what you sent us:",
    summary,
    `Talk soon,\ninKey DJ Collective\n${siteConfig.url.replace(/^https?:\/\//, "")}`,
  ].join("\n\n");

  const p = (content: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#232c65;">${content}</p>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f5f5f2;">
<div style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:Poppins,Helvetica,Arial,sans-serif;">
<div style="background:#ffffff;border-radius:16px;padding:28px 24px;">
<p style="margin:0 0 20px;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#0a68b3;">inKey DJ Collective</p>
${p(`Hi ${escapeHtml(firstName)},`)}
${paragraphs.map((para) => p(escapeHtml(para))).join("\n")}
<div style="margin:24px 0 0;padding:16px;border-radius:12px;background:#f5f5f2;">
<p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#232c65;">What you sent us</p>
<p style="margin:0;font-size:14px;line-height:1.6;color:#3b4270;white-space:pre-line;">${escapeHtml(summary)}</p>
</div>
<p style="margin:24px 0 0;font-size:16px;line-height:1.6;color:#232c65;">Talk soon,<br>inKey DJ Collective<br><a href="${siteConfig.url}" style="color:#0a68b3;">${siteConfig.url.replace(/^https?:\/\//, "")}</a></p>
</div>
</div>
</body>
</html>`;

  return { subject, text, html };
}
