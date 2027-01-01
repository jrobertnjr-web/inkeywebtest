"use client";

import Link from "next/link";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  allCosts, cardIsSound, cardPrice, clientText, defaultHours, extras, fullPrice, heardFromOptions, homes, isAway, makeCard, newClient, newGig, num, usd, verdict, withDefaults,
  type Card, type Costs, type EventType, type Gig, type Lead, type Level, type OwnerData, type Published, type SavedQuote, type Setup,
} from "@/lib/quotes/pricing";
import { AgreementList } from "@/components/agreements/AgreementList";
import { NewAgreement } from "@/components/agreements/NewAgreement";
import { demoApi, liveApi } from "@/components/agreements/api";
import type { TeamView } from "@/lib/agreements/core";
import { messageOf, send } from "./api";
import { Choices, Field, Note, Panel, Switch, inputClass, smallButton } from "./parts";

const types = [["wedding", "Wedding"], ["corp", "Corporate"], ["party", "Private party"]] as const;
const cities = [["Austin", "Austin"], ["Tampa", "Tampa"], ["Other", "Somewhere else"]] as const;
const djs = Object.keys(homes).map((dj) => [dj, dj] as const);
const access = [
  ["dj", "DJ: Team Hub only"],
  ["sales", "Sales trainee: Team Hub only"],
  ["lead", "City lead or sales: full access"],
] as const satisfies readonly (readonly [Level, string])[];
const gears = [["dj", "DJ brings it"], ["inkey", "inKey owns it"], ["rent", "Rent it"]] as const;
const photos = [["share", "Average it in"], ["pay", "inKey pays"], ["none", "None"]] as const;
const tones = { go: "bg-primary text-primary-foreground", careful: "bg-[#f2cf7a] text-[#1d1500]", pass: "bg-[#ffb4a8] text-[#2b0500]" };

type Props = { published: Published | null; owner?: OwnerData; demo?: boolean; quotes?: SavedQuote[]; agreements?: TeamView[]; djEmails?: Record<string, string> };

export function QuoteTool(props: Props) {
  if (props.owner && !props.owner.setup) return <FirstSetup />;
  return <Tool {...props} />;
}

/** First visit: the owner loads the starting numbers from a private file, since this repo is public. */
function FirstSetup() {
  const [note, setNote] = useState("");
  async function load(file?: File) {
    if (!file) return;
    setNote("Loading…");
    try {
      const raw = JSON.parse(await file.text());
      await send({ do: "setup", setup: typeof raw.json === "string" ? JSON.parse(raw.json) : raw });
      location.reload();
    } catch (e) {
      setNote(e instanceof SyntaxError ? "That isn't the starting numbers file." : messageOf(e));
    }
  }
  return (
    <div className="mx-auto max-w-md py-12">
      <h1 className="font-display text-4xl">Load your starting numbers</h1>
      <p className="my-6 text-muted">Pick the private numbers file. You only do this once, and leads can&apos;t see it.</p>
      <input type="file" accept="application/json,.json" aria-label="Starting numbers file" onChange={(e) => load(e.target.files?.[0])} className={inputClass} />
      <Note live>{note}</Note>
    </div>
  );
}

function Tool({ published: firstPublished, owner, demo, quotes: firstQuotes = [], agreements = [], djEmails = {} }: Props) {
  const api = demo ? demoApi : liveApi;
  const [view, setView] = useState<"quote" | "new" | "agreements">("quote");
  const [deals, setDeals] = useState(agreements);
  const [dealNote, setDealNote] = useState("");
  const setup = owner?.setup ?? null;
  const [published, setPublished] = useState(firstPublished);
  const [values, setValues] = useState<Costs>(owner?.values ?? {});
  const [prefs, setPrefs] = useState(owner?.prefs ?? { showLow: false, auto: false });
  const [quotes, setQuotes] = useState(firstQuotes);
  const [opened, setOpened] = useState<SavedQuote | null>(null);
  const [leads, setLeads] = useState(owner?.leads ?? []);
  const [peek, setPeek] = useState(false);
  const [resets, setResets] = useState(0);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [client, setClient] = useState(newClient);
  const [crm, setCrm] = useState({ busy: false, note: "" });
  const costs = setup && !peek ? allCosts(setup, values) : null;
  const [gig, setGig] = useState<Gig>(() => (costs ? withDefaults(newGig(), costs) : newGig()));

  // Emails link straight to the list. It refreshes when someone comes back to the page.
  useEffect(() => {
    const load = () => {
      if (!document.hidden) api.list().then(setDeals).catch(() => {});
    };
    const follow = () => location.hash === "#agreements" && setView("agreements");
    follow();
    if (demo) load();
    window.addEventListener("hashchange", follow);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("focus", load);
    return () => {
      window.removeEventListener("hashchange", follow);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("focus", load);
    };
  }, [api, demo]);
  function show(next: typeof view) {
    setView(next);
    if (next !== "agreements") setDealNote("");
    history.replaceState(null, "", next === "agreements" ? "#agreements" : location.pathname);
    scrollTo(0, 0);
  }

  // Leads pick up new prices about once a minute, and when they come back to the page.
  const isLead = !owner;
  useEffect(() => {
    if (!isLead) return;
    const refresh = async () => {
      if (document.hidden) return;
      const res = await fetch("/api/leads", { cache: "no-store" }).catch(() => null);
      if (res?.status === 401) location.reload();
      else if (res?.ok) setPublished((await res.json()).published);
    };
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [isLead]);

  // Saves run one at a time, so an older one can't land on top of a newer one.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = setup ? makeCard(setup, values, prefs.showLow) : null;
  const upToDate = !!pending && JSON.stringify(pending) === JSON.stringify(published?.card);

  function savePrices(nextValues: Costs, nextPrefs: typeof prefs, publish: boolean) {
    clearTimeout(timer.current);
    if (demo) {
      if (publish) {
        const card = makeCard(setup!, nextValues, nextPrefs.showLow);
        if (!cardIsSound(card)) return setStatus("Not published. One of your numbers gives a price of zero or less.");
        setPublished({ card, at: Date.now() });
      }
      return setStatus(publish ? "Published (preview only)." : "");
    }
    setStatus(publish ? "Publishing…" : "Saving…");
    queue.current = queue.current.then(async () => {
      try {
        const res = await send<{ published?: Published }>({ do: "prices", values: nextValues, prefs: nextPrefs, publish });
        if (res.published) setPublished(res.published);
        setStatus(publish ? "Published. Leads with the tool open get it within about a minute." : "Saved. Leads don't have it until you publish.");
      } catch (e) {
        setStatus(messageOf(e));
      }
    });
  }

  function changeCost(key: string, start: number, text: string) {
    const next = { ...values };
    const n = num(text);
    if (n === start) delete next[key];
    else next[key] = n;
    setValues(next);
    if (setup && ["trav", "travS", "away", "rent"].includes(key)) setGig((g) => ({ ...withDefaults(g, allCosts(setup, next)), gear: g.gear }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => savePrices(next, prefs, false), 600);
  }

  const change = (patch: Partial<Gig>, reset = false) =>
    setGig((g) => {
      const next = { ...g, ...patch };
      return reset && costs ? withDefaults(next, costs) : next;
    });
  function changeCity(city: string) {
    const stay = city === "Other" || homes[gig.dj] === city;
    change({ city, dj: stay ? gig.dj : (Object.keys(homes).find((dj) => homes[dj] === city) ?? gig.dj) }, true);
  }

  const card: Card | null = published?.card ?? null;
  const header = (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-3xl">{costs ? "Quotes and costs" : owner ? "What leads see" : "Team quotes"}</h1>
      {owner && peek ? (
        <button type="button" className={smallButton} onClick={() => setPeek(false)}>Back to my view</button>
      ) : (
        !demo && <button type="button" className={smallButton} onClick={async () => { await send({ do: "signout" }).catch(() => {}); location.reload(); }}>Sign out</button>
      )}
    </div>
  );
  const waiting = deals.filter((a) => owner && a.status === "signed").length;
  const tabs = !peek && (
    <nav aria-label="Quote tool" className="mb-8 flex flex-wrap gap-2">
      {([["quote", "Quote"], ["agreements", `Agreements${waiting ? ` (${waiting} to sign)` : deals.length ? ` (${deals.length})` : ""}`]] as const).map(([key, label]) => (
        <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => show(key)}
          className={`min-h-11 rounded-sm border px-3 py-2 sm:px-5 ${view === key ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>{label}</button>
      ))}
      <Link href="/leads/hub" className="flex min-h-11 items-center rounded-sm border border-border px-3 py-2 hover:border-primary sm:px-5">Team Hub</Link>
    </nav>
  );
  if (view === "agreements" && !peek)
    return (
      <>
        {header}
        {tabs}
        <AgreementList list={deals} owner={!!owner} demo={demo} djEmails={djEmails} api={api} note={dealNote}
          onChange={(a) => { setDealNote(""); setDeals((all) => all.map((x) => (x.id === a.id ? a : x))); }} />
      </>
    );
  if (!costs && !card) return <>{header}{tabs}<p className="text-lg text-muted">No prices are published yet. Check with James.</p></>;

  const hours = costs ? gig.hours : Math.min(10, Math.max(2, gig.hours));
  const g = { ...gig, hours };
  const ups: Card["ups"] = costs ? setup!.ups.map(([k, l]) => [k, l, costs[`p_${k}`]]) : card!.ups;
  const full = costs ? fullPrice(g, costs, setup!.ups, num(g.budget)) : undefined;
  const price = full ?? cardPrice(g, card!);
  const lowAt = costs
    ? g.type === "wedding" ? null : (h: number) => fullPrice({ ...g, hours: h }, costs, setup!.ups).low
    : (h: number) => cardPrice(g, card!, h).low ?? Infinity;
  const v = verdict(g, price, lowAt, full);
  const start = costs ? costs.start : card!.start;
  const included = costs ? costs.incl : card!.incl;
  const notes = setup?.notes ?? {};
  const typeNote =
    g.type === "wedding" ? `Starts at ${usd(start)} for up to ${included} hours.`
    : g.type === "party" ? "Not advertised. Quote these only when someone asks."
    : costs ? notes.corp : "Check with James before you send a corporate quote.";
  const djNote = isAway(g)
    ? `${g.city === "Other" ? "" : `${g.dj} is based in ${homes[g.dj]}. `}${costs ? (notes.away ?? "This adds travel and rented gear.") : "This price includes estimated travel and rented sound. Check with James before you quote it."}`
    : costs && g.dj === "DJ Musiek" ? notes.self : undefined;
  const upNote = [
    g.ups.light && (costs ? g.city === "Austin" && notes.light : "Uplighting: confirm the rental with James first."),
    g.ups.spark && (costs ? notes.spark : "Cold sparks: check with James and the venue before you offer them."),
  ].filter(Boolean).join(" ");

  async function copy() {
    try {
      await navigator.clipboard.writeText(clientText(g, price.quote, ups));
      setNote("Copied. Paste it into your message to the client.");
    } catch {
      setNote("Your browser blocked copying. Try again.");
    }
  }
  async function save() {
    if (!g.client.trim()) return setNote("Add a client or event name first.");
    try {
      const { quote } = demo
        ? { quote: demoQuote({ id: opened?.id, name: g.client.trim(), gig: g, client, quote: Math.round(price.quote), low: price.low }) }
        : await send<{ quote: SavedQuote }>({ do: "saveQuote", id: opened?.id, name: g.client, gig: g, client, shown: price.quote });
      setQuotes((all) => [quote, ...all.filter((q) => q.id !== quote.id)]);
      setOpened(quote);
      setNote(demo ? "Saved in this preview until you reload." : "Saved. Find it under Saved quotes, lower on this page.");
    } catch (e) {
      setNote(messageOf(e));
    }
  }

  function open(q: SavedQuote) {
    setGig({ ...newGig(), ...q.gig });
    setClient({ ...newClient(), ...q.client });
    setOpened(q);
    setNote("");
    setCrm({ busy: false, note: "" });
    scrollTo(0, 0);
  }

  async function saveClient(event: FormEvent) {
    event.preventDefault();
    if (demo) return setCrm({ busy: false, note: "This is a preview, so nothing was saved. The live tool saves this to HubSpot." });
    setCrm({ busy: true, note: "Saving…" });
    try {
      await send({ do: "saveClient", client: { ...client, name: g.client }, gig: g, shown: price.quote });
      setCrm({ busy: false, note: `Saved to HubSpot at ${usd(price.quote)}. Save again if the quote changes.` });
    } catch (e) {
      setCrm({ busy: false, note: messageOf(e) });
    }
  }
  const canSave = !peek || demo;
  const setField = (key: keyof typeof client) => (e: { target: { value: string } }) => setClient((c) => ({ ...c, [key]: e.target.value }));

  if (view === "new" && !peek)
    return (
      <>
        {header}
        {tabs}
        <NewAgreement gig={g} quote={price.quote} low={price.low} upgrades={ups.filter(([key]) => g.ups[key]).map(([, label]) => label)} client={client} owner={!!owner} api={api}
          onBack={() => show("quote")}
          onSent={(a, text) => { setDeals((all) => [a, ...all]); setDealNote(text); show("agreements"); }} />
      </>
    );

  return (
    <>
      {header}
      {tabs}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-12">
        <aside className="sticky top-[73px] z-10 -mx-6 mb-8 border-y border-border bg-[#11152f] px-6 py-4 lg:order-2 lg:mx-0 lg:mb-0 lg:rounded-sm lg:border lg:p-6">
          <div className="flex items-end justify-between gap-4 lg:block" aria-live="polite">
            <p className="text-4xl font-light tabular-nums lg:text-6xl" data-testid="quote"><span className="block text-sm font-normal text-muted">Quote</span>{usd(price.quote)}</p>
            <dl className="flex gap-5 text-right lg:mt-5 lg:text-left">
              {price.low !== null && <Stat label="Lowest" value={usd(price.low)} />}
              {full ? <><Stat label="Break-even" value={usd(full.even)} /><Stat label="Keeps" value={usd(full.keep)} /></> : <Stat label="Upgrades" value={usd(extras(g, ups))} />}
            </dl>
          </div>
          <p className={`mt-3 rounded-sm px-4 py-3 text-sm font-medium lg:mt-5 lg:text-base ${tones[v.tone]}`} aria-live="polite" data-testid="verdict">{v.text}</p>
          {full && <div className="mt-6 hidden lg:block"><Split full={full} parts={setup!.parts} /></div>}
          {!full && (
            <p className="mt-5 hidden text-sm text-muted lg:block">
              For the inKey team only. Send clients the copied quote, not this page. Prices are before sales tax.
              {published && published.at > 0 && ` Updated ${new Date(published.at).toLocaleString("en-US", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}.`}
            </p>
          )}
        </aside>

        <div className="space-y-9">
          {costs && (
            <section className="rounded-sm border border-border p-5">
              <h2 className="text-lg">{upToDate ? "Leads have your latest prices" : published ? "Leads don't have your latest prices yet" : "Leads can't see any prices yet"}</h2>
              <Switch label="Show leads the lowest price" note="Off: leads check with you before going below the quote." checked={prefs.showLow}
                onChange={(showLow) => { const p = { ...prefs, showLow }; setPrefs(p); savePrices(values, p, p.auto); }} />
              <Switch label="Publish changes automatically" note="On: a new number goes to leads as soon as you leave its box." checked={prefs.auto}
                onChange={(auto) => { const p = { ...prefs, auto }; setPrefs(p); savePrices(values, p, auto && !upToDate); }} />
              <div className="mt-3 flex flex-wrap gap-3">
                <Button type="button" disabled={upToDate} onClick={() => savePrices(values, prefs, true)}>Publish to leads</Button>
                <Button type="button" variant="secondary" disabled={!card} onClick={() => { setPeek(true); scrollTo(0, 0); }}>See what leads see</Button>
              </div>
              <Note live>{status}</Note>
            </section>
          )}

          <Choices legend="Event" name="type" options={types} value={g.type} note={typeNote}
            onChange={(type: EventType) => change({ type, hours: defaultHours[type], photo: type === "party" ? "none" : "share" }, true)} />
          <Choices legend="City" name="city" options={cities} value={g.city as "Austin"} onChange={changeCity} />
          <Choices legend="DJ" name="dj" options={djs} value={g.dj} note={djNote} onChange={(dj) => change({ dj }, true)} />

          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-medium">Hours playing</p>
              <div className="flex items-center gap-4">
                <button type="button" aria-label="Fewer hours" className={`${smallButton} h-12 w-12 text-xl`} onClick={() => change({ hours: Math.max(costs ? 1 : 2, hours - 0.5) })}>−</button>
                <output className="min-w-24 text-center text-lg">{hours} {hours === 1 ? "hour" : "hours"}</output>
                <button type="button" aria-label="More hours" className={`${smallButton} h-12 w-12 text-xl`} onClick={() => change({ hours: Math.min(costs ? 14 : 10, hours + 0.5) })}>+</button>
              </div>
              {!costs && hours === 10 && <Note>For more than 10 hours, ask James.</Note>}
            </div>
            <Field label="Client's budget, if you know it" before="$" inputMode="numeric" placeholder="Total, before tax" value={g.budget} onChange={(e) => change({ budget: e.target.value })} />
          </div>

          {costs && (
            <>
              <Choices legend="Gear" name="gear" options={gears} value={g.gear} note={notes[`gear_${g.gear}`]} onChange={(gear) => change({ gear })} />
              <div className="grid gap-8 sm:grid-cols-2">
                <Field label="Travel cost" before="$" inputMode="numeric" value={g.travel} onChange={(e) => change({ travel: e.target.value })} />
                {g.gear === "rent" && <Field label="Gear rental cost" before="$" inputMode="numeric" value={g.rent} onChange={(e) => change({ rent: e.target.value })} />}
              </div>
              <Choices legend="Photographer" name="photo" options={photos} value={g.photo} disabled={!!g.ups.pv} onChange={(photo) => change({ photo })}
                note={g.ups.pv ? notes.pv : g.photo === "share" ? (costs.share ? notes.share?.replace("{n}", String(costs.share)) : "Adds nothing. Your content creator is already in every price.") : undefined} />
            </>
          )}

          <fieldset>
            <legend className="mb-3 text-sm font-medium">Upgrades the client wants</legend>
            {ups.map(([key, label, p]) => (
              <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-border">
                <input type="checkbox" checked={!!g.ups[key]} onChange={(e) => change({ ups: { ...gig.ups, [key]: e.target.checked } })} className="h-5 w-5 flex-none accent-[#9fb4d8]" />
                <span className="grow">{label}</span>
                <span className="tabular-nums">{usd(p)}</span>
              </label>
            ))}
            {upNote && <Note>{upNote}</Note>}
          </fieldset>

          <div>
            {canSave && <input aria-label="Client or event name" placeholder="Client or event name" value={gig.client} onChange={(e) => change({ client: e.target.value })} className={`${inputClass} mb-3`} />}
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={copy}>Copy for client</Button>
              {canSave && <Button type="button" variant="secondary" onClick={save}>{opened ? "Save changes" : "Save quote"}</Button>}
              <Button type="button" variant="secondary" onClick={() => { setGig(costs ? withDefaults(newGig(), costs) : newGig()); setClient(newClient()); setOpened(null); setCrm({ busy: false, note: "" }); setNote(""); scrollTo(0, 0); }}>Start over</Button>
            </div>
            {canSave && opened && <Note>{opened.name}: quoted {usd(opened.quote)} on {shortDate(opened.at)}. The price at the top uses today&apos;s prices.</Note>}
            <Note live>{note}</Note>
          </div>

          <form onSubmit={saveClient} className="rounded-sm border border-border p-5">
            <h2 className="text-lg">Save this client to HubSpot</h2>
            <Note>Only fill this in for a real client. You don&apos;t need it to get a price.</Note>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <Field label="Client's name" required maxLength={200} autoComplete="off" value={gig.client} onChange={(e) => change({ client: e.target.value })} />
              <Field label="Email" type="email" required maxLength={200} autoComplete="off" value={client.email} onChange={setField("email")} />
              <Field label="Phone (optional)" type="tel" maxLength={40} autoComplete="off" value={client.phone} onChange={setField("phone")} />
              <Field label="Event date (if they know it)" type="date" className="scheme-dark" value={client.date} onChange={setField("date")} />
              <Field label="Venue (optional)" maxLength={200} autoComplete="off" value={client.venue} onChange={setField("venue")} />
              <Field label="Guest count (optional)" inputMode="numeric" maxLength={20} autoComplete="off" value={client.guests} onChange={setField("guests")} />
              <label className="block">
                <span className="mb-3 block text-sm font-medium">How they heard about inKey (optional)</span>
                <select value={client.heardFrom} onChange={setField("heardFrom")} className={inputClass}>
                  <option value="">Choose one</option>
                  {heardFromOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-6"><Button type="submit" disabled={crm.busy}>Save to HubSpot</Button></div>
            <Note live>{crm.note}</Note>
          </form>

          {!peek && (
            <section className="rounded-sm border border-border p-5">
              <h2 className="text-lg">Ready to book?</h2>
              <Note>This quote and the client details above carry over. You check the agreement before anything is sent.</Note>
              <div className="mt-6"><Button type="button" onClick={() => show("new")}>Create agreement</Button></div>
            </section>
          )}

          {canSave && (
            <div className="border-b border-border">
              <Panel title={`Saved quotes${quotes.length ? ` (${quotes.length})` : ""}`}>
                {!quotes.length && <p className="text-sm text-muted">Quotes you save show here, so you can pick them up again later.{owner && " You also see your leads' quotes. They only see their own."}</p>}
                {quotes.map((q) => (
                  <Row key={q.id} title={q.name} detail={`Quoted ${usd(q.quote)}${q.low === null ? "" : `, lowest ${usd(q.low)}`}, saved ${shortDate(q.at)}${owner && q.by ? ` by ${q.by.name}` : ""}`}
                    onOpen={() => open(q)} remove="Delete"
                    onRemove={async () => {
                      if (!demo) await send({ do: "deleteQuote", id: q.id });
                      setQuotes((all) => all.filter((x) => x.id !== q.id));
                      setOpened((o) => (o?.id === q.id ? null : o));
                    }} />
                ))}
              </Panel>
            </div>
          )}

          {costs && full && (
            <div className="border-b border-border">
              <div className="lg:hidden"><Panel title={`Where the ${usd(full.at)} goes`}><Split full={full} parts={setup!.parts} /></Panel></div>
              <Panel title={`Team access (${leads.length})`}>
                <LeadForm demo={demo} taken={leads.map((x) => x.email)} onAdd={(lead) => setLeads((all) => [...all.filter((x) => x.email !== lead.email), lead])} />
                {leads.map((lead) => (
                  <Row key={lead.email} title={lead.name} detail={lead.email} remove="Remove"
                    extra={<LevelPick demo={demo} lead={lead} onChange={(level) => setLeads((all) => all.map((x) => (x.email === lead.email ? { ...x, level } : x)))} />}
                    onRemove={async () => { if (!demo) await send({ do: "removeLead", email: lead.email }); setLeads((all) => all.filter((x) => x.email !== lead.email)); }} />
                ))}
              </Panel>
              <Panel title="Cost settings">
                <p className="mb-4 text-sm text-muted">Only you can see these. Leads get finished prices, and only when you publish.</p>
                <CostFields key={resets} setup={setup!} values={values} onChange={changeCost}
                  onDone={() => prefs.auto && !upToDate && savePrices(values, prefs, true)} />
                <button type="button" className={`${smallButton} mt-5`}
                  onClick={() => { setResets((n) => n + 1); setValues({}); setGig((x) => withDefaults(x, allCosts(setup!, {}))); savePrices({}, prefs, prefs.auto); }}>
                  Reset to starting numbers
                </button>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** The preview has no database, so a saved quote only lasts until the page reloads. */
const demoQuote = (q: Omit<SavedQuote, "id" | "at"> & { id?: string }): SavedQuote => ({ ...q, id: q.id ?? crypto.randomUUID(), at: Date.now() });

const shortDate = (at: number) => new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div><dt className="text-xs text-muted">{label}</dt><dd className="tabular-nums lg:text-lg">{value}</dd></div>
);

function Split({ full, parts }: { full: NonNullable<ReturnType<typeof fullPrice>>; parts: string[] }) {
  const rows = [...full.parts.map((amount, i) => [parts[i], amount] as const).filter((r) => r[1] >= 0.5), ["inKey keeps", full.keep] as const];
  return (
    <>
      <h2 className="mb-3 text-sm font-medium">Where the {usd(full.at)} goes</h2>
      {rows.map(([label, amount]) => (
        <div key={label} className="mb-2 text-sm">
          <div className="flex justify-between gap-3"><span>{label}</span><span className="tabular-nums">{usd(amount)}</span></div>
          <div className="mt-1 h-1 bg-border"><div className="h-full bg-accent" style={{ width: `${Math.max(0, Math.min(100, (amount / full.at) * 100))}%` }} /></div>
        </div>
      ))}
    </>
  );
}

function Row({ title, detail, extra, remove, onRemove, onOpen }: { title: string; detail: string; extra?: ReactNode; remove: string; onRemove: () => Promise<void>; onOpen?: () => void }) {
  const [state, setState] = useState<"" | "sure" | "failed">("");
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border py-3">
      <div className="min-w-0 grow"><p className="break-words">{title}</p><p className="break-words text-sm text-muted">{detail}</p></div>
      {extra}
      {onOpen && <button type="button" className={smallButton} onClick={onOpen}>Open</button>}
      <button type="button" className={smallButton} onClick={() => (state === "sure" ? onRemove().catch(() => setState("failed")) : setState("sure"))}>
        {state === "sure" ? `Tap again to ${remove.toLowerCase()}` : state === "failed" ? "Didn't work, try again" : remove}
      </button>
    </div>
  );
}

/** Changes what someone can open. It counts from their next click, with no need to sign in again. */
function LevelPick({ demo, lead, onChange }: { demo?: boolean; lead: Lead; onChange: (level: Level) => void }) {
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  return (
    <div className="w-full sm:w-auto">
      <select aria-label={`What ${lead.name} can open`} value={lead.level ?? "lead"} disabled={state === "saving"} className={inputClass}
        onChange={async (e) => {
          const level = e.target.value as Level;
          setState("saving");
          try {
            if (!demo) await send({ do: "addLead", name: lead.name, email: lead.email, level });
            onChange(level);
            setState("saved");
          } catch {
            setState("failed");
          }
        }}>
        {access.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <span role="status" className="text-sm text-muted">{state === "failed" ? "That didn't save. Try again." : state === "saved" ? "Saved." : ""}</span>
    </div>
  );
}

function LeadForm({ demo, taken, onAdd }: { demo?: boolean; taken: string[]; onAdd: (lead: Lead) => void }) {
  const [level, setLevel] = useState<Level>("dj");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  return (
    <form className="mb-4" onSubmit={async (e) => {
      e.preventDefault();
      if (taken.includes(email.trim().toLowerCase())) return setNote("They're already on the list. Change what they can open below.");
      try {
        const lead = demo ? { name, email, level } : (await send<{ lead: Lead }>({ do: "addLead", name, email, level })).lead;
        onAdd(lead);
        setName("");
        setEmail("");
        setNote(`${lead.name} can sign in now. Send them inkeydjcollective.com/leads.`);
      } catch (err) {
        setNote(messageOf(err));
      }
    }}>
      <p className="mb-4 text-sm text-muted">They sign in with a code sent to their email. City leads and salespeople do the quotes, so they get full access. DJs and sales trainees only see the Team Hub: no prices, quotes or agreements. When a trainee is ready, switch them to full access. Remove someone and they&apos;re locked out right away.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input required aria-label="Their name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        <input required type="email" aria-label="Their email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        <select aria-label="What they can open" value={level} onChange={(e) => setLevel(e.target.value as Level)} className={inputClass}>
          {access.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <Button type="submit">Add</Button>
      </div>
      <Note live>{note}</Note>
    </form>
  );
}

function CostFields({ setup, values, onChange, onDone }: { setup: Setup; values: Costs; onChange: (key: string, start: number, text: string) => void; onDone: () => void }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {setup.costs.map(([key, label, start, from, unit]) => (
        <Field key={key} label={label} note={from} before={unit ? undefined : "$"} after={unit === "%" ? "%" : undefined} inputMode="decimal"
          defaultValue={values[key] ?? start} onChange={(e) => e.target.value.trim() && onChange(key, start, e.target.value)}
          onBlur={(e) => { if (!e.target.value.trim()) e.target.value = String(values[key] ?? start); onDone(); }} />
      ))}
    </div>
  );
}
