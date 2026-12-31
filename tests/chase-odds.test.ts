import test from "node:test";
import assert from "node:assert/strict";
import { chaseRows } from "../src/lib/guides";
import { chaseFaq } from "../src/app/guides/[slug]/ChaseOdds";

test("each 2026 set's dearest card has odds that add up", () => {
  const rows = chaseRows();
  assert.ok(rows.length >= 5);
  for (const r of rows) {
    assert.ok(r.s.m.released.startsWith("2026"), r.s.m.slug);
    const dearest = Math.max(...Object.values(r.s.d.pools).flat().map((c) => c[3]));
    assert.equal(r.card[3], dearest, `${r.s.m.slug}: the dearest card`);
    assert.ok(r.pack > 0 && r.pack < 1 && r.box > r.pack && r.box < 1, r.s.m.slug);
    // Even chance: that many packs reach one half, one fewer does not.
    assert.ok(1 - (1 - r.pack) ** r.evenPacks >= 0.5 && 1 - (1 - r.pack) ** (r.evenPacks - 1) < 0.5, r.s.m.slug);
  }
});

test("the answers name real numbers, never a blank one", () => {
  for (const f of chaseFaq()) assert.doesNotMatch(f.a, /NaN|undefined|Infinity|\$0/, f.q);
});
