// Pure pack maths: expected value and a seeded random opener. No I/O, so tests can pin it.
import type { CardRow, PackModel, SetData } from "./types";

/** Cards under a dollar are bulk: they list at cents and nobody buys them one at a time. The headline value of a box
 *  counts only cards worth this much or more (review, 11 Dec: the Origins average counted ~$57 of bulk). */
export const BULK_CENTS = 100;

/** What a card counts for: its price, or 0 when it is bulk and `floor` says to leave bulk out. */
export const worth = (cents: number, floor = 0) => (cents >= floor ? cents : 0);

export function poolMean(rows: CardRow[] | undefined, floor = 0): number {
  if (!rows || !rows.length) return 0;
  return rows.reduce((s, r) => s + worth(r[3], floor), 0) / rows.length;
}

/** Expected US cents of one pack: every slot's picks weighted by their rate, each card of a pool equally likely.
 *  With `floor`, cards under it count as 0 (BULK_CENTS: the honest value). */
export function packEv(m: PackModel, d: SetData, floor = 0): number {
  let ev = 0;
  for (const slot of m.slots) for (const p of slot.picks) ev += p.w * poolMean(d.pools[p.pool], floor);
  return ev;
}

/** The chance one pack holds at least one card of each pool. */
export function poolOdds(m: PackModel): Map<string, number> {
  const o = new Map<string, number>();
  for (const slot of m.slots) for (const p of slot.picks) o.set(p.pool, 1 - (1 - (o.get(p.pool) ?? 0)) * (1 - p.w));
  return o;
}

/** How a pull is drawn: base (no effect), foil (a foil printing), holo (a rare slot hit) or ultra (rarer than 1 in 20
 *  packs, or a card of $50+). Display only. */
export type Tier = "base" | "foil" | "holo" | "ultra";
export function tierOf(m: PackModel, pool: string, cents: number, odds: Map<string, number>): Tier {
  const c = odds.get(pool) ?? 1;
  if (c < 0.05 || cents >= 5000) return "ultra";
  if (c < 0.3 || cents >= 1000) return "holo";
  const pr = m.pools[pool]?.printing;
  if (pr && pr !== "Normal" && pr !== "any") return "foil";
  return "base";
}

/** The pools a model needs that have no priced card. A set like that is not shown. */
export function missingPools(m: PackModel, d: SetData): string[] {
  const used = new Set(m.slots.flatMap((s) => s.picks.map((p) => p.pool)));
  return [...used].filter((k) => !(d.pools[k]?.length));
}

/** mulberry32: a small seeded generator, so a shared rip can be replayed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Pull { card: CardRow; pool: string; slot: string }

export function openPack(m: PackModel, d: SetData, r: () => number): Pull[] {
  const out: Pull[] = [];
  for (const slot of m.slots) {
    let x = r();
    let pick = slot.picks[slot.picks.length - 1];
    for (const p of slot.picks) {
      if (x < p.w) { pick = p; break; }
      x -= p.w;
    }
    const pool = d.pools[pick.pool];
    if (!pool?.length) continue;
    out.push({ card: pool[Math.floor(r() * pool.length)], pool: pick.pool, slot: slot.label });
  }
  return out;
}

/** The share of boxes whose pulls are worth at least the box price, by simulation (deterministic seed). */
export function beatRate(m: PackModel, d: SetData, price: number, boxes = 4000, seed = 7, floor = 0): number {
  const r = rng(seed);
  let wins = 0;
  for (let b = 0; b < boxes; b++) {
    let v = 0;
    for (let p = 0; p < m.box.packs; p++) for (const x of openPack(m, d, r)) v += worth(x.card[3], floor);
    if (v >= price) wins++;
  }
  return wins / boxes;
}
