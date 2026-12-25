import type { Metadata, Viewport } from "next";
import { Red_Hat_Display, Red_Hat_Mono, Red_Hat_Text } from "next/font/google";
import { services } from "@content/services";
import { site } from "@content/site";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RouteSweep } from "@/components/RouteSweep";
import { JsonLd } from "@/components/ui";
import { themeScript } from "@/lib/theme";
import { SceneRoot } from "@/three/SceneRoot";
import "./globals.css";

const display = Red_Hat_Display({ subsets: ["latin"], variable: "--font-red-hat-display", display: "swap" });
const text = Red_Hat_Text({ subsets: ["latin"], variable: "--font-red-hat-text", display: "swap" });
const mono = Red_Hat_Mono({ subsets: ["latin"], variable: "--font-red-hat-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.subline,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="button button-primary fixed top-3 left-3 z-60 -translate-y-24 focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <Header services={services.map(({ slug, title, short }) => ({ slug, title, short }))} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <RouteSweep />
        <SceneRoot />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: site.name,
            url: site.url,
            logo: new URL("/brand/app-icon-512.png", site.url).href,
            description: site.whatWeDo,
            foundingDate: String(site.founded),
            email: site.email,
            telephone: site.phone.href.replace("tel:", ""),
            sameAs: site.social.map((s) => s.href),
            location: site.offices.map((o) => ({
              "@type": "Place",
              address: {
                "@type": "PostalAddress",
                addressLocality: o.city,
                addressRegion: o.region,
                addressCountry: o.countryCode,
              },
            })),
          }}
        />
      </body>
    </html>
  );
}
