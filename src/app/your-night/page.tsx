import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { PoweredByCrateIQ } from "@/components/ui/CrateIQ";
import { FAQ } from "@/components/home/FAQ";
import {
  yourNightContent,
  pricing,
  upgrades,
  weddingIncludes,
  consultationMethods,
} from "@/content/placeholders";

export const metadata: Metadata = {
  title: "Weddings & Events: What's Included and Pricing",
  description:
    "Wedding DJ pricing, what every wedding includes, and upgrades, plus custom quotes for corporate events and private parties in Austin and Tampa.",
};

export default function YourNightPage() {
  return (
    <>
      <Section>
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
          {yourNightContent.heading}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          {yourNightContent.intro}
        </p>

        <div className="mt-10 grid gap-10 rounded-2xl border border-border bg-surface p-8 sm:p-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold">Weddings</h2>
            <p className="mt-6 text-xs uppercase tracking-widest text-muted">
              Starting at
            </p>
            <p className="mt-1 text-5xl font-light text-foreground">
              ${pricing.wedding.toLocaleString("en-US")}
            </p>
            <p className="mt-4 max-w-sm text-sm text-muted">
              Your final quote is built around your date, hours, and venue after
              a free consultation.
            </p>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-widest text-muted">
              Every wedding includes
            </h3>
            <ul className="mt-5 space-y-3">
              {weddingIncludes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-1 shrink-0 text-accent"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-border p-8">
            <h2 className="font-display text-xl font-semibold">
              Corporate &amp; Large Celebrations
            </h2>
            <p className="mt-3 text-muted">
              Custom quote, built around your venue, guest count, and program.
              Yes, even accounting will dance.
            </p>
          </div>
          <div className="rounded-2xl border border-border p-8">
            <h2 className="font-display text-xl font-semibold">
              Private Parties
            </h2>
            <p className="mt-3 text-muted">
              By request. Big birthday, anniversary, or no reason at all. Tell us
              what you&apos;re planning.
            </p>
          </div>
        </div>

        <div className="mt-20">
          <h2 className="font-display text-3xl font-semibold">Upgrades</h2>
          <p className="mt-3 max-w-xl text-muted">
            Make it unmistakably yours. Pick what you love and we&apos;ll fold it
            into your quote.
          </p>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {upgrades.map((item) => (
              <li key={item.name} className="border-t border-border py-5">
                <h3 className="font-medium">
                  {item.name}
                  {item.venue && <span aria-hidden>*</span>}
                </h3>
                <p className="mt-1 text-sm text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">* Where your venue allows it.</p>
        </div>

        <div className="mt-14">
          <h2 className="font-display text-xl font-semibold">
            Meet With Us
          </h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {consultationMethods.map((method) => (
              <li
                key={method}
                className="rounded-full bg-surface px-4 py-1.5 text-sm text-muted"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <ButtonLink href="/contact">{yourNightContent.ctaLabel}</ButtonLink>
          <Link
            href="/vibe-recommender"
            className="text-sm font-medium text-accent hover:text-primary-hover"
          >
            Not sure what fits? Try the Vibe Recommender →
          </Link>
        </div>

        <PoweredByCrateIQ />
      </Section>
      <FAQ />
    </>
  );
}
