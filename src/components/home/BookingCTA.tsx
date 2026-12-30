import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

export function BookingCTA() {
  return (
    <Section className="bg-indigo">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">Let&apos;s Plan Your Night</h2>
        <p className="text-muted">Tell us about your night. Your DJ takes it from there, with a personal quote after a free consultation.</p>
        <ButtonLink href="/contact">Book a Free Consultation</ButtonLink>
      </div>
    </Section>
  );
}
