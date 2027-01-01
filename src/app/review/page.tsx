import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ReviewForm } from "@/components/review/ReviewForm";

export const metadata: Metadata = {
  title: "Leave a Review",
  description: "Had an inKey DJ at your event? Tell us how the night went.",
  robots: { index: false },
};

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ dj?: string | string[] }> }) {
  const { dj } = await searchParams;
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Leave a Review</p>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">How was the night?</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Had an inKey DJ at your event? Tell us what landed: the song that packed the floor, the moment you
          won&apos;t forget, or what we could do better. It takes two minutes, and it helps the next couple pick
          the right DJ.
        </p>
        <div className="mt-10">
          <ReviewForm dj={typeof dj === "string" ? dj : undefined} />
        </div>
      </div>
    </Section>
  );
}
