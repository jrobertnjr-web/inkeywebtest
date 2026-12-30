// Saves website inquiries to HubSpot (free CRM) so every booking request and review
// lands in one customer list. Email notifications still go out separately; this is
// best-effort and never blocks or fails a form submission.
//
// Setup: create a HubSpot service key (Development → Keys → Service Keys; this replaced
// "private apps") with ONLY these scopes: crm.objects.contacts.write, crm.objects.contacts.read,
// crm.objects.deals.write. Put its token in HUBSPOT_ACCESS_TOKEN (server-only env var,
// never NEXT_PUBLIC_). If the token is missing, saving is skipped.
//
// The quote tool also uses crm.objects.deals.read, to find a client's existing booking. Without
// it, quotes still save, but only bookings the quote tool made itself are recognised.

const HUBSPOT_API = "https://api.hubapi.com";
const TIMEOUT_MS = 8000;

// HubSpot-defined association type ids.
const NOTE_TO_CONTACT = 202;
const DEAL_TO_CONTACT = 3;
const NOTE_TO_DEAL = 214;

type Field = [label: string, value: string | undefined | null];

export type BookingLead = {
  name: string;
  email: string;
  eventType?: string;
  eventDate?: string;
  location?: string;
  guestCount?: string;
  preferredDj?: string;
  budget?: string;
  musicNotes?: string;
  message: string;
};

export type ReviewLead = {
  name: string;
  email: string;
  eventType?: string;
  eventDate?: string;
  dj?: string;
  rating: number;
  review: string;
  publishOk?: boolean;
};

function token(): string | null {
  return process.env.HUBSPOT_ACCESS_TOKEN || null;
}

class HubSpotError extends Error {
  constructor(path: string, readonly status: number, category = "") {
    super(`HubSpot ${path} failed: ${status} ${category}`.trim());
  }
}
const hasStatus = (error: unknown, ...statuses: number[]) => error instanceof HubSpotError && statuses.includes(error.status);

async function hubspot<T>(path: string, body?: unknown, method: "GET" | "POST" | "PATCH" = "POST"): Promise<T> {
  const res = await fetch(`${HUBSPOT_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    // Log status and HubSpot's error category only, never the submitted data.
    const detail = await res.json().catch(() => ({}));
    throw new HubSpotError(path.split("?")[0].replace(/[^/]*(@|%40)[^/]*/, "(email)"), res.status, detail?.category);
  }
  return res.json() as Promise<T>;
}

// Note bodies are HTML in HubSpot, so escape everything a visitor typed.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function noteBody(title: string, fields: Field[], freeText: string): string {
  const rows = fields
    .filter(([, value]) => value)
    .map(([label, value]) => `<strong>${escapeHtml(label)}:</strong> ${escapeHtml(String(value))}`);
  const text = escapeHtml(freeText).replace(/\n/g, "<br>");
  return [`<strong>${escapeHtml(title)}</strong>`, ...rows, "", text].join("<br>");
}

// Leaves out an empty last name so a one-word name never wipes one already saved.
function splitName(name: string): Record<string, string> {
  const [firstname = "", ...rest] = name.trim().split(/\s+/);
  return rest.length ? { firstname, lastname: rest.join(" ") } : { firstname };
}

// Creates the contact, or updates it if that email is already in the CRM.
async function upsertContact(name: string, email: string, extra: Record<string, string> = {}): Promise<string> {
  const result = await hubspot<{ results: { id: string }[] }>("/crm/v3/objects/contacts/batch/upsert", {
    inputs: [
      {
        idProperty: "email",
        id: email.toLowerCase(),
        properties: { email: email.toLowerCase(), ...splitName(name), ...extra },
      },
    ],
  });
  const id = result.results[0]?.id;
  if (!id) throw new Error("HubSpot upsert returned no contact id");
  return id;
}

async function addNote(contactId: string, html: string, dealId?: string): Promise<void> {
  await hubspot("/crm/v3/objects/notes", {
    properties: { hs_timestamp: new Date().toISOString(), hs_note_body: html },
    associations: [
      { to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: NOTE_TO_CONTACT }] },
      ...(dealId ? [{ to: { id: dealId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: NOTE_TO_DEAL }] }] : []),
    ],
  });
}

// HubSpot's "Event type" booking property is a dropdown with these internal values.
// The form's event type is free text, so match common words and leave it blank otherwise
// (the exact wording is still in the booking name and the note).
function eventTypeOption(eventType?: string): string | undefined {
  const text = (eventType ?? "").toLowerCase();
  if (!text) return undefined;
  if (/wedding|bride|groom|reception|rehearsal/.test(text)) return "wedding";
  if (/corporate|company|office|work|holiday party|conference|gala|fundraiser|business/.test(text)) return "corporate_event";
  if (/birthday|anniversary|graduation|milestone|retirement|quince|mitzvah|sweet 16|reunion|party/.test(text)) return "milestone_party";
  return undefined;
}

// Custom booking properties set up in HubSpot: event_date (date), event_type (dropdown),
// preferred_dj (text). Assigned DJ is left for the team to fill in.
function bookingProperties(lead: BookingLead): Record<string, string> {
  const props: Record<string, string> = {};
  if (lead.eventDate && /^\d{4}-\d{2}-\d{2}$/.test(lead.eventDate)) props.event_date = lead.eventDate;
  const type = eventTypeOption(lead.eventType);
  if (type) props.event_type = type;
  if (lead.preferredDj && lead.preferredDj !== "No preference") props.preferred_dj = lead.preferredDj.slice(0, 100);
  return props;
}

async function addDeal(contactId: string, lead: BookingLead): Promise<void> {
  const dj = lead.preferredDj && lead.preferredDj !== "No preference" ? ` · ${lead.preferredDj}` : "";
  const dealname = [lead.eventType || "Event", lead.name, lead.eventDate].filter(Boolean).join(" · ") + dj;
  const base = {
    dealname: dealname.slice(0, 250),
    pipeline: "default",
    dealstage: "appointmentscheduled", // first stage of the pipeline ("New inquiry" in this account)
  };
  const associations = [
    { to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: DEAL_TO_CONTACT }] },
  ];
  const extra = bookingProperties(lead);
  try {
    await hubspot("/crm/v3/objects/deals", { properties: { ...base, ...extra }, associations });
  } catch (error) {
    // If a custom property is renamed or removed in HubSpot, still save the booking.
    if (Object.keys(extra).length === 0) throw error;
    console.error("Saving booking fields failed, retrying without them", error instanceof Error ? error.message : error);
    await hubspot("/crm/v3/objects/deals", { properties: base, associations });
  }
}

async function safely(label: string, work: () => Promise<void>): Promise<void> {
  if (!token()) return;
  try {
    await work();
  } catch (error) {
    console.error(`Could not save ${label} to the CRM`, error instanceof Error ? error.message : error);
  }
}

export function saveBookingInquiry(lead: BookingLead): Promise<void> {
  return safely("booking inquiry", async () => {
    const contactId = await upsertContact(lead.name, lead.email, { hs_lead_status: "NEW" });
    await Promise.all([
      addDeal(contactId, lead),
      addNote(
        contactId,
        noteBody(
          "Website booking request",
          [
            ["Event type", lead.eventType],
            ["Event date", lead.eventDate],
            ["Venue / city", lead.location],
            ["Guest count", lead.guestCount],
            ["Preferred DJ", lead.preferredDj],
            ["Budget", lead.budget],
            ["Music notes", lead.musicNotes],
          ],
          lead.message
        )
      ),
    ]);
  });
}

export function saveReview(lead: ReviewLead): Promise<void> {
  return safely("review", async () => {
    const contactId = await upsertContact(lead.name, lead.email);
    await addNote(
      contactId,
      noteBody(
        `Website review: ${lead.rating}/5`,
        [
          ["Event type", lead.eventType],
          ["Event date", lead.eventDate],
          ["DJ", lead.dj],
          ["OK to publish", lead.publishOk ? "YES" : "no"],
        ],
        lead.review
      )
    );
  });
}

// ---- Quote tool ----

export type QuoteLead = {
  name: string;
  email: string;
  phone?: string;
  eventType: "Wedding" | "Corporate event" | "Private party";
  eventDate?: string;
  city: string;
  venue?: string;
  guestCount?: string;
  heardFrom?: string;
  dj: string;
  hours: number;
  upgrades: string[];
  quote: number;
  budget?: string;
  sentBy: string;
};
export type KnownBooking = { id: string; date: string };

const quoteEventTypes = { Wedding: "wedding", "Corporate event": "corporate_event", "Private party": "milestone_party" };

// Adds a new contact, or fills in only what's blank on one that's already there, so a typo in
// the quote tool can't overwrite a client's saved name or phone number.
async function fillContact(lead: Pick<QuoteLead, "name" | "email" | "phone">): Promise<string> {
  const email = lead.email.toLowerCase();
  const typed: Record<string, string> = { ...splitName(lead.name), ...(lead.phone ? { phone: lead.phone } : {}) };
  let found: { id: string; properties: Record<string, string | null> };
  try {
    found = await hubspot(`/crm/v3/objects/contacts/${encodeURIComponent(email)}?idProperty=email&properties=firstname,lastname,phone`, undefined, "GET");
  } catch (error) {
    if (!hasStatus(error, 404)) throw error;
    return upsertContact(lead.name, email, { hs_lead_status: "NEW", ...(lead.phone ? { phone: lead.phone } : {}) });
  }
  const saved = found.properties;
  if (saved.firstname || saved.lastname) {
    delete typed.firstname;
    delete typed.lastname;
  }
  if (saved.phone) delete typed.phone;
  if (Object.keys(typed).length) await hubspot(`/crm/v3/objects/contacts/${found.id}`, { properties: typed }, "PATCH");
  return found.id;
}

type Booking = { id: string; properties: Record<string, string | null> };

// The same client on the same date is the same booking. If either date is missing, their only
// open booking counts too. `known` covers bookings HubSpot's search hasn't caught up with yet.
async function findBooking(contactId: string, date: string, known: KnownBooking[]): Promise<Booking | null> {
  const remembered = known.find((k) => k.date === date);
  const fallback = remembered ? { id: remembered.id, properties: {} } : null;
  let results: Booking[];
  try {
    ({ results } = await hubspot<{ results: Booking[] }>("/crm/v3/objects/deals/search", {
      filterGroups: [{ filters: [{ propertyName: "associations.contact", operator: "EQ", value: contactId }] }],
      properties: ["event_date", "event_type", "preferred_dj", "hs_is_closed", "hs_is_closed_won"],
      limit: 100,
    }));
  } catch (error) {
    if (!hasStatus(error, 403)) throw error;
    console.warn("HubSpot key can't read bookings (crm.objects.deals.read); checking the quote tool's own only");
    return fallback;
  }
  const open = results.filter((b) => b.properties.hs_is_closed !== "true");
  const live = results.filter((b) => b.properties.hs_is_closed !== "true" || b.properties.hs_is_closed_won === "true");
  const sameDate = date ? live.find((b) => b.properties.event_date === date) : undefined;
  if (sameDate) return sameDate;
  if (open.length === 1 && (!date || !open[0].properties.event_date)) return open[0];
  return fallback && !results.some((b) => b.id === fallback.id) ? fallback : null;
}

// Saves the custom booking fields too, but never loses the quote if one was renamed in HubSpot.
async function saveDeal<T>(path: string, method: "POST" | "PATCH", base: Record<string, string>, extra: Record<string, string>, rest: object = {}): Promise<T> {
  try {
    return await hubspot<T>(path, { properties: { ...base, ...extra }, ...rest }, method);
  } catch (error) {
    if (!Object.keys(extra).length || !hasStatus(error, 400)) throw error;
    console.error("Saving booking fields failed, retrying without them", error instanceof Error ? error.message : error);
    return hubspot<T>(path, { properties: base, ...rest }, method);
  }
}

export const crmReady = () => Boolean(token());

// HubSpot's own names for this account's booking stages. Renaming a stage in HubSpot doesn't change these.
const stages = { inquiry: "appointmentscheduled", contract: "contractsent", booked: "closedwon" };

type BookingInput = Pick<QuoteLead, "name" | "email" | "phone" | "eventType" | "dj"> & { date: string; amount: number; stage?: string };

/** Finds or adds the client and their booking, then sets its price and, if given, its stage. A booked event is left alone. */
async function ensureBooking(lead: BookingInput, known: KnownBooking[], remember: (booking: KnownBooking) => Promise<unknown>) {
  const { date, stage } = lead;
  const contactId = await fillContact(lead);
  const extra: Record<string, string> = { event_type: quoteEventTypes[lead.eventType], preferred_dj: lead.dj, ...(date ? { event_date: date } : {}) };
  const amount = String(lead.amount);
  const booking = await findBooking(contactId, date, known);
  let dealId = booking?.id;

  if (booking && booking.properties.hs_is_closed_won !== "true") {
    // Keep what's already on the booking, such as the DJ the client asked for. A booked event keeps its price too.
    for (const key of Object.keys(extra)) if (booking.properties[key]) delete extra[key];
    try {
      await saveDeal(`/crm/v3/objects/deals/${booking.id}`, "PATCH", { amount, ...(stage ? { dealstage: stage } : {}) }, extra);
    } catch (error) {
      if (!hasStatus(error, 404)) throw error;
      dealId = undefined; // Deleted in HubSpot since we saved it.
    }
  }
  if (!dealId) {
    const base = {
      dealname: [lead.eventType, lead.name, date, lead.dj].filter(Boolean).join(" · ").slice(0, 250),
      pipeline: "default",
      dealstage: stage ?? stages.inquiry,
      amount,
    };
    const associations = [{ to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: DEAL_TO_CONTACT }] }];
    dealId = (await saveDeal<{ id: string }>("/crm/v3/objects/deals", "POST", base, extra, { associations })).id;
    await remember({ id: dealId, date });
  }
  return { contactId, dealId };
}

/** Saves a quote to the client's contact and booking. Throws if HubSpot refuses, so the sender can try again. */
export async function saveQuoteLead(lead: QuoteLead, known: KnownBooking[], remember: (booking: KnownBooking) => Promise<unknown>): Promise<void> {
  const date = lead.eventDate ?? "";
  const { contactId, dealId } = await ensureBooking({ ...lead, date, amount: lead.quote }, known, remember);

  await addNote(
    contactId,
    noteBody(
      "Quote from the team quote tool",
      [
        ["Quote", `$${lead.quote.toLocaleString("en-US")}, before sales tax`],
        ["Sent by", lead.sentBy],
        ["Event", `${lead.eventType}, ${lead.hours} hours with ${lead.dj}`],
        ["Event date", date],
        ["City", lead.city],
        ["Venue", lead.venue],
        ["Guest count", lead.guestCount],
        ["Upgrades", lead.upgrades.join(", ")],
        ["Client's budget", lead.budget],
        ["Phone given", lead.phone],
        ["Heard about inKey", lead.heardFrom],
      ],
      ""
    ),
    dealId
  );
}

export type AgreementStep = "sent" | "signed" | "approved" | "paid" | "closed";
const stepNotes: Record<AgreementStep, string> = {
  sent: "Agreement sent to the client",
  signed: "The client signed the agreement",
  approved: "James approved and signed the agreement",
  paid: "Payment received. The date is held.",
  closed: "Agreement closed without a booking",
};

/**
 * Keeps the HubSpot booking in step with its agreement. Sent, signed and approved sit in "Contract and retainer",
 * and paid moves it to "Booked". Closing an agreement only adds a note, since a corrected one often follows.
 */
export async function saveAgreementStep(
  step: AgreementStep,
  lead: Omit<BookingInput, "stage"> & { sentBy: string; paid?: number },
  known: KnownBooking[],
  remember: (booking: KnownBooking) => Promise<unknown>
): Promise<void> {
  let contactId: string, dealId: string | undefined;
  if (step === "closed") {
    // Never makes a booking or changes its stage: it may already be marked "Not booked".
    contactId = await fillContact(lead);
    dealId = (await findBooking(contactId, lead.date, known))?.id;
  } else {
    ({ contactId, dealId } = await ensureBooking({ ...lead, stage: step === "paid" ? stages.booked : stages.contract }, known, remember));
  }
  const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const total = usd(lead.amount);
  // The first payment is usually only the retainer, so the note says how much came in.
  const paid: [string, string][] = step === "paid" && lead.paid ? [["Amount paid", usd(lead.paid)]] : [];
  await addNote(contactId, noteBody(stepNotes[step], [...paid, ["Total", `${total}, plus any sales tax`], ["Event", `${lead.eventType} with ${lead.dj}`], ["Event date", lead.date], ["Sent by", lead.sentBy]], ""), dealId);
}
