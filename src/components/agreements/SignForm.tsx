"use client";

import { FormEvent, ReactNode, useState } from "react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/quotes/parts";
import { messageOf } from "@/components/quotes/api";

/** Type your name, tick the box, sign. Used by the client and by James. */
export function SignForm({ consent, button, onSign, children }: { consent: string; button: string; onSign: (name: string) => Promise<void>; children?: ReactNode }) {
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSign(name.trim());
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  }
  return (
    <form onSubmit={submit}>
      {children}
      <label className="mt-5 block">
        <span className="mb-2 block text-sm font-medium">Type your full name to sign</span>
        <input required minLength={2} maxLength={200} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} italic`} />
      </label>
      <label className="mt-4 flex cursor-pointer gap-3">
        <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 flex-none accent-[#9fb4d8]" />
        <span className="text-sm">{consent}</span>
      </label>
      <div className="mt-5"><Button type="submit" disabled={busy}>{busy ? "One moment" : button}</Button></div>
      <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>
    </form>
  );
}
