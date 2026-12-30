export interface PoolDef {
  rarity: string[];
  /** Which printing's price counts (TCGplayer's printing name: "Normal", "Foil", "Holofoil", "Reverse Holofoil",
   *  "Cold Foil"...). "any" = the dearest printing the card has (sets with one printing). */
  printing: string;
  has?: string;
  not?: string[];
  /** Another singles set file of the same game (e.g. a subset). */
  set?: string;
}
export interface Pick { pool: string; w: number }
export interface Slot { label: string; picks: Pick[] }
export interface PackModel {
  slug: string;
  game: string;
  set: string;
  released: string;
  singles: { game: string; set: string };
  tcgSetId: number;
  box: { id: number; name: string; packs: number };
  /** A smaller sealed product of the same packs (a booster bundle), opened from the same page. */
  bundle?: { id: number; name: string; packs: number };
  pack: { id: number; name: string };
  source: { kind: "publisher" | "community"; label: string; url: string };
  pools: Record<string, PoolDef>;
  slots: Slot[];
  notes: string[];
  /** The wrapper's two colours (our own design, never the publisher's art). Defaults by game. */
  look?: [string, string];
}
/** [TCGplayer id, name, number, price in US cents] */
export type CardRow = [number, string, string, number];
export interface SealedPrice {
  id: number;
  name: string;
  image: string | null;
  tcgUrl: string;
  /** TCGplayer market price, US cents */
  market: number | null;
  /** Cheapest in-stock US seller (store or TCGplayer) */
  cheapest: { source: string; name: string; cents: number; url: string } | null;
  sellers: number;
  /** Every in-stock independent US store with its own lowest price, cheapest first (owner, 2026-12-30: all the rows, never one store). */
  stores?: { source: string; name: string; cents: number; url: string }[];
}
export interface SetData {
  slug: string;
  checked: string;
  box: SealedPrice & { packs: number };
  pack: SealedPrice | null;
  bundle?: (SealedPrice & { packs: number }) | null;
  /** The same set's case of this box (TCG Prices' catalogue: same TCGplayer set, type Case, named exactly "<box name> Case").
   *  `boxes` only when the case's own title states the count (lib/sealed-rank.ts caseCount), never guessed. */
  case?: (SealedPrice & { boxes: number | null }) | null;
  pools: Record<string, CardRow[]>;
}
