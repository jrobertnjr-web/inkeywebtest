import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Demo } from "@/components/quotes/Demo";
import { QuoteTool } from "@/components/quotes/QuoteTool";
import { SignIn } from "@/components/quotes/SignIn";
import { PrivacyGate } from "@/components/hub/Privacy";
import { teamView } from "@/lib/agreements/core";
import { agreedTo, currentMember, djEmails, getOwnerData, getPublished, listAgreements, listQuotes, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Team quotes",
  description: "For the inKey team.",
  robots: { index: false, follow: false },
};

export default async function LeadsPage() {
  if (!storeReady) {
    // No database yet: previews show the tool with made-up numbers, the live site shows nothing.
    if (process.env.VERCEL_ENV === "production") notFound();
    return (
      <Container className="py-8 md:py-12">
        <Demo />
      </Container>
    );
  }

  const user = await currentMember();
  if (!user) {
    return (
      <Container className="py-16 md:py-24">
        <SignIn />
      </Container>
    );
  }

  // Training levels only get the Team Hub, never prices.
  if (user.role !== "owner" && user.role !== "lead") redirect("/leads/hub");
  if (user.role !== "owner" && !(await agreedTo(user.email))) return <Container className="py-8 md:py-12"><PrivacyGate /></Container>;
  const team = { email: user.email, role: user.role };

  const [published, agreements, quotes, emails] = await Promise.all([getPublished(), listAgreements(team), listQuotes(team), djEmails()]);
  return (
    <Container className="py-8 md:py-12">
      <QuoteTool published={published} quotes={quotes} agreements={agreements.map(teamView)} djEmails={emails} owner={user.role === "owner" ? await getOwnerData() : undefined} />
    </Container>
  );
}
