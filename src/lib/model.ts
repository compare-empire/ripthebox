// Pure pack maths: expected value and a seeded random opener. No I/O, so tests can pin it.
import type { CardRow, PackModel, SetData } from "./types";

export function poolMean(rows: CardRow[] | undefined): number {
  if (!rows || !rows.length) return 0;
  return rows.reduce((s, r) => s + r[3], 0) / rows.length;
}

/** Expected US cents of one pack: every slot's picks weighted by their rate, each card of a pool equally likely. */
export function packEv(m: PackModel, d: SetData): number {
  let ev = 0;
  for (const slot of m.slots) for (const p of slot.picks) ev += p.w * poolMean(d.pools[p.pool]);
  return ev;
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
export function beatRate(m: PackModel, d: SetData, price: number, boxes = 4000, seed = 7): number {
  const r = rng(seed);
  let wins = 0;
  for (let b = 0; b < boxes; b++) {
    let v = 0;
    for (let p = 0; p < m.box.packs; p++) for (const x of openPack(m, d, r)) v += x.card[3];
    if (v >= price) wins++;
  }
  return wins / boxes;
}
