import "./globals.css";
import "./takeover-kit.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/react";
import { ClickTracker } from "@/components/BuyLink";
import { SiteTakeover } from "@/components/SiteTakeover";
import { SITE } from "@/lib/site";
import { checkedDate } from "@/lib/data";
import { longDate } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Bing Webmaster Tools ownership (the owner's Bing account), added 2026-12-14 so Bing and Copilot index the site.
  verification: { other: { "msvalidate.01": "9E3EA64D3A88B952B09C8768AA04AECE" } },
  title: { default: "Rip the Box: open a virtual booster box with real prices", template: "%s | Rip the Box" },
  description: SITE.tagline,
  openGraph: { siteName: SITE.name, type: "website", locale: "en" },
};

// Vercel Analytics drops events sent before its script makes window.va; this queue keeps them (A/B kit lesson, 7 Dec).
const VA_QUEUE = "window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: VA_QUEUE }} />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" prefetch={false} className="brand">
              <i aria-hidden />Rip the Box
            </Link>
            <nav aria-label="Site">
              <Link href="/" prefetch={false}>Boxes</Link>
              <Link href="/guides" prefetch={false}>Guides</Link>
              <Link href="/about" prefetch={false}>How it works</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <p>
              Card prices are TCGplayer&apos;s market prices, box prices the cheapest in-stock US seller, checked {longDate(checkedDate())}. A
              virtual pack is a game: real boxes can do better or worse. Some links are affiliate links; we may earn a commission, and it
              never changes a price or an order. <Link href="/about" prefetch={false}>Pull rates and sources</Link>.
            </p>
            <p>Card names and images belong to their publishers. This site is not affiliated with any of them.</p>
          </div>
        </footer>
        <ClickTracker />
        <Analytics />
        {/* The takeover pop-up (owner, 2026-12-16): browser only (SiteTakeover.tsx, lib/takeover-kit.ts). */}
        <SiteTakeover />
      </body>
    </html>
  );
}
