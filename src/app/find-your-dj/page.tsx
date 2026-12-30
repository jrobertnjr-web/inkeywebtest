import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { SongMatcher } from "@/components/find-your-dj/SongMatcher";

export const metadata: Metadata = {
  title: "Find Your DJ",
  description: "Name a song you love and meet the inKey DJ who knows what to play next.",
};

export default function FindYourDjPage() {
  return (
    <Section>
      <SongMatcher />
    </Section>
  );
}
