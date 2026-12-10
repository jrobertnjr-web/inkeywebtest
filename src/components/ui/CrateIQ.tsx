import { ReactNode } from "react";

// CrateIQ is the crate-prep app built by DJ Rosé (Jay Roseboro).
// Brand rules: the logo is always used exactly as supplied (original colors and tagline),
// and the name is written Crate + "IQ" in CrateIQ blue (from CrateIQ's crateiq-colors.css).

// "IQ" blue: #2a6bef on light backgrounds, #6ea0ff on dark ones.
const CRATEIQ_IQ_BLUE = { light: "#2a6bef", dark: "#6ea0ff" };

export const CRATEIQ_LOGO_SRC = "/images/partners/crateiq-logo.png";
export const CRATEIQ_URL = "https://crateiq.net/";

// Every CrateIQ mention links to crateiq.net in a new tab.
export function CrateIQLink({
  children,
  className = "",
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <a
      href={CRATEIQ_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className}
    >
      {children}
    </a>
  );
}

export function CrateIQName({ on = "light" }: { on?: "light" | "dark" }) {
  return (
    <CrateIQLink className="underline decoration-1 underline-offset-4 decoration-current/30 hover:decoration-current">
      Crate<span style={{ color: CRATEIQ_IQ_BLUE[on] }}>IQ</span>
    </CrateIQLink>
  );
}

export function CrateIQLogo({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static partner logo, used as supplied
    <img
      src={CRATEIQ_LOGO_SRC}
      alt="CrateIQ: Intelligent Music. Better Sets."
      width={990}
      height={398}
      className={`block h-auto ${className}`}
    />
  );
}

export function PoweredByCrateIQ() {
  return (
    <div className="mt-14 flex flex-col gap-6 rounded-2xl bg-[#f5f5f2] p-6 text-[#232c65] sm:flex-row sm:items-center sm:gap-10 sm:p-8">
      <div className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4a5180]">Powered by</p>
        <CrateIQLink
          label="CrateIQ (opens crateiq.net)"
          className="mt-2 block rounded-xl bg-white px-2.5 py-1.5 shadow-[0_2px_10px_rgba(35,44,101,0.08)] transition-shadow hover:shadow-[0_4px_16px_rgba(35,44,101,0.18)]"
        >
          <CrateIQLogo className="w-52" />
        </CrateIQLink>
      </div>
      <div className="hidden w-px self-stretch bg-[#232c65]/20 sm:block" aria-hidden />
      <div className="flex-1">
        <p className="font-display text-2xl font-extrabold leading-tight">
          Our DJs prep with <CrateIQName />.
        </p>
        <p className="mt-1 text-[15px] text-[#3b4270]">
          Every set is built for your crowd before we ever load in.
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
        <p className="text-sm text-[#3b4270]">Built in-house by DJ Rosé</p>
        <CrateIQLink className="text-[15px] font-bold text-[#0a63e8] hover:underline">
          Visit crateiq.net →
        </CrateIQLink>
      </div>
    </div>
  );
}
