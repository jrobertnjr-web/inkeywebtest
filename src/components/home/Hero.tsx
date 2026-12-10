import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/content/placeholders";

export function Hero() {
  return (
    <div className="relative overflow-hidden border-b border-border">
      {/* Seamless 5s loop from the McRae first dance: native 23.976fps, last second crossfades into the first. Reduced-motion users get the still poster. */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/hero-loop-v2-poster.jpg"
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover object-[70%_center] motion-reduce:hidden"
      >
        <source src="/video/hero-loop-v2-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/hero-loop-v2.mp4" type="video/mp4" />
      </video>
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-[url('/video/hero-loop-v2-poster.jpg')] bg-cover bg-[70%_center] motion-reduce:block"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      <Container className="relative flex min-h-[min(78vh,720px)] flex-col items-start justify-center gap-6 py-24 sm:min-h-[min(86vh,820px)] sm:py-32">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          Boutique Event DJs · Austin &amp; Tampa
        </p>
        <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-6xl">
          {siteConfig.tagline}
        </h1>
        <p className="max-w-xl text-lg text-foreground/85 sm:text-xl">
          Weddings, corporate nights, and milestone parties. You pick the DJ, we build the night around your
          crowd. No templates, no salespeople.
        </p>
        <div className="flex flex-wrap gap-4 pt-4">
          <ButtonLink href="/contact">Book a Free Consultation</ButtonLink>
          <ButtonLink href="/about#team" variant="secondary">
            Meet the DJs
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
