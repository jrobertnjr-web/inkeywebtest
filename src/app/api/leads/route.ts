import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { crmReady, saveQuoteLead } from "@/lib/crm";
import { mailMoved, mailWelcome } from "@/lib/agreements/email";
import { hubFor, hubSchema, tickable } from "@/lib/hub";
import { privacy } from "@/lib/privacy";
import { checkPrice, gig } from "@/lib/quotes/check";
import { cardIsSound, eventNames, heardFromOptions, levels, makeCard, withNewSettings } from "@/lib/quotes/pricing";
import { leadRoles, leavingIds, profileSchema, stepIds } from "@/lib/team";
import * as store from "@/lib/quotes/store";

const email = z.string().trim().toLowerCase().pipe(z.email().max(200));
const amount = z.number().min(0).max(1_000_000);
const setup = z.object({
  costs: z
    .array(
      z.union([
        z.tuple([z.string(), z.string(), amount, z.string()]),
        z.tuple([z.string(), z.string(), amount, z.string(), z.enum(["%", "n"])]),
      ]),
    )
    .min(20)
    .max(80),
  ups: z.array(z.tuple([z.string(), z.string()])).max(20),
  parts: z.array(z.string()).length(9),
  notes: z.record(z.string(), z.string().max(400)),
});

const client = z.object({
  name: z.string().trim().min(1).max(200),
  email,
  phone: z.string().trim().max(40),
  date: z.union([z.literal(""), z.iso.date()]),
  venue: z.string().trim().max(200),
  guests: z.string().trim().max(20),
  heardFrom: z.union([z.literal(""), z.enum(heardFromOptions)]),
});

/** A saved quote can be half filled in, so nothing here is required or checked as an email yet. */
const text = (max: number) => z.string().trim().max(max);
const draftClient = z.object({ email: text(200), phone: text(40), date: client.shape.date, venue: text(200), guests: text(20), heardFrom: client.shape.heardFrom });

const action = z.discriminatedUnion("do", [
  z.object({ do: z.literal("code"), email }),
  z.object({ do: z.literal("verify"), email, code: z.string().trim().regex(/^\d{6}$/) }),
  z.object({ do: z.literal("signout") }),
  z.object({ do: z.literal("setup"), setup }),
  z.object({
    do: z.literal("prices"),
    values: z.record(z.string().max(20), amount),
    prefs: z.object({ showLow: z.boolean(), auto: z.boolean() }),
    publish: z.boolean(),
  }),
  z.object({ do: z.literal("saveQuote"), id: z.string().max(60).optional(), name: z.string().trim().min(1).max(200), gig, client: draftClient, shown: amount }),
  z.object({ do: z.literal("saveClient"), client, gig, shown: amount }),
  z.object({ do: z.literal("deleteQuote"), id: z.string().max(60) }),
  z.object({ do: z.literal("addLead"), name: z.string().trim().min(1).max(100), email, level: z.enum(levels) }),
  z.object({ do: z.literal("removeLead"), email }),
  z.object({ do: z.literal("changeEmail"), email, to: email }),
  z.object({ do: z.literal("tick"), key: z.string().max(1300), done: z.boolean() }),
  z.object({ do: z.literal("agree"), version: z.string().max(20) }),
  z.object({ do: z.literal("welcome"), email, level: z.enum(levels), as: z.enum(leadRoles).optional() }),
  z.object({ do: z.literal("saveProfile"), profile: profileSchema }),
  z.object({ do: z.literal("steps"), email, done: z.array(z.enum(stepIds)).max(stepIds.length) }),
  z.object({ do: z.literal("leaving"), email, done: z.array(z.enum(leavingIds)).max(leavingIds.length) }),
  z.object({ do: z.literal("leavingDone"), email }),
  z.object({ do: z.literal("hub"), hub: hubSchema }),
]);

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => reply({ error }, status);

async function sendCode(to: string, code: string) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "inKey DJ Collective <noreply@inkeydjcollective.com>",
    to,
    subject: `${code} is your inKey sign-in code`,
    text: `Your inKey team code is ${code}.\n\nIt works once and expires in 10 minutes. If you didn't ask for it, ignore this email.\n\ninKey DJ Collective`,
  });
  if (error) console.error("Resend rejected a sign-in code", error.name);
}

type User = NonNullable<Awaited<ReturnType<typeof store.currentUser>>>;

/** Works out the price again here, so what reaches HubSpot is always a real inKey price. Never sends pay, costs or profit. */
async function saveClient(user: User, input: { client: z.infer<typeof client>; gig: z.infer<typeof gig>; shown: number }) {
  if (!crmReady()) return fail("HubSpot isn't connected yet.", 503);
  if (await store.overLimit(`crm:${user.email}`, 60, 3600)) return fail("Too many saves. Please wait a while.", 429);
  const { client: c, gig: g, shown } = input;
  const price = await checkPrice(user, g, shown);
  if ("error" in price) return fail(price.error, price.status);

  try {
    await saveQuoteLead(
      {
        name: c.name,
        email: c.email,
        phone: c.phone || undefined,
        eventType: eventNames[g.type],
        eventDate: c.date || undefined,
        city: g.city === "Other" ? "Somewhere else" : g.city,
        venue: c.venue,
        guestCount: c.guests,
        heardFrom: c.heardFrom,
        dj: g.dj,
        hours: g.hours,
        upgrades: price.upgrades,
        quote: price.quote,
        budget: g.budget,
        sentBy: user.role === "owner" ? "James" : ((await store.leadName(user.email)) ?? user.email),
      },
      await store.knownBookings(c.email),
      (booking) => store.rememberBooking(c.email, booking),
    );
  } catch (error) {
    console.error("Could not save a quote to the CRM", error instanceof Error ? error.message : error);
    return fail("HubSpot didn't save it. Please try again.", 502);
  }
  // Doesn't say whether the client was already there, since another lead may have added them.
  return reply({ ok: true });
}

/** Saves a new quote, or updates one this person can open. The price is worked out again here, like everywhere else. */
async function saveQuote(user: User, input: { id?: string; name: string; gig: z.infer<typeof gig>; client: z.infer<typeof draftClient>; shown: number }) {
  if (await store.overLimit(`quote:${user.email}`, 60, 3600)) return fail("Too many saves. Please wait a while.", 429);
  const price = await checkPrice(user, input.gig, input.shown);
  if ("error" in price) return fail(price.error, price.status);
  const old = input.id ? await store.getQuote(input.id) : null;
  const mine = old && store.canUseQuote(user, old) ? old : null;
  const by = mine ? mine.by : { email: user.email, name: user.role === "owner" ? "James" : ((await store.leadName(user.email)) ?? user.email) };
  const quote = { id: mine?.id ?? randomUUID(), at: Date.now(), name: input.name, gig: input.gig, client: input.client, quote: price.quote, low: price.low, by, ...(mine?.from ? { from: mine.from } : {}) };
  await store.saveQuote(quote);
  return reply({ ok: true, quote });
}

/** The latest published prices. Finished prices only, for anyone signed in. James can also get the Team Hub file with ?hub. */
export async function GET(request: NextRequest) {
  if (!store.storeReady) return fail("Not set up yet.", 503);
  try {
    const user = await store.currentUser();
    if (!user) return fail("Please sign in.", 401);
    if (request.nextUrl.searchParams.has("hub")) return user.role === "owner" ? reply((await store.getHub()) ?? {}) : fail("Only James can do that.", 403);
    return reply({ published: await store.getPublished() });
  } catch (error) {
    console.error(error);
    return fail("Couldn't load prices. Please try again.", 502);
  }
}

export async function POST(request: NextRequest) {
  if (!store.storeReady) return fail("Not set up yet.", 503);
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return fail("Please reload the page.", 403);

  const parsed = action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Please check what you entered and try again.", 400);
  const input = parsed.data;

  try {
    if (input.do === "code") {
      if (!process.env.RESEND_API_KEY) return fail("Sign-in email isn't set up yet.", 503);
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
      if (await store.overLimit(`ip:${ip}`, 20, 3600)) return fail("Too many tries. Please wait an hour.", 429);
      // Same answer either way, so nobody can use this form to find out who is on the list.
      after(async () => {
        try {
          if (!(await store.memberRole(input.email)) || (await store.overLimit(`code:${input.email}`, 6, 3600))) return;
          await sendCode(input.email, await store.createCode(input.email));
        } catch (error) {
          console.error("Sign-in code failed", error);
        }
      });
      return reply({ ok: true });
    }

    if (input.do === "verify") {
      if (!(await store.useCode(input.email, input.code)) || !(await store.memberRole(input.email)))
        return fail("That code didn't work. Check it, or ask for a new one.", 401);
      await store.signIn(input.email);
      return reply({ ok: true });
    }

    if (input.do === "signout") {
      await store.signOut();
      return reply({ ok: true });
    }

    // Anyone signed in can save their own ticks and their own yes to the privacy page.
    if (input.do === "tick" || input.do === "agree") {
      const member = await store.currentMember();
      if (!member) return fail("Please sign in.", 401);
      if (input.do === "agree") {
        if (input.version !== privacy.version) return fail("This page has changed. Please reload and read it again.", 409);
        await store.agree(member.email);
        return reply({ ok: true });
      }
      const hub = await store.getHub();
      if (!hub || !tickable(hubFor(hub, member.role)).some((t) => t.key === input.key)) return fail("This step has changed. Please reload the page.", 409);
      await store.setTick(member.email, input.key, input.done);
      return reply({ ok: true });
    }

    // DJs can save their own details and nothing else.
    if (input.do === "saveProfile") {
      const member = await store.currentMember();
      if (member?.role !== "dj" && member?.role !== "approved") return fail("Only DJs can send their details here.", 403);
      await store.saveProfile(member.email, { ...input.profile, at: Date.now() });
      return reply({ ok: true });
    }

    const user = await store.currentUser();
    if (!user) return fail("Please sign in.", 401);

    if (input.do === "saveClient") return await saveClient(user, input);

    if (input.do === "saveQuote") return await saveQuote(user, input);
    if (input.do === "deleteQuote") {
      const found = await store.getQuote(input.id);
      if (found && !store.canUseQuote(user, found)) return fail("We can't find that quote.", 404);
      await store.deleteQuote(input.id);
      return reply({ ok: true });
    }

    // Everything below is for the owner only.
    if (user.role !== "owner") return fail("Only James can do that.", 403);

    switch (input.do) {
      case "setup":
        if (await store.getSetup()) return fail("Your starting numbers are already loaded.", 409);
        if (!cardIsSound(makeCard(withNewSettings(input.setup), {}, false))) return fail("That file is missing some numbers.", 400);
        await store.setSetup(input.setup);
        return reply({ ok: true });
      case "prices": {
        const base = await store.getSetup();
        if (!base) return fail("Load your starting numbers first.", 409);
        const known = new Set(base.costs.map((c) => c[0]));
        const values = Object.fromEntries(Object.entries(input.values).filter(([key]) => known.has(key)));
        await store.setValues(values);
        await store.setPrefs(input.prefs);
        if (!input.publish) return reply({ ok: true });
        const card = makeCard(base, values, input.prefs.showLow);
        if (!cardIsSound(card)) return fail("Saved, but not published. One of your numbers gives a price of zero or less.", 422);
        const published = { card, at: Date.now() };
        await store.setPublished(published);
        return reply({ ok: true, published });
      }
      case "addLead": {
        const before = await store.getLead(input.email);
        await store.addLead({ email: input.email, name: input.name, level: input.level });
        // Without full access they can't reach their clients any more, so James picks them up.
        if (before && input.level !== "lead") await store.handOverWork(input.email, { email: user.email, name: "James" });
        await store.forgetLeaver(input.email);
        return reply({ ok: true, lead: { email: input.email, name: input.name, level: input.level }, to: { email: user.email, name: "James" } });
      }
      case "removeLead":
        return reply({ ok: true, leaver: await store.letGo(input.email, { email: user.email, name: "James" }), to: { email: user.email, name: "James" } });
      case "leaving": {
        const leaver = await store.getLeaver(input.email);
        if (!leaver) return fail("That checklist is already finished.", 404);
        await store.saveLeaver({ ...leaver, done: input.done });
        return reply({ ok: true });
      }
      case "leavingDone":
        await store.forgetLeaver(input.email);
        return reply({ ok: true });
      case "changeEmail": {
        const lead = await store.getLead(input.email);
        if (!lead) return fail("They're not on the list any more.", 404);
        if (await store.memberRole(input.to)) return fail("That email is already in use here.", 409);
        await store.changeEmail(lead, input.to);
        // They've already moved, so a failed email is only something for James to know about.
        const told = await mailMoved(lead, input.to).then(() => true, (error) => {
          console.error("Email change notice failed", error instanceof Error ? error.message : error);
          return false;
        });
        return reply({ ok: true, email: input.to, told });
      }
      case "welcome": {
        const lead = await store.getLead(input.email);
        if (!lead) return fail("They're not on the list any more.", 404);
        // James read the email for one level, so never send the one for another.
        if ((lead.level ?? "lead") !== input.level) return fail("Their access changed. Please reload and read the email again.", 409);
        if (await store.overLimit(`welcome:${input.email}`, 5, 3600)) return fail("That's a lot of emails. Please wait an hour.", 429);
        try {
          await mailWelcome(lead.email, lead.name, input.level, input.as);
        } catch (error) {
          console.error("Welcome email failed", error instanceof Error ? error.message : error);
          return fail("The email didn't send. Please try again.", 502);
        }
        const welcomed = { level: input.level, at: Date.now() };
        await store.saveWelcomed(lead.email, welcomed);
        return reply({ ok: true, welcomed });
      }
      case "steps":
        if (!(await store.leadName(input.email))) return fail("They're not on the list any more.", 404);
        await store.saveSteps(input.email, input.done);
        return reply({ ok: true });
      case "hub":
        await store.setHub(input.hub);
        return reply({ ok: true });
    }
  } catch (error) {
    console.error(error);
    return fail("Something went wrong. Please try again.", 502);
  }
}
