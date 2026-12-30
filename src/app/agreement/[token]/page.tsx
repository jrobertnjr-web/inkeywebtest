import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ClientPage, DemoClientPage } from "@/components/agreements/ClientPage";
import { clientView } from "@/lib/agreements/core";
import { agreementByLink, currentUser, markOpened, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your agreement", description: "Your agreement with inKey DJ Collective.", robots: { index: false, follow: false } };

export default async function AgreementPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!storeReady) {
    if (process.env.VERCEL_ENV === "production") notFound();
    return <Container className="py-10 md:py-16"><DemoClientPage token={token} /></Container>;
  }
  let a = await agreementByLink("client", token);
  if (!a) notFound();
  const team = Boolean(await currentUser());
  if (!team && !a.opened) a = (await markOpened(a.id)) ?? a;
  return <Container className="py-10 md:py-16"><ClientPage first={clientView(a)} team={team} /></Container>;
}
