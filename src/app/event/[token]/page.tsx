import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { DemoEventSheet, EventSheet } from "@/components/agreements/EventSheet";
import { sheetRows } from "@/lib/agreements/core";
import { agreementByLink, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Event sheet", description: "For the inKey team.", robots: { index: false, follow: false } };

export default async function EventPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!storeReady) {
    if (process.env.VERCEL_ENV === "production") notFound();
    return <Container className="py-10 md:py-16"><DemoEventSheet token={token} /></Container>;
  }
  const a = await agreementByLink("sheet", token);
  if (!a || a.status !== "paid" || a.canceledAt) notFound();
  return <Container className="py-10 md:py-16"><EventSheet rows={sheetRows(a)} /></Container>;
}
