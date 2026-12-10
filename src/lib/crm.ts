// Saves website inquiries to HubSpot (free CRM) so every booking request and review
// lands in one customer list. Email notifications still go out separately; this is
// best-effort and never blocks or fails a form submission.
//
// Setup: create a HubSpot "private app" (Settings → Integrations → Private Apps) with
// ONLY these scopes: crm.objects.contacts.write, crm.objects.contacts.read,
// crm.objects.deals.write. Put its token in HUBSPOT_ACCESS_TOKEN (server-only env var,
// never NEXT_PUBLIC_). If the token is missing, saving is skipped.

const HUBSPOT_API = "https://api.hubapi.com";
const TIMEOUT_MS = 8000;

// HubSpot-defined association type ids.
const NOTE_TO_CONTACT = 202;
const DEAL_TO_CONTACT = 3;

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

async function hubspot<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${HUBSPOT_API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    // Log status and HubSpot's error category only, never the submitted data.
    const detail = await res.json().catch(() => ({}));
    throw new Error(`HubSpot ${path} failed: ${res.status} ${detail?.category ?? ""}`.trim());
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

async function addNote(contactId: string, html: string): Promise<void> {
  await hubspot("/crm/v3/objects/notes", {
    properties: { hs_timestamp: new Date().toISOString(), hs_note_body: html },
    associations: [
      { to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: NOTE_TO_CONTACT }] },
    ],
  });
}

async function addDeal(contactId: string, lead: BookingLead): Promise<void> {
  const dj = lead.preferredDj && lead.preferredDj !== "No preference" ? ` · ${lead.preferredDj}` : "";
  const dealname = [lead.eventType || "Event", lead.name, lead.eventDate].filter(Boolean).join(" · ") + dj;
  await hubspot("/crm/v3/objects/deals", {
    properties: {
      dealname: dealname.slice(0, 250),
      pipeline: "default",
      dealstage: "appointmentscheduled", // first stage of HubSpot's default pipeline
    },
    associations: [
      { to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: DEAL_TO_CONTACT }] },
    ],
  });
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
