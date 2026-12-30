import { DayBar } from "@/components/plans/DayBar";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { GUIDES, guidePhotos } from "@/lib/guides";
import { DailyCard } from "@/components/Daily";
import { HeroHand } from "@/components/HeroHand";
import { boxPrice, dailySets, liveSets } from "@/lib/data";
import { BULK_CENTS, packEv } from "@/lib/model";
import { lookVars } from "@/lib/look";
import { usd0 } from "@/lib/format";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  // Newest set first; games in the order their newest set came out.
  const sets = [...liveSets()].sort((a, b) => b.m.released.localeCompare(a.m.released));
  const games = [...new Set(sets.map((s) => s.m.game))];
  const slug = (g: string) => g.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <>
      {/* One full screen (owner, 2026-12-25; DECISIONS.md): the words, the newest box of up to five games as a hand of cards that
          opens as you scroll, and every game. The light and the motion are globals.css `show:start`. */}
      <section className="hero-full">
        <div className="show-stage" aria-hidden="true">
          <div className="show-beam" />
          <div className="show-table" />
        </div>
        <div className="hero-in">
          <h1 className="hero-h1 hero-h1-long">Rip a box for free. <span className="show-ink">See what it would have been worth.</span></h1>
          <p className="hero-sub">
            Tear the foil, flick through the cards, and see what each one sells for today. Then compare your haul with the real box.
          </p>
          <p className="hero-cta">
            <Link href="/daily" prefetch={false} className="btn">Open today&apos;s daily pack</Link>
            <a href="#boxes" className="btn ghost">Pick a box</a>
          </p>
        </div>
        <HeroHand sets={sets} />
        <nav className="ways" aria-label="Games" style={{ "--n": games.length } as CSSProperties}>
          {games.map((g) => {
            const n = sets.filter((s) => s.m.game === g).length;
            return <a key={g} href={`#${slug(g)}`} className="way">{g}<span className="way-line">{n} {n === 1 ? "box" : "boxes"}</span></a>;
          })}
        </nav>
      </section>
      <div className="home-flow" id="boxes">
      {/* A free day of Premium for coming back (owner, 2026-12-30; components/plans/DayBar.tsx): one slim row, as tall in every state. */}
      <DayBar place="home" className="pl-daily-home pl-daily-gap" />
      <DailyCard sets={dailySets()} />
      {games.map((g, gi) => (
        <Fragment key={g}>
        <section id={slug(g)} className="game">
          <h2>{g}</h2>
          <ul className="sets">
            {sets.filter((s) => s.m.game === g).map((s) => {
              const price = boxPrice(s);
              const ev = packEv(s.m, s.d, BULK_CENTS) * s.m.box.packs;
              const unit = s.m.box.name.includes("Bundle") ? "bundle" : "box";
              return (
                <li key={s.m.slug}>
                  <Link href={`/${s.m.slug}`} prefetch={false} className="setcard" style={lookVars(s.m)}>
                    <span className="art">
                      <span className="mini" aria-hidden><i /><b>{s.m.set}</b></span>
                      {s.d.box.image && <img src={s.d.box.image} alt="" width={200} height={200} loading="lazy" />}
                    </span>
                    <b>{s.m.set}</b>
                    <span className="muted small">
                      {s.m.box.packs}-pack {unit} · {s.m.source.kind === "publisher" ? "official rates" : "community rates"}
                    </span>
                    <span className="nums">
                      <span><small>Real {unit}</small>{price ? usd0(price) : "n/a"}</span>
                      <span><small>Average pulls, $1+</small><em className={price && ev >= price ? "up" : "down"}>{usd0(ev)}</em></span>
                    </span>
                    <span className="btn">Open it</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
        {/* The guides right after the first game's boxes (owner, 2026-12-20: "blogs and guides are our biggest lever to get
            visitors ... I see a lot of sites putting it on the homepage"), each with its real box photos. */}
        {gi === 0 && (
          <section className="game" aria-labelledby="home-guides">
            <h2 id="home-guides">Guides</h2>
            <ul className="chase" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))" }}>
              {GUIDES.map((gd) => (
                <li key={gd.slug}>
                  <Link href={`/guides/${gd.slug}`} prefetch={false} className="guide">
                    <span style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", aspectRatio: "1200/630", overflow: "hidden", padding: 8, borderRadius: 8, background: "#fff", border: "1px solid rgba(0,0,0,.08)" }}>
                      {guidePhotos(gd.slug).map((src, i) => (
                        <img key={src} src={src} alt={i === 0 ? gd.alt : ""} loading="lazy" style={{ flex: "1 1 0", minWidth: 0, height: "100%", objectFit: "contain" }} />
                      ))}
                    </span>
                    <b>{gd.title}</b>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="small"><Link href="/guides" prefetch={false}>All guides →</Link></p>
          </section>
        )}
        </Fragment>
      ))}
      <p className="muted">
        More sets come as soon as their pull rates are published. We only build a pack from the publisher&apos;s own rates or a named
        community count, never a guess. Average pulls count only cards worth $1 or more: bulk rarely sells.
      </p>
      </div>
    </>
  );
}
