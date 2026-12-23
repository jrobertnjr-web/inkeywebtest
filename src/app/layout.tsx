import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { siteConfig, socialLinks } from "@/content/placeholders";
import "./globals.css";

// Poppins is the brand guide's specified "Web / Standard Alternative" font
// (their logo fonts, Nebulas Bold and Century Gothic Pro, aren't licensed for web use).
const bodyFont = Poppins({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400", "500"] });
const headingFont = Poppins({ variable: "--font-heading", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

export const viewport: Viewport = { themeColor: "#0a0b10" };

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
    locale: "en_US",
    images: [
      {
        url: "/images/gallery/mcrae-dancefloor-1.jpg",
        alt: "Packed dance floor at a wedding reception DJed by inKey DJ Collective",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: ["/images/gallery/mcrae-dancefloor-1.jpg"],
  },
};

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "EntertainmentBusiness",
  name: siteConfig.name,
  slogan: siteConfig.tagline,
  description: siteConfig.description,
  url: siteConfig.url,
  telephone: "+1-512-522-6023",
  image: `${siteConfig.url}/images/gallery/mcrae-dancefloor-1.jpg`,
  logo: `${siteConfig.url}/images/logo/logo-primary-color.png`,
  priceRange: "$$$",
  areaServed: siteConfig.areaServed.map((name) => ({ "@type": "City", name })),
  sameAs: socialLinks.map((social) => social.href),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${headingFont.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
