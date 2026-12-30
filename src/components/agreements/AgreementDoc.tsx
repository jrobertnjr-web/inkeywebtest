import Image from "next/image";
import { legalName } from "@/lib/agreements/terms";
import { bookingRows, docTitle, priceRows, stamp, type ClientView } from "@/lib/agreements/core";

const h2 = "mt-8 mb-3 text-lg font-medium text-[#232c65]";

/** The agreement on ivory paper, exactly as the client reads it. */
export function AgreementDoc({ a }: { a: ClientView }) {
  return (
    <article className="rounded-sm bg-[#fbfaf6] px-5 py-8 text-[0.9375rem] leading-relaxed text-[#2e303d] sm:px-10 sm:py-10" data-testid="agreement">
      <Image src="/images/logo/logo-primary-color.png" alt="inKey DJ Collective" width={1146} height={434} loading="eager" className="h-auto w-40" />
      <h1 className="mt-6 text-2xl font-medium text-[#232c65]">{docTitle(a)}</h1>
      <h2 className={h2}>Booking Details</h2>
      <dl className="border border-[#c9cedd]">
        {bookingRows(a).map(([label, value]) => (
          <div key={label} className="border-b border-[#c9cedd] last:border-b-0 sm:grid sm:grid-cols-[13rem_1fr]">
            <dt className="bg-[#eef1f8] px-3 pt-2 font-medium text-[#232c65] sm:py-2">{label}</dt>
            <dd className="bg-[#eef1f8] px-3 pb-2 break-words sm:bg-transparent sm:py-2">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className={h2}>Price</h2>
      <dl className="border border-[#c9cedd]">
        {priceRows(a).map(({ label, value, strong }) => (
          <div key={label} className={`flex justify-between gap-4 border-b border-[#c9cedd] px-3 py-2 last:border-b-0 ${strong ? "bg-[#eef1f8] font-medium text-[#232c65]" : ""}`}>
            <dt>{label}</dt>
            <dd className="flex-none tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {a.short && (
        <>
          <h2 className={h2}>The short version</h2>
          <ul className="list-disc space-y-1.5 pl-5">{a.short.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="mt-3 text-sm">The full terms below are what count.</p>
        </>
      )}
      <h2 className={h2}>Terms and Conditions</h2>
      {a.intro.map((t) => <p key={t} className="mb-3">{t}</p>)}
      <ol>
        {a.terms.map((section, i) => (
          <li key={section.title}>
            <h3 className="mt-6 mb-2 font-medium text-[#232c65]">{i + 1}. {section.title}</h3>
            <ul className="list-disc space-y-1.5 pl-5">{section.points.map((t) => <li key={t}>{t}</li>)}</ul>
            {section.strong && <p className="mt-3 font-semibold">{section.strong}</p>}
          </li>
        ))}
      </ol>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Signed title="Client" name={a.client} sign={a.clientSign} />
        <Signed title={a.short ? legalName : "inKey DJ Collective"} name="James Nelson, Founder" sign={a.inkeySign} />
      </div>
    </article>
  );
}

const Signed = ({ title, name, sign }: { title: string; name: string; sign?: { name: string; at: number } }) => (
  <div className="border border-[#c9cedd] p-4">
    <p className="font-medium text-[#232c65]">{title}</p>
    <p className="text-sm">{name}</p>
    {sign ? (
      <>
        <p className="mt-3 border-b border-[#232c65] pb-1 text-xl break-words text-[#232c65] italic">{sign.name}</p>
        <p className="mt-1 text-sm">Signed electronically {stamp(sign.at)}</p>
      </>
    ) : (
      <p className="mt-3 border-b border-[#c9cedd] pb-1 text-[#6b6e80]">Not signed yet</p>
    )}
  </div>
);
