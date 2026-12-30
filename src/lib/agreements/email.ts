import "server-only";
import { Resend } from "resend";
import { siteConfig } from "@/content/placeholders";
import { escapeHtml } from "@/lib/confirmationEmail";
import { clock, longDate, money, split, type Agreement } from "./core";
import { agreementPdf, pdfName } from "./pdf";

const OFFICE = "noreply@inkeydjcollective.com";
/**
 * Client emails come from the person who sent the agreement. Resend is verified for inkeydjcollective.com only,
 * so anyone signed in with another address shows by name on the office address. Replies reach them either way.
 */
export function senderFor({ name, email }: Agreement["by"]) {
  const shown = (name.includes("@") ? "" : name).replace(/[^\p{L}\p{N} .'-]/gu, "").trim();
  const address = /^[a-z0-9._+-]+@inkeydjcollective\.com$/.test(email) ? email : OFFICE;
  return `${shown ? `${shown} at inKey` : "inKey DJ Collective"} <${address}>`;
}

type Mail = { to: string | string[]; from?: string; replyTo?: string; subject: string; lines: string[]; button?: [label: string, url: string]; attachments?: { filename: string; content: string }[] };

async function send({ to, from = `inKey DJ Collective <${OFFICE}>`, replyTo, subject, lines, button, attachments }: Mail) {
  if (!process.env.RESEND_API_KEY) throw new Error("Email isn't set up");
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#232c65;">${t}</p>`;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f5f5f2;"><div style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:Poppins,Helvetica,Arial,sans-serif;"><div style="background:#ffffff;border-radius:16px;padding:28px 24px;">
<p style="margin:0 0 20px;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#0a68b3;">inKey DJ Collective</p>
${lines.map((l) => p(escapeHtml(l))).join("\n")}
${button ? `<p style="margin:24px 0;"><a href="${escapeHtml(button[1])}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#0a68b3;color:#ffffff;font-size:16px;font-weight:600;text-decoration:none;">${escapeHtml(button[0])}</a></p>` : ""}
<p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#3b4270;">inKey DJ Collective, ${siteConfig.phone}</p></div></div></body></html>`;
  const text = [...lines, ...(button ? [`${button[0]}: ${button[1]}`] : []), `inKey DJ Collective, ${siteConfig.phone}`].join("\n\n");
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from, to, replyTo, subject, html, text, attachments });
  if (error) throw new Error(`Resend: ${error.name}`);
}

const first = (name: string) => name.trim().split(/\s+/)[0];
const clientLink = (a: Agreement) => `${siteConfig.url}/agreement/${a.token}`;
const teamLink = `${siteConfig.url}/leads#agreements`;

export const mailClient = (a: Agreement) =>
  send({
    to: a.email,
    from: senderFor(a.by),
    replyTo: a.by.email,
    subject: `Your inKey agreement for ${longDate(a.date)}`,
    lines: [
      `Hi ${first(a.client)},`,
      `Your agreement for ${longDate(a.date)} with ${a.event.dj} is ready. You can read it and sign it on your phone or computer.`,
      `Please sign by ${longDate(a.expires)}. Your date is held once you've signed, James at inKey has signed, and your payment is in.`,
      "This link is private to you, so please don't forward it. Questions? Just reply to this email.",
    ],
    button: ["Read and sign", clientLink(a)],
  });

export const mailSigned = (a: Agreement, owners: string[]) =>
  Promise.all([
    send({
      to: owners,
      subject: `Approve and sign: ${a.client}, ${longDate(a.date)}`,
      lines: [
        `${a.client} signed the agreement for ${longDate(a.date)}. The total is ${money(a.total)}, and ${money(a.due ?? 0)} is due now. ${a.by.name} sent it.`,
        "It isn't final until you approve and sign it. We promise clients an answer within one business day.",
      ],
      button: ["Review and sign", teamLink],
    }),
    send({
      to: a.email,
      from: senderFor(a.by),
      replyTo: a.by.email,
      subject: "We have your signature",
      lines: [
        `Hi ${first(a.client)},`,
        `Thank you for signing. James at inKey signs next, within one business day, and then we'll email you the finished copy.`,
        `${money(a.due ?? 0)} is due now. We'll send you the payment details separately. Your date is held once both signatures and that payment are in.`,
      ],
    }),
    ...(owners.includes(a.by.email) ? [] : [send({ to: a.by.email, subject: `${a.client} signed`, lines: [`${a.client} signed the agreement for ${longDate(a.date)}. James has been asked to approve it.`, `Please send them the payment details for ${money(a.due ?? 0)}.`], button: ["Open your agreements", teamLink] })]),
  ]);

export async function mailApproved(a: Agreement) {
  const attachments = [{ filename: pdfName(a), content: Buffer.from(await agreementPdf(a)).toString("base64") }];
  await Promise.all([
    send({
      to: a.email,
      from: senderFor(a.by),
      replyTo: a.by.email,
      subject: `Your signed inKey agreement for ${longDate(a.date)}`,
      lines: [
        `Hi ${first(a.client)},`,
        "Your agreement is now signed by both of us. Your copy is attached.",
        `Your date is held as soon as we have your payment of ${money(a.due ?? 0)}. If you've already sent it, thank you. We'll confirm when it's in.`,
      ],
      button: ["View your agreement", clientLink(a)],
      attachments,
    }),
    send({ to: a.by.email, subject: `Approved: ${a.client}, ${longDate(a.date)}`, lines: [`James signed the agreement with ${a.client}. The finished copy is attached.`, `Next is the payment of ${money(a.due ?? 0)}.`], button: ["Open agreements", teamLink], attachments }),
  ]);
}

export function mailPaid(a: Agreement) {
  const { balance, balanceDue } = split(a.total, a.date);
  const all = a.due === a.total;
  return Promise.all([
    send({
      to: a.email,
      from: senderFor(a.by),
      replyTo: a.by.email,
      subject: `You're booked for ${longDate(a.date)}`,
      lines: [
        `Hi ${first(a.client)},`,
        `Your payment of ${money(a.due ?? 0)} is in, and ${longDate(a.date)} is yours. You and ${a.event.dj} can start planning the music.`,
        ...(all ? [] : [`The balance of ${money(balance)} is due by ${longDate(balanceDue)}.`]),
      ],
      button: ["View your agreement", clientLink(a)],
    }),
    send({ to: a.by.email, subject: `Booked: ${a.client}, ${longDate(a.date)}`, lines: [`The payment from ${a.client} is in, so the date is held.`, `Send ${a.event.dj} the event sheet next.`], button: ["Send the event sheet", teamLink] }),
  ]);
}

export const mailSheet = (a: Agreement, to: string) =>
  send({
    to,
    replyTo: a.by.email,
    subject: `Your event sheet: ${longDate(a.date)}`,
    lines: [`Hi ${a.event.dj},`, `You're booked for ${longDate(a.date)}, ${clock(a.start)} to ${clock(a.end)}, at ${a.location}.`, "The event sheet has the client's details and music notes. Reach out to them to plan the music."],
    button: ["Open the event sheet", `${siteConfig.url}/event/${a.sheet}`],
  });
