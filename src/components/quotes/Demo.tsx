"use client";

import { makeCard } from "@/lib/quotes/pricing";
import { sampleSetup } from "@/lib/quotes/sample";
import { QuoteTool } from "./QuoteTool";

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
        published={{ card: makeCard(sampleSetup, {}, false), at: 0 }}
        owner={{ setup: sampleSetup, values: {}, prefs: { showLow: false, auto: false }, quotes: [], leads: [{ name: "Example lead", email: "lead@example.com" }] }}
      />
    </>
  );
}
