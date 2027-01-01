"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Note, inputClass } from "@/components/quotes/parts";
import { messageOf } from "@/components/quotes/api";
import { addHours, checkDetails, clientView, create, defaultExpiry, isLate, longDate, money, split, today, type Details, type TeamView } from "@/lib/agreements/core";
import { eventNames, num, usd, type Client, type Gig } from "@/lib/quotes/pricing";
import { AgreementDoc } from "./AgreementDoc";
import { DayCheck, useBusy } from "./DayCheck";
import type { TeamApi } from "./api";

type Props = {
  gig: Gig; quote: number; low: number | null; upgrades: string[]; client: Client; owner: boolean; api: TeamApi;
  onSent: (a: TeamView, note: string) => void; onBack: () => void;
};

/** The quote fills in everything it knows. Fill in the rest, check the finished agreement, then send it. */
export function NewAgreement({ gig, quote, low, upgrades, client, owner, api, onSent, onBack }: Props) {
  const [d, setD] = useState({
    client: gig.client, email: client.email, phone: client.phone, address: "", date: client.date, start: "", end: "",
    location: client.venue, notes: "", total: String(Math.round(quote)), expires: defaultExpiry(client.date, today()),
  });
  const busyDay = useBusy(api, gig.dj, d.date);
  const taken = Array.isArray(busyDay) && busyDay.length > 0;
  // Saying a DJ can do both only counts for that day.
  const [okDay, setOkDay] = useState("");
  const both = okDay === d.date;
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof d) => (e: { target: { value: string } }) => setD((x) => ({ ...x, [key]: e.target.value }));
  const total = Math.round(num(d.total) * 100) / 100;
  const details: Details = { ...d, total };

  function check(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      checkDetails(details);
      if (!owner && total > quote) throw new Error("The total can't be more than the quote.");
      if (!owner && total < (low ?? quote)) throw new Error(low === null ? "Check with James before going below the quote." : `That's below ${usd(low)}, the lowest price. Check with James.`);
    } catch (e) {
      return setError(messageOf(e));
    }
    setChecking(true);
    scrollTo(0, 0);
  }
  async function send() {
    setBusy(true);
    setError("");
    try {
      const { agreement, warning } = await api.create({ details, gig, shown: quote, upgrades, both });
      onSent(agreement, warning ?? `Sent to ${agreement.email}.`);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  if (checking) {
    const preview = create({ ids: { id: "", token: "", sheet: "" }, details, event: { type: gig.type, dj: gig.dj, hours: gig.hours, upgrades }, quoted: quote, by: { email: "", name: "" } });
    return (
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-3xl">Check it, then send it</h2>
        <p className="mt-3 text-muted">This is what {d.client} will read and sign. It goes to {d.email}.</p>
        <div className="my-6"><AgreementDoc a={clientView(preview)} /></div>
        <div className="sticky bottom-0 -mx-6 border-t border-border bg-[#11152f] px-6 py-4">
          {taken && (
            <label className="mb-4 flex cursor-pointer gap-3 text-sm">
              <input type="checkbox" checked={both} onChange={(e) => setOkDay(e.target.checked ? d.date : "")} className="h-5 w-5 flex-none accent-[#9fb4d8]" />
              <span>{gig.dj} already has an event that day. I checked, and they can do both.</span>
            </label>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={send} disabled={busy || (taken && !both)}>{busy ? "Sending" : "Send to client"}</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => { setChecking(false); scrollTo(0, 0); }}>Change something</Button>
          </div>
          <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  const known = /^\d{4}-\d\d-\d\d$/.test(d.date) && total > 0;
  const parts = known ? split(total, d.date) : null;
  return (
    <form onSubmit={check} className="mx-auto max-w-3xl">
      <h2 className="font-display text-3xl">New agreement</h2>
      <p className="mt-3 text-muted">{eventNames[gig.type]}, {gig.hours} hours with {gig.dj}{upgrades.length ? `, plus ${upgrades.join(", ")}` : ""}. The terms are already in place, so just fill in these details.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Field label="Client's full name" required maxLength={200} autoComplete="off" value={d.client} onChange={set("client")} />
        <Field label="Client's email" type="email" required maxLength={200} autoComplete="off" value={d.email} onChange={set("email")} />
        <Field label="Client's phone" type="tel" required maxLength={40} autoComplete="off" value={d.phone} onChange={set("phone")} />
        <Field label="Client's address" required maxLength={300} autoComplete="off" value={d.address} onChange={set("address")} />
        <Field label="Event date" type="date" required min={today()} className="scheme-dark" value={d.date}
          onChange={(e) => { const date = e.target.value; setD((x) => ({ ...x, date, expires: defaultExpiry(date, today()) })); }} />
        <Field label="Event location" note="Venue name and address." required maxLength={300} autoComplete="off" value={d.location} onChange={set("location")} />
        <Field label="Start time" type="time" required className="scheme-dark" value={d.start}
          onChange={(e) => { const start = e.target.value; setD((x) => ({ ...x, start, end: addHours(start, gig.hours) })); }} />
        <Field label="End time" note={`Fills in from the ${gig.hours} hours in the quote.`} type="time" required className="scheme-dark" value={d.end} onChange={set("end")} />
        <Field label="Total price" before="$" inputMode="decimal" required value={d.total} onChange={set("total")}
          note={parts ? (isLate(d.date, today()) ? `The event is within 14 days, so all ${money(total)} is due at signing.` : `Retainer ${money(parts.retainer)} at signing. Balance ${money(parts.balance)} by ${longDate(parts.balanceDue)}.`) : "The retainer and balance work themselves out."} />
        <Field label="Client has to sign by" type="date" required min={today()} max={d.date || undefined} className="scheme-dark" value={d.expires} onChange={set("expires")} />
      </div>
      <div className="mt-6"><DayCheck busy={busyDay} dj={gig.dj} date={d.date} /></div>
      <label className="mt-6 block">
        <span className="mb-3 block text-sm font-medium">Music and event notes for the DJ (optional)</span>
        <textarea rows={4} maxLength={2000} value={d.notes} onChange={set("notes")} className={inputClass} />
        <span className="mt-2 block text-sm text-muted">Only the team and the DJ see these. They aren&apos;t part of the agreement.</span>
      </label>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit">Check the agreement</Button>
        <Button type="button" variant="secondary" onClick={onBack}>Back to the quote</Button>
      </div>
      <Note live>{error}</Note>
    </form>
  );
}
