import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import type { KnownBooking } from "@/lib/crm";
import { withNewSettings, type Costs, type Lead, type OwnerData, type Prefs, type Published, type SavedQuote, type Setup } from "./pricing";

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
const owners = () =>
  (process.env.QUOTE_OWNER_EMAIL || process.env.CONTACT_TO_EMAIL || "").split(",").map(cleanEmail).filter(Boolean);
export type Role = "owner" | "lead";
export async function roleFor(email: string): Promise<Role | null> {
  if (owners().includes(email)) return "owner";
  return (await redis<number>("HEXISTS", `${K}leads`, email)) ? "lead" : null;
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
/** Checks the list on every request, so removing a lead locks them out at once. */
export async function currentUser(): Promise<{ email: string; role: Role } | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id || !storeReady) return null;
  const email = await redis<string | null>("GET", `${K}session:${hash(id)}`);
  const role = email ? await roleFor(email) : null;
  return email && role ? { email, role } : null;
}
export async function signOut() {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) await redis("DEL", `${K}session:${hash(id)}`);
  jar.delete(COOKIE);
}

// ---- Data. Everything except `published` is for the owner only. ----
export const getPublished = () => read<Published>("published");
export const setPublished = (p: Published) => write("published", p);
export const getSetup = async () => {
  const setup = await read<Setup>("setup");
  return setup && withNewSettings(setup);
};
export const setSetup = (s: Setup) => write("setup", s);
export const getValues = async () => (await read<Costs>("values")) ?? {};
export const setValues = (v: Costs) => write("values", v);
export const getPrefs = async (): Promise<Prefs> => (await read<Prefs>("prefs")) ?? { showLow: false, auto: false };
export const setPrefs = (p: Prefs) => write("prefs", p);
export const saveQuote = (q: SavedQuote) => redis("HSET", `${K}saved`, q.id, JSON.stringify(q));
export const deleteQuote = (id: string) => redis("HDEL", `${K}saved`, id);
export const addLead = (l: Lead) => redis("HSET", `${K}leads`, l.email, JSON.stringify(l));
export const removeLead = (email: string) => redis("HDEL", `${K}leads`, email);

export const leadName = async (email: string) => {
  const raw = await redis<string | null>("HGET", `${K}leads`, email);
  return raw ? (JSON.parse(raw) as Lead).name : null;
};

// Which HubSpot booking goes with a client's email. Ids and dates only: client details live in HubSpot.
const bookingsKey = (email: string) => `bookings:${hash(cleanEmail(email))}`;
export const knownBookings = async (email: string) => (await read<KnownBooking[]>(bookingsKey(email))) ?? [];
export async function rememberBooking(email: string, booking: KnownBooking) {
  const others = (await knownBookings(email)).filter((b) => b.date !== booking.date);
  await write(bookingsKey(email), [...others, booking]);
}

export async function getOwnerData(): Promise<OwnerData> {
  const [setup, values, prefs, quotes, leads] = await Promise.all([
    getSetup(), getValues(), getPrefs(), readHash<SavedQuote>("saved"), readHash<Lead>("leads"),
  ]);
  return {
    setup,
    values,
    prefs,
    quotes: quotes.map((q) => q[1]).sort((a, b) => b.at - a.at),
    leads: leads.map((l) => l[1]).sort((a, b) => a.name.localeCompare(b.name)),
  };
}
