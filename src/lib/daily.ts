// The daily pack: one set a day, three sealed packs, the same three for everyone. The day is the visitor's own calendar day (as
// in a daily word game), the packs come from the day's number, and everything a visitor keeps (streak, binder) stays in their own
// browser. Pure functions; no I/O, so tests can pin it.
import { openPack, rng, worth, type Pull } from "./model";
import type { PackModel, SetData } from "./types";

export const DAILY_PACKS = 3;
export const DAILY_KEY = "rtb:daily";
const BINDER_MAX = 200;

/** What the browser needs to know about a set before its cards are fetched. */
export interface DailySet { slug: string; game: string; set: string; a: string; b: string }

/** Days since 1 Dec 2026 on the visitor's own calendar, so the pack changes at their midnight. */
export function dayNumber(d: Date): number {
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 86400000);
}

/** Every set gets its turn before one comes round again, and two days running are never the same set. */
export function setForDay<T extends { slug: string }>(sets: readonly T[], day: number): T | null {
  if (!sets.length) return null;
  const n = sets.length;
  const key = (s: string) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h;
  };
  const order = [...sets].sort((x, y) => key(x.slug) - key(y.slug) || x.slug.localeCompare(y.slug));
  return order[((day % n) + n) % n];
}

/** The day's three packs. The same day and set always give the same cards (pools are in TCGplayer id order, lib/data.ts). */
export function packsForDay(m: PackModel, d: SetData, day: number): Pull[][] {
  return Array.from({ length: DAILY_PACKS }, (_, i) => openPack(m, d, rng(day * 7919 + i * 104729 + 17)));
}

export const packCents = (p: readonly Pull[]) => p.reduce((s, x) => s + x.card[3], 0);

export interface BinderCard { id: number; name: string; cents: number; set: string; n: number }
export interface DailyState { day: number; slug: string; pick: number; streak: number; best: number; plays: number; binder: BinderCard[] }

export function parseState(raw: string | null): DailyState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as DailyState;
    return Number.isInteger(s.day) && Number.isInteger(s.pick) && Array.isArray(s.binder) && typeof s.slug === "string" ? s : null;
  } catch {
    return null;
  }
}

/** The streak a visitor still holds today: it lives on until a whole day is missed. */
export const liveStreak = (s: DailyState | null, day: number) => (s && (s.day === day || s.day === day - 1) ? s.streak : 0);

/** Today's pick, once: the streak grows by a day, and the pack's cards worth $1 or more go into the binder. */
export function play(prev: DailyState | null, day: number, slug: string, set: string, pick: number, pack: readonly Pull[]): DailyState {
  if (prev?.day === day) return prev;
  const streak = liveStreak(prev, day) + 1;
  const binder = [...(prev?.binder ?? [])];
  for (const x of pack) {
    const [id, name, , cents] = x.card;
    if (!worth(cents, 100)) continue;
    const at = binder.findIndex((c) => c.id === id);
    if (at >= 0) binder[at] = { ...binder[at], cents, n: binder[at].n + 1 };
    else binder.push({ id, name, cents, set, n: 1 });
  }
  binder.sort((a, b) => b.cents - a.cents);
  return { day, slug, pick, streak, best: Math.max(prev?.best ?? 0, streak), plays: (prev?.plays ?? 0) + 1, binder: binder.slice(0, BINDER_MAX) };
}

/** "5 h 12 min" until the visitor's midnight. */
export function untilNext(d: Date): string {
  const mins = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - d.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  return h ? `${h} h ${mins % 60} min` : `${mins} min`;
}
