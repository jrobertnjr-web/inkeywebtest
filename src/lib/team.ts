import { z } from "zod";
import type { Level } from "./quotes/pricing";

const line = (max: number) => z.string().trim().min(1).max(max);

/** What a DJ tells us about themselves. Only the first five ever go on the website, and only if they said yes. Never ask for tax or bank details here. */
export const profileSchema = z.object({
  djName: line(60),
  title: z.string().trim().max(60),
  city: line(80),
  music: line(300),
  bio: line(1200),
  gear: line(1000),
  shirt: line(20),
  website: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;
export type SavedProfile = Profile & { at: number };

// James's setup reminders. For DJs "after" means once they're approved. For trainees it means once James approves them to sell.
const dj = [
  ["contract", "DJ contract signed by both of you", "before"],
  ["w9", "W-9 received in QuickBooks", "before"],
  ["pay", "Zelle details checked by phone", "before"],
  ["details", "Their details and a photo received", "before"],
  ["insurance", "Insurance sorted for their events", "before"],
  ["website", "Website profile approved by you and live", "after"],
] as const;
const sales = [
  ["paperwork", "Paperwork and pay sorted with you", "before"],
  ["video", "Training video shared with their personal email", "before"],
  ["training", "Sales training finished", "before"],
  ["email", "inKey email set up (about $8.40 a month)", "after"],
  ["switch", "Sign-in moved to it with Change email", "after"],
  ["drive", "Added to the shared drive", "after"],
  ["requests", "Their city's website requests sent to them (ask Claude)", "after"],
] as const;
export const stepIds = ["contract", "w9", "pay", "details", "insurance", "website", "paperwork", "video", "training", "email", "switch", "drive", "requests"] as const;
export type StepId = (typeof stepIds)[number];
export type Step = { id: StepId; label: string; when: "before" | "after" };

const list = (rows: readonly (readonly [StepId, string, "before" | "after"])[]): Step[] => rows.map(([id, label, when]) => ({ id, label, when }));
/** City leads and salespeople already have full access, so nothing is left to remind James about. */
export const stepsFor = (level: Level): Step[] =>
  level === "dj" ? list(dj.filter((s) => s[2] === "before")) : level === "approved" ? list(dj) : level === "sales" ? list(sales) : [];

// The leaving checklist. James keeps it after someone's access is gone, until he's done with it.
const leaving = [
  ["clients", "Their open clients told who to contact now", ["lead"]],
  ["gigs", "Another DJ found for any events they were playing", ["approved", "lead"]],
  ["pay", "Last pay or commission settled", ["approved", "lead"]],
  ["requests", "Their city's website requests sent to someone else (ask Claude)", ["lead"]],
  ["email", "If they had an inKey email: mail and files saved, new mail sent to you", ["sales", "lead"]],
  ["drive", "Taken off the shared drive", ["approved", "sales", "lead"]],
  ["site", "Taken off the website, if they're on it (ask Claude)", ["approved", "lead"]],
  ["other", "Taken out of group chats and anything else they could open", ["dj", "approved", "sales", "lead"]],
] as const satisfies readonly (readonly [string, string, readonly Level[]])[];
export const leavingIds = ["clients", "gigs", "pay", "requests", "email", "drive", "site", "other"] as const;
export type LeavingId = (typeof leavingIds)[number];
/** What we keep about someone who left. `djs` is who they play as, to find events they were booked for. */
export type Leaver = { email: string; name: string; level: Level; at: number; done: LeavingId[]; djs: string[] };
export const leavingSteps = (level: Level) => leaving.filter((s) => (s[2] as readonly Level[]).includes(level)).map(([id, label]) => ({ id, label }));

/** Their work becomes James's, so client replies and updates reach him. `from` keeps who did it, for commission and the records. */
export const handOver = <T extends { by?: { email: string; name: string }; from?: string; left?: number }>(x: T, to: { email: string; name: string }): T => ({ ...x, by: to, from: x.from ?? x.by?.name, left: x.left ?? Date.now() });

export const profileText = (p: Profile) =>
  [`Please prepare this DJ's website profile for my OK. Add them to The DJs page, the quote tool and Find Your DJ.`, "", `DJ name: ${p.djName}`, `Title: ${p.title || "(suggest one)"}`, `City: ${p.city}`, `Music: ${p.music}`, `Bio: ${p.bio}`].join("\n");
