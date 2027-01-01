"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { messageOf, send } from "@/components/quotes/api";
import { tickKey, type Ticks } from "@/lib/hub";

/** Ticks are saved with the person's sign-in. Without `ticks` (a preview, or James looking at someone else's view) they only last until a reload. */
export function useTicks(section: string, ticks?: Ticks) {
  const router = useRouter();
  const [now, setNow] = useState(ticks ?? {});
  const [error, setError] = useState("");
  async function toggle(item: string) {
    const key = tickKey(section, item);
    const done = !now[key];
    const set = (on: boolean) => setNow((all) => ({ ...all, [key]: on ? 1 : 0 }));
    set(done);
    setError("");
    if (!ticks) return;
    try {
      await send({ do: "tick", key, done });
      router.refresh();
    } catch (e) {
      set(!done);
      setError(`That didn't save. ${messageOf(e)}`);
    }
  }
  return { isDone: (item: string) => !!now[tickKey(section, item)], toggle, error };
}
