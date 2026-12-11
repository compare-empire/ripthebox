// The pack models. Every rate here comes from a named source: the publisher's own words, or a named community count
// labelled as an estimate. A set with neither gets no pack (CLAUDE.md). Change a rate only with its source.
import type { PackModel, Slot } from "@/lib/types";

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
  ...[
    meSet("me01-mega-evolution", "Mega Evolution", "2025-09-26", 24380, [644298, 644352, 644362], "mega-evolution", "5,000", { DR: 0.21, IR: 0.11, UR: 0.082, SIR: 0.0099, MHR: 0.0008 }),
    meSet("me02-phantasmal-flames", "Phantasmal Flames", "2025-11-14", 24448, [654137, 654144, 654160], "phantasmal-flames", "5,000", { DR: 0.21, IR: 0.11, UR: 0.081, SIR: 0.012, MHR: 0.0008 }),
    meSet("me03-perfect-order", "Perfect Order", "2026-03-27", 24587, [672394, 672398, 672396], "perfect-order", "3,500", { DR: 0.21, IR: 0.11, UR: 0.085, SIR: 0.012, MHR: 0.0006 }),
    meSet("me04-chaos-rising", "Chaos Rising", "2026-05-22", 24655, [684444, 684446, 684456], "chaos-rising", "8,500", { DR: 0.2, IR: 0.11, UR: 0.083, SIR: 0.012, MHR: 0.001 }),
    meSet("me05-pitch-black", "Pitch Black", "2026-07-17", 24688, [692939, 692944, 692942], "pitch-black", "4,000", { DR: 0.21, IR: 0.11, UR: 0.083, SIR: 0.012, MHR: 0.0009 }),
    meSet("me06-delta-reign", "Delta Reign", "2026-11-06", 24831, [712094, 712099, 712097], null, "252", { DR: 0.226, IR: 0.095, UR: 0.087, SIR: 0.016, MHR: 0.004 }),
  ],
  rbSet("radiance", "Radiance", "2026-10-23", 24819, [711365, 711362], {
    label: "Community estimate from a 330-pack box opening, by TCGTalk; Ultimate rate from Riot",
    url: "https://tcgtalk.com/guides/radiance-riftbound-pull-rates-box-opening",
  }, { E: 0.27, ALT: 16 / 168, ON: 4 / 330, ULT: 0.00025 }, [
    "The Ultimate rate (1 in 4,000 packs) is Riot's own; the other hit rates come from 330 opened packs, so treat them as approximate.",
    "K/DA Special Art, Heartsteel and Signature cards are left out: no count we trust gives their rate.",
  ]),
  rbSet("unleashed", "Unleashed", "2026-05-08", 24560, [678150, 678149], {
    label: "Community estimate from a 168-pack opening, by TCGTalk",
    url: "https://tcgtalk.com/guides/unleashed-riftbound-pull-rates-box-opening",
  }, { E: 0.27, ALT: 0.1, ON: 0.017 }, [
    "The hit rates come from 168 opened packs, so treat them as approximate.",
    "Signature and Ultimate cards are left out: no count we trust gives their rate.",
  ]),
  rbSet("vendetta", "Vendetta", "2026-07-31", 24698, [693380, 693377], {
    label: "Community estimate from 90 packs in creator boxes, by TCGTalk",
    url: "https://tcgtalk.com/guides/vendetta-riftbound-pull-rates-box-opening",
  }, { E: 0.27, ALT: 0.089, ON: 0.022 }, [
    "The hit rates come from only 90 packs in creator boxes, which can run hotter than store boxes: a rough guide, not a measurement.",
    "Signature cards are left out: no count we trust gives their rate.",
  ]),
  {
    slug: "lorcana-hyperia-city",
    game: "Lorcana",
    set: "Hyperia City",
    released: "2026-10-16",
    singles: { game: "lorcana", set: "hyperia-city" },
    tcgSetId: 24740,
    box: { id: 706239, name: "Hyperia City Booster Box", packs: 24 },
    pack: { id: 706241, name: "Hyperia City Booster Pack" },
    source: {
      kind: "community",
      label: "Community estimate from 1,056 packs counted by The Deck Box, reported by Nerd Snack",
      url: "https://nerdsnack.com/lorcana-pull-rates",
    },
    pools: {
      C: { rarity: ["Common"], printing: "Normal" },
      U: { rarity: ["Uncommon"], printing: "Normal" },
      R: { rarity: ["Rare"], printing: "Normal" },
      SR: { rarity: ["Super Rare"], printing: "Normal" },
      L: { rarity: ["Legendary"], printing: "Normal" },
      CF: { rarity: ["Common"], printing: "Cold Foil" },
      UF: { rarity: ["Uncommon"], printing: "Cold Foil" },
      RF: { rarity: ["Rare"], printing: "Cold Foil" },
      SRF: { rarity: ["Super Rare"], printing: "Cold Foil" },
      LF: { rarity: ["Legendary"], printing: "Cold Foil" },
      EP: { rarity: ["Epic"], printing: "any" },
      EN: { rarity: ["Enchanted"], printing: "any" },
      IC: { rarity: ["Iconic"], printing: "any" },
    },
    slots: (() => {
      const rest = 1 - 1 / 70 - 1 / 1056 - 1 / 10 - 1 / 39;
      const n = 72 + 54 + 48 + 18; // cards of each rarity, so every foil card is equally likely
      return [
        ...rep(6, { label: "Common", picks: [{ pool: "C", w: 1 }] }),
        ...rep(3, { label: "Uncommon", picks: [{ pool: "U", w: 1 }] }),
        ...rep(2, {
          label: "Rare or better",
          picks: [{ pool: "L", w: 1 / 3.9 / 2 }, { pool: "SR", w: 1 / 2.3 / 2 }, { pool: "R", w: 1 - 1 / 3.9 / 2 - 1 / 2.3 / 2 }],
        }),
        {
          label: "Foil",
          picks: [
            { pool: "EN", w: 1 / 70 },
            { pool: "IC", w: 1 / 1056 },
            { pool: "EP", w: 1 / 10 },
            { pool: "LF", w: 1 / 39 },
            { pool: "CF", w: (rest * 72) / n },
            { pool: "UF", w: (rest * 54) / n },
            { pool: "RF", w: (rest * 48) / n },
            { pool: "SRF", w: (rest * 18) / n },
          ],
        },
      ];
    })(),
    notes: [
      "Ravensburger publishes the pack layout (6 commons, 3 uncommons, 2 rare-or-better, 1 foil) but not the hit rates. These come from 1,056 packs counted by The Deck Box, so treat them as approximate.",
      "The Iconic was seen once in 1,056 packs; its true rate is very uncertain.",
      "We split the rest of the foil slot by how many cards each rarity has; nobody publishes that split.",
      "Every card of one rarity is treated as equally likely.",
    ],
  },
  {
    slug: "magic-the-hobbit",
    game: "Magic",
    set: "The Hobbit",
    released: "2026-08-14",
    singles: { game: "magic", set: "the-hobbit" },
    tcgSetId: 24683,
    box: { id: 692960, name: "The Hobbit Play Booster Display", packs: 30 },
    pack: { id: 692959, name: "The Hobbit Play Booster" },
    source: {
      kind: "publisher",
      label: "Wizards of the Coast, \"Collecting The Hobbit\"",
      url: "https://magic.wizards.com/en/news/feature/collecting-the-hobbit",
    },
    pools: {
      C: { rarity: ["C"], printing: "Normal", not: ["("] },
      U: { rarity: ["U"], printing: "Normal", not: ["("] },
      R: { rarity: ["R"], printing: "Normal", not: ["("] },
      M: { rarity: ["M"], printing: "Normal", not: ["("] },
      CF: { rarity: ["C"], printing: "Foil", not: ["("] },
      UF: { rarity: ["U"], printing: "Foil", not: ["("] },
      RF: { rarity: ["R"], printing: "Foil", not: ["("] },
      MF: { rarity: ["M"], printing: "Foil", not: ["("] },
    },
    slots: [
      ...rep(7, { label: "Common", picks: [{ pool: "C", w: 1 }] }),
      ...rep(3, { label: "Uncommon", picks: [{ pool: "U", w: 1 }] }),
      { label: "Wildcard", picks: [{ pool: "U", w: 0.039 }, { pool: "R", w: 0.173 }, { pool: "M", w: 0.023 }, { pool: "C", w: 1 - 0.039 - 0.173 - 0.023 }] },
      { label: "Rare or mythic", picks: [{ pool: "M", w: 0.111 }, { pool: "R", w: 1 - 0.111 }] },
      { label: "Foil", picks: [{ pool: "UF", w: 0.293 }, { pool: "RF", w: 0.071 }, { pool: "MF", w: 0.01 }, { pool: "CF", w: 1 - 0.293 - 0.071 - 0.01 }] },
    ],
    notes: [
      "Wizards publishes these rates. Wizards also lists rare showcase and borderless versions in some slots; we count only the main-set cards, which makes our value slightly low.",
      "The land and token slots are left out: they sell for cents.",
      "Every card of one rarity is treated as equally likely.",
    ],
  },
];

function rep(n: number, s: Slot): Slot[] {
  return Array.from({ length: n }, () => ({ label: s.label, picks: s.picks.map((p) => ({ ...p })) }));
}

/** A Mega Evolution era English set: 4 commons, 3 uncommons, a reverse holo, a reverse-or-hit slot and a rare slot. */
function meSet(
  singles: string, set: string, released: string, tcgSetId: number, [box, pack, bundle]: number[],
  ultraball: string | null, sample: string, r: { DR: number; IR: number; UR: number; SIR: number; MHR: number },
): PackModel {
  return {
    slug: `pokemon-${singles.replace(/^me\d+-/, "")}`,
    game: "Pokémon",
    set,
    released,
    singles: { game: "pokemon", set: singles },
    tcgSetId,
    box: { id: box, name: `${set} Booster Box`, packs: 36 },
    bundle: { id: bundle, name: `${set} Booster Bundle`, packs: 6 },
    pack: { id: pack, name: `${set} Booster Pack` },
    source: ultraball
      ? {
          kind: "community",
          label: `Community count of ${sample}+ packs by TCGplayer's Authentication Center, listed by UltraBall`,
          url: `https://ultraball.com/sets/${ultraball}/pull-rates`,
        }
      : {
          kind: "community",
          label: `Community estimate from ${sample} opened packs, by TCGTalk`,
          url: "https://tcgtalk.com/guides/delta-reign-pull-rates",
        },
    pools: {
      C: { rarity: ["Common"], printing: "Normal" },
      U: { rarity: ["Uncommon"], printing: "Normal" },
      RH: { rarity: ["Common", "Uncommon", "Rare"], printing: "Reverse Holofoil" },
      R: { rarity: ["Rare"], printing: "Holofoil" },
      DR: { rarity: ["Double Rare"], printing: "any" },
      IR: { rarity: ["Illustration Rare"], printing: "any" },
      UR: { rarity: ["Ultra Rare"], printing: "any" },
      SIR: { rarity: ["Special Illustration Rare"], printing: "any" },
      MHR: { rarity: ["Mega Hyper Rare"], printing: "any" },
    },
    slots: [
      ...rep(4, { label: "Common", picks: [{ pool: "C", w: 1 }] }),
      ...rep(3, { label: "Uncommon", picks: [{ pool: "U", w: 1 }] }),
      { label: "Reverse holo", picks: [{ pool: "RH", w: 1 }] },
      {
        label: "Reverse holo or hit",
        picks: [{ pool: "IR", w: r.IR }, { pool: "SIR", w: r.SIR }, { pool: "MHR", w: r.MHR }, { pool: "RH", w: 1 - r.IR - r.SIR - r.MHR }],
      },
      { label: "Rare slot", picks: [{ pool: "DR", w: r.DR }, { pool: "UR", w: r.UR }, { pool: "R", w: 1 - r.DR - r.UR }] },
    ],
    notes: [
      "The Pokémon Company publishes no pull rates. These are community counts of opened packs, so treat them as approximate.",
      "Nobody publishes which slot each hit takes. We put Illustration, Special Illustration and Mega Hyper Rares in the second reverse holo slot and Double and Ultra Rares in the rare slot, as most opening guides describe.",
      "Every card of one rarity is treated as equally likely; every common, uncommon and rare is equally likely in a reverse holo slot.",
      ...(ultraball ? [] : ["This set is new: 252 pre-release packs is a small sample, and the Mega Hyper Rare was seen only once in it."]),
    ],
  };
}

/** A Riftbound set after Origins: 7 commons, 3 uncommons, 2 rare-or-better slots and a foil slot. */
function rbSet(
  singles: string, set: string, released: string, tcgSetId: number, [box, pack]: number[],
  src: { label: string; url: string }, r: { E: number; ALT: number; ON: number; ULT?: number }, extra: string[],
): PackModel {
  const ult = r.ULT ?? 0;
  return {
    slug: `riftbound-${singles}`,
    game: "Riftbound",
    set,
    released,
    singles: { game: "riftbound", set: singles },
    tcgSetId,
    box: { id: box, name: `${set} Booster Display`, packs: 24 },
    pack: { id: pack, name: `${set} Booster Pack` },
    source: { kind: "community", ...src },
    pools: {
      C: { rarity: ["Common"], printing: "Normal", not: ["Rune"] },
      U: { rarity: ["Uncommon"], printing: "Normal" },
      R: { rarity: ["Rare"], printing: "Foil" },
      E: { rarity: ["Epic"], printing: "Foil" },
      CF: { rarity: ["Common"], printing: "Foil", not: ["Rune"] },
      UF: { rarity: ["Uncommon"], printing: "Foil" },
      ALT: { rarity: ["Showcase"], printing: "Foil", has: "(Alternate Art)" },
      ON: { rarity: ["Showcase"], printing: "Foil", has: "(Overnumbered)" },
      ...(ult ? { ULT: { rarity: ["Showcase"], printing: "Foil", has: "(Ultimate)" } } : {}),
    },
    slots: [
      ...rep(7, { label: "Common", picks: [{ pool: "C", w: 1 }] }),
      ...rep(3, { label: "Uncommon", picks: [{ pool: "U", w: 1 }] }),
      {
        label: "Rare or better",
        picks: [{ pool: "E", w: r.E / 2 }, { pool: "ALT", w: r.ALT / 2 }, { pool: "ON", w: r.ON / 2 }, { pool: "R", w: 1 - (r.E + r.ALT + r.ON) / 2 }],
      },
      {
        label: "Rare or better",
        picks: [
          { pool: "E", w: r.E / 2 },
          { pool: "ALT", w: r.ALT / 2 },
          { pool: "ON", w: r.ON / 2 },
          ...(ult ? [{ pool: "ULT", w: ult }] : []),
          { pool: "R", w: 1 - (r.E + r.ALT + r.ON) / 2 - ult },
        ],
      },
      { label: "Foil", picks: [{ pool: "CF", w: 0.5 }, { pool: "UF", w: 0.5 }] },
    ],
    notes: [
      ...extra,
      "Nobody publishes which slot a hit takes. We split each hit rate across the two rare slots.",
      "We assume the foil slot is half commons, half uncommons, and leave out its rare upgrades, which makes our value slightly low.",
      "Every card of one rarity is treated as equally likely. Runes are left out: they sell for cents.",
    ],
  };
}
