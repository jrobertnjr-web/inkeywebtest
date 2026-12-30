import type { ContactInput } from "@/lib/validation";
import { siteConfig } from "@/content/placeholders";
import { escapeHtml, formatDate } from "@/lib/confirmationEmail";

// The email the booking person gets for each new request. One person owns the client until the
// contract is signed and the retainer is paid, so the DJ is only asked "are you free?". That note
// leaves out the client's name, email, budget and free-text notes on purpose.

const TAMPA = /\b(tampa|st\.? pete(rsburg)?|saint petersburg|clearwater|brandon|riverview|wesley chapel|sarasota|bradenton|lakeland|florida|fl)\b/i;

export const isTampa = (location?: string) => TAMPA.test(location ?? "");

const chosenDj = (dj?: string) => (dj && dj !== "No preference" ? dj : null);

type Request = Pick<ContactInput, "name" | "eventDate" | "eventType" | "location" | "guestCount" | "preferredDj">;

export function availabilityNote({ eventDate, eventType, location, guestCount, preferredDj }: Omit<Request, "name">) {
  const date = formatDate(eventDate);
  const dj = chosenDj(preferredDj);
  return {
    subject: date ? `Are you free ${date}?` : "Are you free for this one?",
    body: [
      `Hi${dj ? ` ${dj}` : ""},`,
      "",
      "We have a new request. Are you free, and do you want it?",
      "",
      `Date: ${date ?? "not set yet"}`,
      `Event: ${eventType || "not sure yet"}`,
      `Where: ${location || "not sure yet"}`,
      `Guests: ${guestCount || "not sure yet"}`,
      "",
      "If it's a yes, please hold the date until you hear back from me. You'll get the client's details once the contract is signed and the retainer is paid.",
    ].join("\n"),
  };
}

export function buildBookingEmail(request: Request, summary: string, tampaLead: boolean) {
  const dj = chosenDj(request.preferredDj);
  // When the client picked the person reading this, there's nobody else to ask.
  const isReader = dj === (tampaLead ? "DJ Rosé" : "DJ Musiek");
  const note = availabilityNote(request);
  const mailto = `mailto:?subject=${encodeURIComponent(note.subject)}&body=${encodeURIComponent(note.body.replace(/\n/g, "\r\n"))}`;
  const owner = tampaLead ? "Tampa request: DJ Rosé replies to this client. James is copied." : null;
  const steps = [
    "Reply to this email today to set up a quick call. Your reply goes to the client.",
    isReader ? "They asked for you, so check your own calendar for the date." : `Ask ${dj ?? "the DJ who fits best"} if they're free. The note leaves out the client's name and contact details.`,
    `Send the quote from ${siteConfig.url}/leads.`,
    "Get James's approval on the contract, then send it with the retainer.",
    "Once it's signed and paid, give the DJ the full details.",
  ];

  const text = [
    ...(owner ? [owner, ""] : []),
    summary,
    "",
    "NEXT STEPS",
    ...steps.map((step, i) => `${i + 1}. ${step}`),
    ...(isReader ? [] : ["", "NOTE FOR THE DJ (copy this, don't forward this email)", `Subject: ${note.subject}`, "", note.body]),
  ].join("\n");

  const box = (title: string, content: string) =>
    `<div style="margin:0 0 20px;padding:16px;border-radius:12px;background:#f5f5f2;"><p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#232c65;">${title}</p><p style="margin:0;font-size:14px;line-height:1.6;color:#3b4270;white-space:pre-line;">${escapeHtml(content)}</p></div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New consultation request</title></head>
<body style="margin:0;padding:0;background:#f5f5f2;">
<div style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:Poppins,Helvetica,Arial,sans-serif;">
<div style="background:#ffffff;border-radius:16px;padding:28px 24px;color:#232c65;">
<p style="margin:0 0 20px;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#0a68b3;">New request</p>
${owner ? `<p style="margin:0 0 16px;font-size:16px;font-weight:600;">${escapeHtml(owner)}</p>` : ""}
${box("What they sent", summary)}
<p style="margin:0 0 8px;font-size:16px;font-weight:600;">Next steps</p>
<ol style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.6;">${steps.map((step) => `<li style="margin:0 0 6px;">${escapeHtml(step)}</li>`).join("")}</ol>
${isReader ? "" : `<p style="margin:0 0 20px;"><a href="${escapeHtml(mailto)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#0a68b3;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">Ask ${escapeHtml(dj ?? "a DJ")}: are you free?</a></p>
${box("Note for the DJ (if the button doesn't open, copy this)", note.body)}`}
</div>
</div>
</body>
</html>`;

  return { text, html };
}
