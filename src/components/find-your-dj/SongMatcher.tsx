"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { byArtist, djsFor, exampleMatches, exampleSongs, soundIds, sounds, type SongMatch, type SoundId } from "@/content/match";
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
  const djs = djsFor(match.sound);
  const shared = djs.length > 1;
  // With one match, mention who lives in the other city. With two, each city speaks for itself.
  const away = teamMembers.filter((member) => member.city !== djs[0].city);
  const awayCity = away[0]?.city;
  const locals = away.filter((member) => member.city === awayCity).map((member) => member.role.split(" — ")[0]);
  const localNames = new Intl.ListFormat("en", { type: "conjunction" }).format(locals);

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

        <p className="mt-7 border-t border-[#14172b]/20 pt-6 text-[#4a4e66]">
          {shared ? "Two DJs know this one. Say hi to either." : "Your DJ"}
        </p>
        {djs.map((dj) => (
          <div
            key={dj.name}
            className={`mt-5 grid gap-5 ${shared ? "grid-cols-[104px_1fr] sm:grid-cols-[150px_1fr]" : "sm:grid-cols-[190px_1fr] sm:gap-6"}`}
          >
            <div className={`relative overflow-hidden rounded-2xl ${shared ? "aspect-[4/5] self-start" : "aspect-square sm:aspect-[4/5]"}`}>
              <Image
                src={dj.photo}
                alt={dj.name}
                fill
                sizes={shared ? "150px" : "(min-width: 640px) 190px, 90vw"}
                className="object-cover object-[50%_20%]"
              />
            </div>
            <div>
              <h2 className={`font-display leading-tight text-[#232c65] ${shared ? "text-2xl sm:text-3xl" : "text-4xl"}`}>{dj.name}</h2>
              <p className="mt-1 text-[#4a4e66]">{dj.title}</p>
              <p className="mt-3">{dj.why}</p>
              <p className="mt-3 text-sm text-[#4a4e66]">
                Based in {dj.city}, and happy to travel.
                {!shared && awayCity && ` Party in ${awayCity}? ${localNames} ${locals.length > 1 ? "are" : "is"} already there.`}
              </p>
              <Link
                href={`/contact?dj=${encodeURIComponent(dj.name)}${result ? `&song=${encodeURIComponent(match.song)}` : ""}#booking-form`}
                className="mt-5 inline-flex min-h-12 items-center justify-center rounded-sm bg-[#232c65] px-5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#18204e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a68b3]"
              >
                <span>
                  Say hi<span className={shared ? "sr-only sm:not-sr-only" : ""}> to {dj.name}</span>
                </span>
              </Link>
            </div>
          </div>
        ))}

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
      </div>
    </div>
  );
}
