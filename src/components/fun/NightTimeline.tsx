"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { type Moment, type NightEvent, nightCrowds, nightEvents, nightSounds, sampleNights } from "@/content/fun";
import { Chips, MeetYourDj, Track, useFunTool } from "./parts";

export function NightTimeline() {
  const [event, setEvent] = useState<NightEvent>("Wedding");
  const [crowd, setCrowd] = useState<(typeof nightCrowds)[number]>(nightCrowds[0]);
  const [sound, setSound] = useState<(typeof nightSounds)[number]>(nightSounds[0]);
  const { result, busy, error, ask, answer, reset } = useFunTool<{ moments: Moment[] }>();
  const moments = result?.moments ?? sampleNights[event];

  return (
    <>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">First dance to last call.</h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Every great night has a shape. Three taps, and we&apos;ll sketch yours.
          </p>
          <div className="mt-10 flex flex-col gap-7">
            <Chips
              label="What's the night?"
              options={nightEvents}
              value={event}
              onChange={(next) => {
                setEvent(next);
                reset();
              }}
            />
            <Chips label="Who's on the floor?" options={nightCrowds} value={crowd} onChange={setCrowd} />
            <Chips label="What gets them moving?" options={nightSounds} value={sound} onChange={setSound} />
          </div>
          <Button className="mt-9" disabled={busy} onClick={() => ask({ tool: "night", event, crowd, sound })}>
            {busy ? "Digging through crates" : result ? "Play it again" : "Sketch my night"}
          </Button>
          <p role="alert" className="mt-4 min-h-6 text-sm text-accent">
            {error}
          </p>
        </div>

        <div ref={answer} aria-live="polite" aria-busy={busy} className="scroll-mt-24">
          <h2 className="font-display text-2xl">{result ? "Your night" : `A sample ${event.toLowerCase()}`}</h2>
          <ol className={`mt-8 transition-opacity duration-500 ${busy ? "opacity-30" : ""}`}>
            {moments.map((moment, i) => (
              <li key={moment.name} className="group/m grid grid-cols-[4.5rem_1fr] sm:grid-cols-[7rem_1fr]">
                <span className="font-display text-2xl font-light tabular-nums leading-8 text-accent sm:text-4xl sm:leading-9">
                  {moment.time}
                </span>
                <div className="relative border-l border-border pb-11 pl-6 group-last/m:pb-0 sm:pl-9">
                  {/* The dots brighten as the night builds. */}
                  <span
                    aria-hidden
                    className="absolute -left-[5px] top-3 h-[9px] w-[9px] rounded-full bg-foreground"
                    style={{ boxShadow: `0 0 ${i * 7}px ${i * 2}px rgba(159,180,216,${0.12 * i})` }}
                  />
                  <h3 className="font-display text-xl sm:text-2xl">{moment.name}</h3>
                  <p className="mt-1 text-muted">{moment.sound}</p>
                  <ul className="mt-3 space-y-1">
                    {moment.tracks.map((track) => (
                      <li key={track}>
                        <Track name={track} />
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <MeetYourDj line="Want to hear it live?" />
    </>
  );
}
