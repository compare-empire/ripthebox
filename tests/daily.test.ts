import { test } from "node:test";
import assert from "node:assert/strict";
import { DAILY_PACKS, dayNumber, liveStreak, packsForDay, parseState, play, setForDay, untilNext } from "@/lib/daily";
import { dailySets, setBySlug } from "@/lib/data";

test("the day changes at the visitor's own midnight", () => {
  assert.equal(dayNumber(new Date(2026, 11, 1, 0, 0)), 0);
  assert.equal(dayNumber(new Date(2026, 11, 22, 23, 59)), 21);
  assert.equal(dayNumber(new Date(2026, 11, 23, 0, 0)), 22);
  assert.equal(untilNext(new Date(2026, 11, 22, 18, 30)), "5 h 30 min");
});

test("every set gets a day before one repeats", () => {
  const sets = dailySets();
  const seen = new Set(sets.map((_, i) => setForDay(sets, 40 + i)!.slug));
  assert.equal(seen.size, sets.length);
  assert.equal(setForDay([], 3), null);
});

test("the same day gives everyone the same three packs, and they differ from each other", () => {
  const s = setBySlug(setForDay(dailySets(), 21)!.slug)!;
  const a = packsForDay(s.m, s.d, 21);
  assert.equal(a.length, DAILY_PACKS);
  assert.deepEqual(a, packsForDay(s.m, s.d, 21));
  assert.notDeepEqual(a[0], a[1]);
  assert.notDeepEqual(a, packsForDay(s.m, s.d, 22));
});

test("one pick a day: the streak grows by a day, breaks on a missed one, and bulk stays out of the binder", () => {
  const pack = [
    { card: [1, "Hit", "1", 900] as [number, string, string, number], pool: "r", slot: "Rare" },
    { card: [2, "Bulk", "2", 12] as [number, string, string, number], pool: "c", slot: "Common" },
  ];
  const d1 = play(null, 10, "x", "X", 0, pack);
  assert.equal(d1.streak, 1);
  assert.deepEqual(d1.binder.map((c) => c.id), [1]);
  assert.equal(play(d1, 10, "x", "X", 2, pack), d1);
  const d2 = play(d1, 11, "y", "Y", 1, pack);
  assert.equal(d2.streak, 2);
  assert.equal(d2.binder[0].n, 2);
  assert.equal(liveStreak(d2, 12), 2);
  assert.equal(liveStreak(d2, 13), 0);
  const d3 = play(d2, 14, "y", "Y", 1, pack);
  assert.equal(d3.streak, 1);
  assert.equal(d3.best, 2);
  assert.deepEqual(parseState(JSON.stringify(d3)), d3);
  assert.equal(parseState("{nope"), null);
});
