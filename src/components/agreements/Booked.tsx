"use client";

import { FormEvent, useState } from "react";
import { Choices, Note, inputClass, smallButton } from "@/components/quotes/parts";
import { Button } from "@/components/ui/Button";
import { homes, num } from "@/lib/quotes/pricing";
import { addDays, longDate, money, playing, received, reviewDay, today, type TeamView } from "@/lib/agreements/core";
import { DayCheck, useBusy } from "./DayCheck";
import type { TeamApi } from "./api";

type Act = Parameters<TeamApi["act"]>[0];
type Props = { a: TeamView; owner: boolean; api: TeamApi; busy: boolean; press: (body: Act, done: string) => Promise<void> };

/** What can still change after a booking is final. */
export function Booked(props: Props) {
  const { a, owner, busy, press } = props;
  const ahead = a.date >= today() && !a.canceledAt;
  const asks = !a.canceledAt && !a.reviewAsked && a.date >= addDays(today(), -14);
  return (
    <div className="mt-5 border-t border-border pt-2">
      {ahead && <Swap {...props} />}
      {owner && <Refund {...props} />}
      {asks && (
        <p className="pt-3 text-sm text-muted">
          {a.noReview ? "No review request will be sent." : `We'll email ${a.client} a review request on or just after ${longDate(reviewDay(a))}.`}{" "}
          <button type="button" disabled={busy} className="text-foreground underline underline-offset-4" onClick={() => press({ do: "review", id: a.id, skip: !a.noReview }, a.noReview ? "The review request is back on." : "Okay, no review request for this one.")}>{a.noReview ? "Send one after all" : "Don't send it"}</button>
        </p>
      )}
    </div>
  );
}

function Swap({ a, owner, api, busy, press }: Props) {
  const now = playing(a);
  const others = Object.keys(homes).filter((dj) => dj !== now);
  const [pick, setPick] = useState("");
  const dj = others.includes(pick) ? pick : others[0];
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const day = useBusy(api, dj, open ? a.date : "");
  const taken = Array.isArray(day) && day.length > 0;
  const [okDj, setOkDj] = useState("");
  const both = okDj === dj;
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer py-3 text-sm">{now} can&apos;t make it</summary>
      <form className="space-y-4 pb-5" onSubmit={async (e: FormEvent) => { e.preventDefault(); await press({ do: "swap", id: a.id, dj, agreed: true, both }, `${dj} is playing now. Nobody was emailed, so send ${dj} the event sheet.`); setAgreed(false); }}>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
          {!owner && <li>Call James.</li>}
          <li>Find a DJ who&apos;s free and fits the client&apos;s music.</li>
          <li>Ask the client by text or email. They can say yes, or take a full refund.</li>
        </ol>
        <Choices legend="Who can play instead?" name={`swap-${a.id}`} options={others.map((x) => [x, x] as const)} value={dj} onChange={setPick} />
        <DayCheck warnOnly busy={day} dj={dj} date={a.date} />
        {taken && <Tick checked={both} onChange={(on) => setOkDj(on ? dj : "")}>I checked, and {dj} can do both.</Tick>}
        <Tick checked={agreed} onChange={setAgreed}>{a.client} said yes to {dj} in writing.</Tick>
        <Button type="submit" disabled={busy || !agreed || (taken && !both)}>Change the DJ</Button>
      </form>
    </details>
  );
}

function Refund({ a, busy, press }: Props) {
  const [amount, setAmount] = useState(a.refund ? String(a.refund.amount) : "");
  const [canceled, setCanceled] = useState(!!a.canceledAt);
  return (
    <details>
      <summary className="cursor-pointer py-3 text-sm">Refund or cancel</summary>
      <form className="space-y-4 pb-5" onSubmit={(e: FormEvent) => {
        e.preventDefault();
        press({ do: "refund", id: a.id, amount: Math.round(num(amount) * 100) / 100, canceled }, canceled ? "Saved. The date is free again. Mark it Not booked in HubSpot, and tell the client and the DJ." : "Saved.");
      }}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Total refunded so far</span>
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="$0" className={inputClass} />
        </label>
        <Tick checked={canceled} onChange={setCanceled}>The event is canceled.</Tick>
        <Note>They&apos;ve paid {money(received(a))}. This only keeps a record, so send the money back yourself. Any commission on it comes off that person&apos;s next one.</Note>
        <button type="submit" disabled={busy} className={smallButton}>Save</button>
      </form>
    </details>
  );
}

const Tick = ({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: React.ReactNode }) => (
  <label className="flex cursor-pointer gap-3 text-sm">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 flex-none accent-[#9fb4d8]" />
    <span>{children}</span>
  </label>
);
