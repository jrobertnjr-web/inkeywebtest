"use client";

import { ReactNode, useState } from "react";
import { smallButton } from "./parts";

export function Row({ title, detail, extra, remove, sure, onRemove, onOpen }: { sure?: string; title: string; detail: string; extra?: ReactNode; remove: string; onRemove: () => Promise<void>; onOpen?: () => void }) {
  const [state, setState] = useState<"" | "sure" | "failed">("");
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border py-3">
      <div className="min-w-0 grow"><p className="break-words">{title}</p><p className="break-words text-sm text-muted">{detail}</p></div>
      {extra}
      {onOpen && <button type="button" className={smallButton} onClick={onOpen}>Open</button>}
      <button type="button" className={smallButton} onClick={() => (state === "sure" ? onRemove().catch(() => setState("failed")) : setState("sure"))}>
        {state === "sure" ? `Tap again to ${remove.toLowerCase()}` : state === "failed" ? "Didn't work, try again" : remove}
      </button>
      {state === "sure" && sure && <p role="status" className="w-full text-sm text-accent">{sure}</p>}
    </div>
  );
}
