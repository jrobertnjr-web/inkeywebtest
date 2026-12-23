import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { press, reviews } from "@/content/placeholders";

export const metadata: Metadata = {
  title: "The McRae Wedding",
  description:
    "A first dance in the fog and a packed dance floor. How inKey DJ Collective set the room for the McRae wedding reception.",
  openGraph: { images: ["/images/gallery/mcrae-dancefloor-2.jpg"] },
};

const review = reviews.find((r) => r.name === "Denise McRae")!;

const beats = [
  {
    title: "The room",
    body: "Chandeliers, draped ceilings, string lights. A beautiful space before a single song played, so the job was to light and sound it so it felt even better once the party started.",
    image: {
      src: "/images/gallery/mcrae-reception-wide.jpg",
      alt: "Wide shot of the McRae wedding reception dance floor",
    },
  },
  {
    title: "The first dance",
    body: "Low fog and soft light rolled across the floor so the couple had the room to themselves, and the photographers got a shot worth framing.",
    video: true,
  },
  {
    title: "The floor",
    body: "Then the lights went bold and the set opened up. The DJ read the crowd song by song and always knew what to play next.",
    image: {
      src: "/images/gallery/mcrae-dancefloor-1.jpg",
      alt: "Packed dance floor at the McRae wedding reception",
    },
  },
];

export default function McRaeStoryPage() {
  return (
    <>
      <div className="relative overflow-hidden border-b border-border">
        <Image
          src="/images/gallery/mcrae-dancefloor-2.jpg"
          alt="Guests dancing under a chandelier at the McRae wedding"
          fill
          priority
          sizes="100vw"
          className="photo object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
        <Section className="relative">
          <div className="flex min-h-[min(46vh,520px)] flex-col justify-end">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">
              Client Story · Wedding
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-6xl">
              The McRae Wedding
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-foreground/85 sm:text-xl">
              A first dance in the fog. A dance floor that kept moving.
              Here&apos;s how the night came together.
            </p>
          </div>
        </Section>
      </div>

      <Section>
        <figure className="mx-auto max-w-3xl text-center">
          <blockquote className="font-display text-2xl font-medium leading-relaxed sm:text-3xl">
            &ldquo;{review.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 text-sm">
            <span className="font-semibold">{review.name}</span>
            <span className="text-muted"> — {review.event}</span>
          </figcaption>
        </figure>
      </Section>

      {beats.map((beat, i) => (
        <Section key={beat.title} className="border-t border-border">
          <div
            className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}
          >
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                0{i + 1}
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">
                {beat.title}
              </h2>
              <p className="mt-4 max-w-xl text-lg text-muted">{beat.body}</p>
            </div>
            {beat.video ? (
              <video
                controls
                preload="none"
                poster="/video/mcrae-first-dance-poster.jpg"
                className="film w-full rounded-2xl border border-border"
              >
                <source src="/video/mcrae-first-dance.mp4" type="video/mp4" />
              </video>
            ) : (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src={beat.image!.src}
                  alt={beat.image!.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="photo object-cover"
                />
              </div>
            )}
          </div>
        </Section>
      ))}

      <Section className="border-t border-border">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image
              src="/images/gallery/mcrae-atmosphere.jpg"
              alt="Guests dancing under string lights at the McRae wedding"
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="photo object-cover"
            />
          </div>
          <a
            href={press.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-8 transition-colors hover:border-accent"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted">
                As Featured In
              </div>
              <div className="mt-2 font-display text-2xl font-semibold">
                {press.name}
              </div>
              <div className="mt-1 text-muted">{press.issue}</div>
            </div>
            <span className="mt-8 text-sm font-semibold text-accent">
              Read the feature →
            </span>
          </a>
        </div>
      </Section>

      <Section className="border-t border-border">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Want a night like this?
          </h2>
          <p className="text-muted">
            Tell us about your event. You&apos;ll talk to your DJ, not a
            salesperson.
          </p>
          <ButtonLink href="/contact">Book a Free Consultation</ButtonLink>
        </div>
      </Section>
    </>
  );
}
