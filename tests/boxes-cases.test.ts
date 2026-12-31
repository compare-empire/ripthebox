import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Boxes and cases (owner, 2026-12-18; DECISIONS.md): the box's own case beside the box, by TCGplayer id, never an invented count.
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the case is the box's exact '<box name> Case' in the same TCGplayer set, and its box count only from its title", async () => {
  const sync = read("scripts/sync.ts");
  assert.match(sync, /p\.setId === m\.tcgSetId && p\.sealedType === "Case" && p\.name\.trim\(\)\.toLowerCase\(\) === `\$\{boxName\} case`/);
  assert.match(sync, /cases\.length === 1/);
  const { caseCount } = await import("../src/lib/sealed-rank");
  assert.equal(caseCount("Origins - Booster Display Case"), null);
  assert.equal(caseCount("Booster Box Case (6 Boxes)"), 6);
});

test("the set page shows the case price and a 'Rip a whole case' line with tagged TCGplayer and eBay links", () => {
  const page = read("src/app/[set]/page.tsx");
  assert.match(read("src/components/BoxFacts.tsx"), /A whole case today/);
  assert.match(page, /<BoxFacts [^>]*casePrice=\{casePrice\}/);
  assert.match(page, /perBox = kase\?\.boxes && casePrice/);
  assert.match(page, /Rip a whole case/);
  assert.match(page, /placement="case-tcgplayer"/);
  assert.match(page, /placement="case-ebay" paid>search eBay<\/BuyLink> <small className="muted">Ad<\/small>/);
});
