import * as core from "@/lib/agreements/core";
import type { Gig } from "@/lib/quotes/pricing";

type Answer = { agreement: core.TeamView; warning?: string };
export type Draft = { details: core.Details; gig: Gig; shown: number; upgrades: string[]; both?: boolean };
export type TeamApi = {
  list: () => Promise<core.TeamView[]>;
  busy: (dj: string, date: string) => Promise<core.Busy[]>;
  settle: (name: string, amount: number, rate: number) => Promise<core.TeamView[]>;
  create: (draft: Draft) => Promise<Answer>;
  act: (body: { do: "resend" | "close" | "paid" | "balance"; id: string } | { do: "paylink"; id: string; payment: core.Payment; url: string } | { do: "approve"; id: string; name: string; agree: true } | { do: "sheet"; id: string; to: string } | { do: "swap"; id: string; dj: string; agreed: true; both?: boolean } | { do: "refund"; id: string; amount: number; canceled: boolean } | { do: "review"; id: string; skip: boolean }) => Promise<Answer>;
};

async function call<T>(body?: object, query = ""): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/agreements${query}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
  } catch {
    throw new Error("No connection. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export const liveApi: TeamApi = {
  list: async () => (await call<{ agreements: core.TeamView[] }>()).agreements,
  busy: async (dj, date) => (await call<{ busy: core.Busy[] }>(undefined, `?${new URLSearchParams({ dj, date })}`)).busy,
  settle: async (name, amount) => (await call<{ agreements: core.TeamView[] }>({ do: "settle", name, amount })).agreements,
  create: ({ details, gig, shown, both }) => call({ do: "create", details, gig, shown, both }),
  act: (body) => call(body),
};
export const signLive = (token: string, print: string, name: string) => call<{ agreement: core.ClientView }>({ do: "sign", token, print, name, agree: true });

// ---- Preview only: the same rules, kept in this browser. Nothing is sent. ----
const KEY = "inkey-agreement-preview";
export const demoAll = (): core.Agreement[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};
const keep = (all: core.Agreement[]) => localStorage.setItem(KEY, JSON.stringify(all));
export function demoChange(id: string, step: (a: core.Agreement) => core.Agreement) {
  const all = demoAll();
  const at = all.findIndex((a) => a.id === id);
  if (at < 0) throw new Error("We can't find that agreement.");
  all[at] = step(all[at]);
  keep(all);
  return all[at];
}
const demoEmail = (what: string) => `Preview: nothing was emailed. The live tool ${what}.`;
export const demoApi: TeamApi = {
  list: async () => demoAll().sort((a, b) => b.at - a.at).map(core.teamView),
  busy: async (dj, date) => core.busyDays(demoAll(), dj, date, () => true),
  settle: async (name, _amount, rate) => {
    for (const line of core.commissions(demoAll(), rate).find((p) => p.name === name)?.lines ?? []) demoChange(line.id, (a) => ({ ...a, commission: { paid: line.earned, at: Date.now() } }));
    return demoApi.list();
  },
  create: async ({ details, gig, shown, upgrades }) => {
    const id = crypto.randomUUID();
    const a = core.create({
      ids: { id, token: `c-${id}`, sheet: `s-${id}` },
      details,
      event: { type: gig.type, dj: gig.dj, hours: gig.hours, upgrades },
      quoted: shown,
      by: { email: "james@example.com", name: "James" },
    });
    keep([...demoAll(), { ...a, print: "preview" }]);
    return { agreement: core.teamView(a), warning: demoEmail("emails the client their private link. Press “Open client's page” to see it") };
  },
  act: async (body) => {
    const now = Date.now();
    const [step, what]: [(a: core.Agreement) => core.Agreement, string] =
      body.do === "approve" ? [(a) => core.inkeySigns(a, { name: body.name, at: now }), "emails the signed PDF to the client and the salesperson"]
      : body.do === "paid" ? [(a) => core.markPaid(a), "tells the client their date is held"]
      : body.do === "balance" ? [(a) => core.markBalancePaid(a), "tells the client they're paid up"]
      : body.do === "paylink" ? [(a) => core.addPayLink(a, body.payment, body.url), "emails the client a Pay button"]
      : body.do === "sheet" ? [(a) => core.sendSheet(a, body.to), "emails the DJ their event sheet"]
      : body.do === "swap" ? [(a) => core.swapDj(a, body.dj), "changes who gets the event sheet"]
      : body.do === "refund" ? [(a) => core.setRefund(a, body.amount, body.canceled), "keeps this record"]
      : body.do === "review" ? [(a) => ({ ...a, noReview: body.skip }), "keeps this choice"]
      : body.do === "close" ? [(a) => core.close(a, true), "stops the client's link from being signed"]
      : [(a) => a, "emails the client their link again"];
    return { agreement: core.teamView(demoChange(body.id, step)), warning: demoEmail(what) };
  },
};
