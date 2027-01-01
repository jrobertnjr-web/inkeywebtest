"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/content/placeholders";
import { clientSigns, clientView, isExpired, isLate, longDate, money, owed, split, today, type ClientView } from "@/lib/agreements/core";
import { smallButton } from "@/components/quotes/parts";
import { AgreementDoc } from "./AgreementDoc";
import { SignForm } from "./SignForm";
import { demoAll, demoChange, signLive } from "./api";

export function ClientPage({ first, demo, team }: { first: ClientView; demo?: boolean; team?: boolean }) {
  const [a, setA] = useState(first);
  const expired = isExpired(a);
  const open = a.status === "sent" && !expired;
  const due = a.due ?? (isLate(a.date, today()) ? a.total : split(a.total, a.date).retainer);

  const bill = owed(a);
  const pay = bill && a.payLinks?.[bill.payment]?.url;

  async function sign(name: string) {
    if (demo) setA(clientView(demoChange(a.id, (x) => clientSigns(x, { name, at: Date.now() }))));
    else setA((await signLive(a.token, a.print ?? "", name)).agreement);
    scrollTo({ top: 0 });
  }

  const [title, text] =
    a.status === "closed" ? ["This agreement is closed", "It's no longer open to sign. Please contact us if you still need a DJ, and we'll make you a new one."]
    : expired ? ["This agreement has expired", "We'd still love to play your event. Please contact us, and we'll send you a new one."]
    : open ? ["Your agreement", `Take your time and read it through. If it all looks right, sign at the bottom by ${longDate(a.expires)}.`]
    : a.status === "signed" ? ["Thank you. We have your signature.", `James at inKey signs next, within one business day, and then we'll email you the finished copy. ${money(due)} is due now, and we'll email you a secure payment link after James signs. Your date is held once both are done.`]
    : a.status === "approved" ? ["Signed by both of us", `Your date is held as soon as we have your payment of ${money(due)}. If you've already sent it, thank you.`]
    : a.canceledAt ? ["This booking is canceled", "Please contact us if that doesn't look right."]
    : ["You're booked", `${longDate(a.date)} is yours${a.swap ? `, with ${a.swap.dj}` : ""}. See you on the dance floor.`];

  return (
    <div className="mx-auto max-w-3xl">
      <div role="status" className="mb-8">
        <h1 className="font-display text-4xl">{title}</h1>
        <p className="mt-4 text-lg text-muted">{text}</p>
      </div>
      {bill && (
        <section id="pay" className="mb-8 scroll-mt-24 rounded-sm border border-accent p-5 sm:p-8">
          <h2 className="font-display text-2xl">Your {bill.name}: {money(bill.amount)}</h2>
          {bill.by && <p className="mt-2 text-muted">Due by {longDate(bill.by)}.</p>}
          {pay ? (
            <>
              <a href={pay} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-7 py-3.5 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover">Pay {money(bill.amount)}</a>
              <p className="mt-4 text-sm text-muted">Pay by bank transfer or card on QuickBooks&apos; secure page. We&apos;ll email you when it&apos;s in. Already paid? You don&apos;t need to do anything.</p>
            </>
          ) : (
            <p className="mt-3 text-muted">We&apos;ll email you a secure link to pay by bank transfer or card.</p>
          )}
          <p className="mt-3 text-sm text-muted">Paying cash? Call or text <a href={siteConfig.phoneHref} className="text-foreground underline">{siteConfig.phone}</a> and we&apos;ll set it up and give you a receipt.</p>
        </section>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <PdfButton a={a} demo={demo} />
        {open && !team && <a href="#sign" className={`${smallButton} inline-flex items-center`}>Go to signing</a>}
      </div>
      <AgreementDoc a={a} />
      {open && (
        <section id="sign" className="mt-8 scroll-mt-24 rounded-sm border border-border p-5 sm:p-8">
          <h2 className="font-display text-2xl">Sign</h2>
          {team ? (
            <p className="mt-3 text-muted">You&apos;re signed in as the inKey team, so you can only read this. The client signs here.</p>
          ) : (
            <SignForm button="Sign agreement" onSign={sign}
              consent={`I'm 18 or older and can sign for ${a.client}. I've read this agreement, I accept it, and I agree to sign and receive it electronically.`}>
              <p className="mt-3 text-muted">{money(due)} is due when you sign{due < a.total && `, and ${money(split(a.total, a.date).balance)} is due by ${longDate(split(a.total, a.date).balanceDue)}`}. You don&apos;t pay now. We&apos;ll email you a secure payment link after James signs.</p>
            </SignForm>
          )}
          <p className="mt-4 text-sm text-muted">Something to change, or want a paper copy? Call or text <a href={siteConfig.phoneHref} className="text-foreground underline">{siteConfig.phone}</a> before you sign.</p>
        </section>
      )}
    </div>
  );
}

/** Preview: the made-up agreement lives in this browser, so load it here instead of on the server. */
export function DemoClientPage({ token }: { token: string }) {
  const [a, setA] = useState<ClientView | null>();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists after the page loads
  useEffect(() => { const found = demoAll().find((x) => x.token === token); setA(found ? clientView(found) : null); }, [token]);
  if (a === undefined) return null;
  if (!a) return <p className="text-center text-lg text-muted">This made-up agreement was created in another browser. Start one from the quote tool.</p>;
  return (
    <>
      <p className="mx-auto mb-8 max-w-3xl rounded-sm border border-accent/50 px-4 py-3 text-sm"><strong>Preview.</strong> This is the page the client opens from their email. Nothing here is real or sent.</p>
      <ClientPage first={a} demo />
    </>
  );
}

export function PdfButton({ a, demo }: { a: { token: string; id: string }; demo?: boolean }) {
  const [note, setNote] = useState("");
  if (!demo) return <a href={`/api/agreements/pdf?link=${a.token}`} className={`${smallButton} inline-flex items-center`}>Download PDF</a>;
  return (
    <button type="button" className={smallButton} onClick={async () => {
      setNote("Making the PDF…");
      const res = await fetch("/api/agreements/pdf", { method: "POST", body: JSON.stringify(demoAll().find((x) => x.id === a.id)) }).catch(() => null);
      if (!res?.ok) return setNote("Couldn't make the PDF, try again");
      const url = URL.createObjectURL(await res.blob());
      const link = Object.assign(document.createElement("a"), { href: url, download: "inKey-agreement-preview.pdf" });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setNote("");
    }}>{note || "Download PDF"}</button>
  );
}
