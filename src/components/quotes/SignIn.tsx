"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { messageOf, send } from "./api";
import { inputClass } from "./parts";

export function SignIn({ title = "Team quotes" }: { title?: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!sent) {
        await send({ do: "code", email });
        setSent(true);
      } else {
        await send({ do: "verify", email, code });
        location.reload();
        return;
      }
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mt-4 text-muted">
        {sent ? `If ${email} is the email James added for you, a 6-digit code is on its way. Check spam if you don't see it. Used a different email? Start again.` : "Use the email James added for you, and we'll send it a sign-in code. No password needed."}
      </p>
      <label className="mt-8 block">
        <span className="mb-2 block text-sm">{sent ? "Code" : "Email"}</span>
        {sent ? (
          <input key="code" autoFocus required inputMode="numeric" autoComplete="one-time-code" pattern="\s*\d{6}\s*" title="The 6 digits from the email" value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} />
        ) : (
          <input key="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        )}
      </label>
      <p role="alert" className="mt-3 min-h-6 text-sm text-red-300">{error}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? "One moment" : sent ? "Sign in" : "Email me a code"}</Button>
        {sent && (
          <Button type="button" variant="secondary" onClick={() => { setSent(false); setCode(""); setError(""); }}>
            Start again
          </Button>
        )}
      </div>
    </form>
  );
}
