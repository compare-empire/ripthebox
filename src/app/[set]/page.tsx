import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Opener, type Product } from "@/components/Opener";
import { BuyLink } from "@/components/BuyLink";
import { boxPrice, liveSets, setBySlug } from "@/lib/data";
import { BULK_CENTS, beatRate, packEv, poolMean, poolOdds } from "@/lib/model";
import { cardImage, longDate, odds, usd, usd0 } from "@/lib/format";
import { ebaySearchUrl, storeUrl, subId, tcgplayerUrl } from "@/lib/affiliate";

export const dynamicParams = false;
export function generateStaticParams() {
  return liveSets().map((s) => ({ set: s.m.slug }));
}

export function generateMetadata({ params }: { params: { set: string } }): Metadata {
  const s = setBySlug(params.set);
  if (!s) return {};
  const unit = s.m.box.name.includes("Bundle") ? "Booster Bundle" : "Booster Box";
  return {
    title: `${s.m.set} ${unit}: worth opening? Pull rates and box value`,
    description: `Open a virtual ${s.m.game} ${s.m.set} ${unit.toLowerCase()} with real card prices, then see what the average box pulls against the cheapest price to buy one today.`,
    alternates: { canonical: `/${s.m.slug}` },
  };
}

export default function SetPage({ params }: { params: { set: string } }) {
  const s = setBySlug(params.set);
  if (!s) notFound();
  const { m, d } = s;
  const price = boxPrice(s);
  if (price == null) notFound();
  const unit = m.box.name.includes("Bundle") ? "bundle" : "box";
  // Honest value: cards under $1 are bulk and count as nothing; the market total with bulk is shown beside it.
  const boxEv = packEv(m, d, BULK_CENTS) * m.box.packs;
  const boxAll = s.ev * m.box.packs;
  const beat = beatRate(m, d, price, 4000, 7, BULK_CENTS);
  const sub = (pl: string, id?: number) => subId(m.slug, pl, id);
  const tcgBox = tcgplayerUrl(d.box.tcgUrl, sub("box", d.box.id));
  const products: Product[] = [{ key: "box", name: m.box.name, packs: m.box.packs, price, buyHref: tcgBox, unit }];
  const bp = d.bundle ? d.bundle.cheapest?.cents ?? d.bundle.market : null;
  if (d.bundle && bp) {
    products.push({ key: "bundle", name: d.bundle.name, packs: d.bundle.packs, price: bp, buyHref: tcgplayerUrl(d.bundle.tcgUrl, sub("bundle", d.bundle.id)), unit: "bundle" });
  }
  const ebay = ebaySearchUrl(`${m.game} ${m.box.name}`, "US", sub("ebay-box"));
  // Boxes and cases (owner, 2026-12-18): the same set's case beside the box, a per-box figure only when its title states the count.
  const kase = d.case ?? null;
  const casePrice = kase ? kase.cheapest?.cents ?? kase.market : null;
  const perBox = kase?.boxes && casePrice ? Math.round(casePrice / kase.boxes) : null;
  const tcgCase = kase ? tcgplayerUrl(kase.tcgUrl, sub("case", kase.id)) : null;
  const ebayCase = kase ? ebaySearchUrl(`${m.game} ${kase.name}`, "US", sub("ebay-case")) : null;

  // Rarity odds per pack: the chance a pack holds at least one card from each pool.
  const chance = poolOdds(m);
  const rarityOf = (k: string) => {
    const def = m.pools[k];
    const extra = def.has ? ` ${def.has.replace(/[()]/g, "")}` : def.printing === "Foil" ? " foil" : "";
    return `${def.rarity.join("/")}${extra}`;
  };
  const chase = Object.entries(d.pools)
    .filter(([k]) => (chance.get(k) ?? 1) < 0.5)
    .flatMap(([k, rows]) => rows.map((r) => ({ r, k })))
    .sort((a, b) => b.r[3] - a.r[3])
    .slice(0, 12);
  const pools = [...chance.entries()].sort((a, b) => a[1] - b[1]);

  const stores = d.box.stores ?? [];
  const storeRow = (o: (typeof stores)[number]) => (
    <tr key={o.source}>
      <td>{o.name}</td>
      <td className="n">{usd(o.cents)}</td>
      <td><BuyLink href={storeUrl(o.url)} source={o.source} market="US" placement="where-store" paid={false}>link</BuyLink></td>
    </tr>
  );

  return (
    <>
      <p className="crumbs"><Link href="/" prefetch={false}>Boxes</Link> / {m.game}</p>
      <h1>{m.set} {unit} opener</h1>
      <p className="lede">
        Open a virtual {m.box.name} ({m.box.packs} packs) with today&apos;s real card prices. Then decide if the real one is worth
        buying.
      </p>

      <Opener m={m} d={d} products={products} />

      <h2>Is the {m.set} {unit} worth it?</h2>
      <div className="facts">
        <div><span>Average pulls per {unit}, cards $1+</span><b>{usd0(boxEv)}</b><small>{usd0(boxAll)} counting bulk</small></div>
        <div><span>{unit === "box" ? "Box" : "Bundle"} price today, from</span><b>{usd0(price)}</b></div>
        {casePrice != null && (
          <div><span>A whole case today</span><b>{usd0(casePrice)}</b>{perBox != null && <small>{usd0(perBox)} per {unit}</small>}</div>
        )}
        <div><span>{unit === "box" ? "Boxes" : "Bundles"} that pull more than that</span><b>{Math.round(beat * 100)}%</b></div>
      </div>
      <p>
        {boxEv >= price
          ? `On average one ${m.set} ${unit} pulls ${usd0(boxEv - price)} more than it costs, but the average is pulled up by a few very rare cards: ${Math.round(beat * 100)}% of the ${unit === "box" ? "boxes" : "bundles"} we opened in 4,000 tries beat the price.`
          : `On average one ${m.set} ${unit} pulls ${usd0(price - boxEv)} less than it costs. Only ${Math.round(beat * 100)}% of the ${unit === "box" ? "boxes" : "bundles"} we opened in 4,000 tries beat the price, so if you want one card, buying it is usually cheaper.`}{" "}
        We count only cards worth $1 or more: a bulk common at 20 cents is not money anyone gets for it. Counting every card at market
        the average is {usd0(boxAll)}. These are TCGplayer market prices; selling cards yourself brings in less after fees and postage.
      </p>

      <h2>Where to buy the {m.set} {unit}</h2>
      {/* TCGplayer, then the eBay search, then every store that has it, cheapest first: the order of every Compare Empire price table. */}
      <table className="rows">
        <tbody>
          <tr>
            <td>TCGplayer</td>
            <td className="n">{d.box.market ? `${usd(d.box.market)} market` : "see price"}</td>
            <td><BuyLink href={tcgBox} source="tcgplayer" market="US" placement="where-tcgplayer" paid>link</BuyLink></td>
          </tr>
          {ebay && (
            <tr>
              <td>eBay <small className="muted">Ad</small></td>
              <td className="n">search</td>
              <td><BuyLink href={ebay} source="ebay" market="US" placement="where-ebay" paid>link</BuyLink></td>
            </tr>
          )}
          {stores.slice(0, 10).map(storeRow)}
        </tbody>
      </table>
      {stores.length > 10 && (
        <details>
          <summary>Show {stores.length - 10} more {stores.length === 11 ? "store" : "stores"}</summary>
          <table className="rows"><tbody>{stores.slice(10).map(storeRow)}</tbody></table>
        </details>
      )}
      <p className="muted small">{d.box.sellers} US sellers had it in stock on {longDate(d.checked)}. Prices change; check the seller&apos;s page.</p>
      {kase && tcgCase && (
        <p className="small" data-place="rtb-case">
          Rip a whole case: {kase.name}{casePrice != null ? `, ${kase.cheapest ? "from" : "market"} ${usd(casePrice)}` : ""}{" "}
          <BuyLink href={tcgCase} source="tcgplayer" market="US" placement="case-tcgplayer" paid>on TCGplayer</BuyLink>
          {ebayCase && (
            <>
              {" or "}
              <BuyLink href={ebayCase} source="ebay" market="US" placement="case-ebay" paid>search eBay</BuyLink> <small className="muted">Ad</small>
            </>
          )}
        </p>
      )}

      <h2>{m.set} chase cards</h2>
      <ul className="chase">
        {chase.map(({ r, k }) => (
          <li key={r[0]}>
            <img src={cardImage(r[0])} alt={r[1]} width={100} height={140} loading="lazy" />
            <span className="nm">{r[1]}</span>
            <span className="muted small">{rarityOf(k)}</span>
            <span className="pr">{usd(r[3])}</span>
            <BuyLink href={tcgplayerUrl(`https://www.tcgplayer.com/product/${r[0]}`, sub("chase", r[0]))} source="tcgplayer" market="US" placement="chase" paid>
              Buy the card
            </BuyLink>
          </li>
        ))}
      </ul>

      <h2>{m.set} pull rates</h2>
      <table className="rows dense">
        <thead><tr><th>Rarity</th><th className="n">Chance per pack</th><th className="n">Average card</th></tr></thead>
        <tbody>
          {pools.map(([k, w]) => (
            <tr key={k}>
              <td>{rarityOf(k)}</td>
              <td className="n">{w >= 0.999 ? "every pack" : odds(w)}</td>
              <td className="n">{usd(poolMean(d.pools[k]))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        Source: <a href={m.source.url} rel="nofollow noopener" target="_blank">{m.source.label}</a>
        {m.source.kind === "community" ? " (an estimate, not official)." : " (official)."}
      </p>
      <ul className="small muted">{m.notes.map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  );
}
