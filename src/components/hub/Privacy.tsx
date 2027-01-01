"use client";

import { useState } from "react";
import { messageOf, send } from "@/components/quotes/api";
import { Note } from "@/components/quotes/parts";
import { Button } from "@/components/ui/Button";
import { privacy } from "@/lib/privacy";
import { rich } from "./rich";
import { SignOut } from "./SignOut";

const list = "mt-3 max-w-3xl list-disc space-y-2 pl-5 marker:text-accent";

export function PrivacyNotice() {
  return (
    <>
      <h3 className="mt-8 text-lg font-medium">Your details</h3>
      <ul className={list}>{privacy.keep.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
      <h3 className="mt-8 text-lg font-medium">Our clients&apos; details</h3>
      <ul className={list}>{privacy.promise.map((t) => <li key={t}>{t}</li>)}</ul>
      <p className="mt-6 max-w-3xl text-sm text-muted">{privacy.limits}</p>
    </>
  );
}

/** Everyone but James reads this once before the Team Hub or quote tool opens. */
export function PrivacyGate({ demo }: { demo?: boolean }) {
  const [yes, setYes] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Before you start</h1>
        {!demo && <SignOut />}
      </div>
      <p className="mt-4 text-lg text-muted">Clients trust us with their biggest nights. Please read this and agree once. It takes a minute.</p>
      <PrivacyNotice />
      <form className="mt-8" onSubmit={async (e) => {
        e.preventDefault();
        if (demo) return setNote("This is a preview, so nothing was saved.");
        setBusy(true);
        try {
          await send({ do: "agree", version: privacy.version });
          location.reload();
        } catch (err) {
          setNote(messageOf(err));
          setBusy(false);
        }
      }}>
        <label className="flex cursor-pointer gap-3">
          <input type="checkbox" required checked={yes} onChange={(e) => setYes(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]" />
          <span>I&apos;ve read this, and I&apos;ll keep client details private.</span>
        </label>
        <div className="mt-6"><Button type="submit" disabled={busy}>Agree and continue</Button></div>
        <Note live>{note}</Note>
      </form>
    </div>
  );
}
