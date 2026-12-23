import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";

export function VibeTeaser() {
  return (
    <Section>
      <Card className="flex flex-col items-start gap-4 border-primary/30 bg-primary/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            The Vibe Recommender
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold">
            Preview the sound of your night.
          </h2>
          <p className="mt-2 max-w-lg text-muted">
            Answer a few quick questions and receive a sample genre mix and playlist idea,
            shaped around your event, in moments.
          </p>
        </div>
        <ButtonLink href="/vibe-recommender" className="shrink-0">
          Find Your Vibe
        </ButtonLink>
      </Card>
    </Section>
  );
}
