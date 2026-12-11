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
