"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { guiltyExamples, sampleVerdict, type Verdict } from "@/content/fun";
import { MeetYourDj, Track, useFunTool } from "./parts";

export function GuiltyPleasures() {
  const [song, setSong] = useState("");
  const [shared, setShared] = useState(false);
  const { result, busy, error, ask, answer } = useFunTool<{ verdict: Verdict }>();
  const verdict = result?.verdict ?? sampleVerdict;

  function submit(event: FormEvent) {
    event.preventDefault();
    setShared(false);
    ask({ tool: "guilty", song });
  }

  async function share() {
    const text = `My guilty pleasure is ${verdict.song.replace(" — ", " by ")}. The verdict: ${verdict.verdict}`;
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShared(true);
      }
    } catch {
      // They closed the share sheet. Nothing to do.
    }
  }

  return (
    <>
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">What&apos;s your guilty pleasure?</h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Name the song you only play with the windows up. We&apos;ll prove it belongs on a dance floor.
          </p>
          <form onSubmit={submit} className="mt-10 max-w-md">
            <label htmlFor="song" className="text-sm text-muted">
              The song
            </label>
            <input
              id="song"
              value={song}
              onChange={(event) => setSong(event.target.value)}
              required
              minLength={2}
              maxLength={100}
              autoComplete="off"
              className="mt-1 w-full border-b border-foreground/40 bg-transparent py-3 font-display text-2xl font-light text-foreground outline-none focus:border-foreground"
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 text-sm text-muted">
              <span>Too shy? Try</span>
              {guiltyExamples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setSong(example)}
                  className="min-h-11 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
                >
                  {example}
                </button>
              ))}
            </div>
            <Button type="submit" className="mt-6" disabled={busy}>
              {busy ? "The jury is dancing" : "Hear the verdict"}
            </Button>
            <p role="alert" className="mt-4 min-h-6 text-sm text-accent">
              {error}
            </p>
          </form>
        </div>

        <div
          ref={answer}
          aria-live="polite"
          aria-busy={busy}
          className={`scroll-mt-24 rounded-2xl bg-foreground p-7 text-[#14172b] shadow-[0_30px_80px_-20px_#000] transition-opacity duration-500 sm:p-10 ${busy ? "opacity-40" : ""}`}
        >
          <p className="text-[#4a4e66]">{result ? "Your song" : "A sample case"}</p>
          <p className="mt-1 text-lg">{verdict.song.replace(" — ", " by ")}</p>
          <h2 className="mt-6 font-display text-5xl leading-none text-[#232c65] sm:text-6xl">{verdict.verdict}</h2>
          <p className="mt-5 text-lg">{verdict.reason}</p>
          <h3 className="mt-9 border-t border-[#14172b]/20 pt-6 font-display text-xl">The set it belongs in</h3>
          <ol className="mt-3">
            {verdict.set.map((item, i) => {
              const guilty = i === verdict.guilty_index;
              return (
                <li
                  key={item.track}
                  className={`grid grid-cols-[1.75rem_1fr] py-2.5 ${guilty ? "-mx-4 rounded-2xl bg-[#232c65] px-4 text-white" : ""}`}
                >
                  <span className={`tabular-nums ${guilty ? "" : "text-[#4a4e66]"}`}>{i + 1}</span>
                  <span>
                    <Track name={item.track} className={guilty ? "[&_span]:text-white/75" : "[&_span]:text-[#4a4e66]"} />
                    <span className={`block text-sm ${guilty ? "text-white/85" : "text-[#4a4e66]"}`}>{item.note}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          {result && (
            <button
              type="button"
              onClick={share}
              className="mt-6 min-h-11 text-sm text-[#232c65] underline underline-offset-4 hover:text-[#0a68b3]"
            >
              {shared ? "Copied. Send it to someone who'd be shocked." : "Share the verdict"}
            </button>
          )}
        </div>
      </div>
      <MeetYourDj line="Our DJs have heard worse." />
    </>
  );
}
