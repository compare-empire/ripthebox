// Reads the committed data/sets/*.json at build. Pages are prerendered; nothing here runs on a visit.
import fs from "node:fs";
import path from "node:path";
import { PACKS } from "@/content/packs";
import type { DailySet } from "./daily";
import { lookOf } from "./look";
import { missingPools, packEv } from "./model";
import type { CardRow, PackModel, SetData } from "./types";

const DIR = path.join(process.cwd(), "data", "sets");

export interface LiveSet { m: PackModel; d: SetData; ev: number }

/** A pool in an order that does not depend on prices. */
export function stablePool(rows: CardRow[]): CardRow[] {
  return [...rows].sort((a, b) => a[0] - b[0]);
}

let cache: LiveSet[] | null = null;
export function liveSets(): LiveSet[] {
  if (cache) return cache;
  const out: LiveSet[] = [];
  for (const m of PACKS) {
    const f = path.join(DIR, `${m.slug}.json`);
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, "utf8")) as SetData;
    if (missingPools(m, d).length) continue;
    // A shared rip (?r=seed) picks cards by their place in the pool. The file lists a pool dearest first, so a price
    // move would reshuffle it and yesterday's link would replay other cards: keep every pool in TCGplayer id order.
    for (const k of Object.keys(d.pools)) d.pools[k] = stablePool(d.pools[k]);
    out.push({ m, d, ev: packEv(m, d) });
  }
  cache = out.sort((a, b) => b.m.released.localeCompare(a.m.released));
  return cache;
}

export function setBySlug(slug: string): LiveSet | undefined {
  return liveSets().find((s) => s.m.slug === slug);
}

/** What a box costs today: the cheapest in-stock US seller, else TCGplayer's market price. */
export function boxPrice(s: LiveSet): number | null {
  return s.d.box.cheapest?.cents ?? s.d.box.market;
}

export function checkedDate(): string {
  return liveSets().map((s) => s.d.checked).sort().pop() ?? "";
}

/** The sets the daily pack rotates through (lib/daily.ts). */
export function dailySets(): DailySet[] {
  return liveSets().map(({ m }) => {
    const [a, b] = lookOf(m);
    return { slug: m.slug, game: m.game, set: m.set, a, b };
  });
}
