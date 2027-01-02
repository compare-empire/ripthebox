import { PremiumLine } from "@/components/plans/PremiumLine";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Opener, type Product } from "@/components/Opener";
import { BoxFacts, RateTable } from "@/components/BoxFacts";
import { BuyLink } from "@/components/BuyLink";
import { poolLabel } from "@/lib/rip-source";
import { boxPrice, liveSets, setBySlug } from "@/lib/data";
import { BULK_CENTS, beatRate, packEv, poolOdds } from "@/lib/model";
import { cardImage, longDate, usd } from "@/lib/format";
import { amazonSearchUrl, ebaySearchUrl, storeUrl, subId, tcgplayerUrl } from "@/lib/affiliate";
import { DEAL_LABEL, buyButtonClass, checkButtonLabel } from "@/lib/buy-button";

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
  const amazon = amazonSearchUrl(`${m.game} ${m.box.name}`, "US");
  // Boxes and cases (owner, 2026-12-18): the same set's case beside the box, a per-box figure only when its title states the count.
  const kase = d.case ?? null;
  const casePrice = kase ? kase.cheapest?.cents ?? kase.market : null;
  const perBox = kase?.boxes && casePrice ? Math.round(casePrice / kase.boxes) : null;
  const tcgCase = kase ? tcgplayerUrl(kase.tcgUrl, sub("case", kase.id)) : null;
  const ebayCase = kase ? ebaySearchUrl(`${m.game} ${kase.name}`, "US", sub("ebay-case")) : null;

  // Rarity odds per pack: the chance a pack holds at least one card from each pool.
  const chance = poolOdds(m);
  const rarityOf = (k: string) => poolLabel(m, k);
  const chase = Object.entries(d.pools)
    .filter(([k]) => (chance.get(k) ?? 1) < 0.5)
    .flatMap(([k, rows]) => rows.map((r) => ({ r, k })))
    .sort((a, b) => b.r[3] - a.r[3])
    .slice(0, 12);

  const stores = d.box.stores ?? [];
  const storeRow = (o: (typeof stores)[number]) => (
    <tr key={o.source}>
      <td>{o.name}</td>
      <td className="n">{usd(o.cents)}</td>
      <td><BuyLink href={storeUrl(o.url)} source={o.source} market="US" placement="where-store" paid={false} className={`go ${buyButtonClass(o.source)}`}>{DEAL_LABEL}</BuyLink></td>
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
      <BoxFacts m={m} d={d} products={products} ours={{ ev: boxEv, all: boxAll, beat }} casePrice={casePrice} perBox={perBox} />

      <h2>Where to buy the {m.set} {unit}</h2>
      {/* TCGplayer, eBay and Amazon always (owner, 2027-01-02), a tagged search where there is no price, then every store that has it, cheapest first: the order of every Compare Empire price table. */}
      <table className="rows">
        <tbody>
          <tr>
            <td>TCGplayer <small className="muted">Ad</small></td>
            <td className="n">{d.box.market ? `${usd(d.box.market)} market` : "–"}</td>
            <td><BuyLink href={tcgBox} source="tcgplayer" market="US" placement="where-tcgplayer" paid className="go btn-buy">{d.box.market ? DEAL_LABEL : checkButtonLabel("tcgplayer")}</BuyLink></td>
          </tr>
          {ebay && (
            <tr>
              <td>eBay <small className="muted">Ad</small></td>
              <td className="n">–</td>
              <td><BuyLink href={ebay} source="ebay" market="US" placement="where-ebay" paid className="go btn-buy">{checkButtonLabel("ebay")}</BuyLink></td>
            </tr>
          )}
          {amazon && (
            <tr>
              <td>Amazon <small className="muted">Ad</small></td>
              <td className="n">–</td>
              <td><BuyLink href={amazon} source="amazon" market="US" placement="where-amazon" paid className="go btn-buy">{checkButtonLabel("amazon")}</BuyLink></td>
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
      <PremiumLine at="item" />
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
            <BuyLink href={tcgplayerUrl(`https://www.tcgplayer.com/product/${r[0]}`, sub("chase", r[0]))} source="tcgplayer" market="US" placement="chase" paid className="go btn-buy">
              {DEAL_LABEL}
            </BuyLink>
          </li>
        ))}
      </ul>

      <h2>{m.set} pull rates</h2>
      <RateTable m={m} d={d} products={products} />
      <p className="small">
        Source: <a href={m.source.url} rel="nofollow noopener" target="_blank">{m.source.label}</a>
        {m.source.kind === "community" ? " (an estimate, not official)." : " (official)."}
      </p>
      <ul className="small muted">{m.notes.map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  );
}
