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

/** Full access covers two jobs, so James picks which one the email names. */
export const leadRoles = ["City lead", "Salesperson"] as const;
export type LeadRole = (typeof leadRoles)[number];
/** What each welcome email says, with **bold**. James reads it before it goes. Nothing about pay or terms here: those are in their own agreement. */
export function welcome(level: Level, name: string, as: LeadRole = "City lead"): { role: string; subject: string; lines: string[]; button: [label: string, path: string] } {
  const words = name.trim().split(/\s+/);
  const hi = `${words[0] === "DJ" ? name.trim() : words[0]},`;
  const signIn = "Sign in with this email address. We'll send you a 6-digit code, so there's no password to remember.";
  const end = "Welcome to the collective,\n**DJ Musiek**\nMusic Experience Architect, inKey DJ Collective";
  const hub: [string, string] = ["Open the Team Hub", "/leads/hub"];
  switch (level) {
    case "dj":
      return { role: "New DJ", subject: "You're in. Welcome to inKey 🎧", button: hub, lines: [
        hi, "We listened. We nodded. Then we turned it up.",
        "Congratulations, you've been accepted to inKey DJ Collective as a **New DJ**.",
        "Think of onboarding as your soundcheck. Get the inKey feel, then take care of your contract, tax form and pay setup. Once the levels are right, I'll approve you for events.",
        "**Your next track:** onboarding is cued up in your Team Hub. Play it straight through or take a break between songs. It saves your place.",
        signIn, "One house rule: never email or text us tax or bank details. The Team Hub shows you the safe way.", end] };
    case "approved":
      return { role: "Approved DJ", subject: "You're officially inKey 🎧", button: hub, lines: [
        hi, "We listened. We nodded. Somebody may have danced in the kitchen.",
        "You're in. As of today, you're an **Approved DJ** with inKey DJ Collective.",
        "You know that moment when the right song drops and the whole room yells \"Ooh, that's my song!\"? That's our whole job, and now it's yours too.",
        "**Your next track:** the DJ guide is cued up in your Team Hub.", signIn,
        "When an event fits your sound, we'll reach out and ask if you're free. Keep your headphones close.", end] };
    case "sales":
      return { role: "Sales trainee", subject: "You're in. Welcome to inKey 🎧", button: hub, lines: [
        hi, "Some people hear a phone ring. You hear the start of a party. We like that.",
        "Congratulations, you've been accepted to inKey DJ Collective as a **Sales trainee**.",
        "Before you meet our clients, come meet us. You'll learn how inKey feels, how a great first call goes, and how a hello turns into a full dance floor.",
        "**Your next track:** your training is cued up in the Team Hub. Play it straight through or take a break between songs. It saves your place.",
        signIn, "When you're ready for the live set, tell me. Once I approve you to sell, you'll get your inKey email and the quote tool.", end] };
    case "lead":
      return { role: as, subject: "You're officially inKey. Let's fill some dance floors.", button: ["Open the quote tool", "/leads"], lines: [
        hi, "Every great party starts before the first song. It starts with someone who picks up the phone and gets it.",
        as === "City lead" ? "That's you. You're now a **City lead** with inKey DJ Collective." : "That's you. You're now a **Salesperson** on the inKey sales team.",
        "You listen for what the client really wants, match them with the right DJ, and get the date locked in. We'll handle the bass.",
        "**Your next track:** your quote tool is open and ready.", signIn,
        "Stuck on something? Call me. I like talking about this stuff.", end] };
  }
}
