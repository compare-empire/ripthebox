"use client";
// The daily pack (lib/daily.ts): three sealed packs, pick one, open it, see what the other two held. The streak and the binder
// live in this browser's localStorage and are never sent anywhere.
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { DAILY_KEY, DAILY_PACKS, dayNumber, liveStreak, packCents, packsForDay, parseState, play, setForDay, untilNext, type DailySet, type DailyState } from "@/lib/daily";
import { cardImage, usd } from "@/lib/format";
import { longestWord } from "@/lib/look";
import type { Pull } from "@/lib/model";
import type { PackModel, SetData } from "@/lib/types";
import { Opener, type Product } from "./Opener";

const read = (): DailyState | null => {
  try { return parseState(localStorage.getItem(DAILY_KEY)); } catch { return null; }
};
const look = (s: DailySet) => ({ ["--pa" as string]: s.a, ["--pb" as string]: s.b, ["--len" as string]: longestWord(s.set) });
const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
const top = (p: readonly Pull[]) => p.reduce((a, x) => (x.card[3] > a.card[3] ? x : a), p[0]);

/** Home page: today's set and the way in. The server draws the same box without the set's name, so nothing jumps. */
export function DailyCard({ sets }: { sets: DailySet[] }) {
  const [now, setNow] = useState<{ s: DailySet | null; streak: number; played: boolean } | null>(null);
  useEffect(() => {
    const day = dayNumber(new Date());
    const st = read();
    setNow({ s: setForDay(sets, day), streak: liveStreak(st, day), played: st?.day === day });
  }, [sets]);
  const s = now?.s ?? null;
  return (
    <Link href="/daily" prefetch={false} className="dailycard" style={s ? look(s) : undefined}>
      <span className="trio" aria-hidden>
        {Array.from({ length: DAILY_PACKS }, (_, i) => <span key={i} className="mini"><i /><b>{s?.set ?? ""}</b></span>)}
      </span>
      <span className="dc-t">Daily pack</span>
      <span className="muted">{now?.played ? "Opened. A new set tomorrow." : s ? `Today: ${s.game} ${s.set}` : "Three packs, pick one"}</span>
      <span className="btn">{now?.played ? "See your pack" : "Pick one of three"}</span>
      <span className="muted small dc-s">{now && now.streak > 0 ? `${days(now.streak)} in a row` : "The same three packs for everyone"}</span>
    </Link>
  );
}

export function Daily({ sets }: { sets: DailySet[] }) {
  const [day, setDay] = useState<number | null>(null);
  const [state, setState] = useState<DailyState | null>(null);
  const [data, setData] = useState<{ m: PackModel; d: SetData } | null>(null);
  const [failed, setFailed] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [opening, setOpening] = useState(false);
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = dayNumber(new Date());
    const st = read();
    setDay(d);
    setState(st);
    if (st?.day === d) { setPick(st.pick); setDone(true); }
    const tick = () => {
      setLeft(untilNext(new Date()));
      // Past midnight with a finished pack on the screen: load the new day.
      if (dayNumber(new Date()) !== d && document.visibilityState === "visible") location.reload();
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  // A pack already opened today keeps its own set, even if a release added a set since.
  const s = useMemo(() => (day == null ? null : (state?.day === day && sets.find((x) => x.slug === state.slug)) || setForDay(sets, day)), [sets, day, state]);
  const slug = s?.slug;
  const load = useCallback(() => {
    if (!slug) return;
    setFailed(false);
    fetch(`/packs/${slug}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setFailed(true));
  }, [slug]);
  useEffect(load, [load]);

  const packs = useMemo(() => (data && day != null ? packsForDay(data.m, data.d, day) : null), [data, day]);
  const products = useMemo<Product[]>(() => [{ key: "box", name: "Daily pack", packs: 1, price: 1, buyHref: "", unit: "pack" }], []);

  const finish = useCallback(() => {
    if (!packs || pick == null || day == null || !s) return;
    const next = play(read(), day, s.slug, s.set, pick, packs[pick]);
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(next)); } catch { /* private window: today still shows */ }
    setState(next);
    setDone(true);
    try { track("daily_done", { set: s.slug, streak: next.streak }); } catch { /* fine */ }
  }, [packs, pick, day, s]);
  const fixed = useMemo(() => (packs && pick != null ? { pack: packs[pick], onDone: finish } : undefined), [packs, pick, finish]);

  if (failed) return <p role="alert">The packs did not load. <button className="btn ghost" onClick={load}>Try again</button></p>;
  if (!s || !packs || !data || day == null) return <div className="dailytable" aria-busy="true" />;

  const streak = liveStreak(state, day);
  const values = packs.map(packCents);
  const rank = pick == null ? 0 : values.filter((v) => v > values[pick]).length;
  const binderTotal = state?.binder.reduce((t, c) => t + c.cents * c.n, 0) ?? 0;

  async function share() {
    if (pick == null) return;
    const marks = values.map((_, i) => (i === pick ? "🟧" : "⬛")).join("");
    const text = `Rip the Box daily pack: ${s!.set}\n${marks} ${["Best of the three", "Second of the three", "Worst of the three"][rank]}, ${usd(values[pick])}${streak > 1 ? `, ${days(streak)} in a row` : ""}`;
    const url = `${location.origin}/daily?utm_source=share&utm_medium=daily`;
    try {
      if (navigator.share) { await navigator.share({ text, url }); track("share", { set: "daily" }); return; }
    } catch (e) { if ((e as Error)?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied(true); track("share", { set: "daily" }); } catch { /* fine */ }
  }

  if (pick == null) {
    return (
      <div className="dailytable" style={look(s)}>
        <p className="dt-set"><b>{s.set}</b> <span className="muted">{s.game}</span></p>
        <div className="trio" role="group" aria-label="Pick a pack">
          {packs.map((_, i) => (
            <button key={i} className="pickpack" onClick={() => { setPick(i); setOpening(true); }} aria-label={`Open pack ${i + 1}`}>
              <span className="mini" aria-hidden><i /><b>{s.set}</b></span>
              <span className="pn">Pack {i + 1}</span>
            </button>
          ))}
        </div>
        <p className="muted small">{streak > 0 ? `${days(streak)} in a row. Open one to keep it going.` : "Tap a pack to open it."}</p>
      </div>
    );
  }

  return (
    <>
      {opening && <Opener m={data.m} d={data.d} products={products} fixed={fixed} />}
      {done && state && (
        <div className="dailydone" style={look(s)}>
          <p className="big" role="status">{["You picked the best pack.", "You picked the second best pack.", "The other two were better."][rank]}</p>
          <ul className="three">
            {packs.map((p, i) => {
              const t = top(p);
              return (
                <li key={i} className={i === pick ? "mine" : ""}>
                  <span className="pn">{i === pick ? "Your pack" : `Pack ${i + 1}`}</span>
                  <img src={cardImage(t.card[0])} alt={t.card[1]} width={200} height={279} />
                  <b>{usd(values[i])}</b>
                  <span className="muted small">Best card: {t.card[1]}, {usd(t.card[3])}</span>
                </li>
              );
            })}
          </ul>
          <div className="facts">
            <div><span>Streak</span><b>{days(streak)}</b><small>Longest {state.best}</small></div>
            <div><span>Your binder</span><b>{usd(binderTotal)}</b><small>{state.binder.length} card{state.binder.length === 1 ? "" : "s"} worth $1+</small></div>
            <div><span>Next pack in</span><b>{left}</b><small>A different set</small></div>
          </div>
          <p className="opbar">
            <button className="btn" onClick={share}>{copied ? "Copied" : "Share"}</button>{" "}
            <Link className="btn ghost" href={`/${s.slug}`} prefetch={false}>Open a whole {s.set} box</Link>
          </p>
          <details className="history">
            <summary>Every card in your pack</summary>
            <ul className="mini-list">
              {[...packs[pick]].sort((x, y) => y.card[3] - x.card[3]).map((x, i) => (
                <li key={i}><span>{x.card[1]}</span><span className="muted">{x.slot}</span><b>{usd(x.card[3])}</b></li>
              ))}
            </ul>
          </details>
          {state.binder.length > 0 && (
            <>
              <h2>Your binder</h2>
              <ul className="binder">
                {state.binder.slice(0, 60).map((c) => (
                  <li key={c.id}>
                    <img src={cardImage(c.id)} alt={c.name} width={200} height={279} loading="lazy" />
                    <span className="pr">{usd(c.cents)}{c.n > 1 ? ` ×${c.n}` : ""}</span>
                    <span className="muted small">{c.name}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </>
  );
}
