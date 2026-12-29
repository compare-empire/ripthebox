// "Chase card odds" (owner, 2026-12-29: new-year guides on every site). Every figure is worked out at build from the pack models and
// today's prices (lib/guides.ts chaseRows). 2027 dates: Legacy, Riot Games; Flowing Fists, the distributor PHD; Inkdark, Ravensburger;
// Nauctis, Wizards of the Coast.
import Link from "next/link";
import { CHASE_GUIDE, chaseRows, guidePhotos, type ChaseRow } from "@/lib/guides";
import { cardImageLg, odds, usd0 } from "@/lib/format";
import { storyBars, storyShelf, storyTimeline } from "@/lib/story";

const pct = (n: number) => (n < 0.001 ? "under 0.1%" : `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`);
const n0 = (n: number) => n.toLocaleString("en-US");
const plain = (name: string) => name.replace(/ \((?:Overnumbered|Ultimate|Iconic|Enchanted|Signature)\)$/, "");
const label = (r: ChaseRow) => `${r.s.m.game} ${r.s.m.set}`;
const boxes = (r: ChaseRow) => Math.ceil(r.evenPacks / r.s.m.box.packs);
const unit = (r: ChaseRow, n: number) => (r.s.m.box.name.includes("Bundle") ? `bundle${n === 1 ? "" : "s"}` : `box${n === 1 ? "" : "es"}`);

const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />;

/** The set whose even chance costs least next to the single, and the longest shot. */
function ends() {
  const rows = chaseRows();
  const priced = rows.filter((r) => r.evenCents);
  return { rows, best: [...priced].sort((a, b) => a.evenCents! / a.card[3] - b.evenCents! / b.card[3])[0], long: rows[rows.length - 1] };
}

export function chaseFaq() {
  const { rows, best } = ends();
  const pk = rows.find((r) => r.s.m.game === "Pokémon" && r.s.m.box.packs === 36);
  return [
    { q: "Is it cheaper to buy the single or open packs for it?", a: `Buy the single. ${best ? `Even in the kindest 2026 set, ${label(best)}, packs for an even chance cost about ${Math.round(best.evenCents! / best.card[3])} times the card itself.` : ""}` },
    { q: "Does one booster box guarantee a chase card?", a: `No.${pk ? ` A ${pk.s.m.set} booster box holds 36 packs and still misses ${plain(pk.card[1])} about ${Math.round((1 - pk.box) * 100)} times in 100.` : ""} You will usually pull something rare, just not one card you can name.` },
    { q: "If I open the packs the odds quote, will I get the card?", a: "Not for certain. Open exactly as many packs as the \"1 in\" figure and you have about a 63% chance. Every pack starts from zero, so a long dry run doesn't make the next one better." },
  ];
}

export function ChaseOdds() {
  const { rows, best, long } = ends();
  // The header already shows three of the cards; the shelf shows the others.
  const shown = new Set(guidePhotos(CHASE_GUIDE));
  const pricey = [...rows].sort((a, b) => b.card[3] - a.card[3]).filter((r) => !shown.has(cardImageLg(r.card[0])));
  const cheaperInPacks = rows.filter((r) => r.evenCents && r.evenCents <= r.card[3]).length;
  return (
    <>
      <p>
        <b>Short answer:</b> buy the single.{" "}
        {cheaperInPacks === 0 ? <>In none of the {rows.length} sets from 2026 we can open</> : <>In only {cheaperInPacks} of the {rows.length} sets from 2026 we can open</>} do packs for an even chance at the best card cost less than the card.
        {best ? <> The kindest is {label(best)}, where that takes about {boxes(best)} {unit(best, boxes(best))}, or {usd0(best.evenCents!)}, to chase a {usd0(best.card[3])} card.</> : null}
      </p>
      <Html html={storyShelf(pricey.slice(0, 7).map((r) => ({ src: cardImageLg(r.card[0]), alt: `${plain(r.card[1])}, ${label(r)}`, href: `/${r.s.m.slug}` })))} />

      <h2>What are the odds of pulling the best card from one box?</h2>
      <p>Lower than most people guess. This is the chance that a single sealed box holds at least one copy of its set&apos;s dearest card. A full bar would be a sure thing.</p>
      <Html
        html={storyBars(
          "Chance that one box holds the set's dearest card",
          rows.map((r) => ({ label: `<a href="/${r.s.m.slug}">${label(r)}</a>`, value: r.box * 100, show: pct(r.box), note: `${plain(r.card[1])}, ${odds(r.pack)} packs` })),
          100,
        )}
      />

      <h2>How many packs do you need for an even chance?</h2>
      <p>An even chance means a coin flip: open that many packs and half of all people have the card, half don&apos;t. The cost uses each set&apos;s box price today.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="rows dense" style={{ maxWidth: 860 }}>
          <thead>
            <tr>
              <th>Set and card</th>
              <th className="n">Single</th>
              <th className="n">Packs, even chance</th>
              <th className="n">What they cost</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.s.m.slug}>
                <td>
                  <Link href={`/${r.s.m.slug}`} prefetch={false}>{label(r)}</Link>
                  <br />
                  <span className="muted small">{plain(r.card[1])}</span>
                </td>
                <td className="n">{usd0(r.card[3])}</td>
                <td className="n">{n0(r.evenPacks)}</td>
                <td className="n">{r.evenCents ? usd0(r.evenCents) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Single prices are TCGplayer market. Packs are counted at the cheapest in-stock US box, so loose packs would cost more.</p>

      <h2>Why is the rarest card such a long shot?</h2>
      <p>Two things stack up. The rarity itself is scarce, and then the card you want shares that rarity with others. {label(long)} is the extreme: {plain(long.card[1])} turns up about once in {n0(Math.round(1 / long.pack))} packs.</p>
      <p>It also explains why a dear card isn&apos;t always a rare one. Two cards from the same rarity are equally hard to pull, yet one can sell for many times the other because more people want the character.</p>

      <h2>So is opening a box ever worth it?</h2>
      <p>For the fun, yes. For one card, no. The other pulls soften the blow a little, and we count them in <Link href="/guides/which-booster-box-is-worth-opening" prefetch={false}>which booster box is worth opening</Link>. If you only want to feel the rip, <Link href="/" prefetch={false}>open the same box here for free</Link> and see how long your luck takes.</p>

      <h2>Which 2027 sets are next?</h2>
      <Html
        html={storyTimeline([
          { when: "29 January 2027", title: "Riftbound Legacy", text: "Riot published its own rates for the first set, Origins. Later sets have needed community counts." },
          { when: "5 February 2027", title: "Magic Nauctis: The Sunken Realm", text: "Wizards publishes rates for its Play Boosters, so Magic’s odds are usually the firmest." },
          { when: "6 February 2027", title: "Pokémon Flowing Fists", text: "The Pokémon Company publishes no pull rates. Good counts need thousands of opened packs, so early numbers will be rough.", soon: true },
          { when: "12 February 2027", title: "Lorcana Into the Inkdark", text: "The first Lorcana set with Collector Boosters, so its odds will come in two kinds.", soon: true },
        ])}
      />
      <p>A set opens on Rip the Box once a named source has its pull rates. Be careful with odds posted in release week: a few hundred packs can&apos;t tell you how often a card turns up once in a thousand.</p>

      <h2>How we work out the odds</h2>
      <p>We take the pull rate for the card&apos;s rarity and share it equally between the cards of that rarity. Magic&apos;s rates come from the publisher. We count its main-set cards only, so the dearer showcase versions aren&apos;t in this list. Most of the others are community counts of opened packs, so treat them as close rather than exact. Each set&apos;s own page names its source and lists what we had to assume. Prices are read every day.</p>

      <h2>What we&apos;d do</h2>
      <ul>
        <li><b>You want the card:</b> buy it on its own. You know what you&apos;ll pay, and you know you&apos;ll get it.</li>
        <li><b>You want to open packs:</b> pick a set you like all the way down, not just its best card.</li>
        <li><b>You want both:</b> open one box, then buy the card you missed.</li>
      </ul>
    </>
  );
}
