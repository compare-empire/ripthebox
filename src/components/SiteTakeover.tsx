"use client";
import { POPUPS_ON } from "@/lib/traffic-gate";
// Rip the Box's takeover pop-up (owner, 2026-12-16: "All sites should have popups", by the programmes each site has: here TCGplayer
// and eBay). The rules are lib/takeover-kit.ts, shared with the other sites; no Tailwind here, so the kit's classes come from
// app/takeover-kit.css, scoped to [data-tko-scope]. Each browser gets TCGplayer or eBay, 50/50, kept.
//   • TCGplayer arm: every live set's box and pack (/takeover.json), TCGplayer's market price in US$, sub id rtb-<market>-takeover-tcg.
//   • eBay arm: a tagged eBay search per product on the visitor's eBay (US, UK, AU, CA), customid rtb-<market>-takeover-ebay.
import { TakeoverKit, type KitConfig, type KitTile } from "./TakeoverKit";
import { ebaySearchUrl, subId, tcgplayerUrl, type Market } from "@/lib/affiliate";
import type { KitStore } from "@/lib/takeover-kit";

export const SITE_TAKEOVER_ON = (false) && POPUPS_ON; // traffic gate (owner, 19 Dec 2026); OFF (owner, 2026-12-20: pop-ups hurt the sites; reversible)

interface Item {
  id: number;
  name: string;
  image: string;
  tcgUrl: string;
  marketCents: number | null;
}

let items: Promise<Item[]> | null = null;
const loadItems = () =>
  (items ??= fetch("/takeover.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { items?: Item[] } | null) => j?.items ?? [])
    .catch(() => []));

function market(): Market {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (z.startsWith("Australia/")) return "AU";
    if (z === "Europe/London") return "UK";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)/.test(z)) return "CA";
  } catch {
    /* default */
  }
  return "US";
}
const usd = (c: number) => `US$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function rtbTiles(list: readonly Item[], store: KitStore, m: Market): KitTile[] {
  return list.flatMap((p) => {
    if (store === "tcgplayer") return [{ key: String(p.id), href: tcgplayerUrl(p.tcgUrl, subId(m, "takeover-tcg")), image: p.image, name: p.name, price: p.marketCents ? usd(p.marketCents) : null }];
    const href = ebaySearchUrl(p.name, m, subId(m, "takeover-ebay"));
    return href ? [{ key: String(p.id), href, image: p.image, name: p.name, price: null }] : [];
  });
}

export function SiteTakeover() {
  const cfg: KitConfig = {
    on: SITE_TAKEOVER_ON,
    quiet: false,
    // TCGplayer only from 19 Dec 2026 (owner, 18 Dec: "the pop-up ads should be more focused around TCG player"). Takeover tags
    // 12-18 Dec across the network: TCGplayer tiles A$191.56 (14 orders) against eBay tiles A$29.98 (4); clicks per browser shown
    // 16-18 Dec: Rift 3.5% against 1.4%, OP 3.2% against 2.6%. The 10% holdout stays; a browser that kept "ebay" is dealt again.
    stores: ["tcgplayer"],
    holdout: 0,
    siteName: "Rip the Box",
    what: "sealed booster boxes and packs",
    allHref: (s) =>
      s === "ebay"
        ? ebaySearchUrl("booster box sealed", market(), subId(market(), "takeover-ebay")) ?? "https://www.ebay.com/"
        : tcgplayerUrl("https://www.tcgplayer.com/search/all/product?view=grid&ProductTypeName=Sealed+Products", subId(market(), "takeover-tcg")),
  };
  return (
    <div data-tko-scope>
      <TakeoverKit cfg={cfg} load={(s) => loadItems().then((l) => rtbTiles(l, s, market()))} />
    </div>
  );
}
