// What the Gold tools read on THIS site (lib/gold-file.ts): every sealed product of the sets we open (src/content/packs.ts), from TCG
// Prices' public files by TCGplayer's own set and product ids, US stores only. A pre-order, a sold-out or a stale row never counts.
// Read by scripts/gold.ts in the daily job (TCGPRICES_DIR); no page needs TCG Prices' files. Server-only.
import fs from "node:fs";
import path from "node:path";
import { PACKS } from "@/content/packs";
import type { GoldProduct } from "./gold-file";

export type GoldMarket = "US";
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
export const GOLD_MARKETS: readonly GoldMarket[] = ["US"];
export const GOLD_CURRENCY: Record<GoldMarket, string> = { US: "USD" };
/** A single pack is not what the tools are for. */
export const GOLD_KIND_MIN = 1000;
const hrefOf = new Map<string, string>();
export const GOLD_HREF = (id: string) => hrefOf.get(id) ?? "/";
const names = new Map<string, string>();
export const goldStoreName = (key: string) => names.get(key) ?? key;

type Row = [source: string, cents: number, flags: number, ref: string, printing?: string];

export function goldProducts(): GoldProduct[] {
  const pub = path.resolve(process.env.TCGPRICES_DIR || "../tcgcompare", "data/public");
  const json = <T,>(f: string) => JSON.parse(fs.readFileSync(path.join(pub, f), "utf8")) as T;
  const us = new Set<string>();
  for (const s of json<{ key: string; name: string; market: string }[]>("stores.json")) {
    if (s.market !== "US") continue;
    us.add(s.key);
    names.set(s.key, s.name);
  }
  const bySet = new Map(PACKS.map((p) => [p.tcgSetId, p]));
  const products = json<{ products: { id: number; name: string; image?: string | null; setId?: number }[] }>("catalog.json").products;
  const prices = new Map([...bySet.keys()].map((id) => {
    const f = `prices/${id}.json`;
    return [id, fs.existsSync(path.join(pub, f)) ? json<Record<string, { o?: Row[] }>>(f) : {}] as const;
  }));
  return products.flatMap((p) => {
    const pack = p.setId ? bySet.get(p.setId) : undefined;
    if (!pack) return [];
    hrefOf.set(String(p.id), `/${pack.slug}`);
    const rows = prices.get(p.setId!)?.[String(p.id)]?.o ?? [];
    return [{
      id: String(p.id),
      name: p.name,
      image: p.image ?? null,
      set: `${pack.game}: ${pack.set}`,
      offers: rows
        .filter(([source, , , , printing]) => us.has(source) && (!printing || printing === "Normal"))
        .map(([source, cents, flags]) => ({ source, market: "US" as const, cents, inStock: (flags & 7) === 1 })),
    }];
  });
}
