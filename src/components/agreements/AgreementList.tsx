"use client";

import { FormEvent, useState } from "react";
import { smallButton, inputClass } from "@/components/quotes/parts";
import { messageOf } from "@/components/quotes/api";
import { Button } from "@/components/ui/Button";
import { clock, isExpired, longDate, money, owed, playing, sameDay, stamp, statusNames, type TeamView } from "@/lib/agreements/core";
import { PdfButton } from "./ClientPage";
import { Booked } from "./Booked";
import { Commission } from "./Commission";
import { SignForm } from "./SignForm";
import { Sure } from "./Sure";
import type { TeamApi } from "./api";

type Props = { list: TeamView[]; owner: boolean; demo?: boolean; djEmails: Record<string, string>; api: TeamApi; onChange: (a: TeamView) => void; note: string;
  /** James only: the commission percent from his cost settings. */
  rate?: number; onList: (all: TeamView[]) => void };

export function AgreementList({ list, note, rate, onList, ...rest }: Props) {
  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="font-display text-3xl">Agreements</h2>
      <p role="status" className="mt-3 min-h-6 text-accent">{note}</p>
      {rate !== undefined && <Commission list={list} rate={rate} api={rest.api} onList={onList} />}
      {!list.length && <p className="mt-3 text-muted">None yet. Build a quote, then press “Create agreement”.</p>}
      <ul className="mt-4 space-y-5">{list.map((a) => <Item key={a.id} a={a} clash={a.status === "closed" || a.canceledAt ? [] : sameDay(list, playing(a), a.date, a.id)} {...rest} />)}</ul>
    </div>
  );
}

function Item({ a, clash, owner, demo, djEmails, api, onChange }: Omit<Props, "list" | "note" | "rate" | "onList"> & { a: TeamView; clash: TeamView[] }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [signing, setSigning] = useState(false);
  const [url, setUrl] = useState("");
  const dj = playing(a);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const to = typed[dj] ?? djEmails[dj] ?? "";
  const setTo = (email: string) => setTyped({ [dj]: email });
  const expired = isExpired(a);
  const bill = owed(a);
  const mine = a.status === "signed" && owner;

  async function act(body: Parameters<TeamApi["act"]>[0], done: string) {
    const { agreement, warning } = await api.act(body);
    onChange(agreement);
    setNote(warning ?? done);
  }
  async function press(body: Parameters<TeamApi["act"]>[0], done: string) {
    setBusy(true);
    setNote("One moment…");
    try {
      await act(body, done);
      if (body.do === "paylink" || body.do === "paid") setUrl("");
    } catch (e) {
      setNote(messageOf(e));
    }
    setBusy(false);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${location.origin}/agreement/${a.token}`);
      setNote("Link copied. Only send it to the client.");
    } catch {
      setNote("Your browser blocked copying. Try again.");
    }
  }

  const history = [
    `Sent ${stamp(a.at)} by ${a.from ?? a.by.name}${a.from ? ". It's James's now" : ""}`,
    a.opened && !a.clientSign && `Link first opened ${stamp(a.opened)}`,
    a.clientSign && `Client signed ${stamp(a.clientSign.at)}`,
    a.inkeySign && `James signed ${stamp(a.inkeySign.at)}`,
    a.payLinks?.first && `Payment link sent ${stamp(a.payLinks.first.at)}`,
    a.paidAt && `Payment in ${stamp(a.paidAt)}`,
    a.payLinks?.balance && `Balance link sent ${stamp(a.payLinks.balance.at)}`,
    a.balancePaidAt && `Balance in ${stamp(a.balancePaidAt)}`,
    a.swap && `DJ changed from ${a.event.dj} to ${a.swap.dj} ${stamp(a.swap.at)}`,
    a.sheetSent && `Event sheet sent to ${a.sheetSent.to} ${stamp(a.sheetSent.at)}`,
    a.reviewAsked && `Review request sent ${stamp(a.reviewAsked)}`,
    a.refund && `${money(a.refund.amount)} refunded, recorded ${stamp(a.refund.at)}`,
    a.canceledAt && `Canceled ${stamp(a.canceledAt)}`,
    a.closedAt && `Closed ${stamp(a.closedAt)}`,
  ].filter(Boolean);

  return (
    <li className={`rounded-sm border p-5 ${mine ? "border-accent" : "border-border"}`} data-testid="agreement-item">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg break-words">{a.client}</h3>
          <p className="text-sm text-muted">{longDate(a.date)}, {dj}</p>
        </div>
        <span className={`rounded-sm px-3 py-1 text-sm ${a.status === "paid" && !a.canceledAt ? "bg-primary text-primary-foreground" : mine ? "bg-[#f2cf7a] text-[#1d1500]" : "border border-border"}`}>
          {a.canceledAt ? "Canceled" : expired ? "Expired" : mine ? "Needs your signature" : statusNames[a.status]}
        </span>
      </div>
      <p className="mt-3">{money(a.total)}{a.total !== a.quoted && <span className="text-muted"> (quoted {money(a.quoted)})</span>}{a.status === "approved" && <>. Due now: {money(a.due ?? 0)}</>}{bill?.by && <>. Balance: {money(bill.amount)} by {longDate(bill.by)}</>}</p>
      {clash.length > 0 && !expired && <p className="mt-3 rounded-sm bg-[#f2cf7a] px-4 py-3 text-sm text-[#1d1500]" data-testid="clash"><strong>{dj} has another event that day.</strong> {clash.map((c) => `${c.client}, ${clock(c.start)} to ${clock(c.end)} (${statusNames[c.status].toLowerCase()})`).join("; ")}.</p>}
      <ul className="mt-2 text-sm text-muted">{history.map((h) => <li key={String(h)}>{h}</li>)}</ul>

      <div className="mt-4 flex flex-wrap gap-2">
        {mine && !signing && <Button type="button" onClick={() => setSigning(true)}>Review and sign</Button>}
        {a.status === "approved" && owner && <Sure label={`Mark ${money(a.due ?? 0)} received`} disabled={busy} onSure={() => press({ do: "paid", id: a.id }, "Booked. The client has been told their date is held.")} />}
        {bill?.payment === "balance" && owner && <Sure label={`Mark ${money(bill.amount)} balance received`} disabled={busy} onSure={() => press({ do: "balance", id: a.id }, "Paid in full. The client has been told.")} />}
        <a className={`${smallButton} inline-flex items-center`} href={`/agreement/${a.token}`} target="_blank" rel="noreferrer">{a.status === "sent" ? "Open client's page" : "Open agreement"}</a>
        <PdfButton a={a} demo={demo} />
        {a.status === "sent" && !expired && (
          <>
            <button type="button" className={smallButton} onClick={copy}>Copy client&apos;s link</button>
            <button type="button" className={smallButton} disabled={busy} onClick={() => press({ do: "resend", id: a.id }, `Sent again to ${a.email}.`)}>Email it again</button>
          </>
        )}
        {(a.status === "sent" || mine) && <Sure label="Close it" disabled={busy} onSure={() => press({ do: "close", id: a.id }, a.clientSign ? "Closed. The client wasn't emailed, so call them, and refund anything they paid." : "Closed. The client can't sign it now. They weren't emailed.")} />}
      </div>

      {mine && signing && (
        <div className="mt-5 border-t border-border pt-5">
          <p className="text-muted">Open the agreement above and read it first. Signing makes it final and emails the signed PDF to {a.client}{a.by.name === "James" ? "" : ` and ${a.by.name}`}.</p>
          <SignForm button="Approve and sign" consent="I'm James Nelson. I approve this agreement and sign it electronically for inKey DJ Collective."
            onSign={(name) => act({ do: "approve", id: a.id, name, agree: true }, "Signed. The finished copy is on its way to the client.")} />
        </div>
      )}
      {bill && owner && (
        <form className="mt-5 border-t border-border pt-5" onSubmit={async (e: FormEvent) => { e.preventDefault(); await press({ do: "paylink", id: a.id, payment: bill.payment, url: url.trim() }, `Payment link sent to ${a.email}.`); }}>
          <label>
            <span className="mb-2 block text-sm font-medium">QuickBooks link for the {money(bill.amount)} {bill.name}</span>
            <input required type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://connect.intuit.com/…" className={inputClass} />
          </label>
          <p className="mt-2 text-sm text-muted">Open the link first and check that it asks for {money(bill.amount)}. The client gets a Pay button by email and on their agreement page. For cash, skip this and mark it received.</p>
          <div className="mt-4"><Button type="submit" disabled={busy}>{a.payLinks?.[bill.payment] ? "Send a new link" : "Send payment link"}</Button></div>
        </form>
      )}
      {a.status === "paid" && !a.canceledAt && (
        <form className="mt-5 border-t border-border pt-5" onSubmit={(e: FormEvent) => { e.preventDefault(); press({ do: "sheet", id: a.id, to }, `Event sheet sent to ${to}.`); }}>
          <label>
            <span className="mb-2 block text-sm font-medium">{dj}&apos;s email</span>
            <input required type="email" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
          </label>
          <p className="mt-2 text-sm text-muted">The event sheet has the client&apos;s contact details and music notes. It has no price and no contract.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>{a.sheetSent ? "Send it again" : "Send event sheet"}</Button>
            <a className={`${smallButton} inline-flex items-center`} href={`/event/${a.sheet}`} target="_blank" rel="noreferrer">Open event sheet</a>
          </div>
        </form>
      )}
      {a.status === "paid" && <Booked a={a} owner={owner} api={api} busy={busy} press={press} />}
      <p role="status" className="mt-3 text-sm text-accent">{note}</p>
    </li>
  );
}
