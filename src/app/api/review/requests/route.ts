import { NextRequest, NextResponse } from "next/server";
import { reviewDue } from "@/lib/agreements/core";
import { mailReview } from "@/lib/agreements/email";
import { changeAgreement, everyAgreement, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";

/**
 * Vercel runs this once a day (vercel.json). It's safe if anyone else opens it: it only ever sends the
 * emails that are due today, each one once, and says nothing about who they went to.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  if (!storeReady || !process.env.RESEND_API_KEY) return NextResponse.json({ ok: true });
  for (const { id } of (await everyAgreement()).filter((a) => reviewDue(a))) {
    // Marked first, inside the lock, so two runs at once can't both send it.
    let mine = false;
    try {
      const a = await changeAgreement(id, (x) => (reviewDue(x) ? ((mine = true), { ...x, reviewAsked: Date.now() }) : x));
      if (mine && a) await mailReview(a);
    } catch (error) {
      console.error("Review request failed", error instanceof Error ? error.message : error);
      // Try again tomorrow.
      if (mine) await changeAgreement(id, (x) => ({ ...x, reviewAsked: undefined })).catch(() => {});
    }
  }
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
