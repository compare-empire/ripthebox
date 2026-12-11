import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PACKS } from "../src/content/packs";
import { beatRate, openPack, packEv, rng } from "../src/lib/model";
import type { SetData } from "../src/lib/types";

test("every slot's rates add up to 1 and every pick names a defined pool", () => {
  for (const m of PACKS)
    for (const s of m.slots) {
      const sum = s.picks.reduce((a, p) => a + p.w, 0);
      assert.ok(Math.abs(sum - 1) < 1e-9, `${m.slug} ${s.label} sums to ${sum}`);
      for (const p of s.picks) assert.ok(m.pools[p.pool], `${m.slug}: pool ${p.pool}`);
    }
});

test("every model names a source with a URL; community rates are labelled as such", () => {
  for (const m of PACKS) {
    assert.match(m.source.url, /^https:\/\//);
    assert.ok(["publisher", "community"].includes(m.source.kind));
  }
});

test("Riftbound Origins: Epics land in about 1 of every 4 packs (Riot's rate)", () => {
  const m = PACKS.find((p) => p.slug === "riftbound-origins")!;
  const per = m.slots.filter((s) => s.picks.some((p) => p.pool === "E")).map((s) => s.picks.find((p) => p.pool === "E")!.w);
  assert.ok(Math.abs(per.reduce((a, b) => a + b, 0) - 0.25) < 1e-9);
});

const fixture: SetData = {
  slug: "x", checked: "2026-12-10",
  box: { id: 1, name: "b", image: null, tcgUrl: "", market: 1000, cheapest: null, sellers: 0, packs: 2 },
  pack: null,
  pools: { A: [[1, "a", "1", 100]], B: [[2, "b", "2", 1000]] },
};
const tiny = { ...PACKS[0], box: { ...PACKS[0].box, packs: 2 }, slots: [{ label: "s", picks: [{ pool: "A", w: 0.9 }, { pool: "B", w: 0.1 }] }] };

test("expected value is the rate-weighted pool average", () => {
  assert.equal(Math.round(packEv(tiny, fixture)), 190);
});

test("the opener is deterministic for a seed, so a shared rip replays", () => {
  const a = openPack(tiny, fixture, rng(42)).map((x) => x.card[0]);
  const b = openPack(tiny, fixture, rng(42)).map((x) => x.card[0]);
  assert.deepEqual(a, b);
  const hits = Array.from({ length: 20000 }, (_, i) => openPack(tiny, fixture, rng(i + 1))[0].pool === "B").filter(Boolean).length;
  assert.ok(Math.abs(hits / 20000 - 0.1) < 0.01, `B rate ${hits / 20000}`);
  assert.ok(beatRate(tiny, fixture, 1000, 2000) > 0);
});

test("committed set files load and have every pool the model uses", () => {
  for (const m of PACKS) {
    const f = `data/sets/${m.slug}.json`;
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, "utf8")) as SetData;
    for (const s of m.slots) for (const p of s.picks) assert.ok(d.pools[p.pool]?.length, `${m.slug}: ${p.pool} empty`);
    assert.ok(packEv(m, d) > 0);
  }
});

test("a shared rip survives a price move: pools are replayed in id order, not price order", async () => {
  const { stablePool } = await import("../src/lib/data");
  const one = { label: "s", picks: [{ pool: "A", w: 1 }] };
  const m = { ...PACKS[0], slots: Array.from({ length: 12 }, () => one) };
  const day1: SetData = { ...fixture, pools: { A: [[3, "c", "3", 900], [1, "a", "1", 500], [2, "b", "2", 100]] } };
  // Next day the prices swap places, so the file lists the same cards in another order.
  const day2: SetData = { ...fixture, pools: { A: [[2, "b", "2", 950], [1, "a", "1", 500], [3, "c", "3", 90]] } };
  const ids = (d: SetData) => openPack(m, { ...d, pools: { A: stablePool(d.pools.A) } }, rng(1234)).map((x) => x.card[0]);
  assert.deepEqual(ids(day1), ids(day2));
  assert.ok(new Set(ids(day1)).size > 1);
});

test("the box price never counts a sold-out, stale or pre-order row, and never eBay", () => {
  const src = fs.readFileSync("scripts/sync.ts", "utf8");
  assert.match(src, /flags & 4 \|\| !\(flags & 1\) \|\| flags & 2\) continue/);
  assert.match(src, /source === "ebay"\) continue/);
});
