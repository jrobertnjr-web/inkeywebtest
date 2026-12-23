import Link from "next/link";
import { footerLinks, navLinks, siteConfig } from "@/content/placeholders";
import { SocialIcons } from "@/components/ui/SocialIcons";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background-deep">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-end md:justify-between">
        <div className="flex shrink-0 flex-col items-center gap-3 md:items-start">
          <Logo className="h-7 w-auto" />
          <div className="text-center text-sm text-muted md:text-left">
            <p>
              &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
            </p>
            <p className="mt-1">{siteConfig.tagline}</p>
          </div>
          <a href={siteConfig.phoneHref} className="py-1 text-sm text-foreground hover:text-accent">
            {siteConfig.phone}
          </a>
          <SocialIcons className="justify-center md:justify-start" />
        </div>
        {/* Site pages on one line, review and legal links on a second. */}
        <div className="flex flex-col items-center gap-2 text-muted md:items-end">
          <div className="flex flex-wrap justify-center gap-x-6 text-sm md:justify-end">
            {navLinks
              .filter((link) => link.href !== "/")
              .map((link) => (
                <Link key={link.href} href={link.href} className="py-1.5 hover:text-foreground">
                  {link.label}
                </Link>
              ))}
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 text-xs md:justify-end">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="py-1.5 hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
