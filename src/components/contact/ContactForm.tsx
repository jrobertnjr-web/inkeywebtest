"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { budgetRanges, djOptions, siteConfig } from "@/content/placeholders";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm({
  defaultDj = "",
  defaultEventType,
  defaultLocation,
  defaultNotes,
}: {
  defaultDj?: string;
  defaultEventType?: string;
  defaultLocation?: string;
  defaultNotes?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const mountedAt = useRef(0);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    // An untouched select whose placeholder is disabled (Budget range) is left out of
    // FormData entirely, so send "" for anything missing instead of null.
    const value = (key: string) => formData.get(key) ?? "";
    const payload = {
      name: value("name"),
      email: value("email"),
      eventDate: value("eventDate"),
      eventType: value("eventType"),
      location: value("location"),
      guestCount: value("guestCount"),
      preferredDj: value("preferredDj"),
      budget: value("budget"),
      musicNotes: value("musicNotes"),
      message: value("message"),
      website: value("website"),
      elapsedMs: Date.now() - mountedAt.current,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage("Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold">Request received. Check your inbox.</h2>
        <p className="mt-3 text-muted">
          We just emailed you a confirmation from <span className="text-foreground">noreply@inkeydjcollective.com</span>.
          Don&apos;t see it in a few minutes? Check your spam or promotions folder.
        </p>
        <h3 className="mt-6 text-sm font-semibold uppercase tracking-widest text-accent">What happens next</h3>
        <ol className="mt-3 space-y-2 text-foreground">
          <li>1. Within 24 hours, your DJ emails you personally to set up your free consultation.</li>
          <li>2. You pick the format: Zoom, Google Meet, FaceTime, a phone call, or in person.</li>
          <li>3. After you talk, you get a custom quote built around your event.</li>
        </ol>
        <p className="mt-6 text-sm text-muted">
          Need us sooner? Call or text{" "}
          <a href={siteConfig.phoneHref} className="text-foreground underline underline-offset-4">
            {siteConfig.phone}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-2xl bg-surface p-6 sm:p-8">
      {/* Honeypot: hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Event date" name="eventDate" type="date" />
        <Field label="Event type" name="eventType" placeholder="Wedding, corporate, birthday..." defaultValue={defaultEventType} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Venue or city" name="location" placeholder="e.g. Laguna Gloria, Austin" defaultValue={defaultLocation} />
        <Field label="Guest count" name="guestCount" type="number" placeholder="e.g. 150" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Preferred DJ" name="preferredDj" options={djOptions} defaultValue={defaultDj || djOptions[0]} />
        <Select label="Budget range" name="budget" options={budgetRanges} placeholder="Choose a range" />
      </div>
      <label className="flex flex-col gap-2 text-sm text-muted">
        Must-plays, do-not-plays, or a Spotify playlist link (optional)
        <textarea
          name="musicNotes"
          defaultValue={defaultNotes}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Our first-dance song, or a Spotify playlist link"
          className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none focus:border-primary"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm text-muted">
        Tell us about your event
        <textarea
          name="message"
          required
          rows={5}
          maxLength={2000}
          className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none focus:border-primary"
        />
      </label>

      {status === "error" && errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}

      <Button type="submit" disabled={status === "submitting"} className="self-start">
        {status === "submitting" ? "Sending..." : "Request My Consultation"}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  placeholder,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-muted">
      {label}
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none focus:border-primary"
      />
    </label>
  );
}

function Select({
  label,
  name,
  options,
  defaultValue = "",
  placeholder,
}: {
  label: string;
  name: string;
  options: readonly string[];
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-muted">
      {label}
      <select
        name={name}
        defaultValue={defaultValue}
        className="rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
