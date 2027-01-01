"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { djOptions } from "@/content/placeholders";

type Status = "idle" | "submitting" | "success" | "error";

const inputClass =
  "rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none focus:border-primary";

/** The email after an event links here with the DJ already picked. */
export function ReviewForm({ dj = "" }: { dj?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) {
      setStatus("error");
      setError("Pick a star rating.");
      return;
    }
    setStatus("submitting");
    setError(null);
    const data = new FormData(event.currentTarget);
    const payload = {
      name: data.get("name"),
      email: data.get("email"),
      eventType: data.get("eventType"),
      eventDate: data.get("eventDate"),
      dj: data.get("dj"),
      rating,
      review: data.get("review"),
      publishOk: data.get("publishOk") === "on",
    };
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(json.error ?? "Something went wrong. Please try again.");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <p className="rounded-2xl border border-border bg-surface p-6 text-foreground">
        Thank you. Your review went straight to the inKey inbox, and we read every one. We&apos;ll only share it on the site if you checked the box.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl bg-surface p-6 sm:p-8"
    >
      <fieldset>
        <legend className="text-sm text-muted">Your rating</legend>
        <div
          className="mt-2 flex gap-2"
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              className={`text-3xl leading-none transition-colors ${n <= rating ? "text-accent" : "text-border hover:text-muted"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-muted">
          Name
          <input
            name="name"
            required
            autoComplete="name"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-muted">
          Email (never shown)
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
          />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm text-muted">
          Event type
          <input
            name="eventType"
            placeholder="Wedding, corporate..."
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-muted">
          Event date
          <input name="eventDate" type="date" className={inputClass} />
        </label>
        <label className="flex flex-col gap-2 text-sm text-muted">
          Your DJ
          <select
            name="dj"
            defaultValue={djOptions.includes(dj) ? dj : ""}
            className={`${inputClass} bg-background`}
          >
            <option value="">Not sure</option>
            {djOptions
              .filter((o) => o !== "No preference")
              .map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm text-muted">
        How was the night?
        <textarea
          name="review"
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          className={inputClass}
        />
      </label>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input
          name="publishOk"
          type="checkbox"
          className="mt-1 h-4 w-4 accent-[#0a68b3]"
        />
        It&apos;s OK to share my review and first name on the inKey website.
      </label>
      {status === "error" && error && (
        <p className="text-sm text-red-400">{error}</p>
      )}
      <Button
        type="submit"
        disabled={status === "submitting"}
        className="self-start"
      >
        {status === "submitting" ? "Sending..." : "Send Review"}
      </Button>
    </form>
  );
}
