"use client";

import { useState } from "react";
import { messageOf } from "@/components/quotes/api";
import { Note, Panel } from "@/components/quotes/parts";
import { commissions, longDate, money, type TeamView } from "@/lib/agreements/core";
import { Sure } from "./Sure";
import type { TeamApi } from "./api";

/** James only: who closed each booking, and what they're owed. */
export function Commission({ list, rate, api, onList }: { list: TeamView[]; rate: number; api: TeamApi; onList: (all: TeamView[]) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const people = commissions(list, rate);
  const total = people.reduce((sum, p) => sum + Math.max(0, p.owed), 0);
  async function settle(name: string, amount: number) {
    setBusy(true);
    setNote("");
    try {
      onList(await api.settle(name, amount, rate));
      setNote(`Marked ${money(amount)} paid to ${name}.`);
    } catch (e) {
      setNote(messageOf(e));
    }
    setBusy(false);
  }
  return (
    <div className="mt-6 border-b border-border" data-testid="commission">
      <Panel title={`Commission (${total ? `${money(total)} to pay` : "nothing to pay"})`}>
        <p className="text-sm text-muted">Whoever closes a booking earns {rate}% of the final price once the client&apos;s first payment is in. Your own bookings don&apos;t count. Pay them yourself, then mark it here.</p>
        {people.map((p) => (
          <section key={p.name} className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg">{p.name}: {p.owed > 0 ? `you owe ${money(p.owed)}` : p.owed < 0 ? `${money(-p.owed)} comes off their next one` : "all paid"}</h3>
              {p.owed > 0 && <Sure label={`Mark ${money(p.owed)} paid`} disabled={busy} onSure={() => settle(p.name, p.owed)} />}
            </div>
            <ul className="mt-2 text-sm text-muted">
              {p.lines.map((l) => <li key={l.id}>{l.client}, {longDate(l.date)}: {money(l.earned)}{l.paid ? (l.paid === l.earned ? ", paid" : `, already paid ${money(l.paid)}`) : ""}</li>)}
            </ul>
          </section>
        ))}
        <Note live>{note}</Note>
      </Panel>
    </div>
  );
}
