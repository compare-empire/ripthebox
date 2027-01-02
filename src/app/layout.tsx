import "./globals.css";
import "./story.css";
import "./takeover-kit.css";
import "@/components/plans/plans.css";
import "@/components/plans/member.css";
import "@/components/premium/header-premium.css";
import "@/components/plans/day-bar.css";
import type { Metadata } from "next";
import Link from "next/link";
import { HumanAnalytics } from "@/components/HumanAnalytics";
import { ClickTracker } from "@/components/BuyLink";
import { HeaderPremium } from "@/components/premium/HeaderPremium";
import { AccountHeaderLink, NoPopupsForPremium } from "@/components/Premium";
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
// Who runs the site, for search engines and AI answer engines (AEO review, 2026-12-18): Organization + WebSite on every page.
const SITE_LD = [
  { "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url, email: SITE.email, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SITE.email, url: `${SITE.url}/contact` } },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, url: SITE.url, description: SITE.tagline, publisher: { "@id": `${SITE.url}/#org` } },
];

const VA_QUEUE = "window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: VA_QUEUE }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" prefetch={false} className="brand">
              <i aria-hidden />Rip the Box
            </Link>
            <nav aria-label="Site">
              <Link href="/" prefetch={false} className="wide">Boxes</Link>
              <Link href="/daily" prefetch={false}>Daily pack</Link>
              <Link href="/guides" prefetch={false}>Guides</Link>
              <Link href="/about" prefetch={false} className="wide">How it works</Link>
              <HeaderPremium />
              <AccountHeaderLink />
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <p>
              Card prices are TCGplayer&apos;s market prices, box prices the cheapest in-stock US seller, checked {longDate(checkedDate())}. A
              virtual pack is a game: real boxes can do better or worse. As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links; we may earn a commission, and it
              never changes a price or an order. <Link href="/about" prefetch={false}>Pull rates and sources</Link>. <Link href="/contact" prefetch={false}>Contact</Link>. <a href="https://riftcompare.com/giveaway" rel="nofollow noopener">Giveaways</a>.
            </p>
            <p>Card names and images belong to their publishers. This site is not affiliated with any of them.</p>
          </div>
        </footer>
        <ClickTracker />
        <HumanAnalytics />
        {/* The takeover pop-up (owner, 2026-12-16): browser only (SiteTakeover.tsx, lib/takeover-kit.ts). */}
        <NoPopupsForPremium>
          <SiteTakeover />
        </NoPopupsForPremium>
      </body>
    </html>
  );
}
