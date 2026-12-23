import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/content/placeholders";

export function Hero() {
  return (
    <div className="relative overflow-hidden border-b border-border">
      <Image
        src="/images/gallery/mcrae-dancefloor-2.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden
        className="object-cover object-[center_40%] brightness-95 saturate-[.7]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      <div className="absolute inset-0 bg-background/45 sm:hidden" />
      <Container className="relative flex min-h-[min(78vh,720px)] flex-col items-start justify-center gap-6 py-24 sm:min-h-[min(86vh,820px)] sm:py-32">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          Boutique Event DJs · Austin &amp; Tampa
        </p>
        <h1 className="max-w-2xl font-display text-[2rem] font-semibold leading-tight sm:text-6xl">
          {/* One phrase per line. */}
          {siteConfig.tagline.split(/(?<=,) /).map((phrase) => (
            <span key={phrase} className="block">
              {phrase}{" "}
            </span>
          ))}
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
