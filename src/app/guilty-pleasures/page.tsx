import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { GuiltyPleasures } from "@/components/fun/GuiltyPleasures";

export const metadata: Metadata = {
  title: "Guilty Pleasures",
  description: "Name the song you secretly love. We'll prove it belongs on a dance floor.",
  // Preview only. Remove once this page is approved and linked.
  robots: { index: false },
};

export default function Page() {
  return (
    <Section>
      <GuiltyPleasures />
    </Section>
  );
}
