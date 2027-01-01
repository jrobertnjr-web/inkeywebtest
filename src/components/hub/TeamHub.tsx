import Link from "next/link";
import { ReactNode } from "react";
import type { Hub, HubBlock } from "@/lib/hub";
import type { Level } from "@/lib/quotes/pricing";
import { Checklist } from "./Checklist";
import { SignOut } from "./SignOut";
import { rich } from "./rich";

const jump = "flex min-h-11 items-center rounded-sm border border-border px-4 text-sm hover:border-primary lg:border-0 lg:px-0 lg:text-muted lg:hover:text-foreground";
const tab = "flex min-h-11 items-center rounded-sm border px-3 py-2 sm:px-5";

export type Peek = Exclude<Level, "lead">;
const views = [[undefined, "Everything"], ["dj", "New DJ"], ["approved", "Approved DJ"], ["sales", "Sales trainee"]] as const;

/** The hub passed in is already cut down to what this person may read. `peek` is James looking at someone else's view. */
export function TeamHub({ hub, role, peek, details, children }: { hub: Hub | null; role: "owner" | Level; peek?: Peek; details?: ReactNode; children?: ReactNode }) {
  const full = !peek && (role === "owner" || role === "lead");
  return (
    <>
      {role === "owner" && (
        <nav aria-label="See the page as" className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-2 text-muted">James, see it as:</span>
          {views.map(([as, label]) => (
            <Link key={label} href={as ? `/leads/hub?as=${as}` : "/leads/hub"} aria-current={as === peek ? "true" : undefined}
              className={`flex min-h-11 items-center rounded-sm border px-4 ${as === peek ? "border-accent text-foreground" : "border-border text-muted hover:border-primary"}`}>{label}</Link>
          ))}
        </nav>
      )}
      {full && <nav aria-label="Team pages" className="mb-10 flex flex-wrap gap-2">
        <Link href="/leads" className={`${tab} border-border hover:border-primary`}>Quote</Link>
        <Link href="/leads#agreements" className={`${tab} border-border hover:border-primary`}>Agreements</Link>
        <Link href="/leads/hub" aria-current="page" className={`${tab} border-primary bg-primary text-primary-foreground`}>Team Hub</Link>
      </nav>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl md:text-5xl">Team Hub</h1>
        {!full && !peek && <SignOut />}
      </div>
      {hub?.sections.length ? <Sections hub={hub} full={full} details={details} /> : <p className="mt-4 text-lg text-muted">The guide isn&apos;t loaded yet. Check with James.</p>}
      {children}
    </>
  );
}

function Sections({ hub, full, details }: { hub: Hub; full: boolean; details?: ReactNode }) {
  const updated = new Date(`${hub.updated}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <p className="mt-4 max-w-2xl text-lg text-muted">{full ? "Everything you need to take a client from hello to booked." : "Everything you need to get started with inKey."} For the inKey team only.</p>
      <p className="mt-2 text-sm text-muted">Updated {updated}</p>
      <div className="mt-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="mb-12 lg:sticky lg:top-28 lg:mb-0 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:block">
            {hub.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={jump}>{s.title}</a>
              </li>
            ))}
            {details && <li><a href="#your-details" className={jump}>Your details</a></li>}
          </ul>
        </nav>
        <div className="space-y-20">
          {hub.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28">
              <h2 id={`${s.id}-title`} className="font-display text-3xl">{s.title}</h2>
              {s.intro && <p className="mt-3 max-w-2xl text-muted">{rich(s.intro)}</p>}
              <div className="mt-7 space-y-9">{s.blocks.map((b, i) => <Block key={i} block={b} id={s.id} />)}</div>
            </section>
          ))}
          {details}
        </div>
      </div>
    </>
  );
}

const Title = ({ children }: { children?: string }) => (children ? <h3 className="mb-3 text-lg font-medium">{children}</h3> : null);

/** Site pages open here. Anything else, like a file in Drive, opens in a new tab. */
function Go({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return href.startsWith("/") ? <Link href={href} className={className}>{children}</Link> : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

function Block({ block: b, id }: { block: HubBlock; id: string }) {
  switch (b.kind) {
    case "video":
      return (
        <Go href={b.href} className="group flex items-center gap-5 rounded-sm border border-border bg-[#11152f] p-6 hover:border-primary sm:p-8">
          <span aria-hidden className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-primary text-primary-foreground">
            <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor"><path d="M6 4l14 8-14 8z" /></svg>
          </span>
          <span><span className="block text-xl">{b.title}</span><span className="mt-1 block text-sm text-muted">{b.detail}</span></span>
        </Go>
      );
    case "checklist":
      return <Checklist id={id} items={b.items} />;
    case "note":
      return <p className="max-w-3xl rounded-sm border border-accent/50 bg-[#11152f] px-5 py-4">{rich(b.text)}</p>;
    case "list":
      return (
        <div>
          <Title>{b.title}</Title>
          <ul className="max-w-3xl list-disc space-y-2 pl-5 marker:text-accent">{b.items.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
        </div>
      );
    case "steps":
      return (
        <ol className="border-b border-border">
          {b.items.map((s, i) => (
            <li key={s.title} className="border-t border-border">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="w-6 flex-none text-xl font-light tabular-nums text-accent">{i + 1}</span>
                  <span className="grow text-lg">{s.title}</span>
                  {s.who && <span className="flex-none text-sm text-muted">{s.who}</span>}
                  <span aria-hidden className="flex-none text-xl text-muted transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <ul className="max-w-3xl list-disc space-y-2 pb-6 pl-14 marker:text-accent">{s.body.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
              </details>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div>
          <Title>{b.title}</Title>
          {/* Rows stack on a phone, where the column names would no longer line up. */}
          <table className="block w-full text-left sm:table">
            <thead className="sr-only sm:not-sr-only sm:table-header-group">
              <tr>{b.head.map((h) => <th key={h} scope="col" className="border-b border-border pb-3 pr-6 text-sm font-medium text-muted">{h}</th>)}</tr>
            </thead>
            <tbody className="block sm:table-row-group">
              {b.rows.map((r) => (
                <tr key={r.join()} className="block border-b border-border py-4 sm:table-row sm:py-0">
                  {r.map((c, i) => <td key={i} className={`block align-top sm:table-cell sm:py-4 sm:pr-6 ${i ? "mt-1 sm:mt-0" : "font-medium sm:w-1/4"} ${i === 2 ? "text-muted" : ""}`}>{rich(c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "say":
      return (
        <div>
          <Title>{b.title}</Title>
          <dl className="border-b border-border">
            {b.items.map((x) => (
              <div key={x.hear} className="border-t border-border py-5 sm:grid sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                <dt className="font-medium">{rich(x.hear)}</dt>
                <dd className="mt-2 sm:mt-0"><p className="text-lg font-light">“{rich(x.say)}”</p>{x.tip && <p className="mt-2 text-sm text-muted">{rich(x.tip)}</p>}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "links":
      return (
        <ul className="border-b border-border">
          {b.items.map((l) => (
            <li key={l.href} className="border-t border-border">
              <Go href={l.href} className="group flex items-center gap-5 py-5">
                <span className="grow"><span className="block text-lg underline-offset-4 group-hover:underline">{l.title}</span><span className="mt-1 block text-sm text-muted">{l.body}</span></span>
                <span aria-hidden className="flex-none text-xl text-accent">→</span>
              </Go>
            </li>
          ))}
        </ul>
      );
  }
}
