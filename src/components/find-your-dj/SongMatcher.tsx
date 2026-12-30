"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { byArtist, djFor, exampleMatches, exampleSongs, soundIds, sounds, type SongMatch, type SoundId } from "@/content/match";
import { teamMembers } from "@/content/placeholders";

// Opens on a finished introduction, so the page never reads as a bare form.
export function SongMatcher() {
  const [song, setSong] = useState("");
  const [result, setResult] = useState<SongMatch | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  // On a phone the introduction sits below the song, so bring it into view.
  useEffect(() => {
    if (result && window.matchMedia("(max-width: 1023px)").matches) card.current?.scrollIntoView();
  }, [result]);

  function show(match: SongMatch) {
    setMessage(null);
    setPicking(false);
    setResult(match);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setPicking(false);
    try {
      const res = await fetch("/api/find-your-dj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ song }),
      });
      const data = await res.json();
      if (data.match) show(data.match);
      else {
        setMessage(data.error);
        setPicking(Boolean(data.pickSound));
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  function pick(sound: SoundId) {
    show({ song: song.trim(), sound, next: sounds[sound].next });
  }

  const match = result ?? exampleMatches[exampleSongs[0]];
  const dj = djFor(match.sound);
  // Every city with a DJ of its own gets a mention, since the best musical fit may live elsewhere.
  const elsewhere = teamMembers.filter((member) => member.city !== dj.city);
  const otherCity = elsewhere[0]?.city;
  const localDjs = elsewhere.filter((member) => member.city === otherCity).map((member) => member.role.split(" — ")[0]);
  const locals = new Intl.ListFormat("en", { type: "conjunction" }).format(localDjs);

  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">Name a song you love.</h1>
        <p className="mt-5 max-w-md text-lg text-muted">
          The one you turn up every single time. We&apos;ll introduce you to the DJ who knows what to play next.
        </p>
        <form onSubmit={submit} className="mt-10 max-w-md">
          <label htmlFor="song" className="text-sm text-muted">
            Your song
          </label>
          <input
            id="song"
            value={song}
            onChange={(event) => {
              setSong(event.target.value);
              setPicking(false);
              setMessage(null);
            }}
            required
            minLength={2}
            maxLength={100}
            autoComplete="off"
            className="mt-1 w-full border-b border-foreground/40 bg-transparent py-3 font-display text-2xl font-light text-foreground outline-none focus:border-foreground"
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-5 text-sm text-muted">
            <span>Too many to choose? Try</span>
            {exampleSongs.map((title) => (
              <button
                key={title}
                type="button"
                onClick={() => {
                  setSong(title);
                  show(exampleMatches[title]);
                }}
                className="min-h-11 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                {title}
              </button>
            ))}
          </div>
          <Button type="submit" className="mt-6" disabled={busy}>
            {busy ? "Listening" : "Meet My DJ"}
          </Button>
          <div role="status" className="mt-6 min-h-6">
            {message && <p className="text-accent">{message}</p>}
            {picking && (
              <div className="mt-4 flex flex-wrap gap-2">
                {soundIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => pick(id)}
                    className="min-h-11 rounded-full border border-border px-4 text-sm transition-colors hover:border-primary"
                  >
                    {sounds[id].label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>

      <div
        ref={card}
        aria-live="polite"
        aria-busy={busy}
        className={`scroll-mt-24 rounded-2xl bg-foreground p-6 text-[#14172b] shadow-[0_30px_80px_-20px_#000] transition-opacity duration-500 sm:p-9 ${busy ? "opacity-40" : ""}`}
      >
        <p className="text-[#4a4e66]">{result ? "You love" : "Say you love"}</p>
        <p className="mt-1 font-display text-xl sm:text-2xl">{byArtist(match.song)}</p>
        {match.reason && <p className="mt-2 text-[#4a4e66]">{match.reason}</p>}

        <div className="mt-7 grid gap-6 border-t border-[#14172b]/20 pt-7 sm:grid-cols-[190px_1fr]">
          <div className="relative aspect-square overflow-hidden rounded-2xl sm:aspect-[4/5]">
            <Image src={dj.photo} alt={dj.name} fill sizes="(min-width: 640px) 190px, 90vw" className="object-cover object-[50%_20%]" />
          </div>
          <div>
            <p className="text-[#4a4e66]">Your DJ</p>
            <h2 className="mt-1 font-display text-4xl leading-tight text-[#232c65]">{dj.name}</h2>
            <p className="mt-1 text-[#4a4e66]">{dj.title}</p>
            <p className="mt-4">{sounds[match.sound].why}</p>
            <p className="mt-3 text-sm text-[#4a4e66]">
              Based in {dj.city}, and happy to travel.
              {otherCity && ` Party in ${otherCity}? ${locals} ${localDjs.length > 1 ? "are" : "is"} already there.`}
            </p>
          </div>
        </div>

        <h3 className="mt-7 border-t border-[#14172b]/20 pt-6 text-[#4a4e66]">What could come on next</h3>
        <ol className="mt-2">
          {match.next.map((track) => {
            const [title, artist] = track.split(" — ");
            return (
              <li key={track} className="py-1.5">
                {title} <span className="text-[#4a4e66]">{artist}</span>
              </li>
            );
          })}
        </ol>
        <Link
          href={`/contact?dj=${encodeURIComponent(dj.name)}${result ? `&song=${encodeURIComponent(match.song)}` : ""}#booking-form`}
          className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-[#232c65] px-6 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#18204e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a68b3] sm:w-auto"
        >
          Say hi to {dj.name}
        </Link>
      </div>
    </div>
  );
}
