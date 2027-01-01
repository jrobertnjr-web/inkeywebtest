import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import type { Agreement } from "@/lib/agreements/core";
import type { KnownBooking } from "@/lib/crm";
import { progressOf, type Hub, type Ticks } from "@/lib/hub";
import { privacy } from "@/lib/privacy";
import { handOver, type Agreed, type Leaver, type SavedProfile, type StepId, type Welcomed } from "@/lib/team";
import { allCosts, withNewSettings, type Costs, type Lead, type Level, type OwnerData, type Prefs, type Published, type SavedQuote, type Setup } from "./pricing";

// Upstash Redis over REST. Vercel's Upstash integration adds the KV_ names by itself.
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export const storeReady = Boolean(url && token);

async function redis<T = unknown>(...command: (string | number)[]): Promise<T> {
  const res = await fetch(url!, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as { result?: T; error?: string };
  if (!res.ok || body.error) throw new Error(`Quote store: ${command[0]} failed (${res.status})`);
  return body.result as T;
}

const K = "quotes:";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const read = async <T>(key: string): Promise<T | null> => {
  const raw = await redis<string | null>("GET", K + key);
  return raw ? (JSON.parse(raw) as T) : null;
};
const write = (key: string, value: unknown) => redis("SET", K + key, JSON.stringify(value));
async function readHash<T>(key: string): Promise<[string, T][]> {
  const flat = await redis<string[]>("HGETALL", K + key);
  const out: [string, T][] = [];
  for (let i = 0; i < (flat?.length ?? 0); i += 2) out.push([flat[i], JSON.parse(flat[i + 1]) as T]);
  return out;
}

/** True once a key has been used more than `limit` times in the window. Counts across every server. */
export async function overLimit(key: string, limit: number, seconds: number) {
  const k = `${K}limit:${hash(key)}`;
  const count = await redis<number>("INCR", k);
  if (count === 1) await redis("EXPIRE", k, seconds);
  return count > limit;
}

// ---- Who can sign in ----
export const cleanEmail = (email: string) => email.trim().toLowerCase();
export const owners = () =>
  (process.env.QUOTE_OWNER_EMAIL || process.env.CONTACT_TO_EMAIL || "").split(",").map(cleanEmail).filter(Boolean);
export type Role = "owner" | "lead";
/** Anyone who can sign in. Training levels ("dj" and "sales") only get the Team Hub. */
export async function memberRole(email: string): Promise<"owner" | Level | null> {
  if (owners().includes(email)) return "owner";
  const raw = await redis<string | null>("HGET", `${K}leads`, email);
  return raw ? ((JSON.parse(raw) as Lead).level ?? "lead") : null;
}

// ---- Emailed codes ----
export async function createCode(email: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await redis("SET", `${K}code:${hash(email)}`, hash(`${email}:${code}`), "EX", 600);
  await redis("DEL", `${K}tries:${hash(email)}`);
  return code;
}
/** A code works once, for ten minutes, with five tries. */
export async function useCode(email: string, code: string) {
  const key = `${K}code:${hash(email)}`;
  const tries = `${K}tries:${hash(email)}`;
  const count = await redis<number>("INCR", tries);
  if (count === 1) await redis("EXPIRE", tries, 600);
  if (count > 5) {
    await redis("DEL", key);
    return false;
  }
  if ((await redis<string | null>("GET", key)) !== hash(`${email}:${code}`)) return false;
  return (await redis<number>("DEL", key)) === 1;
}

// ---- Sessions ----
const COOKIE = "inkey_leads";
const DAYS = 30;
export async function signIn(email: string) {
  const id = randomBytes(32).toString("base64url");
  await redis("SET", `${K}session:${hash(id)}`, email, "EX", DAYS * 86400);
  (await cookies()).set(COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}
/** Anyone signed in, training levels included: only for the Team Hub. Checks the list on every request, so a removal or a new level counts at once. */
export async function currentMember(): Promise<{ email: string; role: "owner" | Level } | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id || !storeReady) return null;
  const email = await redis<string | null>("GET", `${K}session:${hash(id)}`);
  const role = email ? await memberRole(email) : null;
  return email && role ? { email, role } : null;
}
/** James and leads only. Anything with prices, quotes or agreements must use this one. */
export async function currentUser(): Promise<{ email: string; role: Role } | null> {
  const member = await currentMember();
  return member?.role === "owner" || member?.role === "lead" ? { email: member.email, role: member.role } : null;
}
export async function signOut() {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) await redis("DEL", `${K}session:${hash(id)}`);
  jar.delete(COOKIE);
}

// ---- Data. Leads only ever get `published` and their own saved quotes. ----
export const getPublished = () => read<Published>("published");
export const setPublished = (p: Published) => write("published", p);
export const getSetup = async () => {
  const setup = await read<Setup>("setup");
  return setup && withNewSettings(setup);
};
export const setSetup = (s: Setup) => write("setup", s);
export const getValues = async () => (await read<Costs>("values")) ?? {};
export const setValues = (v: Costs) => write("values", v);
/** James's commission percent, from his private cost settings. */
export const commissionRate = async () => {
  const [setup, values] = await Promise.all([getSetup(), getValues()]);
  return setup ? allCosts(setup, values).comm : undefined;
};
export const getPrefs = async (): Promise<Prefs> => (await read<Prefs>("prefs")) ?? { showLow: false, auto: false };
export const setPrefs = (p: Prefs) => write("prefs", p);
// The whole Team Hub guide. Training levels only get their part: see hubFor.
export const getHub = () => read<Hub>("hub");
export const setHub = (hub: Hub) => write("hub", hub);
export const getQuote = async (id: string) => {
  const raw = await redis<string | null>("HGET", `${K}saved`, id);
  return raw ? (JSON.parse(raw) as SavedQuote) : null;
};
/** Leads get only the quotes they saved. James gets everyone's. */
export const canUseQuote = (user: { email: string; role: Role }, q: SavedQuote) => user.role === "owner" || q.by?.email === user.email;
export async function listQuotes(user: { email: string; role: Role }) {
  const all = (await readHash<SavedQuote>("saved")).map((row) => row[1]);
  return all.filter((q) => canUseQuote(user, q)).sort((a, b) => b.at - a.at);
}
export const saveQuote = (q: SavedQuote) => redis("HSET", `${K}saved`, q.id, JSON.stringify(q));
export const deleteQuote = (id: string) => redis("HDEL", `${K}saved`, id);
export const addLead = (l: Lead) => redis("HSET", `${K}leads`, l.email, JSON.stringify(l));
type Person = { email: string; name: string };
/** Their quotes, agreements and client emails go to James. Nothing is lost, and each keeps the name of who did it. */
export async function handOverWork(email: string, to: Person) {
  const [quotes, agreements] = await Promise.all([readHash<SavedQuote>("saved"), readHash<Agreement>("agreements")]);
  for (const [, q] of quotes) if (q.by?.email === email) await saveQuote(handOver(q, to));
  for (const [id, a] of agreements) if (a.by.email === email) await changeAgreement(id, (now) => handOver(now, to));
}
export const saveLeaver = (l: Leaver) => redis("HSET", `${K}leavers`, l.email, JSON.stringify(l));
export const getLeaver = async (email: string) => {
  const raw = await redis<string | null>("HGET", `${K}leavers`, email);
  return raw ? (JSON.parse(raw) as Leaver) : null;
};
export const forgetLeaver = (email: string) => redis("HDEL", `${K}leavers`, email);
/** Someone leaves: access stops, their work goes to James, then what we kept about them is deleted. Safe to run again if it stops part way. */
export async function letGo(email: string, to: Person): Promise<Leaver | null> {
  const [lead, profile, djs] = await Promise.all([getLead(email), getProfile(email), djEmails()]);
  const names = [profile?.djName, lead?.name, ...Object.keys(djs).filter((dj) => djs[dj] === email)].filter((n): n is string => !!n);
  const leaver: Leaver | null = lead ? { email, name: lead.name, level: lead.level ?? "lead", at: Date.now(), done: [], djs: [...new Set(names)] } : await getLeaver(email);
  if (lead) await saveLeaver(leaver!);
  await redis("HDEL", `${K}leads`, email);
  await handOverWork(email, to);
  const kept = Object.entries(djs).filter(([, e]) => e !== email);
  if (kept.length < Object.keys(djs).length) await write("dj-emails", Object.fromEntries(kept));
  await removeLead(email);
  return leaver;
}
// Everything we keep by email about someone on the team. It moves with a new email and goes when they leave.
const aboutThem = ["profiles", "steps", "agreed", "welcomed"] as const;
/** Takes away access first, then deletes what we kept about them. */
async function removeLead(email: string) {
  await redis("HDEL", `${K}leads`, email);
  await Promise.all([...aboutThem.map((key) => redis("HDEL", K + key, email)), redis("DEL", ticksKey(email))]);
}
/** Moves someone to a new sign-in email with everything that's theirs. The old email stops working last, so a failure part way can be tried again. */
export async function changeEmail(lead: Lead, to: string) {
  const from = lead.email;
  const [ticks, quotes, agreements, djs] = await Promise.all([getTicks(from), readHash<SavedQuote>("saved"), readHash<Agreement>("agreements"), djEmails()]);
  for (const key of aboutThem) {
    const kept = await redis<string | null>("HGET", K + key, from);
    if (kept) await redis("HSET", K + key, to, kept);
  }
  if (Object.keys(ticks).length) await redis("HSET", ticksKey(to), ...Object.entries(ticks).flat());
  for (const [, q] of quotes) if (q.by?.email === from) await saveQuote({ ...q, by: { ...q.by, email: to } });
  for (const [id, a] of agreements) if (a.by.email === from) await changeAgreement(id, (now) => ({ ...now, by: { ...now.by, email: to } }));
  for (const [dj, email] of Object.entries(djs)) if (email === from) await rememberDj(dj, to);
  await addLead({ ...lead, email: to });
  await removeLead(from);
}
export const getLead = async (email: string) => {
  const raw = await redis<string | null>("HGET", `${K}leads`, email);
  return raw ? (JSON.parse(raw) as Lead) : null;
};
export const getProfile = async (email: string) => {
  const raw = await redis<string | null>("HGET", `${K}profiles`, email);
  return raw ? (JSON.parse(raw) as SavedProfile) : null;
};
export const saveProfile = (email: string, p: SavedProfile) => redis("HSET", `${K}profiles`, email, JSON.stringify(p));
export const saveSteps = (email: string, done: StepId[]) => redis("HSET", `${K}steps`, email, JSON.stringify(done));

// ---- Training ticks, one small record per person. Each tick is its own field, so two quick taps can't undo each other. ----
const ticksKey = (email: string) => `${K}ticks:${email}`;
export const getTicks = async (email: string): Promise<Ticks> => Object.fromEntries(await readHash<number>(`ticks:${email}`));
export const setTick = (email: string, key: string, done: boolean) => (done ? redis("HSET", ticksKey(email), key, Date.now()) : redis("HDEL", ticksKey(email), key));

/** The privacy page. Someone who agreed to older words is asked again. */
export async function agreedTo(email: string): Promise<Agreed | null> {
  const raw = await redis<string | null>("HGET", `${K}agreed`, email);
  const agreed = raw ? (JSON.parse(raw) as Agreed) : null;
  return agreed?.version === privacy.version ? agreed : null;
}
export const agree = (email: string) => redis("HSET", `${K}agreed`, email, JSON.stringify({ version: privacy.version, at: Date.now() } satisfies Agreed));
export const saveWelcomed = (email: string, w: Welcomed) => redis("HSET", `${K}welcomed`, email, JSON.stringify(w));

export const leadName = async (email: string) => (await getLead(email))?.name ?? null;

// Which HubSpot booking goes with a client's email. Ids and dates only: client details live in HubSpot.
const bookingsKey = (email: string) => `bookings:${hash(cleanEmail(email))}`;
export const knownBookings = async (email: string) => (await read<KnownBooking[]>(bookingsKey(email))) ?? [];
export async function rememberBooking(email: string, booking: KnownBooking) {
  const others = (await knownBookings(email)).filter((b) => b.date !== booking.date);
  await write(bookingsKey(email), [...others, booking]);
}

export async function getOwnerData(): Promise<OwnerData> {
  const [setup, values, prefs, leads, profiles, steps, leavers, agreed, welcomed, hub] = await Promise.all([
    getSetup(), getValues(), getPrefs(), readHash<Lead>("leads"), readHash<SavedProfile>("profiles"), readHash<StepId[]>("steps"), readHash<Leaver>("leavers"),
    readHash<Agreed>("agreed"), readHash<Welcomed>("welcomed"), getHub(),
  ]);
  // Full access means training is behind them, so there's nothing to follow.
  const training = hub ? leads.map((l) => l[1]).filter((l) => l.level && l.level !== "lead") : [];
  const progress = await Promise.all(training.map(async (l) => [l.email, progressOf(hub!, l.level!, await getTicks(l.email))] as const));
  return {
    setup,
    values,
    prefs,
    leads: leads.map((l) => l[1]).sort((a, b) => a.name.localeCompare(b.name)),
    profiles: Object.fromEntries(profiles),
    steps: Object.fromEntries(steps),
    leavers: leavers.map((l) => l[1]).sort((a, b) => b.at - a.at),
    progress: Object.fromEntries(progress),
    agreed: Object.fromEntries(agreed.filter((a) => a[1].version === privacy.version)),
    welcomed: Object.fromEntries(welcomed),
  };
}

// ---- Agreements. One record each, plus the private links that open them. ----
const A = `${K}agreements`;
const LINKS = `${K}agreement-links`;
export const newToken = () => randomBytes(24).toString("base64url");
export const fingerprint = hash;
export const getAgreement = async (id: string) => {
  const raw = await redis<string | null>("HGET", A, id);
  return raw ? (JSON.parse(raw) as Agreement) : null;
};
export async function addAgreement(a: Agreement) {
  await redis("HSET", A, a.id, JSON.stringify(a));
  await redis("HSET", LINKS, `client:${a.token}`, a.id, `sheet:${a.sheet}`, a.id);
}
export async function agreementByLink(kind: "client" | "sheet", token: string) {
  const id = await redis<string | null>("HGET", LINKS, `${kind}:${token}`);
  return id ? getAgreement(id) : null;
}
/** Every agreement, whoever sent it. Only for checking a DJ's day: never send these to the browser. */
export const everyAgreement = async () => (await readHash<Agreement>("agreements")).map((row) => row[1]);
export async function listAgreements(user: { email: string; role: Role }) {
  return (await everyAgreement()).filter((a) => user.role === "owner" || a.by.email === user.email).sort((a, b) => b.at - a.at);
}
/** Changes one agreement at a time, so a client signing and someone closing it can't overwrite each other. */
export async function changeAgreement(id: string, change: (a: Agreement) => Agreement): Promise<Agreement | null> {
  const lock = `${K}agreement-lock:${id}`;
  const mine = randomBytes(8).toString("hex");
  for (let tries = 0; (await redis<string | null>("SET", lock, mine, "NX", "EX", 10)) !== "OK"; tries++) {
    if (tries >= 20) throw new Error("Agreement is busy");
    await new Promise((done) => setTimeout(done, 150));
  }
  try {
    const now = await getAgreement(id);
    if (!now) return null;
    const next = change(now);
    await redis("HSET", A, id, JSON.stringify(next));
    return next;
  } finally {
    if ((await redis<string | null>("GET", lock)) === mine) await redis("DEL", lock);
  }
}
export const markOpened = (id: string) => changeAgreement(id, (a) => (a.opened ? a : { ...a, opened: Date.now() }));
// Each DJ's email, remembered the first time an event sheet is sent.
export const djEmails = async () => (await read<Record<string, string>>("dj-emails")) ?? {};
export const rememberDj = async (dj: string, email: string) => write("dj-emails", { ...(await djEmails()), [dj]: email });
