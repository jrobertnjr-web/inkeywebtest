import { Section } from "@/components/ui/Section";

const stats = [
  { value: "70+", label: "Years Combined Experience" },
  { value: "4", label: "Specialist DJs" },
  { value: "2", label: "Cities: Austin & Tampa" },
];

export function StatsStrip() {
  return (
    <Section className="bg-indigo py-12 sm:py-16">
      <div className="grid grid-cols-3 divide-x divide-border">
        {stats.map((stat) => (
          <div key={stat.label} className="px-3 text-center">
            <div className="font-display text-4xl font-light text-foreground sm:text-6xl">
              {stat.value}
            </div>
            <div className="mt-3 text-[10px] font-medium uppercase tracking-[0.3em] text-accent sm:text-[11px]">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
