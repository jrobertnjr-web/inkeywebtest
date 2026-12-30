"use client";

import { useEffect, useState } from "react";
import { sheetRows } from "@/lib/agreements/core";
import { demoAll } from "./api";

export const EventSheet = ({ rows }: { rows: [string, string][] }) => (
  <div className="mx-auto max-w-2xl">
    <h1 className="font-display text-4xl">Event sheet</h1>
    <p className="mt-4 text-muted">For the DJ playing this event. Please keep the client&apos;s details private.</p>
    <dl className="mt-8 border-t border-border">
      {rows.map(([label, value]) => (
        <div key={label} className="border-b border-border py-4 sm:grid sm:grid-cols-[12rem_1fr]">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="break-words whitespace-pre-line">
            {label === "Client's phone" ? <a className="underline" href={`tel:${value.replace(/[^+\d]/g, "")}`}>{value}</a>
              : label === "Client's email" ? <a className="underline" href={`mailto:${value}`}>{value}</a> : value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

export function DemoEventSheet({ token }: { token: string }) {
  const [rows, setRows] = useState<[string, string][] | null>();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists after the page loads
  useEffect(() => { const a = demoAll().find((x) => x.sheet === token && x.status === "paid"); setRows(a ? sheetRows(a) : null); }, [token]);
  if (rows === undefined) return null;
  return rows ? <EventSheet rows={rows} /> : <p className="text-center text-lg text-muted">This event sheet isn&apos;t ready yet.</p>;
}
