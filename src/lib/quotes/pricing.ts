// Quote maths for the leads' tool. This repo is public: no real prices, pay or costs belong here.
// The owner's numbers live in the database and only reach the owner's own page.
import type { Progress } from "@/lib/hub";
import type { Agreed, Leaver, SavedProfile, StepId, Welcomed } from "@/lib/team";
import { teamMembers } from "@/content/placeholders";

export type EventType = "wedding" | "corp" | "party";
export type Gear = "dj" | "inkey" | "rent";
export type Photo = "share" | "pay" | "none";
/** [key, label, starting number, where it came from, unit] */
export type CostRow = [string, string, number, string, ("%" | "n")?];
export type Setup = { costs: CostRow[]; ups: [string, string][]; parts: string[]; notes: Record<string, string> };
export type Costs = Record<string, number>;
/** Finished prices: everything a lead ever receives. t holds [quote, lowest?] for each half hour from 2 to 10. */
export type Card = { start: number; incl: number; showLow: boolean; t: Record<string, number[][]>; ups: [string, string, number][] };
export type Gig = {
  type: EventType;
  city: string;
  dj: string;
  hours: number;
  gear: Gear;
  travel: string;
  rent: string;
  photo: Photo;
  ups: Record<string, boolean>;
  budget: string;
  client: string;
};
export type Client = { email: string; phone: string; date: string; venue: string; guests: string; heardFrom: string };
export const newClient = (): Client => ({ email: "", phone: "", date: "", venue: "", guests: "", heardFrom: "" });
export const heardFromOptions = ["Referral or word of mouth", "Saw us at an event", "Google", "Instagram", "TikTok", "Facebook", "Twitch", "Venue or planner", "Other"] as const;
export type Price = { quote: number; low: number | null };
export type FullPrice = Price & { low: number; even: number; at: number; keep: number; parts: number[] };
/** Quotes saved before leads could save them have no `by`: those are James's. */
export type SavedQuote = { id: string; name: string; at: number; gig: Gig; quote: number; low: number | null; client?: Client; by?: { email: string; name: string }; /** Who made it, if they've left and it's James's now. */ from?: string; left?: number };
/** "lead" is a city lead or salesperson, who can quote and see prices. "dj" (onboarding), "approved" (shown as inKey DJ: ready for events) and "sales" (a trainee) only get their part of the Team Hub. No level means "lead": that's everyone added before levels. */
export const levels = ["dj", "approved", "sales", "lead"] as const;
export type Level = (typeof levels)[number];
export type Lead = { email: string; name: string; level?: Level };
export type Prefs = { showLow: boolean; auto: boolean };
export type OwnerData = { setup: Setup | null; values: Costs; prefs: Prefs; leads: Lead[]; profiles?: Record<string, SavedProfile>; steps?: Record<string, StepId[]>; leavers?: Leaver[]; progress?: Record<string, Progress>; agreed?: Record<string, Agreed>; welcomed?: Record<string, Welcomed> };
export type Published = { card: Card; at: number };

export const homes: Record<string, string> = Object.fromEntries(teamMembers.map((dj) => [dj.role.split(" — ")[0], dj.city]));
export const defaultHours: Record<EventType, number> = { wedding: 5, corp: 4, party: 3 };
export const newGig = (): Gig => ({
  type: "wedding", city: "Austin", dj: "DJ Musiek", hours: 5, gear: "dj", travel: "", rent: "", photo: "share", ups: {}, budget: "", client: "",
});

export const num = (value: unknown) => {
  const n = parseFloat(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
export const usd = (n: number) => `${n < 0 ? "-" : ""}$${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
const roundUp = (n: number, step: number) => Math.ceil(n / step - 1e-9) * step;

export const isAway = (gig: Gig) => gig.city !== homes[gig.dj];
/** Adds settings that came after the owner's starting numbers were loaded. They change nothing until the owner fills them in. */
export function withNewSettings(setup: Setup): Setup {
  const costs = [...setup.costs];
  const add = (after: string, row: CostRow) => {
    if (!costs.some((c) => c[0] === row[0])) costs.splice(costs.findIndex((c) => c[0] === after) + 1, 0, row);
  };
  add("room", ["roomS", "Room to negotiate, private parties", costs.find((c) => c[0] === "room")?.[2] ?? 0, "Starts the same as corporate", "%"]);
  add("share", ["content", "Content creator, every event", 0, "Added to every price"]);
  const parts = setup.parts.length === 9 ? [setup.parts[0], "Content", ...setup.parts.slice(1)] : setup.parts;
  return { ...setup, costs, parts };
}

export const allCosts = (setup: Setup, values: Costs): Costs => ({
  ...Object.fromEntries(setup.costs.map((c) => [c[0], c[2]])),
  ...values,
});

/** Travel, rental and gear that go with this event, city and DJ. */
export function withDefaults(gig: Gig, c: Costs): Gig {
  const away = isAway(gig);
  return {
    ...gig,
    travel: String((gig.type === "party" ? c.travS : c.trav) + (away ? c.away : 0)),
    rent: String(c.rent),
    gear: away ? "rent" : "dj",
  };
}

export function fullPrice(gig: Gig, c: Costs, ups: Setup["ups"], budget = 0): FullPrice {
  const small = gig.type === "party";
  const pct = (c.comm + c.card + c.res) / 100;
  const dj = (gig.gear === "dj" ? c.rateOwn : c.rateIn) * gig.hours + (small ? c.setupS : c.setup);
  const photo = gig.ups.pv ? 0 : gig.photo === "pay" ? c.photo : gig.photo === "share" ? (c.photo * c.share) / 100 : 0;
  const gear = gig.gear === "rent" ? num(gig.rent) : gig.gear === "inkey" ? (small ? c.wearS : c.wear) : 0;
  const travel = num(gig.travel);
  const plan = small ? c.planS : c.plan;
  const month = (c.month + (gig.gear === "inkey" ? c.ins : 0)) / Math.max(c.gigs, 0.1);
  let upPrice = 0;
  let upCost = 0;
  for (const [key] of ups) {
    if (!gig.ups[key]) continue;
    upPrice += c[`p_${key}`];
    upCost += key === "pv" ? c.photo : c[`c_${key}`];
  }
  const fixed = dj + c.content + photo + gear + travel + plan + c.flat;
  const target = roundUp((fixed + month) / Math.max(1 - pct - c.goal / 100, 0.05), 25);
  let low = target;
  let quote = roundUp(target * (1 + (small ? c.roomS : c.room) / 100), 50);
  if (gig.type === "wedding") {
    low = Math.max(target, c.start);
    quote = Math.max(low, c.start + Math.max(0, gig.hours - c.incl) * c.extra);
  }
  low += upPrice;
  quote += upPrice;
  const at = budget || quote;
  return {
    quote,
    low,
    even: roundUp((fixed + month + upCost) / Math.max(1 - pct, 0.05), 1),
    at,
    keep: at * (1 - pct) - fixed - month - upCost,
    parts: [dj, c.content, photo, gear, travel, plan, upCost, (at * c.comm) / 100, (at * (c.card + c.res)) / 100 + c.flat, month],
  };
}

const cardKey = (type: string, away: boolean, pv: boolean) => `${type}${away ? 1 : 0}${pv ? 1 : 0}`;

/** Turns the owner's costs into finished prices. Lowest prices are left out entirely unless they're switched on. */
export function makeCard(setup: Setup, values: Costs, showLow: boolean): Card {
  const c = allCosts(setup, values);
  const t: Card["t"] = {};
  for (const type of ["wedding", "corp", "party"] as const)
    for (const away of [false, true])
      for (const pv of [false, true]) {
        const gig: Gig = {
          ...newGig(),
          type,
          photo: type === "party" ? "none" : "share",
          gear: away ? "rent" : "dj",
          travel: String((type === "party" ? c.travS : c.trav) + (away ? c.away : 0)),
          rent: String(c.rent),
          ups: { pv },
        };
        const upgrade = pv ? c.p_pv : 0;
        const rows: number[][] = [];
        for (let hours = 2; hours <= 10; hours += 0.5) {
          const p = fullPrice({ ...gig, hours }, c, setup.ups);
          rows.push(showLow ? [p.quote - upgrade, p.low - upgrade] : [p.quote - upgrade]);
        }
        t[cardKey(type, away, pv)] = rows;
      }
  return { start: c.start, incl: c.incl, showLow, t, ups: setup.ups.map(([key, label]) => [key, label, c[`p_${key}`]]) };
}

export const cardIsSound = (card: Card) =>
  [card.start, card.incl, ...Object.values(card.t).flat(2), ...card.ups.map((u) => u[2])].every((n) => Number.isFinite(n) && n > 0);

export const extras = (gig: Gig, ups: Card["ups"]) => ups.reduce((sum, [key, , price]) => sum + (gig.ups[key] ? price : 0), 0);

export function cardPrice(gig: Gig, card: Card, hours = gig.hours): Price {
  const h = Math.min(10, Math.max(2, hours));
  const row = card.t[cardKey(gig.type, isAway(gig), !!gig.ups.pv)][(h - 2) * 2];
  const x = extras(gig, card.ups);
  return { quote: row[0] + x, low: row[1] === undefined ? null : row[1] + x };
}

export type Verdict = { tone: "go" | "careful" | "pass"; text: string };
export function verdict(gig: Gig, p: Price, lowAt: ((hours: number) => number) | null, full?: FullPrice): Verdict {
  const b = num(gig.budget);
  if (p.low === null) {
    if (!b) return { tone: "go", text: "Quote this price. Check with James before you go lower." };
    if (b >= p.quote) return { tone: "go", text: "Take it. The budget covers your quote." };
    return { tone: "careful", text: `Check with James first. That's ${usd(p.quote - b)} under your quote.` };
  }
  if (!b) return { tone: "go", text: `Take it at ${usd(p.low)} or more. Below that, pass.` };
  if (b >= p.quote) return { tone: "go", text: "Take it. The budget covers your quote." };
  if (b >= p.low) return { tone: "careful", text: `Take it, but don't go below ${usd(p.low)}.` };
  let tip = "";
  if (lowAt)
    for (let h = gig.hours - 0.5; h >= 2; h -= 0.5)
      if (lowAt(h) <= b) {
        tip = `It works at ${h} hours.`;
        break;
      }
  if (full && b < full.even) return { tone: "pass", text: `Pass. You'd lose ${usd(-full.keep)}. ${tip}`.trim() };
  return { tone: "pass", text: `Pass at ${usd(b)}. ${tip || `You need ${usd(p.low - b)} more.`}` };
}

export const eventNames = { wedding: "Wedding", corp: "Corporate event", party: "Private party" } as const;

export function clientText(gig: Gig, quote: number, ups: Card["ups"]) {
  const what = eventNames[gig.type];
  const picked = ups.filter((u) => gig.ups[u[0]]).map((u) => u[1]);
  return [
    "inKey DJ Collective",
    `${what}${gig.city === "Other" ? "" : ` in ${gig.city}`}, ${gig.hours} hours with ${gig.dj}`,
    `Total: ${usd(quote)}, plus any sales tax`,
    "",
    "Includes your DJ and host, a planning call, sound, a wireless mic and dance floor lighting.",
    ...(picked.length ? [`Upgrades: ${picked.join("; ")}.`] : []),
    "",
    "inkeydjcollective.com",
  ].join("\n");
}
