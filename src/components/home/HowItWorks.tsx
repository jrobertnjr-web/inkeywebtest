import Link from "next/link";
import { Section } from "@/components/ui/Section";

const steps = [
  {
    step: "01",
    title: "Tell Us How You Party",
    body: "Name a song you love, pick a DJ yourself, or just say hello. No music degree required.",
  },
  {
    step: "02",
    title: "Talk It Through",
    body: "A free consultation, in person or from your couch. Then we make sure your DJ is available.",
  },
  {
    step: "03",
    title: "Get a Custom Quote",
    body: "Built around your event, your venue, and what you want the night to feel like. Want to meet your DJ before you sign? Just ask.",
  },
  {
    step: "04",
    title: "Celebrate",
    body: "Your DJ preps your crate before load-in, then reads the room live and keeps the night moving.",
  },
];

export function HowItWorks() {
  return (
    <Section className="border-t border-border">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">
        How It Works
      </p>
      <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold sm:text-3xl">
        Matched, Never Assigned
      </h2>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((item) => (
          <div key={item.step}>
            <div className="font-display text-4xl font-light text-accent/70">
              {item.step}
            </div>
            <h3 className="mt-3 text-[15px] font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {item.body}
            </p>
          </div>
        ))}
      </div>
      <Link href="/your-night#faq" className="mt-10 inline-block text-sm font-medium text-accent hover:text-primary-hover">
        Good questions, straight answers →
      </Link>
    </Section>
  );
}
