import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { cardIsSound, makeCard, withNewSettings } from "@/lib/quotes/pricing";
import * as store from "@/lib/quotes/store";

const email = z.string().trim().toLowerCase().pipe(z.email().max(200));
const amount = z.number().min(0).max(1_000_000);
const gig = z.object({
  type: z.enum(["wedding", "corp", "party"]),
  city: z.string().max(40),
  dj: z.string().max(40),
  hours: z.number().min(1).max(14),
  gear: z.enum(["dj", "inkey", "rent"]),
  travel: z.string().max(20),
  rent: z.string().max(20),
  photo: z.enum(["share", "pay", "none"]),
  ups: z.record(z.string().max(20), z.boolean()),
  budget: z.string().max(20),
  client: z.string().max(200),
});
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
  z.object({ do: z.literal("saveQuote"), name: z.string().trim().min(1).max(200), gig, quote: amount, low: amount }),
  z.object({ do: z.literal("deleteQuote"), id: z.string().max(60) }),
  z.object({ do: z.literal("addLead"), name: z.string().trim().min(1).max(100), email }),
  z.object({ do: z.literal("removeLead"), email }),
]);

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => reply({ error }, status);

async function sendCode(to: string, code: string) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "inKey DJ Collective <noreply@inkeydjcollective.com>",
    to,
    subject: `${code} is your inKey sign-in code`,
    text: `Your inKey quote tool code is ${code}.\n\nIt works once and expires in 10 minutes. If you didn't ask for it, ignore this email.\n\ninKey DJ Collective`,
  });
  if (error) console.error("Resend rejected a sign-in code", error.name);
}

/** The latest published prices. Finished prices only, for anyone signed in. */
export async function GET() {
  if (!store.storeReady) return fail("Not set up yet.", 503);
  try {
    if (!(await store.currentUser())) return fail("Please sign in.", 401);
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
          if (!(await store.roleFor(input.email)) || (await store.overLimit(`code:${input.email}`, 6, 3600))) return;
          await sendCode(input.email, await store.createCode(input.email));
        } catch (error) {
          console.error("Sign-in code failed", error);
        }
      });
      return reply({ ok: true });
    }

    if (input.do === "verify") {
      if (!(await store.useCode(input.email, input.code)) || !(await store.roleFor(input.email)))
        return fail("That code didn't work. Check it, or ask for a new one.", 401);
      await store.signIn(input.email);
      return reply({ ok: true });
    }

    if (input.do === "signout") {
      await store.signOut();
      return reply({ ok: true });
    }

    // Everything below is for the owner only.
    const user = await store.currentUser();
    if (!user) return fail("Please sign in.", 401);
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
      case "saveQuote": {
        const quote = { id: randomUUID(), at: Date.now(), name: input.name, gig: input.gig, quote: input.quote, low: input.low };
        await store.saveQuote(quote);
        return reply({ ok: true, quote });
      }
      case "deleteQuote":
        await store.deleteQuote(input.id);
        return reply({ ok: true });
      case "addLead":
        await store.addLead({ email: input.email, name: input.name });
        return reply({ ok: true, lead: { email: input.email, name: input.name } });
      case "removeLead":
        await store.removeLead(input.email);
        return reply({ ok: true });
    }
  } catch (error) {
    console.error(error);
    return fail("Something went wrong. Please try again.", 502);
  }
}
