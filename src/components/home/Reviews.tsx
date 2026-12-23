import { Section } from "@/components/ui/Section";
import { press, reviews } from "@/content/placeholders";

export function Reviews() {
  const [featured, ...more] = reviews;

  return (
    <Section className="border-t border-border">
      <figure className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          What Clients Say
        </p>
        <blockquote className="mt-8 font-display text-lg font-light leading-relaxed sm:text-3xl sm:leading-relaxed">
          &ldquo;{featured.quote}&rdquo;
        </blockquote>
        <figcaption className="mt-5 text-sm">
          <span className="font-semibold">{featured.name}</span>
          <span className="text-muted"> — {featured.event}</span>
        </figcaption>

        <a
          href="/stories/mcrae-wedding"
          className="mt-4 inline-block text-sm font-semibold text-accent hover:text-primary-hover"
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
          className="mt-12 flex flex-col items-center gap-3 rounded-2xl text-center sm:flex-row sm:justify-between sm:gap-6 sm:text-left border border-border bg-surface px-6 py-5 transition-colors hover:border-accent"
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
    </Section>
  );
}
