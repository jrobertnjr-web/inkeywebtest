import Link from "next/link";
import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { Portrait } from "@/components/ui/Portrait";
import { Card } from "@/components/ui/Card";
import { BookingCTA } from "@/components/home/BookingCTA";
import { aboutContent, teamMembers } from "@/content/placeholders";
import { CrateIQLink, CrateIQLogo } from "@/components/ui/CrateIQ";

export const metadata: Metadata = {
  title: "The DJs",
  description:
    "Meet the wedding and event DJs of inKey DJ Collective in Austin and Tampa: who they are, what they play, and how to book them.",
};

const roleIcons: Record<string, React.ReactNode> = {
  compass: (
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3 4-2.5 6.5L7 15l2.5-6.5L15 7Z" />
  ),
  cap: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="M6 11v4c0 1.5 2.5 3 6 3s6-1.5 6-3v-4" />
    </>
  ),
  wine: (
    <>
      <path d="M7 3h10l-1 6a4 4 0 0 1-8 0L7 3Z" />
      <path d="M12 13v6M8 21h8" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2" y="14" width="4" height="6" rx="1" />
      <rect x="18" y="14" width="4" height="6" rx="1" />
    </>
  ),
};

const atAGlance: { label: string; value: string; icon: React.ReactNode }[] = [
  {
    label: "Years Running",
    value: "4+",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
  },
  {
    label: "Specialist DJs",
    value: "4",
    icon: (
      <>
        <path d="M16 21v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    label: "Years Combined",
    value: "70+",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </>
    ),
  },
  {
    label: "Based In",
    value: "Austin & Tampa",
    icon: (
      <>
        <path d="M12 21s7-7.5 7-12a7 7 0 1 0-14 0c0 4.5 7 12 7 12Z" />
        <circle cx="12" cy="9" r="2.5" />
      </>
    ),
  },
];

export default function DjsPage() {
  return (
    <>
      <Section className="border-b border-border">
        <div className="grid gap-10 md:grid-cols-[1fr_320px]">
          <div>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">
              {aboutContent.heading}
            </h1>
            <div className="mt-6 max-w-2xl space-y-4 text-muted">
              {aboutContent.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <Card className="grid grid-cols-2 gap-6 self-start sm:grid-cols-4 md:grid-cols-2">
            {atAGlance.map((stat) => (
              <div key={stat.label}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-accent"
                  aria-hidden
                >
                  {stat.icon}
                </svg>
                <div className="mt-2 font-display text-2xl font-light">
                  {stat.value}
                </div>
                <div className="text-xs text-muted">{stat.label}</div>
              </div>
            ))}
          </Card>
        </div>
      </Section>

      <Section>
        <h2
          id="team"
          className="scroll-mt-28 font-display text-2xl font-semibold sm:text-3xl"
        >
          Who&apos;s Behind the Decks
        </h2>
        <div className="mt-8 grid gap-6 sm:auto-rows-fr sm:grid-cols-2">
          {teamMembers.map((member) => {
            const [djName, title] = member.role.split(" — ");
            return (
            <div
              key={member.name}
              className="group relative flex flex-col items-start gap-6 overflow-hidden rounded-2xl border border-border p-7 lg:flex-row"
            >
              <svg
                width="200"
                height="200"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--foreground)"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute -bottom-10 -right-10 opacity-[0.05]"
                aria-hidden
              >
                {roleIcons[member.icon]}
              </svg>
              <div className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-2xl bg-border">
                <Portrait src={member.photo} alt={`${djName}, ${member.name}`} />
              </div>
              <div className="relative flex flex-1 flex-col self-stretch">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-light">
                    {djName}
                  </h3>
                  {member.founder && (
                    <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted">
                      Founder
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[11px] uppercase leading-relaxed tracking-[0.25em] text-accent">
                  {title}
                </p>
                <p className="mt-2 text-sm text-muted">{member.name}. Based in {member.city}, available to travel</p>
                {"crateiqCreator" in member && member.crateiqCreator && (
                  <div className="mt-4 rounded-2xl bg-gradient-to-r from-[#6ea0ff]/70 via-[#6ea0ff]/10 to-[#6ea0ff]/45 p-px shadow-[0_0_28px_-14px_rgba(42,107,239,0.7)]">
                    <div className="flex items-center justify-between gap-3 rounded-[3px] bg-background bg-[radial-gradient(ellipse_70%_130%_at_85%_50%,rgba(42,107,239,0.22),transparent)] py-1.5 pl-4 pr-1.5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#6ea0ff]">Creator of</p>
                      <CrateIQLink
                        label="Creator of CrateIQ (opens crateiq.net)"
                        className="block shrink-0 rounded-2xl bg-foreground px-2 py-0.5 transition-opacity hover:opacity-90"
                      >
                        <CrateIQLogo className="w-28 brightness-[1.04] mix-blend-multiply" />
                      </CrateIQLink>
                    </div>
                  </div>
                )}
                <p className="mt-3 text-sm text-muted">{member.bio}</p>
                {"live" in member && member.live && (
                  <a
                    href={member.live.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-fit items-center gap-2 text-sm font-medium text-foreground hover:text-accent"
                  >
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full bg-accent"
                    />
                    {member.live.label}
                  </a>
                )}
                <div className="mt-auto pt-5">
                  <Link
                    href={`/contact?dj=${encodeURIComponent(djName)}#booking-form`}
                    className="flex w-fit border-b border-accent/50 pb-1 text-xs uppercase tracking-[0.18em] text-accent transition-colors hover:border-foreground hover:text-foreground"
                  >
                    Book {djName}
                  </Link>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </Section>

      <BookingCTA />
    </>
  );
}
