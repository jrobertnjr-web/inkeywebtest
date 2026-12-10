import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { noSalespeopleNote, teamMembers } from "@/content/placeholders";

export function TeamTeaser() {
  return (
    <Section className="border-t border-border">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Meet the DJs</p>
      <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold sm:text-3xl">
        No salespeople. You talk to your DJ.
      </h2>
      <p className="mt-3 max-w-2xl text-muted">{noSalespeopleNote}</p>
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {teamMembers.map((member) => {
          const [djName, title] = member.role.split(" — ");
          return (
            <Link
              key={member.name}
              href={`/contact?dj=${encodeURIComponent(djName)}#booking-form`}
              className="group flex flex-col items-center rounded-2xl bg-surface p-6 text-center transition-colors hover:bg-foreground/[0.07]"
            >
              <div className="h-24 w-24 overflow-hidden rounded-full ring-2 ring-border transition group-hover:ring-accent sm:h-28 sm:w-28">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local headshots */}
                <img src={member.photo} alt={`${djName}, ${member.name}`} className="h-full w-full object-cover" />
              </div>
              <div className="mt-4 font-display text-lg font-semibold">{djName}</div>
              <div className="mt-1 text-xs uppercase tracking-wide text-muted">{title}</div>
              <div className="mt-4 text-sm font-semibold text-accent">Book {djName} →</div>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 text-center">
        <Link href="/about#team" className="text-sm font-medium text-accent hover:text-primary-hover">
          Read the full bios →
        </Link>
      </div>
    </Section>
  );
}
