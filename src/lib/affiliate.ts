// Every outbound buy link is tagged here: TCGplayer through our Impact link, eBay through EPN campaign 5339155912
// (a tagged search: this site claims no eBay price), stores with a referral utm. Copied from TCG Prices'
// lib/affiliate.ts, with this site's own sub id prefix (rtb-…).
export type Market = "US" | "UK" | "AU" | "CA";
import { SITE } from "./site";

export const EBAY_CAMPAIGN_ID = "5339155912";
export const TCGPLAYER_IMPACT_LINK = "https://partner.tcgplayer.com/c/7385758/1780961/21018";

const EBAY_HOST: Partial<Record<Market, { host: string; rot: string }>> = {
  US: { host: "www.ebay.com", rot: "711-53200-19255-0" },
  UK: { host: "www.ebay.co.uk", rot: "710-53481-19255-0" },
  AU: { host: "www.ebay.com.au", rot: "705-53470-19255-0" },
  CA: { host: "www.ebay.ca", rot: "706-53473-19255-0" },
};

export function subId(...parts: (string | number | null | undefined)[]): string {
  return [SITE.key, ...parts]
    .filter((x) => x != null && x !== "")
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .slice(0, 60);
}

export function tcgplayerUrl(url: string, sub: string): string {
  const tag = encodeURIComponent(sub);
  return `${TCGPLAYER_IMPACT_LINK}?subId1=${tag}&sharedid=${tag}&u=${encodeURIComponent(url)}`;
}

/** A tagged eBay search in the market's own eBay, or null where we have no eBay rotation. */
export function ebaySearchUrl(query: string, market: Market, sub: string): string | null {
  const e = EBAY_HOST[market];
  if (!e) return null;
  const u = new URL(`https://${e.host}/sch/i.html`);
  u.searchParams.set("_nkw", query);
  u.searchParams.set("LH_BIN", "1");
  u.searchParams.set("mkevt", "1");
  u.searchParams.set("mkcid", "1");
  u.searchParams.set("mkrid", e.rot);
  u.searchParams.set("campid", EBAY_CAMPAIGN_ID);
  u.searchParams.set("toolid", "10001");
  u.searchParams.set("customid", sub);
  return u.toString();
}

export function storeUrl(url: string): string {
  try {
    const u = new URL(url);
    if (!u.searchParams.has("utm_source")) {
      u.searchParams.set("utm_source", SITE.domain);
      u.searchParams.set("utm_medium", "referral");
    }
    return u.toString();
  } catch {
    return url;
  }
}

/** The tagged destination of one price row. */
export function rowUrl(source: string, url: string, sub: string): string {
  return source === "tcgplayer" ? tcgplayerUrl(url, sub) : storeUrl(url);
}

// Amazon (owner, 2027-01-02: TCGplayer, eBay and Amazon open every price table, with or without a price): a tagged search of the market's own
// Amazon, never a price. A tag earns only on its own store. Singapore has no Associates programme, so no row there.
const AMAZON_STORE: Partial<Record<Market, { host: string; tag: string }>> = {
  US: { host: "www.amazon.com", tag: "riftcompare-20" },
  AU: { host: "www.amazon.com.au", tag: "compareempire-22" },
  UK: { host: "www.amazon.co.uk", tag: "compareempi03-21" },
  CA: { host: "www.amazon.ca", tag: "compareempire-20" },
};
export function amazonSearchUrl(query: string, market: Market): string | null {
  const s = AMAZON_STORE[market];
  return s ? `https://${s.host}/s?k=${encodeURIComponent(query)}&tag=${encodeURIComponent(s.tag)}` : null;
}
