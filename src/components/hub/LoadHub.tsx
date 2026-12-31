"use client";

import { useState } from "react";
import { messageOf, send } from "@/components/quotes/api";
import { Note, Panel, inputClass } from "@/components/quotes/parts";

/** Owner only. Replaces the whole guide from a private file, as often as needed. */
export function LoadHub({ open }: { open: boolean }) {
  const [note, setNote] = useState("");
  async function load(file?: File) {
    if (!file) return;
    setNote("Loading…");
    try {
      await send({ do: "hub", hub: JSON.parse(await file.text()) });
      location.reload();
    } catch (e) {
      setNote(e instanceof SyntaxError ? "That isn't the Team Hub file." : messageOf(e));
    }
  }
  return (
    <div className="mt-20 border-b border-border">
      <Panel title="Update this page" open={open}>
        <p className="mb-5 max-w-2xl text-sm text-muted">Only you can see this. Pick the Team Hub file and it replaces everything above for the whole team.</p>
        <input type="file" accept="application/json,.json" aria-label="Team Hub file" onChange={(e) => load(e.target.files?.[0])} className={`${inputClass} max-w-md`} />
        <Note live>{note}</Note>
      </Panel>
    </div>
  );
}
