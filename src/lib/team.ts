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

/** When someone agreed to the privacy page, and which version of it. */
export type Agreed = { version: string; at: number };

/** The last welcome email someone got. A new level means a new one. */
export type Welcomed = { level: Level; at: number };

const code = "Sign in with the email address this came to. We'll send you a 6-digit code, so there's no password to remember.";
/** Full access covers two jobs, so James picks which one the email names. */
export const leadRoles = ["City lead", "Salesperson"] as const;
export type LeadRole = (typeof leadRoles)[number];
/** What each welcome email says. James reads it before it goes. Nothing about pay or terms here: those are in their own agreement. */
export function welcome(level: Level, name: string, as: LeadRole = "City lead"): { role: string; subject: string; lines: string[]; button: [label: string, path: string] } {
  const hi = `Hi ${name.trim().split(/\s+/)[0] === "DJ" ? name.trim() : name.trim().split(/\s+/)[0]},`;
  const end = ["Questions? Just reply to this email.", "Glad you're with us,\nJames and the inKey team"];
  const hub: [string, string] = ["Open the Team Hub", "/leads/hub"];
  switch (level) {
    case "dj":
      return { role: "New DJ", subject: "Congratulations, you're joining inKey", button: hub, lines: [
        hi, "Congratulations! You've been accepted to inKey DJ Collective as a New DJ. We liked what we heard.",
        "First up is onboarding. You'll get to know the inKey feel, then take care of your contract, tax form and pay setup. Once that's done, James approves you for events.",
        "Take it in one sitting or a few. Your progress is saved, so you can stop and pick up where you left off.", code,
        "Please don't email or text us tax or bank details. The Team Hub shows you the safe way to send them.", ...end] };
    case "approved":
      return { role: "Approved DJ", subject: "Congratulations, you're an approved inKey DJ", button: hub, lines: [
        hi, "Congratulations! You're now an Approved DJ with inKey DJ Collective. Your setup is done, and you're ready for events.",
        "Here's how it works: when a client asks for you, or your sound is the right fit, we'll send you a short note asking if you're free. Once the client books, you'll get an event sheet with everything you need.",
        "Your DJ guide is in the Team Hub. Keep your details there up to date too, so we send you the right events.", code, ...end] };
    case "sales":
      return { role: "Sales trainee", subject: "Congratulations, you're joining inKey", button: hub, lines: [
        hi, "Congratulations! You've been accepted to inKey DJ Collective as a Sales trainee. You'll be the first voice a lot of our clients hear.",
        "Start with your training in the Team Hub. It covers how inKey feels, the first call with a client, and how a booking works from hello to booked.",
        "Take it in one sitting or a few. Your progress is saved, so you can stop and pick up where you left off.", code,
        "When you're ready, tell James. Once you're approved to sell, you'll get your inKey email and the quote tool.", ...end] };
    case "lead":
      return { role: as, subject: `Congratulations, you're an inKey ${as === "City lead" ? as : as.toLowerCase()}`, button: ["Open the quote tool", "/leads"], lines: [
        hi, `Congratulations! You've been accepted as a ${as} with inKey DJ Collective. You can now quote and book events.`,
        "The quote tool is open to you. Build a quote, send the agreement and follow each booking in one place. Everyone you work with is your client, from the first hello to the DJ's event sheet.",
        "The Team Hub has every step, plus what to check with James first. Keep it open for your first few calls.", code, ...end] };
  }
}
