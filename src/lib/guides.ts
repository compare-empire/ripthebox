// Guides (owner, 2026-12-17: guides on every site). Two buyer questions answered from the same files the box pages read: average
// pull value (cards of US$1+, TCGplayer market, before fees) against today's box price, and the chance a box beats its price in
// 4,000 simulated boxes. Static, computed at build; no figure typed in.
import { boxPrice, liveSets, type LiveSet } from "./data";
import { cardImageLg } from "./format";
import { BULK_CENTS, beatRate, packEv, poolOdds } from "./model";
import type { CardRow } from "./types";

export interface Guide { slug: string; title: string; description: string; date: string; alt: string }

export const GUIDES: Guide[] = [
  {
    slug: "chase-card-odds-2026-sets",
    title: "Chase card odds: how many packs to pull each 2026 set's best card",
    description: "The dearest card in every 2026 set we can open, the odds of pulling it, and what an even chance costs in boxes against buying the single.",
    date: "2026-12-29",
    alt: "The most expensive cards in 2026's Pokémon, Riftbound, Lorcana and Magic sets",
  },
  {
    slug: "which-booster-box-is-worth-opening",
    title: "Which booster box is worth opening? Average pull value vs price, every set",
    description: "For every box we can open, what its cards are worth on average against what the box costs today, and how often a box beats its price. Pokémon, Riftbound, Lorcana and Magic.",
    date: "2026-12-17",
    alt: "Which booster box is worth opening: average pull value against box price for every set",
  },
  {
    slug: "pokemon-booster-box-vs-booster-bundle",
    title: "Pokémon booster box vs booster bundle: which is cheaper per pack?",
    description: "A booster box has 36 packs and a booster bundle 6. What a pack costs in each today, set by set, and when the bundle is the better buy.",
    date: "2026-12-17",
    alt: "Pokémon booster box vs booster bundle: price per pack set by set",
  },
];

/**
 * The real product photos for a guide's index thumbnail (owner, 2026-12-17: thumbnails show the actual products): TCGplayer's own
 * photos of boxes we can open, one per game for the "which box" guide, Pokémon boxes for the box-vs-bundle guide. Hotlinked.
 */
export function guidePhotos(slug: string): string[] {
  // The odds guide shows the cards themselves: the dearest one of three different games.
  if (slug === CHASE_GUIDE) {
    const games = new Set<string>();
    return [...chaseRows()].sort((a, b) => b.card[3] - a.card[3]).filter((r) => !games.has(r.s.m.game) && games.add(r.s.m.game)).slice(0, 3).map((r) => cardImageLg(r.card[0]));
  }
  const rows = liveSets();
  const pick = slug === "pokemon-booster-box-vs-booster-bundle" ? rows.filter((r) => r.m.game === "Pokémon") : rows;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of pick) {
    const key = slug === "pokemon-booster-box-vs-booster-bundle" ? r.m.slug : r.m.game;
    if (seen.has(key) || !r.m.box.id) continue;
    seen.add(key);
    out.push(cardImageLg(r.m.box.id));
    if (out.length === 3) break;
  }
  return out;
}

/** A guide's link preview and header picture: its first product photo at TCGplayer's 1000px size (owner, 2026-12-18: a real
 *  product photo on every guide, never a drawn cover). */
export function guideSharePhoto(slug: string): string | null {
  const first = guidePhotos(slug)[0];
  return first ? first.replace(/_400w\.jpg$/, "_in_1000x1000.jpg") : null;
}

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);

export interface BoxRow { s: LiveSet; price: number; ev: number; ratio: number; beat: number; unit: string }

export function boxRows(): BoxRow[] {
  return liveSets()
    .map((s) => {
      const price = boxPrice(s);
      if (!price) return null;
      const ev = packEv(s.m, s.d, BULK_CENTS) * s.m.box.packs;
      return { s, price, ev, ratio: ev / price, beat: beatRate(s.m, s.d, price, 4000, 7, BULK_CENTS), unit: s.m.box.name.includes("Bundle") ? "bundle" : "box" };
    })
    .filter((x): x is BoxRow => !!x)
    .sort((a, b) => b.ratio - a.ratio);
}

export const CHASE_GUIDE = "chase-card-odds-2026-sets";

export interface ChaseRow {
  s: LiveSet;
  card: CardRow;
  /** The chance one pack holds this card, and one box. */
  pack: number;
  box: number;
  /** Packs for an even chance of at least one copy, and what they cost at today's box price. */
  evenPacks: number;
  evenCents: number | null;
}

/** The dearest card of every set of one year, with the odds of pulling it: the pool's rate shared equally by its cards. */
export function chaseRows(year = "2026"): ChaseRow[] {
  return liveSets()
    .filter((s) => s.m.released.startsWith(year))
    .map((s) => {
      const odds = poolOdds(s.m);
      const all = Object.entries(s.d.pools).flatMap(([k, rows]) => rows.map((card) => ({ card, pack: (odds.get(k) ?? 0) / rows.length })));
      const top = all.filter((x) => x.pack > 0).sort((a, b) => b.card[3] - a.card[3])[0];
      const evenPacks = Math.ceil(Math.log(0.5) / Math.log(1 - top.pack));
      const price = boxPrice(s);
      return { s, ...top, box: 1 - (1 - top.pack) ** s.m.box.packs, evenPacks, evenCents: price ? Math.round((evenPacks * price) / s.m.box.packs) : null };
    })
    .sort((a, b) => b.box - a.box);
}

export interface BundleRow { s: LiveSet; boxPrice: number; boxPacks: number; bundlePrice: number; bundlePacks: number; boxPer: number; bundlePer: number; packEv: number }

export function bundleRows(): BundleRow[] {
  return liveSets()
    .filter((s) => s.m.game === "Pokémon" && s.d.bundle && !s.m.box.name.includes("Bundle"))
    .map((s) => {
      const bp = boxPrice(s);
      const b = s.d.bundle!;
      const up = b.cheapest?.cents ?? b.market;
      if (!bp || !up) return null;
      return { s, boxPrice: bp, boxPacks: s.m.box.packs, bundlePrice: up, bundlePacks: b.packs, boxPer: bp / s.m.box.packs, bundlePer: up / b.packs, packEv: packEv(s.m, s.d, BULK_CENTS) };
    })
    .filter((x): x is BundleRow => !!x);
}
