"use client";

import { useEffect, useState } from "react";
import { busyText, longDate, type Busy } from "@/lib/agreements/core";
import type { TeamApi } from "./api";

/** Is this DJ already taken that day? null while we don't know yet. */
export function useBusy(api: TeamApi, dj: string, date: string): Busy[] | null | "failed" {
  const key = /^20\d\d-\d\d-\d\d$/.test(date) ? `${dj} ${date}` : "";
  const [found, setFound] = useState<{ key: string; busy: Busy[] | "failed" }>({ key: "", busy: [] });
  useEffect(() => {
    if (!key) return;
    let on = true;
    api.busy(dj, date).then((busy) => on && setFound({ key, busy }), () => on && setFound({ key, busy: "failed" }));
    return () => { on = false; };
  }, [api, key, dj, date]);
  return key && found.key === key ? found.busy : null;
}

export function DayCheck({ busy, dj, date, warnOnly }: { busy: ReturnType<typeof useBusy>; dj: string; date: string; warnOnly?: boolean }) {
  if (!busy || (warnOnly && (busy === "failed" || !busy.length))) return null;
  if (busy === "failed") return <p role="status" className="text-sm text-muted">We couldn&apos;t check {dj}&apos;s day. Ask them if they&apos;re free.</p>;
  if (!busy.length) return <p role="status" className="text-sm text-muted">Nothing here for {dj} on {longDate(date)}. Still ask if they&apos;re free, since this only knows about agreements sent from this tool.</p>;
  return (
    <div role="status" data-testid="busy" className="rounded-sm bg-[#f2cf7a] px-4 py-3 text-sm text-[#1d1500]">
      <p><strong>{dj} already has {busy.length === 1 ? "an event" : `${busy.length} events`} on {longDate(date)}.</strong></p>
      <ul>{busy.map((b, i) => <li key={i}>{busyText(b)}</li>)}</ul>
      <p>Check with them first, or pick another DJ.</p>
    </div>
  );
}
