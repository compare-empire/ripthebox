"use client";
import { useMemo } from "react";
import { track } from "@vercel/analytics";
import { usd } from "@/lib/format";
import { subId, tcgplayerUrl } from "@/lib/affiliate";
import type { Pull as RowPull } from "@/lib/model";
import { asPulls, ripSource, type Product } from "@/lib/rip-source";
import type { PackModel, SetData } from "@/lib/types";
import { Rip } from "./rip/Rip";

export type { Product };

/** Our set in the shared opener (components/rip). `fixed`: one given pack and nothing else (the daily pack). */
export function Opener({ m, d, products, fixed }: { m: PackModel; d: SetData; products: Product[]; fixed?: { pack: RowPull[]; onDone: () => void } }) {
  const src = useMemo(() => ripSource(m, d, products), [m, d, products]);
  const one = useMemo(() => (fixed ? { pack: asPulls(fixed.pack), onDone: fixed.onDone } : undefined), [fixed]);
  return (
    <Rip
      src={src}
      money={usd}
      sign="$"
      source={`Ours come from ${m.source.label}${m.source.kind === "community" ? " (an estimate, not official)" : ""}.`}
      fixed={one}
      cardLink={(c) => ({ href: tcgplayerUrl(`https://www.tcgplayer.com/product/${c.id}`, subId(m.slug, "pull", Number(c.id))), "data-src": "tcgplayer", "data-mk": "US", "data-pl": "opener-card" })}
      boxLink={(k) => ({ href: products.find((p) => p.key === k)?.buyHref, "data-src": "tcgplayer", "data-mk": "US", "data-pl": "opener-box" })}
      onEvent={(n, p) => track(n === "edit" ? "edit_values" : n, { set: m.slug, ...p })}
    />
  );
}
