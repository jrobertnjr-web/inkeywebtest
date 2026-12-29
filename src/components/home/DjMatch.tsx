"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { matchQuestions, rankDjs } from "@/content/match";
import { pricing } from "@/content/placeholders";

const button =
  "inline-flex min-h-12 items-center justify-center rounded-sm border border-[#232c65] px-6 text-xs font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a68b3]";
const textLink =
  "min-h-11 text-sm text-[#232c65] underline underline-offset-4 hover:text-[#0a68b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a68b3]";

export function DjMatch() {
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = answers.length;
  const question = matchQuestions[step];

  // Move focus to each new question, but never on first load.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step]);

  function go(next: number[]) {
    moved.current = true;
    setAnswers(next);
  }

  const [dj, runnerUp] = rankDjs(answers);

  return (
    <div
      id="match"
      className="flex min-h-[500px] w-full scroll-mt-28 flex-col rounded-2xl bg-foreground p-6 text-[#14172b] shadow-[0_30px_80px_-20px_#000] sm:p-9"
    >
      {question ? (
        <>
          <div className="mb-6 flex gap-1.5" aria-hidden>
            {matchQuestions.map((q, i) => (
              <span key={q.question} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-[#0a68b3]" : "bg-[#14172b]/15"}`} />
            ))}
          </div>
          <h2 ref={heading} tabIndex={-1} className="font-display text-2xl leading-tight outline-none sm:text-[2rem]">
            {question.question}
          </h2>
          <p className="mt-2 text-[#4a4e66]">{question.aside}</p>
          <div className="mt-6 grid gap-2.5">
            {question.options.map((option, i) => (
              <button
                key={option.label}
                type="button"
                onClick={() => go([...answers, i])}
                className="min-h-14 rounded-2xl border border-[#14172b]/20 bg-white px-5 py-3 text-left transition-colors hover:border-[#232c65] hover:bg-[#232c65] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a68b3]"
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="mt-auto flex min-h-11 items-end justify-between pt-5 text-sm text-[#4a4e66]">
            <span>
              Question {step + 1} of {matchQuestions.length}
            </span>
            {step > 0 && (
              <button type="button" className={textLink} onClick={() => go(answers.slice(0, -1))}>
                Back
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-[170px_1fr]">
            <div className="relative aspect-square overflow-hidden rounded-2xl sm:aspect-[4/5]">
              <Image src={dj.photo} alt={dj.name} fill sizes="(min-width: 640px) 170px, 90vw" className="object-cover object-[50%_20%]" />
            </div>
            <div>
              <p className="text-[#4a4e66]">Meet your DJ</p>
              <h2 ref={heading} tabIndex={-1} className="mt-1 font-display text-3xl leading-tight outline-none sm:text-4xl">
                {dj.name}
              </h2>
              <p className="mt-1 text-[#4a4e66]">{dj.title}</p>
              <p className="mt-4 border-t border-[#14172b]/15 pt-4">{dj.why}</p>
              <p className="mt-3 text-[#4a4e66]">
                You&apos;d also get along with {runnerUp.name}, our {runnerUp.title}.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/contact?dj=${encodeURIComponent(dj.name)}&match=${answers.join("-")}#booking-form`}
              className={`${button} bg-[#232c65] text-white hover:bg-[#18204e]`}
            >
              Say hi to {dj.name}
            </Link>
            <button type="button" onClick={() => go([])} className={`${button} text-[#232c65] hover:bg-[#232c65]/10`}>
              Play again
            </button>
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 pt-5 text-sm text-[#4a4e66]">
            <p className="py-2.5">{pricing.quiet}</p>
            <Link href="/vibe-recommender" className={`${textLink} inline-flex items-center`}>
              Preview your playlist
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
