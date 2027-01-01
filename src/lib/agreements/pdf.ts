import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { legalName } from "./terms";
import { bookingRows, docTitle, priceRows, stamp, type Agreement } from "./core";

const W = 612, H = 792, M = 54, INNER = W - M * 2;
const indigo = rgb(0x23 / 255, 0x2c / 255, 0x65 / 255), blue = rgb(0x0a / 255, 0x68 / 255, 0xb3 / 255), ink = rgb(0.18, 0.19, 0.24), line = rgb(0.8, 0.82, 0.88), tint = rgb(0.94, 0.95, 0.98), white = rgb(1, 1, 1);
// Written out in full so the build ships only these three files.
const assets = () =>
  Promise.all([
    readFile(path.join(process.cwd(), "src/assets/fonts/Poppins-Regular.ttf")),
    readFile(path.join(process.cwd(), "src/assets/fonts/Poppins-SemiBold.ttf")),
    readFile(path.join(process.cwd(), "public/images/logo/logo-primary-color.png")),
  ]);

export const pdfName = (a: Agreement) => `inKey Agreement - ${a.client.replace(/[^\p{L}\p{N} .'-]/gu, "").trim() || "Client"} - ${a.date}.pdf`;

export async function agreementPdf(a: Agreement): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [regularFile, boldFile, logoFile] = await assets();
  const regular = await doc.embedFont(regularFile, { subset: true });
  const bold = await doc.embedFont(boldFile, { subset: true });
  const logo = await doc.embedPng(logoFile);
  doc.setTitle(`inKey DJ Collective agreement for ${a.client}`);
  let page: PDFPage, y = 0;
  const newPage = () => {
    page = doc.addPage([W, H]);
    const w = 150, h = (w * logo.height) / logo.width;
    page.drawImage(logo, { x: M, y: H - 40 - h, width: w, height: h });
    y = H - 40 - h - 28;
  };
  const room = (need: number) => { if (y - need < 60) newPage(); };
  function wrap(text: string, font: PDFFont, size: number, width: number) {
    const lines: string[] = [];
    for (const para of text.split("\n")) {
      let current = "";
      for (let word of para.split(/\s+/)) {
        const next = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= width) { current = next; continue; }
        if (current) lines.push(current);
        while (font.widthOfTextAtSize(word, size) > width) {
          let n = word.length;
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--;
          lines.push(word.slice(0, n));
          word = word.slice(n);
        }
        current = word;
      }
      lines.push(current);
    }
    return lines;
  }
  function text(t: string, { size = 9, font = regular, color = ink, x = M, gap = 4 }: { size?: number; font?: PDFFont; color?: typeof ink; x?: number; gap?: number } = {}) {
    const width = INNER - (x - M);
    const step = size * 1.45;
    for (const l of wrap(t, font, size, width)) {
      room(step);
      page.drawText(l, { x, y: y - size, size, font, color });
      y -= step;
    }
    y -= gap;
  }
  const heading = (t: string, size = 11) => { room(size + 34); y -= 6; text(t, { size, font: bold, color: indigo, gap: 3 }); };
  function row(left: string, right: string, split: number, { strong = false, head = false } = {}) {
    const size = 9, pad = 6, step = size * 1.4, f = strong || head ? bold : regular, color = head ? white : indigo;
    const l = wrap(left, head || split < 250 ? bold : f, size, split - pad * 2), r = wrap(right, f, size, INNER - split - pad * 2);
    const h = Math.max(l.length, r.length) * step + pad * 2 - 2;
    room(h);
    const box = { y: y - h, height: h, borderColor: head ? blue : line, borderWidth: 0.7 };
    page.drawRectangle({ x: M, width: split, ...box, color: head ? blue : strong || split < 250 ? tint : white });
    page.drawRectangle({ x: M + split, width: INNER - split, ...box, color: head ? blue : strong ? tint : white });
    l.forEach((t, i) => page.drawText(t, { x: M + pad, y: y - pad - size + 1 - i * step, size, font: head || split < 250 ? bold : f, color }));
    r.forEach((t, i) => page.drawText(t, { x: M + split + pad, y: y - pad - size + 1 - i * step, size, font: f, color }));
    y -= h;
  }

  const final = a.clientSign && a.inkeySign;
  newPage();
  text(docTitle(a).toUpperCase(), { size: 18, font: bold, color: indigo, gap: 2 });
  if (a.status === "closed") text("CLOSED. This agreement is not in effect.", { font: bold, color: blue });
  else if (!final) text("NOT FINAL. This copy becomes an agreement only when both parties have signed.", { font: bold, color: blue });
  heading("Booking Details");
  for (const [k, v] of bookingRows(a)) row(k, v, 165);
  y -= 8;
  heading("Price");
  row("ITEM", "PRICE", 380, { head: true });
  for (const p of priceRows(a)) row(p.label, p.value, 380, { strong: p.strong });

  const bullet = (t: string) => {
    room(14);
    page.drawText("•", { x: M + 6, y: y - 9, size: 9, font: regular, color: ink });
    text(t, { x: M + 18, gap: 2 });
  };
  if (a.short) {
    y -= 8;
    heading("The short version");
    a.short.forEach(bullet);
    text("The full terms on the next pages are what count.", { gap: 2 });
  }

  newPage();
  text("Terms and Conditions", { size: 14, font: bold, color: indigo });
  a.intro.forEach((t) => text(t));
  a.terms.forEach((s, i) => {
    heading(`${i + 1}. ${s.title}`, 10.5);
    s.points.forEach(bullet);
    if (s.strong) text(s.strong, { font: bold, x: M + 18, gap: 2 });
  });
  y -= 4;
  room(96);
  row("CLIENT", a.short ? legalName.toUpperCase() : "INKEY DJ COLLECTIVE", INNER / 2, { head: true });
  const sign = (label: string, c?: string, i?: string) => row(`${label}: ${c ?? ""}`, `${label}: ${i ?? ""}`, INNER / 2);
  sign("Signed electronically by", a.clientSign?.name, a.inkeySign?.name);
  sign("Name", a.client, "James Nelson, Founder");
  sign("Date", a.clientSign && stamp(a.clientSign.at), a.inkeySign && stamp(a.inkeySign.at));

  if (a.clientSign) {
    // Shares the signature page when there's room for all of it.
    if (y < 400) newPage();
    else y -= 28;
    text("Signing record", { size: 14, font: bold, color: indigo });
    const log: [string, string | undefined][] = [
      ["Agreement number", a.id],
      ["Fingerprint of the text (SHA-256)", a.print],
      ["Sent", `${stamp(a.at)} to ${a.email}, by ${a.from ?? a.by.name}`],
      ["Link first opened", a.opened ? stamp(a.opened) : undefined],
      ["Client signed", `${a.clientSign.name}, ${stamp(a.clientSign.at)}`],
      ["Client's network address", a.clientSign.ip],
      ["Client's device", a.clientSign.device],
      ["Client confirmed", "They are 18 or older and allowed to sign for the Client, they read the agreement, and they agree to sign it electronically."],
      ["inKey signed", a.inkeySign && `${a.inkeySign.name}, ${stamp(a.inkeySign.at)}`],
      ["inKey's network address", a.inkeySign?.ip],
    ];
    for (const [k, v] of log) if (v) row(k, v, 165);
  }
  doc.getPages().forEach((p, i, all) => p.drawText(`Page ${i + 1} of ${all.length}`, { x: M, y: 32, size: 8, font: regular, color: indigo }));
  return doc.save();
}
