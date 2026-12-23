import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { decode } from "jpeg-js";
import { createElement } from "react";
import { liveSets } from "../src/lib/data";
import { bestCards, draw, PICTURE, SIDEWAYS } from "../src/lib/link-picture";

// The picture a link shows on Reddit, Discord and X (DECISIONS.md, 2026-12-22): static files drawn at the daily build.
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const pictures = files("src/app").filter((f) => /opengraph-image\.tsx$/.test(f));

test("the home page, every set and the daily pack have a link picture, drawn at the build and never on request", () => {
  assert.deepEqual(pictures.map((f) => f.split(path.sep).join("/")).sort(), ["src/app/[set]/opengraph-image.tsx", "src/app/daily/opengraph-image.tsx", "src/app/opengraph-image.tsx"]);
  for (const f of pictures) {
    const src = fs.readFileSync(f, "utf8");
    assert.match(src, /export const contentType = "image\/jpeg"/, f);
    assert.match(src, /export const alt = "/, f);
    assert.doesNotMatch(src, /revalidate|dynamic = |runtime = /, f);
    if (/\[/.test(f)) {
      assert.match(src, /export const dynamicParams = false/, f);
      assert.match(src, /export function generateStaticParams\(\)/, f);
    }
  }
});

test("no page or component carries the picture drawing", () => {
  for (const f of files("src").filter((x) => /\.tsx?$/.test(x) && !/opengraph-image\.tsx$/.test(x))) assert.doesNotMatch(fs.readFileSync(f, "utf8"), /from "[^"]*link-picture"/, f);
});

test("a page that writes its own share tags names a picture, or it would show none", () => {
  for (const f of files("src/app").filter((x) => x.endsWith("page.tsx"))) {
    const own = fs.existsSync(path.join(path.dirname(f), "opengraph-image.tsx"));
    const tags = fs.readFileSync(f, "utf8").split("openGraph: {").slice(1);
    for (const t of tags) assert.ok(own || /images: /.test(t.split("\n  }")[0]), f);
  }
});

test("a set's picture shows its dearest cards, never one printed on its side", () => {
  for (const s of liveSets()) {
    const two = bestCards(s, 2);
    assert.equal(new Set(two).size, 2, s.m.slug);
    const rows = Object.values(s.d.pools).flat();
    const price = (id: number) => Math.max(...rows.filter((r) => r[0] === id).map((r) => r[3]));
    const upright = rows.filter((r) => !SIDEWAYS.has(r[0]) && !two.includes(r[0]));
    assert.ok(price(two[0]) >= price(two[1]) && upright.every((r) => r[3] <= price(two[1])), s.m.slug);
    assert.ok(two.every((id) => !SIDEWAYS.has(id)), s.m.slug);
  }
});

test("a picture goes out as a JPEG, in the colours it was drawn in", async () => {
  const half = (background: string) => createElement("div", { style: { display: "flex", width: 600, height: 630, background } });
  const res = await draw(createElement("div", { style: { display: "flex", width: "100%", height: "100%" } }, half("#ff7a1a"), half("#10141f")));
  assert.equal(res.headers.get("content-type"), "image/jpeg");
  const got = decode(Buffer.from(await res.arrayBuffer()), { useTArray: true });
  assert.deepEqual([got.width, got.height], [PICTURE.width, PICTURE.height]);
  const at = (x: number) => [...got.data.subarray((300 * 1200 + x) * 4, (300 * 1200 + x) * 4 + 3)];
  for (const [x, want] of [[200, [255, 122, 26]], [1000, [16, 20, 31]]] as const) assert.ok(at(x).every((v, i) => Math.abs(v - want[i]) <= 3), `${x}: ${at(x)}`);
});

test("the words are drawn in the site's own typeface", () => {
  for (const f of ["Geist-SemiBold.woff", "Geist-ExtraBold.woff", "Geist-OFL.txt"]) assert.ok(fs.statSync(path.join("assets", "fonts", f)).size > 1000, f);
});
