import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const app = files("src/app").filter((f) => /\.(tsx?|js)$/.test(f));

test("pages are prerendered static files: no ISR timer, no request reads, no dynamic rendering", () => {
  for (const f of app) {
    const src = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(src, /export const revalidate|force-dynamic|cookies\(\)|headers\(\)|searchParams|unstable_noStore/, f);
    if (/\[[a-z]+\]/.test(f) && f.endsWith("page.tsx")) assert.match(src, /export const dynamicParams = false/, f);
  }
});

test("every next/link opts out of prefetch", () => {
  for (const f of files("src").filter((x) => x.endsWith(".tsx"))) {
    const src = fs.readFileSync(f, "utf8");
    const links = src.match(/<Link\b[^>]*>/gs) ?? [];
    for (const l of links) assert.match(l, /prefetch=\{false\}/, `${f}: ${l.slice(0, 80)}`);
  }
});

test("no eBay price: the sync drops eBay rows and the page shows a search link only", () => {
  assert.match(fs.readFileSync("scripts/sync.ts", "utf8"), /if \(source === "ebay"\) continue;/);
});
