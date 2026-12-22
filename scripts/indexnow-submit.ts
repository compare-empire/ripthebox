// Tells IndexNow (Bing, Yandex, Seznam, Naver) about the live sitemap's pages: new ones the day they appear, the rest about weekly
// (src/lib/indexnow.ts). Run daily by .github/workflows/indexnow.yml, after the daily release. The run FAILS when the key file is not
// live or the ping is refused, so a ping that stopped working is an email, not a green run.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { INDEXNOW_KEY, pickUrls, type Sent } from "../src/lib/indexnow";
import { SITE } from "../src/lib/site";

const STATE = ".indexnow-state.json";
const keyLocation = `${SITE.url}/indexnow.txt`;

const text = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
};

async function main() {
  if ((await text(keyLocation)).trim() !== INDEXNOW_KEY) throw new Error(`${keyLocation} serves another key`);
  const urls = [...(await text(`${SITE.url}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urls.length) throw new Error("the sitemap lists no page");
  const sent: Sent = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const urlList = pickUrls(urls, sent, today);
  if (urlList.length) {
    const body = JSON.stringify({ host: new URL(SITE.url).host, key: INDEXNOW_KEY, keyLocation, urlList });
    const post = () => fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body });
    let r = await post();
    // The first ping for a host is refused while the engine fetches the key file.
    for (let i = 0; r.status === 403 && i < 3; i++) {
      await new Promise((ok) => setTimeout(ok, 60_000));
      r = await post();
    }
    if (!r.ok) throw new Error(`IndexNow answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
  const day = (u: string) => (urlList.includes(u) ? today : sent[u]);
  writeFileSync(STATE, JSON.stringify(Object.fromEntries(urls.map((u) => [u, day(u)]))));
  console.log(`IndexNow: sent ${urlList.length} of ${urls.length} pages.`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
