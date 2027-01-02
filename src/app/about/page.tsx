import type { Metadata } from "next";
import Link from "next/link";
import { liveSets } from "@/lib/data";

export const metadata: Metadata = { title: "How it works", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <>
      <h1>How Rip the Box works</h1>
      <p>
        Each virtual pack follows its set&apos;s real pack layout and pull rates. Every card you pull is priced at TCGplayer&apos;s market
        price today, and every box at the cheapest in-stock US seller we track. Prices are refreshed every day.
      </p>
      <h2>Where the pull rates come from</h2>
      <p>We only build a pack from rates the publisher has published, or from a named community count, which we label as an estimate.</p>
      <ul>
        {liveSets().map(({ m }) => (
          <li key={m.slug}>
            <Link href={`/${m.slug}`} prefetch={false}>{m.game} {m.set}</Link>:{" "}
            <a href={m.source.url} rel="nofollow noopener" target="_blank">{m.source.label}</a>
            {m.source.kind === "community" ? " (estimate)" : " (official)"}
          </li>
        ))}
      </ul>
      <h2>What it is not</h2>
      <p>
        It is a game and a guide, not a promise: a real box can do far better or worse than a virtual one, and market prices are what
        cards list for, not what you would get selling them. Nothing here is gambling: there is nothing to pay and nothing to win.
      </p>
      <h2>How we earn</h2>
      <p>Some buy links are affiliate links (TCGplayer, eBay, Amazon). As an Amazon Associate we earn from qualifying purchases. We may earn a commission when you buy; it never changes a price or the order of sellers.</p>
    </>
  );
}
