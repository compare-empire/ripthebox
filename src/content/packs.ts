// The pack models. Every rate here comes from a named source: the publisher's own words, or a named community count
// labelled as an estimate. A set with neither gets no pack (CLAUDE.md). Change a rate only with its source.
import type { PackModel } from "@/lib/types";

export const PACKS: PackModel[] = [
  {
    slug: "riftbound-origins",
    game: "Riftbound",
    set: "Origins",
    released: "2025-10-31",
    singles: { game: "riftbound", set: "origins" },
    tcgSetId: 24344,
    box: { id: 635368, name: "Origins Booster Display", packs: 24 },
    pack: { id: 635366, name: "Origins Booster Pack" },
    source: {
      kind: "publisher",
      label: "Riot Games, \"Collectability in Riftbound: Origins\"",
      url: "https://playriftbound.com/en-us/news/announcements/collectability-in-riftbound-origins/",
    },
    pools: {
      C: { rarity: ["Common"], printing: "Normal", not: ["Rune"] },
      U: { rarity: ["Uncommon"], printing: "Normal" },
      R: { rarity: ["Rare"], printing: "Foil" },
      E: { rarity: ["Epic"], printing: "Foil" },
      CF: { rarity: ["Common"], printing: "Foil", not: ["Rune"] },
      UF: { rarity: ["Uncommon"], printing: "Foil" },
      ALT: { rarity: ["Showcase"], printing: "Foil", has: "(Alternate Art)" },
      ON: { rarity: ["Showcase"], printing: "Foil", has: "(Overnumbered)" },
      SIG: { rarity: ["Showcase"], printing: "Foil", has: "(Signature)" },
    },
    slots: [
      ...Array.from({ length: 6 }, () => ({ label: "Common", picks: [{ pool: "C", w: 1 }] })),
      // Alternate art "~2 per box" (24 packs), Overnumbered "roughly one per three boxes", Signature "roughly one in ten
      // Overnumbers". We put them in place of the seventh common.
      {
        label: "Common or showcase",
        picks: [
          { pool: "ALT", w: 2 / 24 },
          { pool: "ON", w: (1 / 72) * 0.9 },
          { pool: "SIG", w: (1 / 72) * 0.1 },
          { pool: "C", w: 1 - 2 / 24 - 1 / 72 },
        ],
      },
      ...Array.from({ length: 3 }, () => ({ label: "Uncommon", picks: [{ pool: "U", w: 1 }] })),
      // Epic "approximately 1 out of every 4 booster packs", and it can land in either rare slot.
      ...Array.from({ length: 2 }, () => ({ label: "Rare or better", picks: [{ pool: "R", w: 0.875 }, { pool: "E", w: 0.125 }] })),
      // The foil slot "usually" holds a foil common or uncommon; its Rare/Epic upgrade rate is not published, so it is
      // not modelled (every card of the two pools equally likely).
      { label: "Foil", picks: [{ pool: "CF", w: 0.5 }, { pool: "UF", w: 0.5 }] },
    ],
    notes: [
      "Riot publishes the Epic, alternate art, Overnumbered and Signature rates. It does not publish how often the foil slot upgrades to a Rare or Epic, so we leave that out, which makes our box value slightly low.",
      "We assume the foil slot is half commons, half uncommons; Riot does not give that split.",
      "Riot does not say which slot an alternate art, Overnumbered or Signature card takes; we put it in place of one common.",
      "Every card of one rarity is treated as equally likely.",
      "Runes (the token slot) are left out: they sell for cents.",
    ],
  },
  {
    slug: "pokemon-30th-celebration",
    game: "Pokémon",
    set: "30th Celebration",
    released: "2026-09-16",
    singles: { game: "pokemon", set: "me-30th-celebration" },
    tcgSetId: 24722,
    box: { id: 704171, name: "30th Celebration Booster Bundle", packs: 6 },
    pack: { id: 696613, name: "30th Celebration Booster Pack" },
    source: {
      kind: "community",
      label: "Community estimate by Tommy13 from 4,063 streamed packs, reported by Wargamer",
      url: "https://www.wargamer.com/pokemon-trading-card-game/30th-celebration-pull-rates",
    },
    pools: {
      C: { rarity: ["Common"], printing: "any" },
      IR: { rarity: ["Illustration Rare"], printing: "any" },
      CC: { rarity: ["Classic Collection"], printing: "any", set: "me-30th-celebration-classic-collection" },
      R: { rarity: ["Rare"], printing: "any" },
      DR: { rarity: ["Double Rare"], printing: "any" },
      SIR: { rarity: ["Special Illustration Rare"], printing: "any" },
      FR: { rarity: ["Futuristic Rare"], printing: "any" },
      RGB: { rarity: ["RGB Rare"], printing: "any" },
      PIK: { rarity: ["Pikachu Rare"], printing: "any" },
    },
    slots: [
      { label: "Common", picks: [{ pool: "C", w: 1 }] },
      { label: "Common", picks: [{ pool: "C", w: 1 }] },
      { label: "Common or hit", picks: [{ pool: "IR", w: 1 / 5 }, { pool: "CC", w: 1 / 10 }, { pool: "C", w: 1 - 1 / 5 - 1 / 10 }] },
      {
        label: "Rare slot",
        picks: [
          { pool: "DR", w: 1 / 4 },
          { pool: "SIR", w: 1 / 20 },
          { pool: "FR", w: 1 / 100 },
          { pool: "RGB", w: 1 / 4063 },
          { pool: "R", w: 1 - 1 / 4 - 1 / 20 - 1 / 100 - 1 / 4063 },
        ],
      },
      { label: "Pikachu", picks: [{ pool: "PIK", w: 1 }] },
    ],
    notes: [
      "The Pokémon Company publishes no pull rates. These are a community estimate from 4,063 packs opened on streams, so treat them as approximate.",
      "The RGB Rare was seen once in 4,063 packs; its true rate could be anywhere from 1 in 718 to 1 in 23,016.",
      "Every card of one rarity is treated as equally likely.",
    ],
  },
];
