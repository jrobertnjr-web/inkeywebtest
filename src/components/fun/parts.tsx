"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";

export function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm text-muted">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`min-h-11 rounded-full border px-4 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              value === option
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:border-primary"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Sends one request to the music tools, and keeps the last good answer on screen if it fails.
export function useFunTool<T>() {
  const [result, setResult] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const answer = useRef<HTMLDivElement>(null);

  // On a phone the answer sits below the buttons, so bring it into view.
  useEffect(() => {
    if (result && window.matchMedia("(max-width: 1023px)").matches) answer.current?.scrollIntoView();
  }, [result]);

  async function ask(payload: object) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/fun", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return { result, busy, error, ask, answer, reset: () => setResult(null) };
}

export function Track({ name, className = "" }: { name: string; className?: string }) {
  const [title, artist] = name.split(" — ");
  return (
    <span className={className}>
      {title}
      {artist && <span className="text-muted"> {artist}</span>}
    </span>
  );
}

export function MeetYourDj({ line }: { line: string }) {
  return (
    <div className="mt-16 flex flex-col items-center gap-6 border-t border-border pt-14 text-center sm:mt-24">
      <h2 className="font-display text-3xl sm:text-4xl">{line}</h2>
      <ButtonLink href="/#match">Meet Your DJ</ButtonLink>
    </div>
  );
}
