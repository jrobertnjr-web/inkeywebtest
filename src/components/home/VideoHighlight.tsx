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
        className="mt-8 w-full rounded-2xl border border-border film"
      >
        <source src="/video/mcrae-first-dance.mp4" type="video/mp4" />
      </video>
      <p className="mt-5 text-sm text-muted">
        Hear the mix:{" "}
        <a
          href="https://www.twitch.tv/dj_musiek"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-4 hover:text-primary-hover"
        >
          DJ Musiek plays live on Twitch
        </a>
      </p>
    </Section>
  );
}
