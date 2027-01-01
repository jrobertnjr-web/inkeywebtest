// What an agreement is and how it moves from sent to booked. No database or email here, so the
// live site and the made-up preview follow exactly the same rules. This repo is public: no real clients or prices.
import { eventNames, type EventType } from "@/lib/quotes/pricing";
import { shortVersion, termsFor, type Section } from "./terms";

export type Details = {
  client: string;
  email: string;
  phone: string;
  address: string;
  date: string;
  start: string;
  end: string;
  location: string;
  /** For the team and the DJ only. The client never sees these. */
  notes: string;
  total: number;
  expires: string;
};
export type Event = { type: EventType; dj: string; hours: number; upgrades: string[] };
export type Signature = { name: string; at: number; ip?: string; device?: string };
export type Status = "sent" | "signed" | "approved" | "paid" | "closed";
/** The first payment is the retainer, or everything for a late booking. */
export type Payment = "first" | "balance";
export type Agreement = Details & {
  id: string;
  /** The client's private link. */
  token: string;
  /** The DJ's private link to the event sheet, which has no price or contract. */
  sheet: string;
  event: Event;
  quoted: number;
  by: { email: string; name: string };
  /** Who sent it, if they've left and it's James's now. */
  from?: string;
  /** When James took it over. Only bookings signed before that earn `from` a commission. */
  left?: number;
  at: number;
  status: Status;
  /** The first wording opened with formal paragraphs. New agreements open with the short version instead. */
  intro: string[];
  short?: string[];
  terms: Section[];
  /** Fingerprint of exactly what the client was shown and signed. */
  print?: string;
  opened?: number;
  clientSign?: Signature;
  /** What was due the moment the client signed: the retainer, or everything for a late booking. */
  due?: number;
  inkeySign?: Signature;
  paidAt?: number;
  /** QuickBooks pages where the client pays. Each is for one amount. */
  payLinks?: Partial<Record<Payment, { url: string; at: number }>>;
  balancePaidAt?: number;
  sheetSent?: { to: string; at: number };
  closedAt?: number;
  /** Who's really playing, if the booked DJ couldn't make it and the client agreed. The signed agreement keeps the first name. */
  swap?: { dj: string; at: number };
  /** Everything given back to the client so far. Only a record: James sends the money himself. */
  refund?: { amount: number; at: number };
  canceledAt?: number;
  /** The commission percent when the first payment came in, so changing it later doesn't change old bookings. */
  rate?: number;
  /** What the person who closed it has been paid. */
  commission?: { paid: number; at: number };
  reviewAsked?: number;
  noReview?: boolean;
};

export const LATE_DAYS = 14;
export const statusNames: Record<Status, string> = {
  sent: "Waiting for the client",
  signed: "Waiting for James",
  approved: "Waiting for the retainer",
  paid: "Booked",
  closed: "Closed",
};

/** Today in Austin, as YYYY-MM-DD. */
export const today = (at = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(at);
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
export const daysUntil = (date: string, from: string) => Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
export const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
export const stamp = (at: number) =>
  new Date(at).toLocaleString("en-US", { timeZone: "America/Chicago", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
export const clock = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export function addHours(time: string, hours: number) {
  if (!/^\d\d:\d\d$/.test(time)) return "";
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + Math.round(hours * 60)) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
export const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function split(total: number, date: string) {
  const retainer = Math.round(total * 50) / 100;
  return { retainer, balance: Math.round((total - retainer) * 100) / 100, balanceDue: addDays(date, -LATE_DAYS) };
}
export const isLate = (date: string, on: string) => daysUntil(date, on) <= LATE_DAYS;
/** Two weeks to sign, but never later than the day before the event. */
export function defaultExpiry(date: string, from: string) {
  const usual = addDays(from, 14);
  const last = date ? addDays(date, -1) : usual;
  return last < usual ? (last < from ? from : last) : usual;
}
export const isExpired = (a: Pick<Agreement, "status" | "expires">, now = Date.now()) => a.status === "sent" && a.expires < today(now);

export const docTitle = (a: Pick<Agreement, "short">) => (a.short ? "Your Booking Agreement" : "Sales Agreement");

/** Page one of the agreement, the same everywhere it appears. */
export function bookingRows(a: ClientView): [string, string][] {
  return [
    ["Client name", a.client],
    ["Client email and phone", [a.email, a.phone].filter(Boolean).join(", ")],
    ["Client address", a.address],
    ["Event date", longDate(a.date)],
    ["Start and end time", `${clock(a.start)} to ${clock(a.end)}`],
    ["Event location", a.location],
    ["Agreement prepared on", longDate(today(a.at))],
    ["Agreement expires on", longDate(a.expires)],
  ];
}
export function priceRows(a: ClientView, on = today()): { label: string; value: string; strong?: boolean }[] {
  const { retainer, balance, balanceDue } = split(a.total, a.date);
  const day = a.clientSign ? today(a.clientSign.at) : on;
  const items = [
    { label: `${a.short ? a.event.dj : "DJ services"}: ${eventNames[a.event.type]}, ${a.event.hours} hours`, value: "Included" },
    ...a.event.upgrades.map((label) => ({ label, value: "Included" })),
    { label: a.short ? "Total Fee" : "Total Fee, plus any sales tax", value: money(a.total), strong: true },
  ];
  if (isLate(a.date, day)) return [...items, { label: "Due when you sign (your event is 14 days away or fewer)", value: money(a.total) }];
  return [
    ...items,
    { label: "Retainer (50% of the Total Fee, due when you sign)", value: money(retainer) },
    { label: `Balance (due no later than ${longDate(balanceDue)})`, value: money(balance) },
  ];
}

/** Everything the client is agreeing to, as one string. Its fingerprint proves nothing changed after signing. */
export const contractText = (a: ClientView) =>
  JSON.stringify([bookingRows(a), a.total, a.date, a.event.type, a.event.hours, a.event.upgrades, a.intro, a.terms, ...(a.short ? [a.short, a.event.dj] : [])]);

/** An event the DJ may already be playing that day. Never says whose it is unless the person asking can see that agreement. */
export type Busy = { state: "booked" | "signed" | "sent"; start: string; end: string; client?: string };
type Dated = Pick<Agreement, "id" | "by" | "client" | "date" | "start" | "end" | "status" | "expires" | "swap" | "canceledAt"> & { event: Pick<Event, "dj"> };
/** The DJ who'll be there on the day. */
export const playing = (a: { event: Pick<Event, "dj">; swap?: Agreement["swap"] }) => a.swap?.dj ?? a.event.dj;
export const sameDay = <T extends Dated>(all: T[], dj: string, date: string, except?: string) =>
  all.filter((a) => playing(a) === dj && a.date === date && a.id !== except && a.status !== "closed" && !a.canceledAt && !isExpired(a));
export const busyDays = (all: Dated[], dj: string, date: string, canSee: (a: Dated) => boolean): Busy[] =>
  sameDay(all, dj, date).map((a) => ({
    state: a.status === "paid" ? "booked" as const : a.status === "sent" ? "sent" as const : "signed" as const,
    start: a.start, end: a.end, ...(canSee(a) ? { client: a.client } : {}),
  }));
export const busyText = (b: Busy) =>
  `${b.state === "booked" ? "Booked" : b.state === "signed" ? "Signed, waiting to be booked" : "Agreement out, not signed yet"}: ${clock(b.start)} to ${clock(b.end)}${b.client ? `, ${b.client}` : ""}`;

export class Refused extends Error {}

export function checkDetails(d: Details, now = Date.now()) {
  const day = today(now);
  if (d.date < day) throw new Refused("That event date has already passed.");
  if (d.expires < day) throw new Refused("The agreement can't expire before today.");
  if (d.expires > d.date) throw new Refused("The agreement has to expire on or before the event date.");
  if (d.start === d.end) throw new Refused("The start and end times are the same.");
  if (!(d.total > 0)) throw new Refused("Add the total price.");
}

export function create(input: { ids: { id: string; token: string; sheet: string }; details: Details; event: Event; quoted: number; by: Agreement["by"]; /** Only the server knows it. */ mailingAddress?: string }, now = Date.now()): Agreement {
  checkDetails(input.details, now);
  return { ...input.details, ...input.ids, event: input.event, quoted: input.quoted, by: input.by, at: now, status: "sent", intro: [], short: shortVersion, terms: termsFor(input.mailingAddress ?? "[inKey’s mailing address is added when this is sent]") };
}

export function clientSigns(a: Agreement, sign: Signature): Agreement {
  if (a.status === "closed") throw new Refused("This agreement is closed. Please contact us for a new one.");
  if (a.status !== "sent") throw new Refused("This agreement is already signed.");
  if (isExpired(a, sign.at)) throw new Refused("This agreement has expired. Please ask us for a new one.");
  return { ...a, status: "signed", clientSign: sign, due: isLate(a.date, today(sign.at)) ? a.total : split(a.total, a.date).retainer };
}
export function inkeySigns(a: Agreement, sign: Signature): Agreement {
  if (a.status !== "signed") throw new Refused("Only an agreement the client has signed can be approved.");
  return { ...a, status: "approved", inkeySign: sign };
}
export function markPaid(a: Agreement, rate?: number, now = Date.now()): Agreement {
  if (a.status !== "approved") throw new Refused("Approve and sign the agreement first.");
  return { ...a, status: "paid", paidAt: now, rate };
}
/** What the client owes right now. Nothing until James has signed. */
export function owed(a: Pick<Agreement, "status" | "due" | "total" | "date" | "balancePaidAt" | "canceledAt">): { payment: Payment; name: string; amount: number; by?: string } | null {
  if (a.canceledAt) return null;
  const all = a.due === a.total;
  if (a.status === "approved") return { payment: "first", name: all ? "total" : "retainer", amount: a.due ?? split(a.total, a.date).retainer };
  if (a.status !== "paid" || all || a.balancePaidAt) return null;
  const { balance, balanceDue } = split(a.total, a.date);
  return { payment: "balance", name: "balance", amount: balance, by: balanceDue };
}
/** Clients trust the button, so it can only ever open a secure page on Intuit's own site. */
export function isPayLink(text: string) {
  if (!URL.canParse(text)) return false;
  const { protocol, hostname, port, username, password } = new URL(text);
  return protocol === "https:" && /^([a-z0-9-]+\.)*intuit\.com$/.test(hostname) && !port && !username && !password;
}
export function addPayLink(a: Agreement, payment: Payment, url: string, now = Date.now()): Agreement {
  if (owed(a)?.payment !== payment) throw new Refused("That payment isn't due on this agreement. Reload the page and check.");
  if (!isPayLink(url)) throw new Refused("That isn't a QuickBooks payment link. It should start with https:// and be on intuit.com.");
  const other = a.payLinks?.[payment === "first" ? "balance" : "first"];
  if (other?.url === url) throw new Refused("That's the link for the other payment. Make a new one in QuickBooks for this amount.");
  return { ...a, payLinks: { ...a.payLinks, [payment]: { url, at: now } } };
}
export function markBalancePaid(a: Agreement, now = Date.now()): Agreement {
  if (owed(a)?.payment !== "balance") throw new Refused("There's no balance due on this agreement.");
  return { ...a, balancePaidAt: now };
}
/** The salesperson can close one nobody has signed. After the client signs, only James can. Once both have signed, neither can. */
export function close(a: Agreement, owner: boolean, now = Date.now()): Agreement {
  if (a.status !== "sent" && a.status !== "signed") throw new Refused("A signed agreement can't be closed here.");
  if (a.status === "signed" && !owner) throw new Refused("The client already signed, so only James can close it.");
  return { ...a, status: "closed", closedAt: now };
}
export function sendSheet(a: Agreement, to: string, now = Date.now()): Agreement {
  if (a.status !== "paid") throw new Refused("The event sheet goes out once the retainer is in.");
  return { ...a, sheetSent: { to, at: now } };
}

/** The booked DJ can't make it, and the client said yes to someone else. */
export function swapDj(a: Agreement, dj: string, now = Date.now()): Agreement {
  if (a.status !== "paid" || a.canceledAt) throw new Refused("You can change the DJ once it's booked. Before that, close it and send a new agreement.");
  if (a.date < today(now)) throw new Refused("That event has already happened.");
  if (dj === playing(a)) throw new Refused(`${dj} is already the DJ for this event.`);
  // The new DJ needs their own event sheet.
  return { ...a, swap: { dj, at: now }, sheetSent: undefined };
}
const cents = (n: number) => Math.round(n * 100) / 100;
/** What the client has paid so far. */
export const received = (a: Pick<Agreement, "paidAt" | "due" | "total" | "date" | "balancePaidAt">) =>
  a.paidAt ? cents((a.due ?? split(a.total, a.date).retainer) + (a.balancePaidAt ? split(a.total, a.date).balance : 0)) : 0;
/** Sets the whole record each time, so a mistake can be corrected. */
export function setRefund(a: Agreement, amount: number, canceled: boolean, now = Date.now()): Agreement {
  if (a.status !== "paid") throw new Refused("There's nothing to refund until the client has paid.");
  if (amount > received(a)) throw new Refused(`That's more than the ${money(received(a))} they've paid.`);
  return { ...a, refund: amount ? { amount, at: now } : undefined, canceledAt: canceled ? (a.canceledAt ?? now) : undefined };
}

// ---- Commission: for whoever closed the booking, once the first payment is in. James's own bookings earn none. ----
type Earning = Pick<Agreement, "id" | "client" | "by" | "from" | "left" | "status" | "clientSign" | "date" | "total" | "due" | "paidAt" | "balancePaidAt" | "refund" | "canceledAt" | "rate" | "commission">;
/** Someone who left only earns on bookings the client signed while they were here. */
export const closer = (a: Earning) =>
  a.from ? (a.clientSign && (!a.left || a.clientSign.at <= a.left) ? a.from : null) : a.by.name === "James" ? null : a.by.name;
/** A refund lowers the price it's worked out on. If the event is canceled, it's worked out on what inKey kept. */
export const earned = (a: Earning, rate: number) =>
  cents((Math.max(0, (a.canceledAt ? received(a) : a.total) - (a.refund?.amount ?? 0)) * (a.rate ?? rate)) / 100);
export type Owing = { name: string; owed: number; lines: { id: string; client: string; date: string; earned: number; paid: number }[] };
export function commissions(all: Earning[], rate: number): Owing[] {
  const people = new Map<string, Owing>();
  for (const a of all) {
    const name = a.status === "paid" ? closer(a) : null;
    if (!name) continue;
    const person = people.get(name) ?? { name, owed: 0, lines: [] };
    const line = { id: a.id, client: a.client, date: a.date, earned: earned(a, rate), paid: a.commission?.paid ?? 0 };
    person.lines.push(line);
    person.owed = cents(person.owed + line.earned - line.paid);
    people.set(name, person);
  }
  return [...people.values()].sort((x, y) => x.name.localeCompare(y.name));
}

// ---- One friendly review request, two days after the event. ----
export const REVIEW_DAYS = 2;
export const reviewDay = (a: Pick<Agreement, "date">) => addDays(a.date, REVIEW_DAYS);
/** The window closes after two weeks, so an old event never gets a surprise email. */
export const reviewDue = (a: Agreement, on = today()) =>
  a.status === "paid" && !a.canceledAt && !a.noReview && !a.reviewAsked && on >= reviewDay(a) && on <= addDays(a.date, 14);

/** What the DJ sees: no price, no contract. */
export const sheetRows = (a: Agreement): [string, string][] => [
  ["DJ", playing(a)],
  ["Event", eventNames[a.event.type]],
  ["Date", longDate(a.date)],
  ["Time", `${clock(a.start)} to ${clock(a.end)}`],
  ["Where", a.location],
  ["Upgrades", a.event.upgrades.join(", ") || "None"],
  ["Client", a.client],
  ["Client's phone", a.phone],
  ["Client's email", a.email],
  ["Music and event notes", a.notes || "None yet. Plan the music with the client."],
];

/** The client's copy leaves out the team's notes, the original quote and who else has links. */
export type ClientView = Omit<Agreement, "notes" | "quoted" | "sheet" | "sheetSent" | "rate" | "commission" | "left" | "noReview">;
export function clientView(a: Agreement): ClientView {
  const { notes, quoted, sheet, sheetSent, rate, commission, left, noReview, ...rest } = a;
  void rate; void commission; void left; void noReview; void notes; void quoted; void sheet; void sheetSent;
  const plain = (s?: Signature) => s && { name: s.name, at: s.at };
  return { ...rest, by: { name: a.by.name, email: "" }, clientSign: plain(a.clientSign), inkeySign: plain(a.inkeySign) };
}

/** The team's list. Leaves out the terms (they're on the client's page) and the signers' network details. */
export type TeamView = Omit<Agreement, "intro" | "short" | "terms">;
export function teamView(a: Agreement): TeamView {
  const { intro, short, terms: wording, ...rest } = a;
  void intro; void short; void wording;
  const plain = (s?: Signature) => s && { name: s.name, at: s.at };
  return { ...rest, clientSign: plain(a.clientSign), inkeySign: plain(a.inkeySign) };
}
