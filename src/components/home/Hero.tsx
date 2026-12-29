import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/content/placeholders";

// One full screen: the film, the headline, and one quiet button. Nothing to fill in here.
export function Hero() {
  return (
    <div className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden border-b border-border">
      {/* Seamless 10s loop from the McRae first dance, graded to midnight blue. It plays forward then back, so there is no cut or ghosting. Reduced-motion users get the still poster.
          On wide screens it is enlarged from the top left, which moves the couple clear of the headline. */}
      <div aria-hidden className="absolute inset-0 -z-10 origin-top-left lg:scale-[1.3]">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/video/hero-loop-v4-poster.jpg"
          className="h-full w-full object-cover object-[40%_center] motion-reduce:hidden"
        >
          <source src="/video/hero-loop-v4-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/video/hero-loop-v4.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 hidden bg-[url('/video/hero-loop-v4-poster.jpg')] bg-cover bg-[40%_center] motion-reduce:block" />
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
