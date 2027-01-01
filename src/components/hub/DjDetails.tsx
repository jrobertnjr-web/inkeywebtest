"use client";

import { useState } from "react";
import { messageOf, send } from "@/components/quotes/api";
import { Field, Note, inputClass } from "@/components/quotes/parts";
import { Button } from "@/components/ui/Button";
import type { SavedProfile } from "@/lib/team";

/** DJs fill this in once and can change it any time. It goes to James, and nothing reaches the website by itself. */
export function DjDetails({ saved, demo }: { saved: SavedProfile | null; demo?: boolean }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(form: HTMLFormElement) {
    const f = new FormData(form);
    const text = (key: string) => String(f.get(key) ?? "");
    setBusy(true);
    try {
      if (!demo) await send({ do: "saveProfile", profile: { djName: text("djName"), title: text("title"), city: text("city"), music: text("music"), bio: text("bio"), gear: text("gear"), shirt: text("shirt"), website: f.get("website") === "on" } });
      setNote(demo ? "This is a preview, so nothing was saved." : "Saved. James can see it now.");
    } catch (e) {
      setNote(messageOf(e));
    }
    setBusy(false);
  }
  const area = `${inputClass} min-h-32`;
  return (
    <section id="your-details" aria-labelledby="your-details-title" className="scroll-mt-28">
      <h2 id="your-details-title" className="font-display text-3xl">Your details</h2>
      <p className="mt-3 max-w-2xl text-muted">Only you and James can see this. Never put tax or bank details here. Text James your photo and an emergency contact.</p>
      <form className="mt-7 max-w-3xl space-y-6" onSubmit={(e) => { e.preventDefault(); save(e.currentTarget); }}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="DJ name" name="djName" required maxLength={60} defaultValue={saved?.djName} />
          <Field label="Your title, if you have one" name="title" maxLength={60} placeholder="Like Music Sommelier" defaultValue={saved?.title} />
          <Field label="City" name="city" required maxLength={80} defaultValue={saved?.city} />
          <Field label="Shirt size" name="shirt" required maxLength={20} defaultValue={saved?.shirt} />
        </div>
        <Field label="Music you love to play" name="music" required maxLength={300} defaultValue={saved?.music} />
        <label className="block"><span className="mb-3 block text-sm font-medium">Short bio</span><textarea name="bio" required maxLength={1200} defaultValue={saved?.bio} className={area} /></label>
        <label className="block"><span className="mb-3 block text-sm font-medium">Your gear, including any extra you can bring</span><textarea name="gear" required maxLength={1000} defaultValue={saved?.gear} className={area} /></label>
        <label className="flex cursor-pointer gap-3">
          <input type="checkbox" name="website" defaultChecked={saved?.website} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]" />
          <span>inKey can use my DJ name, title, city, music, bio and photo on the website.</span>
        </label>
        <Button type="submit" disabled={busy}>{saved ? "Save changes" : "Send to James"}</Button>
        <Note live>{note}</Note>
      </form>
    </section>
  );
}
