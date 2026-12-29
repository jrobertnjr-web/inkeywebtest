import { Section } from "@/components/ui/Section";
import { faqs, homeFaqs } from "@/content/placeholders";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

// `home` shows the price-free answers and carries the FAQ schema for search engines.
export function FAQ({ home = false }: { home?: boolean }) {
  const items = home ? homeFaqs : faqs;
  return (
    <Section className="border-t border-border">
      {home && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Good Questions</p>
          <h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">Straight answers, before you ask.</h2>
          <p className="mt-3 text-muted">Anything else? Your consultation is free, and you&apos;ll talk to your DJ.</p>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-base font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-accent transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
