import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { HighlightVideo } from "@/components/gallery/HighlightVideo";

export const metadata: Metadata = {
  title: "Moments: Event Photos and Video",
  description: "Photos and video from real weddings and receptions played by inKey DJ Collective.",
};

export default function MomentsPage() {
  return (
    <Section size="wide">
      <h1 className="font-display text-4xl font-semibold sm:text-5xl">
        You had to be there.
      </h1>
      <p className="mt-4 max-w-2xl text-muted">
        Good thing somebody brought a camera. Real nights, real guests, no
        stock photos.
      </p>
      <a
        href="/stories/mcrae-wedding"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-5 transition-colors hover:border-accent"
      >
        <span>
          <span className="block text-xs font-semibold uppercase tracking-widest text-muted">
            Client Story
          </span>
          <span className="mt-1 block font-display text-lg font-semibold">
            The McRae Wedding: a first dance in the fog
          </span>
        </span>
        <span className="text-sm font-semibold text-accent">
          Read the story →
        </span>
      </a>
      <div className="mt-10">
        <GalleryGrid />
      </div>
      <HighlightVideo />
    </Section>
  );
}
