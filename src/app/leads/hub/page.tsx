import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DjDetails } from "@/components/hub/DjDetails";
import { PrivacyGate } from "@/components/hub/Privacy";
import { LoadHub } from "@/components/hub/LoadHub";
import { TeamHub } from "@/components/hub/TeamHub";
import { SignIn } from "@/components/quotes/SignIn";
import { Container } from "@/components/ui/Container";
import { hubFor, sampleHub } from "@/lib/hub";
import { agreedTo, currentMember, getHub, getProfile, getTicks, storeReady } from "@/lib/quotes/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Team Hub",
  description: "For the inKey team.",
  robots: { index: false, follow: false },
};

const isDj = (level?: string) => level === "dj" || level === "approved";

export default async function HubPage({ searchParams }: { searchParams: Promise<{ as?: string; gate?: string }> }) {
  // James can look at the page the way a DJ or sales trainee gets it.
  const { as, gate } = await searchParams;
  const peek = as === "dj" || as === "approved" || as === "sales" ? as : undefined;

  if (!storeReady) {
    // Same as the quote tool: previews show sample text, the live site shows nothing.
    if (process.env.VERCEL_ENV === "production") notFound();
    if (gate) return <Container className="py-8 md:py-12"><PrivacyGate demo /></Container>;
    return <Container className="py-8 md:py-12"><TeamHub hub={hubFor(sampleHub, peek ?? "owner")} role="owner" peek={peek} details={isDj(peek) && <DjDetails saved={null} demo />} /></Container>;
  }

  const user = await currentMember();
  if (!user) return <Container className="py-16 md:py-24"><SignIn title="Team Hub" /></Container>;

  const owner = user.role === "owner";
  const agreed = owner ? null : await agreedTo(user.email);
  if (!owner && !agreed) return <Container className="py-8 md:py-12"><PrivacyGate /></Container>;
  const [hub, ticks] = await Promise.all([getHub(), owner && peek ? undefined : getTicks(user.email)]);
  const view = owner && peek ? peek : user.role;
  return (
    <Container className="py-8 md:py-12">
      <TeamHub hub={hub && hubFor(hub, view)} role={user.role} peek={owner ? peek : undefined} ticks={ticks} agreedAt={agreed?.at}
        details={isDj(view) && <DjDetails saved={owner ? null : await getProfile(user.email)} demo={owner} />}>
        {owner && !peek && <LoadHub open={!hub} />}
      </TeamHub>
    </Container>
  );
}
