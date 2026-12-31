"use client";

import { useEffect, useState } from "react";
import { rich } from "./rich";

/** Ticks are kept in this browser only. They're a personal reminder, not a record. */
export function Checklist({ id, items }: { id: string; items: string[] }) {
  const key = `inkey-hub:${id}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the server can't read this browser's ticks
      if (Array.isArray(saved)) setDone(saved);
    } catch {}
  }, [key]);
  function toggle(item: string) {
    const next = done.includes(item) ? done.filter((x) => x !== item) : [...done, item];
    setDone(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return (
    <ul className="border-b border-border">
      {items.map((item) => (
        <li key={item} className="border-t border-border">
          <label className="flex cursor-pointer gap-4 py-4">
            <input type="checkbox" checked={done.includes(item)} onChange={() => toggle(item)} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]" />
            <span className={done.includes(item) ? "text-muted" : ""}>{rich(item)}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
