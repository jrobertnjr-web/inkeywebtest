import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { DjMatch } from "@/components/home/DjMatch";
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
      <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:min-h-[min(86vh,820px)] lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            Boutique Event DJs · Austin &amp; Tampa
          </p>
          <h1 className="font-display text-[2.4rem] font-semibold leading-tight sm:text-6xl lg:text-5xl xl:text-6xl">
            {/* One phrase per line. */}
            {siteConfig.headline.map((phrase) => (
              <span key={phrase} className="block">
                {phrase}{" "}
              </span>
            ))}
          </h1>
          <p className="max-w-xl text-lg text-foreground/85 sm:text-xl">
            Tell us how you like to party. We&apos;ll introduce you to the DJ who gets it.
          </p>
          <div className="hidden flex-wrap gap-4 pt-4 lg:flex">
            <ButtonLink href="/about#team" variant="secondary">
              Meet the DJs
            </ButtonLink>
          </div>
        </div>
        <DjMatch />
      </Container>
    </div>
  );
}
