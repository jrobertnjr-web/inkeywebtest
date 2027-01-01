"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Lead, Level, SavedQuote } from "@/lib/quotes/pricing";
import { longDate, playing, today, type TeamView } from "@/lib/agreements/core";
import type { Progress } from "@/lib/hub";
import { leavingSteps, profileText, stepsFor, leadRoles, moved, welcome, type Agreed, type LeadRole, type Welcomed, type Leaver, type LeavingId, type SavedProfile, type StepId } from "@/lib/team";
import { Row } from "./Row";
import { messageOf, send } from "./api";
import { Note, Panel, inputClass, smallButton } from "./parts";

const access = [
  ["dj", "New DJ: onboarding only"],
  ["approved", "inKey DJ: Team Hub only"],
  ["sales", "Sales trainee: Team Hub only"],
  ["lead", "City lead or sales: full access"],
] as const satisfies readonly (readonly [Level, string])[];

type Person = { email: string; name: string };
const me: Person = { email: "james@example.com", name: "James" };
type About = { progress: Record<string, Progress>; agreed: Record<string, Agreed>; welcomed: Record<string, Welcomed> };
const day = (at: number) => new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" });
/** Moving up a step is worth a welcome email. Moving down isn't. */
const rank: Record<Level, number> = { dj: 0, sales: 0, approved: 1, lead: 2 };
type Steps = Record<string, StepId[]>;
const left = (lead: Lead, steps: Steps) => stepsFor(lead.level ?? "lead").filter((s) => !steps[lead.email]?.includes(s.id)).length;

/** James's reminder at the top of the page, until everyone's setup is finished. */
export function SetupLeft({ people, steps, leavers }: { people: Lead[]; steps: Steps; leavers: Leaver[] }) {
  const open = people.map((lead) => [lead.name, left(lead, steps)] as const).filter((x) => x[1]);
  const going = leavers.map((l) => [l.name, leavingSteps(l.level).filter((s) => !l.done.includes(s.id)).length] as const);
  if (!open.length && !going.length) return null;
  const names = (all: (readonly [string, number])[]) => all.map(([name, n]) => `${name} (${n})`).join(", ");
  return (
    <div className="mb-8 rounded-sm border border-accent/50 px-4 py-3 text-sm">
      {open.length > 0 && <p><strong>Setup steps left:</strong> {names(open)}.</p>}
      {going.length > 0 && <p><strong>Leaving steps left:</strong> {names(going)}.</p>}
      <p>See Team access below the quote.</p>
    </div>
  );
}

export function TeamAccess({ people, onChange, profiles: firstProfiles, about: firstAbout, steps, onSteps, demo, leavers, onLeavers, deals, quotes, onHandOver }: {
  people: Lead[]; onChange: (update: (all: Lead[]) => Lead[]) => void; profiles: Record<string, SavedProfile>; about: About; steps: Steps; onSteps: (update: (all: Steps) => Steps) => void; demo?: boolean;
  leavers: Leaver[]; onLeavers: (update: (all: Leaver[]) => Leaver[]) => void; deals: TeamView[]; quotes: SavedQuote[]; onHandOver: (email: string, to: Person) => void;
}) {
  const [profiles, onProfiles] = useState(firstProfiles);
  const [about, setAbout] = useState(firstAbout);
  const [greet, setGreet] = useState("");
  const [told, setTold] = useState<Record<string, string>>({});
  /** What James takes on if this person goes. */
  const work = (email: string) => {
    const q = quotes.filter((x) => x.by?.email === email).length;
    const a = deals.filter((x) => x.by.email === email && x.status !== "closed").length;
    return q + a ? `${[q && `${q} saved ${q === 1 ? "quote" : "quotes"}`, a && `${a} ${a === 1 ? "agreement" : "agreements"}`].filter(Boolean).join(" and ")}` : "";
  };
  return (
    <Panel title={`Team access (${people.length})`}>
      <LeadForm demo={demo} taken={people.map((x) => x.email)} onAdd={(lead) => { onChange((all) => [...all.filter((x) => x.email !== lead.email), lead]); setGreet(lead.email); }} />
      {people.map((lead) => (
        <div key={lead.email}>
          <Row title={lead.name} detail={lead.email} remove="Remove"
            extra={<LevelPick demo={demo} lead={lead} work={work(lead.email)} onChange={(level, to) => {
              if (rank[level] > rank[lead.level ?? "lead"]) setGreet(lead.email);
              setAbout((all) => ({ ...all, progress: Object.fromEntries(Object.entries(all.progress).filter(([email]) => email !== lead.email)) }));
              onChange((all) => all.map((x) => (x.email === lead.email ? { ...x, level } : x))); if (level !== "lead") onHandOver(lead.email, to); }} />}
            sure={`They're locked out right away and their details are deleted.${work(lead.email) ? ` Their ${work(lead.email)} and all client emails come to you.` : ""} You'll get a short leaving checklist here.`}
            onRemove={async () => {
              const { leaver, to } = demo
                ? { leaver: { email: lead.email, name: lead.name, level: lead.level ?? "lead", at: Date.now(), done: [], djs: [lead.name] } as Leaver, to: me }
                : await send<{ leaver: Leaver | null; to: Person }>({ do: "removeLead", email: lead.email });
              onHandOver(lead.email, to);
              if (leaver) onLeavers((all) => [leaver, ...all.filter((x) => x.email !== leaver.email)]);
              onChange((all) => all.filter((x) => x.email !== lead.email));
            }} />
          <ChangeEmail demo={demo} lead={lead} taken={people.map((x) => x.email)} told={told[lead.email]} onChange={(to, note) => {
            setTold((all) => ({ ...all, [to]: note }));
            onSteps((all) => ({ ...all, [to]: all[lead.email] ?? [] }));
            onProfiles((all) => (all[lead.email] ? { ...all, [to]: all[lead.email] } : all));
            setAbout(({ progress, agreed, welcomed }) => {
              const move = <T,>(m: Record<string, T>) => (m[lead.email] ? { ...m, [to]: m[lead.email] } : m);
              return { progress: move(progress), agreed: move(agreed), welcomed: move(welcomed) };
            });
            onChange((all) => all.map((x) => (x.email === lead.email ? { ...x, email: to } : x)));
          }} />
          <Welcome key={`${lead.email}${lead.level}${greet === lead.email}`} lead={lead} open={greet === lead.email} sent={about.welcomed[lead.email]} demo={demo}
            onSent={(w) => setAbout((all) => ({ ...all, welcomed: { ...all.welcomed, [lead.email]: w } }))} />
          <p className="border-b border-border py-3 pl-4 text-sm text-muted">{[
            about.progress[lead.email]?.total && `Training: ${about.progress[lead.email].done} of ${about.progress[lead.email].total} done${about.progress[lead.email].last ? `, last tick ${day(about.progress[lead.email].last)}` : ""}.`,
            about.agreed[lead.email] ? `Agreed to the privacy page ${day(about.agreed[lead.email].at)}.` : "Hasn't agreed to the privacy page yet.",
          ].filter(Boolean).join(" ")}</p>
          <Setup lead={lead} profile={profiles[lead.email]} done={steps[lead.email] ?? []} demo={demo} onDone={(done) => onSteps((all) => ({ ...all, [lead.email]: done }))} />
        </div>
      ))}
      {leavers.map((l) => <Leaving key={l.email} leaver={l} deals={deals} demo={demo} onChange={(next) => onLeavers((all) => all.flatMap((x) => (x.email !== l.email ? [x] : next ? [next] : [])))} />)}
    </Panel>
  );
}

/** Someone who left. Their access is already gone; this is what's left for James to tidy up. */
function Leaving({ leaver, deals, demo, onChange }: { leaver: Leaver; deals: TeamView[]; demo?: boolean; onChange: (next: Leaver | null) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const steps = leavingSteps(leaver.level);
  const open = steps.filter((s) => !leaver.done.includes(s.id)).length;
  const gigs = deals.filter((a) => leaver.djs.includes(playing(a)) && a.date >= today() && a.status !== "closed" && !a.canceledAt).sort((a, b) => a.date.localeCompare(b.date));
  const clients = deals.filter((a) => a.from === leaver.name && a.date >= today() && a.status !== "closed" && !a.canceledAt);
  async function run(body: Parameters<typeof send>[0], next: Leaver | null) {
    setBusy(true);
    setNote("");
    try {
      if (!demo) await send(body);
      onChange(next);
    } catch (e) {
      setNote(messageOf(e));
    }
    setBusy(false);
  }
  return (
    <section className="mt-6 rounded-sm border border-border p-5" data-testid="leaving">
      <h3 className="text-lg">{leaver.name} has left</h3>
      <p className="mt-1 text-sm text-muted">They can&apos;t sign in any more, and their clients&apos; emails come to you.</p>
      {clients.length > 0 && <p className="mt-3 text-sm"><strong>Clients you&apos;ve picked up:</strong> {clients.map((a) => `${a.client} (${longDate(a.date)})`).join("; ")}.</p>}
      {gigs.length > 0 && <p className="mt-3 rounded-sm bg-[#f2cf7a] px-4 py-3 text-sm text-[#1d1500]"><strong>These events need another DJ:</strong> {gigs.map((a) => `${a.client} (${longDate(a.date)})`).join("; ")}.</p>}
      <div className="mt-3">
        {steps.map((s) => (
          <label key={s.id} className="flex cursor-pointer gap-3 py-2">
            <input type="checkbox" checked={leaver.done.includes(s.id)} disabled={busy} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]"
              onChange={() => { const done: LeavingId[] = leaver.done.includes(s.id) ? leaver.done.filter((x) => x !== s.id) : [...leaver.done, s.id]; run({ do: "leaving", email: leaver.email, done }, { ...leaver, done }); }} />
            <span>{s.label}</span>
          </label>
        ))}
      </div>
      <button type="button" disabled={busy || open > 0} className={`${smallButton} mt-3`} onClick={() => run({ do: "leavingDone", email: leaver.email }, null)}>{open ? `${open} ${open === 1 ? "step" : "steps"} left` : "All done, clear this"}</button>
      <Note live>{note}</Note>
    </section>
  );
}

/** What James still has to do for one person. Saved for James, so it's the same on every computer. */
function Setup({ lead, profile, done, demo, onDone }: { lead: Lead; profile?: SavedProfile; done: StepId[]; demo?: boolean; onDone: (done: StepId[]) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const level = lead.level ?? "lead";
  const steps = stepsFor(level);
  if (!steps.length) return null;
  const isDj = level === "dj" || level === "approved";
  const open = steps.filter((s) => !done.includes(s.id)).length;
  async function toggle(id: StepId) {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setBusy(true);
    setNote("");
    try {
      if (!demo) await send({ do: "steps", email: lead.email, done: next });
      onDone(next);
    } catch (e) {
      setNote(messageOf(e));
    }
    setBusy(false);
  }
  return (
    <details className="border-b border-border pl-4">
      <summary className="cursor-pointer py-3 text-sm">{open ? `${open} setup ${open === 1 ? "step" : "steps"} left` : "Setup finished"}{isDj && (profile ? ", details received" : ", no details yet")}</summary>
      <div className="pb-5">
        {steps.map((s, i) => (
          <div key={s.id}>
            {level === "sales" && s.when !== steps[i - 1]?.when && <p className="pb-1 pt-3 text-sm font-medium">{s.when === "before" ? "While they train" : "When you approve them to sell"}</p>}
            <label className="flex cursor-pointer gap-3 py-2">
              <input type="checkbox" checked={done.includes(s.id)} disabled={busy} onChange={() => toggle(s.id)} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]" />
              <span>{s.label}</span>
            </label>
          </div>
        ))}
        <p className="mt-2 text-sm text-muted">
          {level === "dj" ? "All done? Switch them to inKey DJ." : level === "sales" ? "All done? Switch them to full access." : ""}
          {isDj && " They only need an inKey email if they'll deal with clients."}
        </p>
        {profile && (
          <div className="mt-4 space-y-1 text-sm">
            <p><strong>{profile.djName}</strong>{profile.title && `, ${profile.title}`}. {profile.city}. Shirt {profile.shirt}.</p>
            <p className="whitespace-pre-line break-words text-muted">Music: {profile.music}{"\n"}Bio: {profile.bio}{"\n"}Gear: {profile.gear}</p>
            {profile.website ? (
              <button type="button" className={`${smallButton} mt-3`} onClick={() => navigator.clipboard.writeText(profileText(profile)).then(() => setNote("Copied. Paste it to Claude with their photo, and you'll get the website update to approve."), () => setNote("Couldn't copy. Please try again."))}>Copy website profile</button>
            ) : <p>They haven&apos;t said yes to being on the website.</p>}
          </div>
        )}
        <Note live>{note}</Note>
      </div>
    </details>
  );
}

/** How an email to someone on the team will read. */
function Letter({ mail }: { mail: ReturnType<typeof moved> }) {
  return (
    <div className="mt-3 max-w-xl space-y-3 break-words rounded-sm bg-[#f5f5f2] p-5 text-sm text-[#232c65]">
      <p className="font-medium">{mail.subject}</p>
      {mail.lines.map((l) => <p key={l} className="whitespace-pre-line">{l.split("**").map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}</p>)}
      <p><span className="inline-block rounded-full bg-[#0a68b3] px-4 py-2 font-medium text-white">{mail.button[0]}</span></p>
    </div>
  );
}

/** The congratulations email for their level. It never goes by itself: James reads it, then sends it. */
function Welcome({ lead, sent, open, demo, onSent }: { lead: Lead; sent?: Welcomed; open: boolean; demo?: boolean; onSent: (w: Welcomed) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const level = lead.level ?? "lead";
  const [as, setAs] = useState<LeadRole>("City lead");
  const mail = welcome(level, lead.name, lead.email, as);
  const done = sent?.level === level;
  return (
    <details open={open} className="border-b border-border pl-4" data-testid="welcome">
      <summary className="cursor-pointer py-3 text-sm">{done ? `Welcome email sent ${day(sent.at)}` : "Welcome email: not sent"}</summary>
      <div className="pb-5">
        <p className="text-sm text-muted">From info@inkeydjcollective.com to {lead.email}. Their role: {mail.role}.</p>
        {level === "lead" && (
          <select aria-label="Which role the email names" value={as} onChange={(e) => setAs(e.target.value as LeadRole)} className={`${inputClass} mt-3 max-w-xs`}>
            {leadRoles.map((r) => <option key={r}>{r}</option>)}
          </select>
        )}
        <Letter mail={mail} />
        <button type="button" disabled={busy} className={`${smallButton} mt-4`} onClick={async () => {
          setBusy(true);
          setNote("");
          try {
            onSent(demo ? { level, at: Date.now() } : (await send<{ welcomed: Welcomed }>({ do: "welcome", email: lead.email, level, as })).welcomed);
            setNote(demo ? "This is a preview, so nothing was sent." : "Sent.");
          } catch (e) {
            setNote(messageOf(e));
          }
          setBusy(false);
        }}>{busy ? "Sending…" : done ? "Send it again" : "Send it"}</button>
        <Note live>{note}</Note>
      </div>
    </details>
  );
}

/** Their quotes, agreements and checklist move with them. The old email can't sign in after this. */
function ChangeEmail({ demo, lead, taken, told, onChange }: { demo?: boolean; lead: Lead; taken: string[]; told?: string; onChange: (to: string, note: string) => void }) {
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details open={Boolean(told)} className="border-b border-border pl-4" data-testid="change-email">
      <summary className="cursor-pointer py-3 text-sm">Change email</summary>
      <form className="pb-5" onSubmit={async (e) => {
        e.preventDefault();
        const email = to.trim().toLowerCase();
        if (taken.includes(email)) return setNote("That email is already on the list.");
        setBusy(true);
        setNote("Moving everything over…");
        try {
          const ok = demo || (await send<{ told: boolean }>({ do: "changeEmail", email: lead.email, to: email })).told;
          onChange(email, demo ? "Changed. This is a preview, so no email was sent." : ok ? "Changed, and we've emailed them about it." : "Changed, but the email telling them didn't send. Please let them know yourself.");
        } catch (err) {
          setNote(messageOf(err));
          setBusy(false);
        }
      }}>
        <p className="mb-3 text-sm text-muted">Everything of theirs moves with them. They sign in with the new email from now on, and the old one stops working. We email both addresses to tell them.</p>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input required type="email" aria-label={`New email for ${lead.name}`} placeholder="New email" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
          <button type="submit" disabled={busy} className={smallButton}>Change and email them</button>
        </div>
        {to.includes("@") && <Letter mail={moved(lead.level ?? "lead", lead.name, lead.email, to.trim().toLowerCase())} />}
        <Note live>{note || told}</Note>
      </form>
    </details>
  );
}

/** Changes what someone can open. It counts from their next click, with no need to sign in again. */
function LevelPick({ demo, lead, work, onChange }: { demo?: boolean; lead: Lead; work: string; onChange: (level: Level, to: Person) => void }) {
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  const [asking, setAsking] = useState<Level | null>(null);
  async function save(level: Level) {
    setAsking(null);
    setState("saving");
    try {
      const { to } = demo ? { to: me } : await send<{ to: Person }>({ do: "addLead", name: lead.name, email: lead.email, level });
      onChange(level, to);
      setState("saved");
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="w-full sm:w-auto">
      <select aria-label={`What ${lead.name} can open`} value={asking ?? lead.level ?? "lead"} disabled={state === "saving"} className={inputClass}
        onChange={(e) => {
          const level = e.target.value as Level;
          // Losing full access means losing their clients too, so check first.
          if (level !== "lead" && work) setAsking(level);
          else save(level);
        }}>
        {access.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      {asking && (
        <div role="status" className="mt-2 max-w-sm text-sm">
          <p>They won&apos;t see prices or clients any more. Their {work} will come to you.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className={smallButton} onClick={() => save(asking)}>Switch them</button>
            <button type="button" className={smallButton} onClick={() => setAsking(null)}>Keep full access</button>
          </div>
        </div>
      )}
      <span role="status" className="text-sm text-muted">{state === "failed" ? "That didn't save. Try again." : state === "saved" ? "Saved." : ""}</span>
    </div>
  );
}

function LeadForm({ demo, taken, onAdd }: { demo?: boolean; taken: string[]; onAdd: (lead: Lead) => void }) {
  const [level, setLevel] = useState<Level>("dj");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  return (
    <form className="mb-4" onSubmit={async (e) => {
      e.preventDefault();
      if (taken.includes(email.trim().toLowerCase())) return setNote("They're already on the list. Change what they can open below.");
      try {
        const lead = demo ? { name, email, level } : (await send<{ lead: Lead }>({ do: "addLead", name, email, level })).lead;
        onAdd(lead);
        setName("");
        setEmail("");
        setNote(`${lead.name} can sign in now. Their welcome email is ready below. Read it, then press Send it.`);
      } catch (err) {
        setNote(messageOf(err));
      }
    }}>
      <p className="mb-4 text-sm text-muted">They sign in with a code sent to their email. City leads and salespeople do the quotes, so they get full access. Everyone else only sees the Team Hub: no prices, quotes or agreements. Remove someone and they&apos;re locked out right away, their details are deleted, and their clients come to you.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input required aria-label="Their name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        <input required type="email" aria-label="Their email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        <select aria-label="What they can open" value={level} onChange={(e) => setLevel(e.target.value as Level)} className={inputClass}>
          {access.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <Button type="submit">Add</Button>
      </div>
      <Note live>{note}</Note>
    </form>
  );
}
