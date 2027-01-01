import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import * as core from "@/lib/agreements/core";
import * as mail from "@/lib/agreements/email";
import { crmReady, saveAgreementStep, type AgreementStep } from "@/lib/crm";
import { checkPrice, gig } from "@/lib/quotes/check";
import { eventNames, homes } from "@/lib/quotes/pricing";
import * as store from "@/lib/quotes/store";

const email = z.string().trim().toLowerCase().pipe(z.email().max(200));
const words = (max: number) => z.string().trim().min(1).max(max);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const details = z.object({
  client: words(200),
  email,
  phone: words(40),
  address: words(300),
  date: z.iso.date(),
  start: time,
  end: time,
  location: words(300),
  notes: z.string().trim().max(2000),
  total: z.number().positive().max(1_000_000).multipleOf(0.01),
  expires: z.iso.date(),
});
const id = z.string().max(60);
const link = z.string().min(20).max(60);
const name = z.string().trim().min(2).max(200);

const action = z.discriminatedUnion("do", [
  z.object({ do: z.literal("create"), details, gig, shown: z.number().min(0).max(1_000_000), both: z.boolean().optional() }),
  z.object({ do: z.literal("resend"), id }),
  z.object({ do: z.literal("close"), id }),
  z.object({ do: z.literal("approve"), id, name, agree: z.literal(true) }),
  z.object({ do: z.literal("paid"), id }),
  z.object({ do: z.literal("balance"), id }),
  z.object({ do: z.literal("paylink"), id, payment: z.enum(["first", "balance"]), url: z.string().trim().max(2000) }),
  z.object({ do: z.literal("sheet"), id, to: email }),
  z.object({ do: z.literal("swap"), id, dj: z.string().max(40), agreed: z.literal(true), both: z.boolean().optional() }),
  z.object({ do: z.literal("refund"), id, amount: z.number().min(0).max(1_000_000).multipleOf(0.01), canceled: z.boolean() }),
  z.object({ do: z.literal("review"), id, skip: z.boolean() }),
  z.object({ do: z.literal("settle"), name: words(200), amount: z.number().positive().max(1_000_000) }),
  z.object({ do: z.literal("sign"), token: link, name, print: z.string().max(80), agree: z.literal(true) }),
]);

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => reply({ error }, status);

/** The change is already saved, so a failed email becomes a warning, never an error that invites a second try. */
async function mailed(work: Promise<unknown>, warning: string) {
  try {
    await work;
    return undefined;
  } catch (error) {
    console.error("Agreement email failed", error instanceof Error ? error.message : error);
    return warning;
  }
}

/** Moves the client's HubSpot booking along. The agreement never waits on it: if HubSpot is down, the team gets a warning. */
async function track(step: AgreementStep, a: core.Agreement) {
  if (!crmReady()) return undefined;
  try {
    await saveAgreementStep(
      step,
      { name: a.client, email: a.email, phone: a.phone, eventType: eventNames[a.event.type], dj: core.playing(a), date: a.date, amount: a.total, paid: a.due, sentBy: a.from ?? a.by.name },
      await store.knownBookings(a.email),
      (booking) => store.rememberBooking(a.email, booking),
    );
    return undefined;
  } catch (error) {
    console.error("Could not update the booking in HubSpot", error instanceof Error ? error.message : error);
    return "HubSpot didn't update, so move this booking there yourself.";
  }
}
/** Emails and HubSpot run side by side, and any warnings come back together. */
const both = async (...work: Promise<string | undefined>[]) => (await Promise.all(work)).filter(Boolean).join(" ") || undefined;

export async function GET(request: NextRequest) {
  if (!store.storeReady) return fail("Not set up yet.", 503);
  try {
    const user = await store.currentUser();
    if (!user) return fail("Please sign in.", 401);
    // Is this DJ already taken that day? Looks at everyone's agreements, but only names clients the person can already see.
    const dj = request.nextUrl.searchParams.get("dj");
    const date = request.nextUrl.searchParams.get("date");
    if (dj && date) return reply({ busy: core.busyDays(await store.everyAgreement(), dj, date, (a) => user.role === "owner" || a.by.email === user.email) });
    return reply({ agreements: (await store.listAgreements(user)).map(core.teamView) });
  } catch (error) {
    console.error(error);
    return fail("Couldn't load agreements. Please try again.", 502);
  }
}

export async function POST(request: NextRequest) {
  if (!store.storeReady) return fail("Not set up yet.", 503);
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return fail("Please reload the page.", 403);
  const parsed = action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Please check what you entered and try again.", 400);
  const input = parsed.data;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const device = (request.headers.get("user-agent") ?? "").slice(0, 300);

  try {
    const user = await store.currentUser();

    if (input.do === "sign") {
      if (user) return fail("You're signed in as the inKey team. Only the client can sign here.", 403);
      if (await store.overLimit(`sign:${ip}`, 30, 3600)) return fail("Too many tries. Please wait an hour.", 429);
      const found = await store.agreementByLink("client", input.token);
      if (!found) return fail("We can't find this agreement. Please contact us.", 404);
      if (input.print !== found.print) return fail("Please reload the page and read the agreement again.", 409);
      const signed = await store.changeAgreement(found.id, (a) => core.clientSigns(a, { name: input.name, at: Date.now(), ip, device }));
      if (!signed) return fail("We can't find this agreement. Please contact us.", 404);
      after(() => track("signed", signed));
      await mailed(mail.mailSigned(signed, store.owners()), "");
      return reply({ ok: true, agreement: core.clientView(signed) });
    }

    if (!user) return fail("Please sign in.", 401);
    const owner = user.role === "owner";

    if (input.do === "create") {
      const mailingAddress = process.env.INKEY_MAILING_ADDRESS?.trim();
      if (!mailingAddress) return fail("inKey's mailing address isn't set up yet, so this can't be sent. Tell James.", 503);
      if (await store.overLimit(`agreement:${user.email}`, 40, 3600)) return fail("Too many agreements. Please wait a while.", 429);
      const price = await checkPrice(user, input.gig, input.shown);
      if ("error" in price) return fail(price.error, price.status);
      const { total } = input.details;
      if (!owner && total > price.quote) return fail("The total can't be more than the quote.", 400);
      if (!owner && total < (price.low ?? price.quote)) return fail(price.low === null ? "Check with James before going below the quote." : "That's below the lowest price. Check with James.", 400);
      if (!input.both && core.sameDay(await store.everyAgreement(), input.gig.dj, input.details.date).length)
        return fail(`${input.gig.dj} already has an event that day. Go back, check with them, then tick the box to send it anyway.`, 409);
      const a = core.create({
        mailingAddress,
        ids: { id: randomUUID(), token: store.newToken(), sheet: store.newToken() },
        details: input.details,
        event: { type: input.gig.type, dj: input.gig.dj, hours: input.gig.hours, upgrades: price.upgrades },
        quoted: price.quote,
        by: { email: user.email, name: owner ? "James" : ((await store.leadName(user.email)) ?? user.email) },
      });
      a.print = store.fingerprint(core.contractText(a));
      await store.addAgreement(a);
      return reply({ agreement: core.teamView(a), warning: await both(mailed(mail.mailClient(a), "Saved, but the email didn't go out. Copy the client's link and send it yourself."), track("sent", a)) });
    }

    // Commission paid to one person, for everything they're owed right now.
    if (input.do === "settle") {
      if (!owner) return fail("Only James can do that.", 403);
      const rate = await store.commissionRate();
      const all = await store.everyAgreement();
      const person = rate === undefined ? undefined : core.commissions(all, rate).find((p) => p.name === input.name);
      if (rate === undefined || !person || person.owed !== input.amount) return fail("That amount just changed. Reload the page and check it.", 409);
      for (const line of person.lines)
        if (line.earned !== line.paid) await store.changeAgreement(line.id, (a) => ({ ...a, rate: a.rate ?? rate, commission: { paid: line.earned, at: Date.now() } }));
      return reply({ agreements: (await store.listAgreements(user)).map(core.teamView) });
    }

    // Salespeople can only touch the agreements they sent.
    const found = await store.getAgreement(input.id);
    if (!found || (!owner && found.by.email !== user.email)) return fail("We can't find that agreement.", 404);
    if (["approve", "paid", "balance", "paylink", "refund"].includes(input.do) && !owner) return fail("Only James can do that.", 403);
    const change = (step: (a: core.Agreement) => core.Agreement) => store.changeAgreement(found.id, step).then((a) => a!);

    let a = found;
    let warning: string | undefined;
    if (input.do === "resend") {
      if (found.status !== "sent" || core.isExpired(found)) return fail("Only an agreement that's still open to sign can be sent again.", 409);
      if (await store.overLimit(`resend:${found.id}`, 5, 86_400)) return fail("That's been sent several times today. Try calling the client.", 429);
      if (await mailed(mail.mailClient(found), "failed")) return fail("The email didn't go out. Please try again.", 502);
    } else if (input.do === "close") {
      a = await change((x) => core.close(x, owner));
      warning = await track("closed", a);
    } else if (input.do === "approve") {
      a = await change((x) => core.inkeySigns(x, { name: input.name, at: Date.now(), ip, device }));
      warning = await both(mailed(mail.mailApproved(a), "Signed and saved, but the email with the PDF didn't go out. Download the PDF and send it yourself."), track("approved", a));
    } else if (input.do === "paid") {
      const rate = await store.commissionRate();
      a = await change((x) => core.markPaid(x, rate));
      warning = await both(mailed(mail.mailPaid(a), "Saved, but the confirmation email didn't go out. Let the client know yourself."), track("paid", a));
    } else if (input.do === "balance") {
      a = await change((x) => core.markBalancePaid(x));
      warning = await mailed(mail.mailBalancePaid(a), "Saved, but the confirmation email didn't go out. Let the client know yourself.");
    } else if (input.do === "swap") {
      if (!(input.dj in homes)) return fail("Please pick a DJ.", 400);
      if (!input.both && core.sameDay(await store.everyAgreement(), input.dj, found.date, found.id).length) return fail(`${input.dj} already has an event that day. Check with them, then tick the box to change it anyway.`, 409);
      a = await change((x) => core.swapDj(x, input.dj));
    } else if (input.do === "refund") {
      a = await change((x) => core.setRefund(x, input.amount, input.canceled));
    } else if (input.do === "review") {
      a = await change((x) => ({ ...x, noReview: input.skip }));
    } else if (input.do === "paylink") {
      if (await store.overLimit(`paylink:${found.id}`, 10, 86_400)) return fail("That's been sent several times today. Try calling the client.", 429);
      a = await change((x) => core.addPayLink(x, input.payment, input.url));
      warning = await mailed(mail.mailPayLink(a), "The Pay button is on the client's page, but the email didn't go out. Press send to try again.");
    } else {
      if (found.status !== "paid" || found.canceledAt) return fail("The event sheet goes out once the retainer is in.", 409);
      if (await store.overLimit(`sheet:${found.id}`, 10, 86_400)) return fail("That's been sent several times today.", 429);
      if (await mailed(mail.mailSheet(found, input.to), "failed")) return fail("The email didn't go out. Please try again.", 502);
      a = await change((x) => core.sendSheet(x, input.to));
      await store.rememberDj(core.playing(a), input.to);
    }
    return reply({ agreement: core.teamView(a), warning });
  } catch (error) {
    if (error instanceof core.Refused) return fail(error.message, 409);
    console.error(error);
    return fail("Something went wrong. Please try again.", 502);
  }
}
