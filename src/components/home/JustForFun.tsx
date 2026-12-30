import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function JustForFun() {
  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28">
      <Image
        src="/images/gallery/correa-dj-booth.jpg"
        alt=""
        fill
        sizes="100vw"
        aria-hidden
        className="object-cover saturate-[.7]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/30" />
      <Container className="relative">
        <h2 className="max-w-2xl font-display text-3xl leading-tight sm:text-5xl">No event? Come hang out anyway.</h2>
        <p className="mt-4 max-w-xl text-lg text-foreground/85">
          DJ Musiek plays live on Twitch. No dress code, no RSVP.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink href="https://www.twitch.tv/dj_musiek">
            Watch on Twitch
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
