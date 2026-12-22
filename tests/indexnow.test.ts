// IndexNow (src/lib/indexnow.ts): what a daily ping sends, and that the site serves the key the ping names.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GET } from "../src/app/indexnow.txt/route";
import { INDEXNOW_KEY, pickUrls } from "../src/lib/indexnow";

test("a new page goes the day it appears, the rest again after a week", () => {
  const sent = { "/a": "2026-12-20", "/b": "2026-12-15", "/c": "2026-12-14" };
  assert.deepEqual(pickUrls(["/a", "/b", "/c", "/new"], sent, "2026-12-22"), ["/new", "/b", "/c"]);
  assert.deepEqual(pickUrls(["/a"], sent, "2026-12-22"), [], "nothing to say, no ping");
});

test("the key file serves the key, and the ping runs daily after the release", async () => {
  assert.match(INDEXNOW_KEY, /^[a-z0-9]{32}$/);
  assert.equal(await GET().text(), INDEXNOW_KEY);
  assert.match(fs.readFileSync("scripts/indexnow-submit.ts", "utf8"), /\/indexnow\.txt`/);
  assert.match(fs.readFileSync(".github/workflows/indexnow.yml", "utf8"), /cron: "\d+ [01] \* \* \*"/);
});
