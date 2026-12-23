import { Section } from "@/components/ui/Section";

export function VideoHighlight() {
  return (
    <Section className="border-t border-border">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Watch</p>
      <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold sm:text-3xl">
        A First Dance, Set to the Room
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        A look at the lighting and atmosphere design from a recent wedding reception.
      </p>
      <video
        controls
        preload="none"
        poster="/video/mcrae-first-dance-poster.jpg"
        className="mt-8 w-full rounded-2xl border border-border brightness-[.82] contrast-125 saturate-150"
      >
        <source src="/video/mcrae-first-dance.mp4" type="video/mp4" />
      </video>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-5">
        <p className="text-foreground">
          Want to hear the mix, not just see it? DJ Musiek spins live on Twitch.
        </p>
        <a
          href="https://www.twitch.tv/dj_musiek"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-accent hover:text-primary-hover"
        >
          Watch live on Twitch →
        </a>
      </div>
    </Section>
  );
}
