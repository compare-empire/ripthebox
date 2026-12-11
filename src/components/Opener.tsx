"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { openPack, rng, type Pull } from "@/lib/model";
import { cardImage, usd, usd0 } from "@/lib/format";
import { subId, tcgplayerUrl } from "@/lib/affiliate";
import type { PackModel, SetData } from "@/lib/types";

/** The rarest pools of a model: their pulls are drawn as hits. */
function hitPools(m: PackModel): Set<string> {
  const w = new Map<string, number>();
  for (const s of m.slots) for (const p of s.picks) w.set(p.pool, (w.get(p.pool) ?? 0) + p.w);
  return new Set([...w].filter(([, x]) => x < 0.3).map(([k]) => k));
}

export function Opener({ m, d, price, buyHref }: { m: PackModel; d: SetData; price: number; buyHref: string }) {
  const [pulls, setPulls] = useState<Pull[][]>([]);
  const [seed, setSeed] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const rRef = useRef<(() => number) | null>(null);
  const hits = useMemo(() => hitPools(m), [m]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("r");
    if (q && /^\d{1,10}$/.test(q)) {
      const s = Number(q);
      const r = rng(s);
      setSeed(s);
      setPulls(Array.from({ length: m.box.packs }, () => openPack(m, d, r)));
    }
  }, [m, d]);

  function start(): () => number {
    const s = Math.floor(Math.random() * 4294967295);
    setSeed(s);
    rRef.current = rng(s);
    return rRef.current;
  }
  function onePack() {
    const fresh = !rRef.current || pulls.length >= m.box.packs;
    const r = fresh ? start() : rRef.current!;
    const pack = openPack(m, d, r);
    setPulls((p) => (fresh ? [] : p).concat([pack]));
    setCopied(false);
    try { track("rip", { set: m.slug, kind: "pack" }); } catch {}
  }
  function wholeBox() {
    const r = start();
    setPulls(Array.from({ length: m.box.packs }, () => openPack(m, d, r)));
    setCopied(false);
    try { track("rip", { set: m.slug, kind: "box" }); } catch {}
  }

  const all = pulls.flat();
  const total = all.reduce((s, x) => s + x.card[3], 0);
  const done = pulls.length >= m.box.packs;
  const best = [...all].sort((a, b) => b.card[3] - a.card[3]).slice(0, 5);
  const last = pulls[pulls.length - 1] ?? [];
  const shown = done ? best : last;
  const sub = (pl: string, id?: number) => subId(m.slug, pl, id);

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}?r=${seed}`;
    const text = `I pulled ${usd0(total)} from a virtual ${m.set} ${m.box.name.includes("Bundle") ? "bundle" : "box"} that costs ${usd0(price)}. Your turn:`;
    try { track("share", { set: m.slug }); } catch {}
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); } catch {}
  }

  return (
    <section className="opener" aria-label="Open a virtual pack">
      <div className="opbar">
        <button className="btn big" onClick={onePack}>
          {pulls.length && !done ? `Open pack ${pulls.length + 1} of ${m.box.packs}` : "Open a pack"}
        </button>
        <button className="btn ghost" onClick={wholeBox}>Open the whole {m.box.packs}-pack {m.box.name.includes("Bundle") ? "bundle" : "box"}</button>
      </div>

      <div className="tally" aria-live="polite">
        <div><span>Your pulls</span><b>{usd(total)}</b><small>{pulls.length} of {m.box.packs} packs</small></div>
        <div><span>The real {m.box.name.includes("Bundle") ? "bundle" : "box"} today</span><b>{usd(price)}</b><small>cheapest US seller</small></div>
        <div className="meter" aria-hidden><i style={{ width: `${Math.min(100, (total / price) * 100)}%` }} /></div>
      </div>

      {done && (
        <div className={`verdict ${total >= price ? "up" : "down"}`}>
          <p>{total >= price ? `You beat the box by ${usd(total - price)}.` : `You'd be down ${usd(price - total)} on this box.`} Your best pulls:</p>
          <div className="opbar">
            <button className="btn" onClick={share}>{copied ? "Link copied" : "Share this rip"}</button>
            <a className="btn ghost" href={buyHref} target="_blank" rel="sponsored nofollow noopener" data-src="tcgplayer" data-mk="US" data-pl="opener-box">Buy the real box</a>
          </div>
        </div>
      )}

      {shown.length > 0 && (
        <ul className="pulls">
          {shown.map((x, i) => (
            <li key={`${pulls.length}-${i}`} className={hits.has(x.pool) ? "hit" : ""} style={{ animationDelay: `${i * 70}ms` }}>
              <img src={cardImage(x.card[0])} alt={x.card[1]} width={140} height={196} loading="lazy" />
              <span className="nm">{x.card[1]}</span>
              <span className="pr">{usd(x.card[3])}</span>
              {x.card[3] >= 500 && (
                <a href={tcgplayerUrl(`https://www.tcgplayer.com/product/${x.card[0]}`, sub("pull", x.card[0]))} target="_blank" rel="sponsored nofollow noopener" data-src="tcgplayer" data-mk="US" data-pl="opener-card">
                  Buy it
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {!pulls.length && <p className="muted center">Each card you pull shows its TCGplayer market price today.</p>}
    </section>
  );
}
