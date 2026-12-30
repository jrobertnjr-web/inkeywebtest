import { NextRequest } from "next/server";
import type { Agreement } from "@/lib/agreements/core";
import { agreementPdf, pdfName } from "@/lib/agreements/pdf";
import { agreementByLink, overLimit, storeReady } from "@/lib/quotes/store";

/** The client's private link opens the PDF too. */
export async function GET(request: NextRequest) {
  const plain = (text: string, status: number) => new Response(text, { status, headers: { "Cache-Control": "no-store" } });
  if (!storeReady) return plain("Not set up yet.", 503);
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    if (await overLimit(`pdf:${ip}`, 60, 3600)) return plain("Too many downloads. Please wait a while.", 429);
    const a = await agreementByLink("client", request.nextUrl.searchParams.get("link") ?? "");
    if (!a) return plain("We can't find this agreement.", 404);
    return new Response(Buffer.from(await agreementPdf(a)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="inKey-agreement-${a.date}.pdf"; filename*=UTF-8''${encodeURIComponent(pdfName(a)).replace(/'/g, "%27")}`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    console.error(error);
    return plain("Something went wrong. Please try again.", 502);
  }
}

/** Previews have no database, so the made-up agreement comes from the page. Never available on the live site. */
export async function POST(request: NextRequest) {
  if (storeReady || process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });
  const body = await request.text();
  if (body.length > 40_000) return new Response("Too long", { status: 413 });
  try {
    return new Response(Buffer.from(await agreementPdf(JSON.parse(body) as Agreement)), { headers: { "Content-Type": "application/pdf" } });
  } catch {
    return new Response("Couldn't make that PDF", { status: 400 });
  }
}
