// The wrapper colours of our own pack design. Never a publisher's trade dress or art: a two-colour foil with the set's
// name typeset on it. A model may set its own `look`; otherwise its game's pair is used.
import type { PackModel } from "./types";

const GAME: Record<string, [string, string]> = {
  Riftbound: ["#0e6f69", "#e9b949"],
  "Pokémon": ["#c8322b", "#f3c43a"],
  Magic: ["#36265f", "#d6a243"],
  "One Piece": ["#173b86", "#e2463b"],
  Lorcana: ["#25245a", "#b996ff"],
  "Star Wars: Unlimited": ["#15171c", "#d8dde6"],
  "Yu-Gi-Oh!": ["#5b1d16", "#e7b24a"],
  Gundam: ["#1d3b6e", "#e8e8e8"],
};

export function lookOf(m: Pick<PackModel, "game" | "look" | "slug">): [string, string] {
  if (m.look) return m.look;
  if (GAME[m.game]) return GAME[m.game];
  let h = 0;
  for (const c of m.slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return [`hsl(${h % 360} 55% 30%)`, `hsl(${(h + 140) % 360} 70% 62%)`];
}

/** The longest word of a set's name: the small packs size their title by it, so a long name never runs off the wrapper. */
export const longestWord = (set: string) => Math.max(6, ...set.split(/\s+/).map((w) => w.length));

/** CSS custom properties for a set's look. */
export const lookVars = (m: Pick<PackModel, "game" | "look" | "slug" | "set">) => {
  const [a, b] = lookOf(m);
  return { "--pa": a, "--pb": b, "--len": longestWord(m.set) } as React.CSSProperties;
};
