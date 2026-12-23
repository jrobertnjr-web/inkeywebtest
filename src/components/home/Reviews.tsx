import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { press, reviews } from "@/content/placeholders";

export function Reviews() {
  const [featured, ...more] = reviews;

  return (
    <Section className="border-t border-border">
      <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <figure>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            What Clients Say
          </p>
          <blockquote className="mt-6 font-display text-xl font-medium leading-relaxed sm:text-2xl">
            &ldquo;{featured.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-5 text-sm">
            <span className="font-semibold">{featured.name}</span>
            <span className="text-muted"> — {featured.event}</span>
          </figcaption>

          <a
            href="/stories/mcrae-wedding"
            className="mt-4 inline-flex text-sm font-semibold text-accent hover:text-primary-hover"
          >
            Read the McRae wedding story →
          </a>

          {more.map((review) => (
            <div key={review.name} className="mt-8 border-t border-border pt-6">
              <blockquote className="text-muted">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
              <p className="mt-3 text-sm">
                <span className="font-semibold">{review.name}</span>
                <span className="text-muted"> — {review.event}</span>
              </p>
            </div>
          ))}

          <a
            href={press.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 flex items-center justify-between gap-6 rounded-2xl border border-border bg-surface px-6 py-5 transition-colors hover:border-accent"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted">
                As Featured In
              </div>
              <div className="mt-1 font-display text-lg font-semibold sm:text-xl">
                {press.name}
              </div>
              <div className="text-sm text-muted">{press.issue}</div>
            </div>
            <span className="shrink-0 text-sm font-semibold text-accent">
              Read the feature →
            </span>
          </a>
        </figure>

        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
          <Image
            src={featured.photo}
            alt={featured.photoAlt}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="photo object-cover"
          />
        </div>
      </div>
    </Section>
  );
}
