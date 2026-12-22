"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { BULK_CENTS, openPack, poolOdds, rng, tierOf, worth, type Pull, type Tier } from "@/lib/model";
import { cardImage, cardImageLg, usd, usd0 } from "@/lib/format";
import { subId, tcgplayerUrl } from "@/lib/affiliate";
import { longestWord, lookOf } from "@/lib/look";
import type { PackModel, SetData } from "@/lib/types";
import { HoloCard } from "./rip/Card";
import { PackStage, type PackStageApi } from "./rip/PackStage";
import { Stack, type StackCard } from "./rip/Stack";
import * as sfx from "./rip/sfx";

type Phase = "idle" | "pack" | "emerge" | "cards" | "spread";
interface Prefs { anim: boolean; quick: boolean; sound: boolean }
const RANK: Record<Tier, number> = { base: 0, foil: 1, holo: 2, ultra: 3 };

function readPrefs(): Prefs {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const get = (k: string, d: boolean) => {
    const v = localStorage.getItem(`rtb:${k}`);
    return v == null ? d : v === "1";
  };
  try {
    return { anim: get("anim", !reduce), quick: get("quick", false), sound: get("sound", true) };
  } catch {
    return { anim: !reduce, quick: false, sound: true };
  }
}

/** A count that rolls up to its value. */
function Roll({ cents, className }: { cents: number; className?: string }) {
  const [v, setV] = useState(cents);
  const from = useRef(cents);
  useEffect(() => {
    const a = from.current, t0 = performance.now(), ms = 650;
    if (a === cents) return;
    let raf = 0;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round(a + (cents - a) * e));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = cents;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = cents; };
  }, [cents]);
  return <b className={className}>{usd(v)}</b>;
}

/** What can be opened on a page: the booster box, and a booster bundle where the set has one. */
export interface Product { key: "box" | "bundle"; name: string; packs: number; price: number; buyHref: string; unit: string }

/** `fixed`: open this one pack and nothing else (the daily pack): no box, no totals, no next pack. */
export function Opener({ m, d, products, fixed }: { m: PackModel; d: SetData; products: Product[]; fixed?: { pack: Pull[]; onDone: () => void } }) {
  const odds = useMemo(() => poolOdds(m), [m]);
  const [a, b] = lookOf(m);
  const spec = useMemo(() => ({ game: m.game, set: m.set, cards: m.slots.length, a, b }), [m, a, b]);
  const [pk, setPk] = useState(0);
  const P = products[pk] ?? products[0];
  const { price, buyHref, unit } = P;

  const [prefs, setPrefs] = useState<Prefs>({ anim: true, quick: false, sound: true });
  const [ready, setReady] = useState(false);
  const [packs, setPacks] = useState<Pull[][]>([]);
  const [cur, setCur] = useState<Pull[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [seed, setSeed] = useState<number | null>(null);
  const [replay, setReplay] = useState(false);
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState<{ n: number; tier: Tier } | null>(null);
  const [packKey, setPackKey] = useState(0);
  const [edgeTip, setEdgeTip] = useState(true);
  const [stageOn, setStageOn] = useState(false);
  const rRef = useRef<(() => number) | null>(null);
  const stage = useRef<PackStageApi>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const p = readPrefs();
    setPrefs(p);
    sfx.setSound(p.sound);
    setReady(true);
    const q = new URLSearchParams(window.location.search).get("r");
    if (q && !fixed && /^\d{1,10}$/.test(q)) {
      const s = Number(q);
      const bi = new URLSearchParams(window.location.search).get("b") === "1" ? products.findIndex((p) => p.key === "bundle") : 0;
      const n = (products[bi] ?? products[0]).packs;
      if (bi > 0) setPk(bi);
      const r = rng(s);
      setSeed(s);
      setReplay(true);
      setPacks(Array.from({ length: n }, () => openPack(m, d, r)));
      setPhase("spread");
    }
    // A fixed pack never replays a shared rip, so `fixed` is not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, d, products]);

  const pref = (k: keyof Prefs) => {
    setPrefs((p) => {
      const n = { ...p, [k]: !p[k] };
      try { localStorage.setItem(`rtb:${k}`, n[k] ? "1" : "0"); } catch {}
      if (k === "sound") sfx.setSound(n.sound);
      return n;
    });
  };

  const tierFor = useCallback((x: Pull) => tierOf(m, x.pool, x.card[3], odds), [m, odds]);
  /** The order the cards sit in the hand: the pack's own slot order, rarer slots moved to the back. */
  const hand = useCallback(
    (p: Pull[]) => p.map((x, i) => ({ x, i, r: RANK[tierFor(x)] })).sort((u, v) => u.r - v.r || u.i - v.i).map((o) => o.x),
    [tierFor],
  );

  const all = packs.flat();
  const total = all.reduce((s, x) => s + x.card[3], 0);
  const real = all.reduce((s, x) => s + worth(x.card[3], BULK_CENTS), 0);
  const done = packs.length >= P.packs;
  const opened = packs.length;

  function nextRng(fresh: boolean): () => number {
    if (fresh || !rRef.current) {
      const s = Math.floor(Math.random() * 4294967295);
      setSeed(s);
      rRef.current = rng(s);
    }
    return rRef.current;
  }

  /** Start the next pack. Quick open (or animations off) skips the tear and the hand. */
  function openNext() {
    const fresh = done || replay || !rRef.current;
    if (fresh) {
      setPacks([]);
      setReplay(false);
    }
    const pack = hand(fixed ? fixed.pack : openPack(m, d, nextRng(fresh)));
    setCopied(false);
    try { track("rip", { set: m.slug, kind: fixed ? "daily" : "pack", product: P.key, mode: prefs.anim && !prefs.quick ? "real" : "quick" }); } catch {}
    if (!prefs.anim || prefs.quick) {
      setPacks((p) => (fresh ? [] : p).concat([pack]));
      setCur(pack);
      setPhase("spread");
      if (prefs.anim) sfx.rip();
      return;
    }
    sfx.prime();
    setStageOn(true);
    setCur(pack);
    setIdx(0);
    setPackKey((k) => k + 1);
    setPhase("pack");
    // Warm the card images while the pack is torn.
    for (const x of pack) { const im = new Image(); im.src = cardImageLg(x.card[0]); }
    requestAnimationFrame(() => root.current?.querySelector(".theatre")?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  /** Open every pack left in the box at once. */
  function quickRest() {
    const fresh = done || replay || !rRef.current;
    const r = nextRng(fresh);
    const base = fresh ? [] : packs;
    const left = P.packs - base.length;
    const more = Array.from({ length: left }, () => hand(openPack(m, d, r)));
    setPacks(base.concat(more));
    setReplay(false);
    setCur(null);
    setPhase("spread");
    setCopied(false);
    try { track("rip", { set: m.slug, kind: P.key }); } catch {}
  }

  async function onTorn() {
    setPhase("emerge");
    await new Promise((r) => setTimeout(r, 120));
    await stage.current?.pullDown();
    setPhase("cards");
  }

  const cards: StackCard[] = useMemo(
    () => (cur ?? []).map((x, i) => ({ key: `${packKey}-${i}`, src: cardImageLg(x.card[0]), name: x.card[1], tier: tierFor(x), slot: x.slot })),
    [cur, packKey, tierFor],
  );
  const front = cur?.[idx];

  // A hit coming to the front: light, sound, sparks.
  useEffect(() => {
    if (phase !== "cards" || !front) return;
    const t = tierFor(front);
    if (t === "holo" || t === "ultra") {
      setBurst({ n: Date.now(), tier: t });
      sfx.chime(t === "ultra" ? 2 : 1);
      if (navigator.vibrate) try { navigator.vibrate(t === "ultra" ? [20, 40, 30] : 15); } catch {}
    }
  }, [phase, idx, front, tierFor]);

  function next() {
    if (!cur) return;
    const n = idx + 1;
    setEdgeTip(false);
    if (n >= cur.length) {
      setIdx(n);
      setPacks((p) => p.concat([cur]));
      setTimeout(() => setPhase("spread"), 260);
    } else setIdx(n);
  }

  function skip() {
    // After the last card the pack is already counted (next()); counting it again would double it.
    if (!cur || idx >= cur.length) return;
    setPacks((p) => p.concat([cur]));
    setIdx(cur.length);
    setPhase("spread");
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}?r=${seed}${P.key === "bundle" ? "&b=1" : ""}&utm_source=share&utm_medium=replay`;
    const text = `I pulled ${usd0(real)} in cards worth $1+ from a virtual ${m.set} ${unit} that costs ${usd0(price)}. Your turn:`;
    const sent = () => { try { track("share", { set: m.slug }); } catch {} };
    try {
      if (navigator.share) { await navigator.share({ text, url }); sent(); return; }
    } catch (e) { if ((e as Error)?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); sent(); } catch {}
  }

  // Picking the daily pack was the "open" tap: go straight to the tear.
  const begun = useRef(false);
  useEffect(() => {
    if (!fixed || !ready || begun.current) return;
    begun.current = true;
    openNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixed, ready]);

  // The daily pack is finished once its cards are on the table.
  const told = useRef(false);
  useEffect(() => {
    if (!fixed || phase !== "spread" || told.current) return;
    told.current = true;
    fixed.onDone();
  }, [fixed, phase]);

  const sub = (pl: string, id?: number) => subId(m.slug, pl, id);
  const best = [...all].sort((x, y) => y.card[3] - x.card[3]).slice(0, 6);
  const lastPack = phase === "spread" && (!done || fixed) && cur ? cur : null;
  const packTotal = (p: Pull[]) => p.reduce((s, x) => s + x.card[3], 0);
  // The cards of the pack in hand seen so far. Once the last card is flicked the pack is in `packs` (next()), so it
  // must not be counted here as well: the total used to jump to double for a moment and roll back.
  const running = phase === "cards" && cur && idx < cur.length ? cur.slice(0, idx + 1) : [];
  const runningAll = all.concat(phase === "cards" ? running : []);
  const shownReal = runningAll.reduce((s, x) => s + worth(x.card[3], BULK_CENTS), 0);
  const shownTotal = runningAll.reduce((s, x) => s + x.card[3], 0);

  const primary = done || replay
    ? `Rip another ${unit}`
    : opened === 0 && phase === "idle"
      ? "Open a pack"
      : `Open pack ${opened + 1} of ${P.packs}`;
  const busy = phase === "pack" || phase === "emerge" || phase === "cards";

  return (
    <section ref={root} className={`opener ${prefs.anim ? "anim" : "still"}`} aria-label="Open a virtual pack" style={{ ["--pa" as string]: a, ["--pb" as string]: b, ["--len" as string]: longestWord(m.set) }}>
      {!fixed && <div className="hud" aria-live="polite">
        <div className="hud-n"><span>Packs</span><b>{Math.min(opened + (phase === "cards" && cur && idx < cur.length ? 1 : 0), P.packs)}<small>/{P.packs}</small></b></div>
        <div className="hud-v">
          <span>Your pulls (cards $1+)</span>
          <Roll cents={shownReal} />
          <small>{usd(shownTotal)} with bulk</small>
        </div>
        <div className="hud-p"><span>Real {unit}</span><b>{usd0(price)}</b></div>
        <div className="meter" aria-hidden><i style={{ width: `${Math.min(100, (shownReal / price) * 100)}%` }} /></div>
      </div>}

      {products.length > 1 && (
        <div className="prod" role="group" aria-label="What to open">
          {products.map((p, i) => (
            <button
              key={p.key}
              className={`sw ${i === pk ? "on" : ""}`}
              aria-pressed={i === pk}
              disabled={busy}
              onClick={() => { if (i === pk) return; setPk(i); setPacks([]); setCur(null); setReplay(false); rRef.current = null; setPhase("idle"); }}
            >
              {p.unit === "box" ? "Booster Box" : "Booster Bundle"} <small>{p.packs} packs · {usd0(p.price)}</small>
            </button>
          ))}
        </div>
      )}
      {ready && (
        <div className="prefs" role="group" aria-label="Opening settings">
          <button className={`sw ${prefs.anim ? "on" : ""}`} aria-pressed={prefs.anim} onClick={() => pref("anim")}>Animations</button>
          <button className={`sw ${prefs.quick ? "on" : ""}`} aria-pressed={prefs.quick} onClick={() => pref("quick")}>Quick open</button>
          <button className={`sw ${prefs.sound ? "on" : ""}`} aria-pressed={prefs.sound} onClick={() => pref("sound")}>Sound</button>
        </div>
      )}
      <div className={`theatre ph-${phase}`}>
        {phase === "idle" && (
          <button className="sealed" onClick={openNext} aria-label={`Open ${/^[aeiou]/i.test(m.set) ? "an" : "a"} ${m.set} pack`}>
            <span className="mini" aria-hidden><i /><b>{m.set}</b></span>
            <span className="go">Open a pack</span>
          </button>
        )}

        {/* Kept in the page once a pack has been opened, hidden between packs (see PackStage). */}
        {stageOn && prefs.anim && (
          <PackStage ref={stage} spec={spec} pack={packKey} show={phase === "pack" || phase === "emerge"} live={busy} onTorn={onTorn} />
        )}
        {(phase === "pack" || phase === "emerge" || phase === "cards") && cur && (
          <div className="table">
            <div className={`handwrap ${phase}`}>
              <Stack cards={cards} index={idx} onNext={next} onEdge={() => setEdgeTip(false)} />
            </div>
            {burst && phase === "cards" && (
              <div key={burst.n} className={`burst ${burst.tier}`} aria-hidden>
                {Array.from({ length: burst.tier === "ultra" ? 28 : 16 }, (_, i) => (
                  <i key={i} style={{ ["--a" as string]: `${(i * 360) / (burst.tier === "ultra" ? 28 : 16)}deg`, ["--d" as string]: `${90 + ((i * 37) % 70)}px`, ["--s" as string]: `${0.6 + ((i * 13) % 7) / 10}` }} />
                ))}
              </div>
            )}
          </div>
        )}

        {phase === "cards" && front && (
          <div className="cardinfo">
            <span className="slotname">Card {idx + 1} of {cur!.length} · {front.slot}</span>
            <span className="nm">{front.card[1]}</span>
            <span className={`pr t-${tierFor(front)}`}>{usd(front.card[3])}{front.card[3] < BULK_CENTS && <small> bulk</small>}</span>
            {edgeTip && idx === 0 && <span className="tip">Swipe the card away, or drag it down slowly to edge the next one</span>}
          </div>
        )}
        {phase === "pack" && (
          <div className="cardinfo"><button className="btn" onClick={() => stage.current?.tear()}>Tear it open</button></div>
        )}
        {phase === "cards" && <button className="linkbtn skip" onClick={skip}>Show all cards</button>}

        {phase === "spread" && lastPack && (
          <div className="spread">
            <p className="packsum">{fixed ? "Your pack" : `Pack ${opened}`}: <b>{usd(packTotal(lastPack))}</b></p>
            <ul className="fan">
              {[...lastPack].sort((x, y) => RANK[tierFor(y)] - RANK[tierFor(x)] || y.card[3] - x.card[3]).map((x, i) => {
                const t = tierFor(x);
                return (
                  <li key={`${opened}-${i}`} style={{ ["--k" as string]: i }} className={t === "holo" || t === "ultra" ? "hit" : ""}>
                    <HoloCard src={cardImage(x.card[0])} alt={x.card[1]} tier={t} />
                    <span className="nm">{x.card[1]}</span>
                    <span className="pr">{usd(x.card[3])}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {phase === "spread" && !fixed && (done || replay) && (
          <div className={`verdict ${real >= price ? "up" : "down"}`}>
            {replay && <p className="muted small">A shared rip, replayed with today&apos;s prices.</p>}
            <p className="big">
              {real >= price ? `Up ${usd(real - price)} on the ${unit}.` : `Down ${usd(price - real)} on the ${unit}.`}
            </p>
            <p className="small muted">
              {usd(real)} in cards worth $1 or more, against {usd0(price)} for the real {unit}. Counting every bulk card at market it is {usd(total)}. Market
              prices are before selling fees and postage.
            </p>
            <ul className="fan best">
              {best.map((x, i) => (
                <li key={i} style={{ ["--k" as string]: i }} className="hit">
                  <HoloCard src={cardImage(x.card[0])} alt={x.card[1]} tier={tierFor(x)} />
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
            <div className="opbar">
              <button className="btn" onClick={share}>{copied ? "Link copied" : "Share this rip"}</button>
              <a className="btn ghost" href={buyHref} target="_blank" rel="sponsored nofollow noopener" data-src="tcgplayer" data-mk="US" data-pl="opener-box">Buy the real {unit}</a>
            </div>
          </div>
        )}
      </div>

      {!busy && !fixed && (
        <div className="controls">
          {phase !== "idle" && <button className="btn big" onClick={openNext}>{primary}</button>}
          {!done && !replay && <button className="btn ghost" onClick={quickRest}>{opened ? `Open the other ${P.packs - opened}` : `Open all ${P.packs} at once`}</button>}
        </div>
      )}

      {opened > 0 && !fixed && (
        <details className="history">
          <summary>Every card so far ({all.length})</summary>
          <ul className="mini-list">
            {[...all].sort((x, y) => y.card[3] - x.card[3]).map((x, i) => (
              <li key={i}><span>{x.card[1]}</span><span className="muted">{x.slot}</span><b>{usd(x.card[3])}</b></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
