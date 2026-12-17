import test from "node:test";
import assert from "node:assert/strict";
import { GUIDES, guidePhotos } from "../src/lib/guides";

test("guide thumbnails are real TCGplayer product photos", () => {
  for (const g of GUIDES) {
    const urls = guidePhotos(g.slug);
    assert.ok(urls.length >= 1 && urls.length <= 3, g.slug);
    for (const u of urls) assert.match(u, /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/\d+_400w\.jpg$/);
  }
});
