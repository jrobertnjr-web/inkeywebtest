import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Section>
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-5 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">404</p>
        <h1 className="font-display text-4xl sm:text-5xl">This track isn&apos;t in the crate.</h1>
        <p className="max-w-md text-muted">The page you were looking for has moved or never existed.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/">Back to Home</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Book a Consultation
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
