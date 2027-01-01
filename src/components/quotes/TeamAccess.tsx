"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Lead, Level } from "@/lib/quotes/pricing";
import { profileText, stepsFor, type SavedProfile, type StepId } from "@/lib/team";
import { Row } from "./Row";
import { messageOf, send } from "./api";
import { Note, Panel, inputClass, smallButton } from "./parts";

const access = [
  ["dj", "New DJ: onboarding only"],
  ["approved", "Approved DJ: Team Hub only"],
  ["sales", "Sales trainee: Team Hub only"],
  ["lead", "City lead or sales: full access"],
] as const satisfies readonly (readonly [Level, string])[];

type Steps = Record<string, StepId[]>;
const left = (lead: Lead, steps: Steps) => stepsFor(lead.level ?? "lead").filter((s) => !steps[lead.email]?.includes(s.id)).length;

/** James's reminder at the top of the page, until everyone's setup is finished. */
export function SetupLeft({ people, steps }: { people: Lead[]; steps: Steps }) {
  const open = people.map((lead) => [lead.name, left(lead, steps)] as const).filter((x) => x[1]);
  if (!open.length) return null;
  return <p className="mb-8 rounded-sm border border-accent/50 px-4 py-3 text-sm"><strong>Setup steps left:</strong> {open.map(([name, n]) => `${name} (${n})`).join(", ")}. See Team access below the quote.</p>;
}

export function TeamAccess({ people, onChange, profiles: firstProfiles, steps, onSteps, demo }: {
  people: Lead[]; onChange: (update: (all: Lead[]) => Lead[]) => void; profiles: Record<string, SavedProfile>; steps: Steps; onSteps: (update: (all: Steps) => Steps) => void; demo?: boolean;
}) {
  const [profiles, onProfiles] = useState(firstProfiles);
  return (
    <Panel title={`Team access (${people.length})`}>
      <LeadForm demo={demo} taken={people.map((x) => x.email)} onAdd={(lead) => onChange((all) => [...all.filter((x) => x.email !== lead.email), lead])} />
      {people.map((lead) => (
        <div key={lead.email}>
          <Row title={lead.name} detail={lead.email} remove="Remove"
            extra={<LevelPick demo={demo} lead={lead} onChange={(level) => onChange((all) => all.map((x) => (x.email === lead.email ? { ...x, level } : x)))} />}
            onRemove={async () => { if (!demo) await send({ do: "removeLead", email: lead.email }); onChange((all) => all.filter((x) => x.email !== lead.email)); }} />
          <ChangeEmail demo={demo} lead={lead} taken={people.map((x) => x.email)} onChange={(to) => {
            onSteps((all) => ({ ...all, [to]: all[lead.email] ?? [] }));
            onProfiles((all) => (all[lead.email] ? { ...all, [to]: all[lead.email] } : all));
            onChange((all) => all.map((x) => (x.email === lead.email ? { ...x, email: to } : x)));
          }} />
          <Setup lead={lead} profile={profiles[lead.email]} done={steps[lead.email] ?? []} demo={demo} onDone={(done) => onSteps((all) => ({ ...all, [lead.email]: done }))} />
        </div>
      ))}
    </Panel>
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
          {level === "dj" ? "All done? Switch them to Approved DJ." : level === "sales" ? "All done? Switch them to full access." : ""}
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

/** Their quotes, agreements and checklist move with them. The old email can't sign in after this. */
function ChangeEmail({ demo, lead, taken, onChange }: { demo?: boolean; lead: Lead; taken: string[]; onChange: (to: string) => void }) {
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details className="border-b border-border pl-4">
      <summary className="cursor-pointer py-3 text-sm">Change email</summary>
      <form className="pb-5" onSubmit={async (e) => {
        e.preventDefault();
        const email = to.trim().toLowerCase();
        if (taken.includes(email)) return setNote("That email is already on the list.");
        setBusy(true);
        setNote("Moving everything over…");
        try {
          if (!demo) await send({ do: "changeEmail", email: lead.email, to: email });
          onChange(email);
        } catch (err) {
          setNote(messageOf(err));
          setBusy(false);
        }
      }}>
        <p className="mb-3 text-sm text-muted">Everything of theirs moves with them. They sign in with the new email from now on, and the old one stops working.</p>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input required type="email" aria-label={`New email for ${lead.name}`} placeholder="New email" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
          <button type="submit" disabled={busy} className={smallButton}>Change email</button>
        </div>
        <Note live>{note}</Note>
      </form>
    </details>
  );
}

/** Changes what someone can open. It counts from their next click, with no need to sign in again. */
function LevelPick({ demo, lead, onChange }: { demo?: boolean; lead: Lead; onChange: (level: Level) => void }) {
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  return (
    <div className="w-full sm:w-auto">
      <select aria-label={`What ${lead.name} can open`} value={lead.level ?? "lead"} disabled={state === "saving"} className={inputClass}
        onChange={async (e) => {
          const level = e.target.value as Level;
          setState("saving");
          try {
            if (!demo) await send({ do: "addLead", name: lead.name, email: lead.email, level });
            onChange(level);
            setState("saved");
          } catch {
            setState("failed");
          }
        }}>
        {access.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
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
        setNote(`${lead.name} can sign in now. Send them inkeydjcollective.com/leads.`);
      } catch (err) {
        setNote(messageOf(err));
      }
    }}>
      <p className="mb-4 text-sm text-muted">They sign in with a code sent to their email. City leads and salespeople do the quotes, so they get full access. Everyone else only sees the Team Hub: no prices, quotes or agreements. Remove someone and they&apos;re locked out right away, and their details are deleted.</p>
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
