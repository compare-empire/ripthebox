import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as readFile } from "node:fs";
import { GUIDES, guidePhotos } from "../src/lib/guides";

test("guide thumbnails are real TCGplayer product photos", () => {
  for (const g of GUIDES) {
    const urls = guidePhotos(g.slug);
    assert.ok(urls.length >= 1 && urls.length <= 3, g.slug);
    for (const u of urls) assert.match(u, /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/\d+_400w\.jpg$/);
  }
});

// Owner, 2026-12-18: a real product photo on every guide, its link preview and header too, never a drawn cover.
test("each guide's link preview is its first box photo at 1000px; no drawn covers remain", async () => {
  const { guideSharePhoto } = await import("../src/lib/guides");
  const { readFileSync, existsSync } = await import("node:fs");
  for (const g of GUIDES) assert.match(guideSharePhoto(g.slug) ?? "", /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/\d+_in_1000x1000\.jpg$/, g.slug);
  const page = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /const photo = guideSharePhoto\(g\.slug\)/);
  assert.doesNotMatch(page + readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8"), /g\.cover/);
  assert.equal(existsSync(new URL("../public/guides", import.meta.url)), false);
});

// Owner, 2026-12-20: guides are the biggest visitor lever; the home page shows them right after the first game's boxes.
test("the home page shows the guides with their box photos after the first game", () => {
  const home = readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(home, /gi === 0 && \(/);
  assert.match(home, /guidePhotos\(gd\.slug\)/);
});
