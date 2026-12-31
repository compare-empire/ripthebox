import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChaseOdds, chaseFaq } from "./ChaseOdds";
import { bundleRows, CHASE_GUIDE, boxRows, GUIDES, guideBySlug, guidePhotos, guideSharePhoto, type Guide } from "@/lib/guides";
import { checkedDate } from "@/lib/data";
import { longDate, usd, usd0 } from "@/lib/format";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = guideBySlug(params.slug);
  if (!g) return {};
  const photo = guideSharePhoto(g.slug);
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { siteName: SITE.name, type: "article", title: g.title, description: g.description, url: `/guides/${g.slug}`, images: photo ? [{ url: photo, alt: g.alt }] : [] },
    twitter: { card: "summary_large_image", images: photo ? [photo] : [] },
  };
}

function Head({ g }: { g: Guide }) {
  return (
    <>
      <p className="muted small">
        <Link href="/guides" prefetch={false}>Guides</Link> · prices checked {longDate(checkedDate())}
      </p>
      <h1>{g.title}</h1>
      {/* The boxes the guide is about, photographed (owner, 2026-12-18: a real product photo, never a drawn cover). */}
      <span style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", aspectRatio: "1200/630", padding: 10, margin: "6px 0 14px", borderRadius: 12, background: "#fff", border: "1px solid rgba(0,0,0,.08)" }}>
        {guidePhotos(g.slug).map((src, i) => (
          <img key={src} src={src} alt={i === 0 ? g.alt : ""} style={{ flex: "1 1 0", minWidth: 0, height: "100%", objectFit: "contain" }} />
        ))}
      </span>
    </>
  );
}

function Faq({ g, faq }: { g: Guide; faq: { q: string; a: string }[] }) {
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, datePublished: g.date, author: { "@type": "Organization", name: SITE.name, url: SITE.url }, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url }, image: guidePhotos(g.slug), mainEntityOfPage: `${SITE.url}/guides/${g.slug}` },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <h2>Questions</h2>
      {faq.map((f) => (
        <p key={f.q}>
          <b>{f.q}</b>
          <br />
          {f.a}
        </p>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}

function WorthOpening({ g }: { g: Guide }) {
  const rows = boxRows();
  const over = rows.filter((r) => r.ratio >= 1);
  const top = rows[0];
  const worst = rows[rows.length - 1];
  const faq = [
    { q: "Is opening a booster box worth it?", a: `For most sets, no, if you judge by card value: ${rows.length - over.length} of the ${rows.length} boxes here pull less on average than they cost today. ${top ? `The best is ${top.s.m.game} ${top.s.m.set}, at ${Math.round(top.ratio * 100)}% of its price.` : ""}` },
    { q: "What does average pull value mean?", a: "The average TCGplayer market price of the cards a box holds, counting only cards worth US$1 or more, before any selling fees. Real boxes vary a lot around it." },
  ];
  return (
    <>
      <Head g={g} />
      <p>
        <b>Short answer:</b> open a box for the fun of it, not to make money. Of the {rows.length} boxes we can open, {over.length ? `${over.length} pull${over.length === 1 ? "s" : ""} more on average than ${over.length === 1 ? "it costs" : "they cost"}` : "none pulls more on average than it costs"} today, and no box beats its price in more than {Math.round(Math.max(...rows.map((r) => r.beat)) * 100)}% of the virtual boxes we opened.
      </p>
      <h2>Every set, best value first</h2>
      <p className="muted small">Average pull value counts cards of US$1 or more at TCGplayer market, before fees. &ldquo;Beats its price&rdquo; is the share of 4,000 virtual boxes whose cards were worth more than the box.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="rows dense" style={{ maxWidth: 860 }}>
          <thead>
            <tr>
              <th>Box</th>
              <th className="n">Box price</th>
              <th className="n">Average pulls</th>
              <th className="n">Value / price</th>
              <th className="n">Beats its price</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.s.m.slug}>
                <td>
                  <Link href={`/${r.s.m.slug}`} prefetch={false}>{r.s.m.game} {r.s.m.set}</Link>
                  <br />
                  <span className="muted small">{r.s.m.box.packs}-pack {r.unit} · {r.s.m.source.kind === "publisher" ? "official rates" : "community estimate"}</span>
                </td>
                <td className="n">{usd0(r.price)}</td>
                <td className="n">{usd0(r.ev)}</td>
                <td className="n">{Math.round(r.ratio * 100)}%</td>
                <td className="n">{Math.round(r.beat * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>What the numbers say</h2>
      <ul>
        {top ? <li><b>Best value:</b> {top.s.m.game} {top.s.m.set}, whose cards average {Math.round(top.ratio * 100)}% of the {usd0(top.price)} box price.</li> : null}
        {worst ? <li><b>Worst value:</b> {worst.s.m.game} {worst.s.m.set}, at {Math.round(worst.ratio * 100)}%. Its box price is high next to what its cards sell for.</li> : null}
        <li><b>The average flatters.</b> A few very rare cards pull the average up, so most real boxes land below it. The &ldquo;beats its price&rdquo; column is the fairer guide.</li>
        <li><b>Selling costs money.</b> Market price is what cards list for; after fees and postage you get less.</li>
      </ul>
      <h2>If you want one card</h2>
      <p>Buy the single. <Link href={`/guides/${CHASE_GUIDE}`} prefetch={false}>The odds of pulling each 2026 set&apos;s dearest card</Link> show why. Each box page lists the set&apos;s chase cards with their price today, and the odds of pulling each. Want to feel the rip anyway? <Link href="/" prefetch={false}>Open any box for free</Link>. Pokémon fans deciding between a box and a bundle: see <Link href="/guides/pokemon-booster-box-vs-booster-bundle" prefetch={false}>box vs bundle</Link>.</p>
      <Faq g={g} faq={faq} />
    </>
  );
}

function BoxVsBundle({ g }: { g: Guide }) {
  const rows = bundleRows();
  const boxWins = rows.filter((r) => r.boxPer < r.bundlePer - 1);
  const faq = [
    { q: "How many packs are in a Pokémon booster box and a booster bundle?", a: rows[0] ? `${rows[0].boxPacks} packs in a booster box and ${rows[0].bundlePacks} in a booster bundle.` : "A booster box has 36 packs and a booster bundle 6." },
    { q: "Is a Pokémon booster box cheaper per pack than a bundle?", a: `In ${boxWins.length} of the ${rows.length} sets we compared today, yes. Per-pack prices are worked out from the cheapest in-stock US price of each product.` },
  ];
  return (
    <>
      <Head g={g} />
      <p>
        <b>Short answer:</b> a booster box is usually the cheaper way to buy packs, {boxWins.length ? `in ${boxWins.length} of ${rows.length} sets today` : "though not today in any set we compared"}, but the gap is often small, and a bundle costs a fraction as much. Buy the bundle to try a set or as a gift; buy the box only if you want that many packs.
      </p>
      <h2>Price per pack, set by set</h2>
      <p className="muted small">Cheapest in-stock US price of each product (TCGplayer market where none is in stock), divided by its packs. &ldquo;Pack value&rdquo; is the average worth of a pack&apos;s US$1+ cards, before fees.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="rows dense" style={{ maxWidth: 860 }}>
          <thead>
            <tr>
              <th>Set</th>
              <th className="n">Box / pack</th>
              <th className="n">Bundle / pack</th>
              <th className="n">Cheaper</th>
              <th className="n">Pack value</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.s.m.slug}>
                <td>
                  <Link href={`/${r.s.m.slug}`} prefetch={false}>{r.s.m.set}</Link>
                  <br />
                  <span className="muted small">box {usd0(r.boxPrice)} · bundle {usd0(r.bundlePrice)}</span>
                </td>
                <td className="n">{usd(Math.round(r.boxPer))}</td>
                <td className="n">{usd(Math.round(r.bundlePer))}</td>
                <td className="n">{Math.abs(r.boxPer - r.bundlePer) < 1 ? "tie" : r.boxPer < r.bundlePer ? "box" : "bundle"}</td>
                <td className="n">{usd(Math.round(r.packEv))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Which to buy</h2>
      <ul>
        <li><b>A gift or a first look at a set:</b> the bundle. Six packs is plenty to enjoy the rip, and you spend far less.</li>
        <li><b>You want lots of packs:</b> the box, where it is cheaper per pack. Check the box page first: the cheapest seller changes daily.</li>
        <li><b>You want a chase card:</b> buy the single.{rows.every((r) => r.packEv < Math.min(r.boxPer, r.bundlePer)) ? " In every set here a pack's cards are worth less on average than the pack costs." : ""} See <Link href="/guides/which-booster-box-is-worth-opening" prefetch={false}>which booster box is worth opening</Link>.</li>
      </ul>
      <p>Try either for free: every set page lets you open the box or the bundle with today&apos;s card prices.</p>
      <Faq g={g} faq={faq} />
    </>
  );
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = guideBySlug(params.slug);
  if (!g) notFound();
  if (g.slug === CHASE_GUIDE) return (<><Head g={g} /><ChaseOdds /><Faq g={g} faq={chaseFaq()} /></>);
  return g.slug === "which-booster-box-is-worth-opening" ? <WorthOpening g={g} /> : <BoxVsBundle g={g} />;
}
