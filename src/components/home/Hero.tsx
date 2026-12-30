import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/content/placeholders";

// One full screen: the film, the headline, and one quiet button. Nothing to fill in here.
export function Hero() {
  return (
    <div className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden border-b border-border">
      {/* The McRae first dance: a few shots in natural color, at the slow pace of the wedding film (60% of real time), each fading through the page's near-black.
          The loop starts and ends mid-shot, so it has no visible seam. Phones get their own upright cut.
          The poster is a background too, for reduced-motion users and while the film loads. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[url('/video/hero-film-v6-mobile-poster.jpg')] bg-cover bg-center md:bg-[url('/video/hero-film-v6-poster.jpg')]" />
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="relative h-full w-full object-cover motion-reduce:hidden"
        >
          <source src="/video/hero-film-v6-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/video/hero-film-v6.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/35 to-transparent" />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-background/80 via-background/25 to-transparent lg:block" />
      <Container className="flex flex-col items-start gap-7 pb-14 pt-40 sm:pb-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          Boutique Event DJs · Austin &amp; Tampa
        </p>
        <h1 className="font-display text-[2.6rem] font-semibold leading-[1.1] sm:text-6xl xl:text-7xl">
          {/* One phrase per line. */}
          {siteConfig.headline.map((phrase) => (
            <span key={phrase} className="block">
              {phrase}{" "}
            </span>
          ))}
        </h1>
        <ButtonLink href="/#djs" variant="secondary" className="mt-2 !border-foreground/50 hover:!border-foreground">
          Meet the DJs
        </ButtonLink>
      </Container>
    </div>
  );
}
