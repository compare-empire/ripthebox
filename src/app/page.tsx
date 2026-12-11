import type { Metadata } from "next";
import Link from "next/link";
import { boxPrice, liveSets } from "@/lib/data";
import { usd, usd0 } from "@/lib/format";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const sets = liveSets();
  return (
    <>
      <section className="hero">
        <h1>Rip a box for free. See what it would have been worth.</h1>
        <p className="lede">
          Pick a set and open a virtual box. Every card you pull carries its real price today, and at the end you see your total next to
          what the real box costs.
        </p>
      </section>
      <ul className="sets">
        {sets.map((s) => {
          const price = boxPrice(s);
          const box = s.ev * s.m.box.packs;
          return (
            <li key={s.m.slug}>
              <Link href={`/${s.m.slug}`} prefetch={false} className="setcard">
                {s.d.box.image && <img src={s.d.box.image.replace("_200w", "_400w")} alt="" width={200} height={200} loading="lazy" />}
                <span className="g">{s.m.game}</span>
                <b>{s.m.set}</b>
                <span>
                  {s.m.box.name}: {s.m.box.packs} packs, {price ? `${usd0(price)} today` : "no price today"}
                </span>
                <span className="ev">Average pulls {usd(box)}</span>
                <span className="btn">Rip it</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="muted">
        More sets come as soon as their pull rates are published. We only build a pack from the publisher&apos;s own rates or a named
        community count, never a guess.
      </p>
    </>
  );
}
