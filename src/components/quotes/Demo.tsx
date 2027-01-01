"use client";

import { makeCard, withNewSettings } from "@/lib/quotes/pricing";
import { sampleSetup } from "@/lib/quotes/sample";
import { QuoteTool } from "./QuoteTool";

const setup = withNewSettings(sampleSetup);

/** The owner's side with made-up numbers. Nothing here is saved or sent. */
export function Demo() {
  return (
    <>
      <p className="mb-8 rounded-sm border border-accent/50 px-4 py-3 text-sm">
        <strong>Preview with made-up numbers.</strong>{" "}
        These aren&apos;t inKey prices, and nothing you change here is saved. This is James&apos;s side. Press “See what leads see” for theirs.
      </p>
      <QuoteTool
        demo
        published={{ card: makeCard(setup, {}, false), at: 0 }}
        owner={{ setup, values: {}, prefs: { showLow: false, auto: false }, leads: [{ name: "Example city lead", email: "lead@example.com" }, { name: "Example new DJ", email: "dj@example.com", level: "dj" }, { name: "Example approved DJ", email: "approved@example.com", level: "approved" }, { name: "Example trainee", email: "sales@example.com", level: "sales" }],
          steps: { "dj@example.com": ["w9", "details"], "approved@example.com": ["contract", "w9", "pay", "details", "insurance"], "sales@example.com": ["paperwork", "video", "training"] },
          progress: { "dj@example.com": { done: 5, total: 9, last: Date.UTC(2027, 0, 3, 18) }, "sales@example.com": { done: 0, total: 11, last: 0 } }, agreed: { "dj@example.com": { version: "", at: Date.UTC(2027, 0, 2, 18) } }, welcomed: { "dj@example.com": { level: "dj", at: Date.UTC(2027, 0, 2, 17) } },
          profiles: { "approved@example.com": { djName: "DJ Example", title: "Groove Keeper", city: "Austin", music: "Soul, funk and house", bio: "A made-up DJ for this preview.", gear: "Controller, two speakers, a spare laptop", shirt: "L", website: true, at: 0 } } }}
      />
    </>
  );
}
