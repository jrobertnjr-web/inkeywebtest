import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { NightTimeline } from "@/components/fun/NightTimeline";

export const metadata: Metadata = {
  title: "First Dance to Last Call",
  description: "Three taps, and we'll sketch the sound of your night.",
  // Preview only. Remove once this page is approved and linked.
  robots: { index: false },
};

export default function Page() {
  return (
    <Section>
      <NightTimeline />
    </Section>
  );
}
