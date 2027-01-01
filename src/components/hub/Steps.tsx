"use client";

import { theirs, type HubBlock, type Ticks } from "@/lib/hub";
import { tickClass } from "./Checklist";
import { rich } from "./rich";
import { useTicks } from "./useTicks";

type Items = Extract<HubBlock, { kind: "steps" }>["items"];

/** Steps that open one at a time. With `track`, each one can be ticked off when it's finished. */
export function Steps({ id, items, track, ticks }: { id: string; items: Items; track?: boolean; ticks?: Ticks }) {
  const { isDone, toggle, error } = useTicks(id, ticks);
  return (
    <div>
      <ol className="border-b border-border">
        {items.map((s, i) => {
          const own = track && theirs(s);
          const done = own && isDone(s.title);
          return (
            <li key={s.title} className="border-t border-border">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="w-6 flex-none text-xl font-light tabular-nums text-accent">{done ? <span role="img" aria-label={`Step ${i + 1}, done`}>✓</span> : i + 1}</span>
                  <span className={`grow text-lg ${done ? "text-muted" : ""}`}>{s.title}</span>
                  {s.who && <span className="flex-none text-sm text-muted">{s.who}</span>}
                  <span aria-hidden className="flex-none text-xl text-muted transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <div className="max-w-3xl pb-6 pl-10">
                  <ul className="list-disc space-y-2 pl-4 marker:text-accent">{s.body.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
                  {own && (
                    <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
                      <input type="checkbox" checked={!!done} onChange={() => toggle(s.title)} className={tickClass} />
                      <span>I&apos;ve done this step</span>
                    </label>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      <p role="alert" className="text-sm text-red-300">{error}</p>
    </div>
  );
}
