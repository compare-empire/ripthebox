import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Opener } from "@/components/Opener";
import { BuyLink } from "@/components/BuyLink";
import { boxPrice, liveSets, setBySlug } from "@/lib/data";
import { beatRate, poolMean } from "@/lib/model";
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
  const boxEv = s.ev * m.box.packs;
  const beat = beatRate(m, d, price);
  const sub = (pl: string, id?: number) => subId(m.slug, pl, id);
  const tcgBox = tcgplayerUrl(d.box.tcgUrl, sub("box", d.box.id));
  const ebay = ebaySearchUrl(`${m.game} ${m.box.name}`, "US", sub("ebay-box"));

  // Rarity odds per pack: the chance a pack holds at least one card from each pool.
  const poolOdds = new Map<string, number>();
  for (const slot of m.slots) for (const p of slot.picks) poolOdds.set(p.pool, 1 - (1 - (poolOdds.get(p.pool) ?? 0)) * (1 - p.w));
  const rarityOf = (k: string) => {
    const def = m.pools[k];
    const extra = def.has ? ` ${def.has.replace(/[()]/g, "")}` : def.printing === "Foil" ? " foil" : "";
    return `${def.rarity.join("/")}${extra}`;
  };
  const chase = Object.entries(d.pools)
    .filter(([k]) => (poolOdds.get(k) ?? 1) < 0.5)
    .flatMap(([k, rows]) => rows.map((r) => ({ r, k })))
    .sort((a, b) => b.r[3] - a.r[3])
    .slice(0, 12);
  const pools = [...poolOdds.entries()].sort((a, b) => a[1] - b[1]);

  return (
    <>
      <p className="crumbs"><Link href="/" prefetch={false}>Boxes</Link> / {m.game}</p>
      <h1>{m.set} {unit} opener</h1>
      <p className="lede">
        Open a virtual {m.box.name} ({m.box.packs} packs) with today&apos;s real card prices. Then decide if the real one is worth
        buying.
      </p>

      <Opener m={m} d={d} price={price} buyHref={tcgBox} />

      <h2>Is the {m.set} {unit} worth it?</h2>
      <div className="facts">
        <div><span>Average pulls per {unit}</span><b>{usd0(boxEv)}</b></div>
        <div><span>Cheapest {unit} today</span><b>{usd0(price)}</b></div>
        <div><span>{unit === "box" ? "Boxes" : "Bundles"} that pull more than that</span><b>{Math.round(beat * 100)}%</b></div>
      </div>
      <p>
        {boxEv >= price
          ? `On average one ${m.set} ${unit} pulls ${usd0(boxEv - price)} more than it costs, but the average is pulled up by a few very rare cards: ${Math.round(beat * 100)}% of the ${unit === "box" ? "boxes" : "bundles"} we opened in 4,000 tries beat the price.`
          : `On average one ${m.set} ${unit} pulls ${usd0(price - boxEv)} less than it costs. Only ${Math.round(beat * 100)}% of the ${unit === "box" ? "boxes" : "bundles"} we opened in 4,000 tries beat the price, so if you want one card, buying it is usually cheaper.`}{" "}
        These are TCGplayer market prices; selling cards yourself brings in less after fees and postage.
      </p>

      <h2>Where to buy the {m.set} {unit}</h2>
      {/* TCGplayer, then the eBay search, then the cheapest store: the order of every Compare Empire price table. */}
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
          {d.box.cheapest && d.box.cheapest.source !== "tcgplayer" && (
            <tr>
              <td>{d.box.cheapest.name}</td>
              <td className="n">{usd(d.box.cheapest.cents)}</td>
              <td><BuyLink href={storeUrl(d.box.cheapest.url)} source={d.box.cheapest.source} market="US" placement="where-store" paid={false}>link</BuyLink></td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="muted small">{d.box.sellers} US sellers had it in stock on {longDate(d.checked)}. Prices change; check the seller&apos;s page.</p>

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
      <table className="rows">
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
