import Link from "next/link";
import { Portrait } from "@/components/ui/Portrait";
import { Section } from "@/components/ui/Section";
import { teamMembers } from "@/content/placeholders";

export function TeamTeaser() {
  return (
    <Section className="bg-indigo" id="djs">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Meet the DJs</p>
      <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold sm:text-3xl">
        You pick your DJ. You plan it together.
      </h2>
      <p className="mt-3 max-w-2xl text-muted">Every one of them has a different sound, and any of them can travel to you.</p>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {teamMembers.map((member) => {
          const [djName, title] = member.role.split(" — ");
          return (
            <Link
              key={member.name}
              href={`/contact?dj=${encodeURIComponent(djName)}#booking-form`}
              className="group flex flex-col"
            >
              <div className="aspect-[4/5] overflow-hidden rounded-2xl">
                <Portrait src={member.photo} alt={`${djName}, ${member.name}`} />
              </div>
              <div className="mt-5 font-display text-xl font-light">{djName}</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.25em] text-muted">{title}</div>
              <div className="mt-2 text-sm text-muted">{member.city}</div>
              <div className="mt-4 w-fit border-b border-accent/50 pb-1 text-xs uppercase tracking-[0.18em] text-accent transition-colors group-hover:border-foreground group-hover:text-foreground">
                Book {djName}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 text-center">
        <Link href="/djs#team" className="text-sm font-medium text-accent hover:text-primary-hover">
          Read the full bios →
        </Link>
      </div>
    </Section>
  );
}
