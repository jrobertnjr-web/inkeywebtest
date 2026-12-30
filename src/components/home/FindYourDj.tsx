import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

export function FindYourDj() {
  return (
    <Section className="border-t border-border">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <h2 className="font-display text-3xl leading-tight sm:text-5xl">Not sure who&apos;s your DJ?</h2>
        <p className="mt-4 text-lg text-muted">Name a song you love. We&apos;ll introduce you to the DJ who knows what to play next.</p>
        <ButtonLink href="/find-your-dj" className="mt-8">
          Find Your DJ
        </ButtonLink>
      </div>
    </Section>
  );
}
