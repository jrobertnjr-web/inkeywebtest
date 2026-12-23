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
    <div className="mt-20 rounded-2xl bg-gradient-to-br from-[#6ea0ff]/70 via-[#6ea0ff]/10 to-[#6ea0ff]/45 p-px shadow-[0_0_90px_-25px_rgba(42,107,239,0.6)]">
      <div className="flex flex-col gap-10 rounded-[3px] bg-background bg-[radial-gradient(ellipse_70%_100%_at_85%_50%,rgba(42,107,239,0.22),transparent)] p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#6ea0ff]">Powered by CrateIQ</p>
          <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">
            Our DJs prep with <CrateIQName on="dark" />.
          </h2>
          <p className="mt-3 max-w-md text-muted">Every set is built for your crowd before we ever load in.</p>
          <p className="mt-2 text-sm text-muted">Built in-house by DJ Rosé</p>
          <CrateIQLink className="mt-8 inline-flex rounded-sm bg-primary px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary-hover">
            Visit crateiq.net
          </CrateIQLink>
        </div>
        {/* Ivory plate: multiply blends the logo file's white backing into it. */}
        <CrateIQLink
          label="CrateIQ (opens crateiq.net)"
          className="block shrink-0 self-start rounded-2xl bg-foreground px-5 py-4 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)] transition-transform duration-500 hover:-translate-y-1 md:self-center"
        >
          <CrateIQLogo className="w-56 brightness-[1.04] mix-blend-multiply sm:w-64" />
        </CrateIQLink>
      </div>
    </div>
  );
}
