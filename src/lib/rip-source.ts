// Our pack model and card prices, in the shape the shared opener (components/rip) reads.
import { cardImage, cardImageLg } from "./format";
import { lookOf } from "./look";
import type { Pull as RowPull } from "./model";
import type { Pull, RipSource } from "@/components/rip/kit";
import type { PackModel, SetData } from "./types";

/** What can be opened on a page: the booster box, and a booster bundle where the set has one. */
export interface Product { key: "box" | "bundle"; name: string; packs: number; price: number; buyHref: string; unit: string }

/** A pool in a reader's words: "Rare foil", "Unit/Champion alternate art". */
export function poolLabel(m: PackModel, k: string): string {
  const def = m.pools[k];
  if (!def) return k;
  const extra = def.has ? ` ${def.has.replace(/[()]/g, "")}` : def.printing === "Foil" ? " foil" : "";
  return `${def.rarity.join("/")}${extra}`;
}

const card = (r: SetData["pools"][string][number]) => ({ id: String(r[0]), name: r[1], cents: r[3], img: cardImage(r[0]), imgLg: cardImageLg(r[0]) });

export function ripSource(m: PackModel, d: SetData, products: Product[]): RipSource {
  return {
    id: `rtb:${m.slug}`,
    game: m.game,
    set: m.set,
    look: lookOf(m),
    brand: { back: ["Rip", "The", "Box"], site: "ripthebox.com" },
    pools: Object.fromEntries(Object.keys(m.pools).map((k) => {
      const pr = m.pools[k].printing;
      return [k, { label: poolLabel(m, k), foil: !!pr && pr !== "Normal" && pr !== "any", cards: (d.pools[k] ?? []).map(card) }];
    })),
    slots: m.slots,
    products: products.map((p) => ({ key: p.key, name: p.unit === "box" ? "Booster box" : "Booster bundle", unit: p.unit, packs: p.packs, price: p.price })),
  };
}

/** A pack dealt elsewhere (the daily pack), as the opener's own pulls. */
export const asPulls = (p: RowPull[]): Pull[] => p.map((x) => ({ card: card(x.card), pool: x.pool, slot: x.slot }));
