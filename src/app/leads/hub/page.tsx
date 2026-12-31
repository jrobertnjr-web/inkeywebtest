import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoadHub } from "@/components/hub/LoadHub";
import { TeamHub } from "@/components/hub/TeamHub";
import { SignIn } from "@/components/quotes/SignIn";
import { Container } from "@/components/ui/Container";
import { sampleHub } from "@/lib/hub";
import { currentUser, getHub, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Team Hub",
  description: "For the inKey team.",
  robots: { index: false, follow: false },
};

export default async function HubPage() {
  if (!storeReady) {
    // Same as the quote tool: previews show sample text, the live site shows nothing.
    if (process.env.VERCEL_ENV === "production") notFound();
    return <Container className="py-8 md:py-12"><TeamHub hub={sampleHub} /></Container>;
  }

  const user = await currentUser();
  if (!user) return <Container className="py-16 md:py-24"><SignIn title="Team Hub" /></Container>;

  const hub = await getHub();
  return (
    <Container className="py-8 md:py-12">
      <TeamHub hub={hub}>{user.role === "owner" && <LoadHub open={!hub} />}</TeamHub>
    </Container>
  );
}
