import Link from "next/link";
import type { CSSProperties } from "react";
import { boxPrice, type LiveSet } from "@/lib/data";
import { usd0 } from "@/lib/format";
import { lookVars } from "@/lib/look";

/** The newest box of each game, five in all, fanned in 3D on lit cards: TCGplayer's own photo and the real box's price today. */
export function HeroHand({ sets }: { sets: LiveSet[] }) {
  const priced = sets.filter((s) => s.d.box.image && boxPrice(s));
  const first = priced.filter((s, i) => priced.findIndex((x) => x.m.game === s.m.game) === i);
  // Fewer than five games: the next newest boxes make up the hand.
  const newest = [...first, ...priced.filter((s) => !first.includes(s))];
  const shown = newest.slice(0, newest.length >= 5 ? 5 : newest.length >= 3 ? 3 : 0);
  if (!shown.length) return null;
  const mid = (shown.length - 1) / 2;
  // The newest stands in the middle; the rest go out to its sides.
  const seats = shown.map((_, i) => (i % 2 ? -1 : 1) * Math.ceil(i / 2) + mid);
  return (
    <ul role="list" className="show-hand" aria-label="Newest boxes">
      {shown.map((_, n) => shown[seats.indexOf(n)]).map((s, n) => (
        <li key={s.m.slug} style={{ ...lookVars(s.m), "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
          <Link href={`/${s.m.slug}`} prefetch={false} className="show-card">
            <img src={s.d.box.image!} alt={`${s.m.game} ${s.m.set}`} width={240} height={240} decoding="async" />
            <span className="show-name">{s.m.set}</span>
            <span className="show-price"><small>The real {s.m.box.name.includes("Bundle") ? "bundle" : "box"}</small>{usd0(boxPrice(s)!)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
