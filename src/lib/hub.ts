import { z } from "zod";
import { levels, type Level } from "./quotes/pricing";

// What the Team Hub page shows. This repo is public, so the real words live in the private store:
// James loads them from a file on the page. Only made-up sample text belongs in this repo.
const text = z.string().trim().min(1).max(1200);
const link = z.string().max(500).regex(/^(\/(?!\/)|https:\/\/)/, "Links start with / or https://");

// Who sees a part. Leads and James always see everything, so ["lead"] hides a part from training levels.
const audience = z.array(z.enum(levels)).min(1).optional();

const block = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("video"), title: text, detail: text, href: link }),
  z.object({ kind: z.literal("checklist"), items: z.array(text).max(20) }),
  z.object({ kind: z.literal("list"), title: text.optional(), items: z.array(text).max(30) }),
  z.object({ kind: z.literal("note"), text }),
  // track: each step gets its own tick, like a checklist, unless it's James's to do. For onboarding, not for guides people look things up in.
  z.object({ kind: z.literal("steps"), track: z.boolean().optional(), items: z.array(z.object({ title: text, who: text.optional(), body: z.array(text).max(12) })).max(20) }),
  z.object({ kind: z.literal("table"), title: text.optional(), head: z.array(text).min(2).max(3), rows: z.array(z.array(text).min(2).max(3)).max(30) }),
  z.object({ kind: z.literal("say"), title: text.optional(), items: z.array(z.object({ hear: text, say: text, tip: text.optional() })).max(20) }),
  z.object({ kind: z.literal("links"), items: z.array(z.object({ title: text, body: text, href: link })).max(20) }),
]).and(z.object({ for: audience }));

export const hubSchema = z.object({
  updated: z.iso.date(),
  sections: z.array(z.object({ id: z.string().regex(/^[a-z][a-z-]{1,40}$/), title: text, for: audience, intro: text.optional(), blocks: z.array(block).max(12) })).min(1).max(12),
});
export type Hub = z.infer<typeof hubSchema>;
export type HubBlock = z.infer<typeof block>;

/** A training level only gets sections marked for it, minus any block marked for someone else. An unmarked section stays with leads. */
export function hubFor(hub: Hub, role: "owner" | Level): Hub {
  if (role === "owner" || role === "lead") return hub;
  const sections = hub.sections
    .filter((s) => s.for?.includes(role))
    .map((s) => ({ ...s, blocks: s.blocks.filter((b) => !b.for || b.for.includes(role)) }))
    .filter((s) => s.blocks.length > 0);
  return { ...hub, sections };
}

/** When someone ticked each thing, by tickKey. Kept with their sign-in, so it's the same on any phone or computer. */
export type Ticks = Record<string, number>;
/** The words are part of the key: if James rewrites a step, it needs doing again. */
export const tickKey = (section: string, item: string) => `${section}:${item}`;
/** A step only James can do isn't theirs to tick. */
export const theirs = (step: { who?: string }) => step.who !== "James";
/** Everything this person can tick, in page order. */
export const tickable = (hub: Hub) =>
  hub.sections.flatMap((s) => s.blocks.flatMap((b) => (b.kind === "checklist" ? b.items : b.kind === "steps" && b.track ? b.items.filter(theirs).map((i) => i.title) : []).map((item) => ({ section: s.id, title: s.title, key: tickKey(s.id, item) }))));
/** How far one person is. Ticks for words that have changed since don't count. */
export type Progress = { done: number; total: number; last: number };
export function progressOf(hub: Hub, role: Level, ticks: Ticks): Progress {
  const all = tickable(hubFor(hub, role));
  const done = all.filter((x) => ticks[x.key]);
  return { done: done.length, total: all.length, last: Math.max(0, ...done.map((x) => ticks[x.key])) };
}

/** Shown on previews, which have no private store. */
export const sampleHub: Hub = {
  updated: "2026-12-31",
  sections: [
    { id: "start-here", title: "Start here", for: ["dj", "approved", "sales"], intro: "Sample text. The real page shows the team's own guide.", blocks: [{ kind: "checklist", items: ["A first thing to do", "A second thing to do"] }] },
    { id: "onboarding", title: "New DJ onboarding", for: ["dj"], blocks: [{ kind: "steps", track: true, items: [{ title: "First onboarding step", body: ["What to do."] }, { title: "Second onboarding step", body: ["What to do next."] }] }] },
    { id: "a-guide", title: "A sales guide", for: ["sales"], blocks: [{ kind: "steps", items: [{ title: "First step", who: "You", body: ["What to do, with **the button to press** in bold."] }] }, { kind: "say", items: [{ hear: "A client question", say: "A friendly answer." }] }] },
    { id: "forms", title: "Forms", blocks: [{ kind: "links", items: [{ title: "Quote tool", body: "Build and save a quote.", href: "/leads" }] }] },
  ],
};
