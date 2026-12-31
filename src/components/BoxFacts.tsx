"use client";
import { useMemo } from "react";
import { BULK_CENTS } from "@/lib/model";
import { odds, usd, usd0 } from "@/lib/format";
import { ripSource, type Product } from "@/lib/rip-source";
import type { PackModel, SetData } from "@/lib/types";
import { applied, beats, chances, packValue, poolMean } from "./rip/kit";
import { useEdits } from "./rip/use-edits";
import { EditValues } from "./rip/EditValues";

const BOXES = 4000;

interface Props { m: PackModel; d: SetData; products: Product[]; ours: { ev: number; all: number; beat: number }; casePrice: number | null; perBox: number | null }

/** Is the box worth it? Our own answer is in the HTML; a visitor who edits the values sees theirs. */
export function BoxFacts({ m, d, products, ours, casePrice, perBox }: Props) {
  const src = useMemo(() => ripSource(m, d, products), [m, d, products]);
  const [edits, setEdits] = useEdits(src);
  const { unit } = products[0];
  const now = useMemo(() => {
    const a = applied(src, edits);
    const p = a.products[0];
    const price = p.price ?? 0;
    if (!a.mine) return { ...a, price, ...ours };
    return { ...a, price, ev: packValue(src, a.slots, a.floor, a.sell) * p.packs, all: packValue(src, a.slots, 0, a.sell) * p.packs, beat: beats(src, a, p.packs, price, BOXES) };
  }, [src, edits, ours]);
  const { price, ev, all, beat, mine } = now;
  const boxes = unit === "box" ? "boxes" : "bundles";
  const cap = unit === "box" ? "Box" : "Bundle";
  const counted = now.floor === 0 ? "every card" : `cards ${usd0(now.floor).replace(/\.00$/, "")}+`;

  return (
    <>
      <p className="rip mineline">
        <EditValues src={src} edits={edits} onChange={setEdits} money={usd} sign="$" />
        <span className="muted small">{mine ? "These figures use your values." : "Put in your own odds, price and bulk rule. Every figure here follows."}</span>
      </p>
      <div className="facts" aria-live="polite">
        <div><span>Average pulls per {unit}, {counted}</span><b>{usd0(ev)}</b><small>{mine ? `ours: ${usd0(ours.ev)}` : `${usd0(all)} counting bulk`}</small></div>
        <div><span>{edits?.price?.box != null ? "What you pay" : `${cap} price today, from`}</span><b>{usd0(price)}</b></div>
        {casePrice != null && (
          <div><span>A whole case today</span><b>{usd0(casePrice)}</b>{perBox != null && <small>{usd0(perBox)} per {unit}</small>}</div>
        )}
        <div><span>{unit === "box" ? "Boxes" : "Bundles"} that pull more than that</span><b>{Math.round(beat * 100)}%</b></div>
      </div>
      <p>
        {ev >= price
          ? `On average one ${m.set} ${unit} pulls ${usd0(ev - price)} more than it costs, but the average is pulled up by a few very rare cards: ${Math.round(beat * 100)}% of the ${boxes} we opened in 4,000 tries beat the price.`
          : `On average one ${m.set} ${unit} pulls ${usd0(price - ev)} less than it costs. Only ${Math.round(beat * 100)}% of the ${boxes} we opened in 4,000 tries beat the price, so if you want one card, buying it is usually cheaper.`}{" "}
        {now.floor === BULK_CENTS && "We count only cards worth $1 or more: a bulk common at 20 cents is not money anyone gets for it. "}
        Counting every card{now.sell < 1 ? ` at ${Math.round(now.sell * 100)}% of market` : " at market"} the average is {usd0(all)}. These are TCGplayer market prices; selling cards yourself brings in less after fees and postage.
      </p>
    </>
  );
}

/** The odds table: ours, and the visitor's beside it once they changed any. */
export function RateTable({ m, d, products }: Pick<Props, "m" | "d" | "products">) {
  const src = useMemo(() => ripSource(m, d, products), [m, d, products]);
  const [edits] = useEdits(src);
  const base = useMemo(() => chances(src.slots), [src]);
  const own = useMemo(() => (edits?.odds ? chances(applied(src, edits).slots) : null), [src, edits]);
  const say = (w: number) => (w >= 0.999 ? "every pack" : w <= 0 ? "never" : odds(w));
  return (
    <table className="rows dense">
      <thead><tr><th>Rarity</th><th className="n">Chance per pack</th>{own && <th className="n">Yours</th>}<th className="n">Average card</th></tr></thead>
      <tbody>
        {Object.entries(base).sort((a, b) => a[1] - b[1]).map(([k, w]) => (
          <tr key={k}>
            <td>{src.pools[k].label}</td>
            <td className="n">{say(w)}</td>
            {own && <td className="n">{Math.abs(own[k] - w) > w * 1e-4 ? <b>{say(own[k])}</b> : say(own[k])}</td>}
            <td className="n">{usd(poolMean(src.pools[k]))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
