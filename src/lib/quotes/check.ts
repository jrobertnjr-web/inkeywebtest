import "server-only";
import { z } from "zod";
import { allCosts, cardPrice, fullPrice, homes, type Gig } from "./pricing";
import * as store from "./store";

export const gig = z.object({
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

type User = NonNullable<Awaited<ReturnType<typeof store.currentUser>>>;
type Checked = { quote: number; low: number | null; upgrades: string[] } | { error: string; status: number };

/** Works out the price again on the server, so a saved quote or agreement always starts from a real inKey price. */
export async function checkPrice(user: User, g: Gig, shown: number): Promise<Checked> {
  if (!(g.dj in homes)) return { error: "Please pick a DJ.", status: 400 };
  let price: { quote: number; low: number | null };
  let ups: string[][];
  if (user.role === "owner") {
    const base = await store.getSetup();
    if (!base) return { error: "Load your starting numbers first.", status: 409 };
    price = fullPrice(g, allCosts(base, await store.getValues()), base.ups);
    ups = base.ups;
  } else {
    const published = await store.getPublished();
    if (!published) return { error: "No prices are published yet. Check with James.", status: 409 };
    if (g.hours < 2 || g.hours > 10 || !Number.isInteger(g.hours * 2)) return { error: "Please check the hours.", status: 400 };
    price = cardPrice(g, published.card);
    ups = published.card.ups.map(([key, label]) => [key, label]);
  }
  if (Math.round(price.quote) !== Math.round(shown)) return { error: "Prices just changed. Reload the page and check the new quote first.", status: 409 };
  return { quote: Math.round(price.quote), low: price.low === null ? null : Math.round(price.low), upgrades: ups.filter(([key]) => g.ups[key]).map(([, label]) => label) };
}
