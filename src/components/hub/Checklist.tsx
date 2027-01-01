"use client";

import type { Ticks } from "@/lib/hub";
import { rich } from "./rich";
import { useTicks } from "./useTicks";

export const tickClass = "mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]";

export function Checklist({ id, items, ticks }: { id: string; items: string[]; ticks?: Ticks }) {
  const { isDone, toggle, error } = useTicks(id, ticks);
  return (
    <div>
      <ul className="border-b border-border">
        {items.map((item) => (
          <li key={item} className="border-t border-border">
            <label className="flex cursor-pointer gap-4 py-4">
              <input type="checkbox" checked={isDone(item)} onChange={() => toggle(item)} className={tickClass} />
              <span className={isDone(item) ? "text-muted" : ""}>{rich(item)}</span>
            </label>
          </li>
        ))}
      </ul>
      <p role="alert" className="text-sm text-red-300">{error}</p>
    </div>
  );
}
