// Daily: build data/sets/<slug>.json for every pack model in src/content/packs.ts from two public sources we already
// publish: card prices from Specifxx/tcgsinglesdb (data/cards: TCGplayer market prices, US cents) and sealed prices
// from Specifxx/tcgcompare (data/public: TCGplayer market + every sister site's store rows, by TCGplayer product id).
// Never by title, never an eBay price, US sellers only (prices are never converted).
//
//   SINGLES_DIR=../tcgsinglesdb TCGPRICES_DIR=../tcgcompare npx tsx scripts/sync.ts
import fs from "node:fs";
import path from "node:path";
import { PACKS } from "../src/content/packs";
import { missingPools } from "../src/lib/model";
import { caseCount } from "../src/lib/sealed-rank";
import type { CardRow, PackModel, PoolDef, SealedPrice, SetData } from "../src/lib/types";

const SINGLES = path.resolve(process.env.SINGLES_DIR || "../tcgsinglesdb", "data/cards");
const PUB = path.resolve(process.env.TCGPRICES_DIR || "../tcgcompare", "data/public");
const OUT = path.resolve("data/sets");
const today = new Date().toISOString().slice(0, 10);

const readJson = <T>(f: string): T => JSON.parse(fs.readFileSync(f, "utf8")) as T;

interface SCard { id: number; n: string; no?: string; r?: string; p?: Record<string, number> }
interface SrcProduct { id: number; name: string; image?: string | null; tcgUrl?: string | null; setId?: number; sealedType?: string | null }
interface SrcStore { key: string; name: string; base: string; market: string }
type Tuple = [string, number, number, string, string?, (number | null)?, string?];

const catalog = readJson<{ products: SrcProduct[] }>(path.join(PUB, "catalog.json"));
const PRODUCT = new Map(catalog.products.map((p) => [p.id, p]));
const STORE = new Map(readJson<SrcStore[]>(path.join(PUB, "stores.json")).map((s) => [s.key, s]));

function poolRows(m: PackModel, def: PoolDef): CardRow[] {
  const file = path.join(SINGLES, m.singles.game, "sets", `${def.set ?? m.singles.set}.json`);
  const cards = readJson<{ cards: SCard[] }>(file).cards;
  const rows: CardRow[] = [];
  for (const c of cards) {
    if (!c.r || !def.rarity.includes(c.r)) continue;
    if (def.has && !c.n.includes(def.has)) continue;
    if (def.not?.some((w) => c.n.includes(w))) continue;
    const p = c.p ?? {};
    const cents = def.printing === "any" ? Math.max(0, ...Object.values(p)) : p[def.printing];
    if (!cents || cents <= 0) continue; // no price, no place in the pool
    rows.push([c.id, c.n, c.no ?? "", cents]);
  }
  return rows.sort((a, b) => b[3] - a[3]);
}

function sealed(setId: number, id: number): SealedPrice | null {
  const prod = PRODUCT.get(id);
  if (!prod) return null;
  const file = path.join(PUB, "prices", `${setId}.json`);
  const all = fs.existsSync(file) ? readJson<Record<string, { t?: Record<string, { market?: number | null }>; o?: Tuple[] }>>(file) : {};
  const e = all[String(id)];
  const rows: { source: string; name: string; cents: number; url: string }[] = [];
  for (const [source, cents, flags, ref, printing] of e?.o ?? []) {
    if (!Number.isFinite(cents) || cents <= 0) continue;
    if (flags & 4 || !(flags & 1) || flags & 2) continue; // stale, sold out, or a pre-order: the page says "in stock"
    if (printing && printing !== "Normal") continue;
    if (source === "ebay") continue;
    if (source === "tcgplayer") {
      if (/^https:\/\/www\.tcgplayer\.com\//.test(ref)) rows.push({ source, name: "TCGplayer", cents, url: ref });
      continue;
    }
    const st = STORE.get(source);
    if (!st || st.market !== "US") continue;
    const url = /^https?:\/\//.test(ref) ? ref : `${st.base.replace(/\/+$/, "")}/products/${ref}`;
    rows.push({ source, name: st.name, cents, url });
  }
  rows.sort((a, b) => a.cents - b.cents);
  return {
    id,
    name: prod.name,
    image: prod.image ?? null,
    tcgUrl: prod.tcgUrl ?? `https://www.tcgplayer.com/product/${id}`,
    market: e?.t?.Normal?.market ?? null,
    cheapest: rows[0] ?? null,
    sellers: new Set(rows.map((r) => r.source)).size,
    stores: rows.filter((r, i) => r.source !== "tcgplayer" && rows.findIndex((x) => x.source === r.source) === i),
  };
}

fs.mkdirSync(OUT, { recursive: true });
let wrote = 0;
for (const m of PACKS) {
  const pools: Record<string, CardRow[]> = {};
  for (const [k, def] of Object.entries(m.pools)) pools[k] = poolRows(m, def);
  const box = sealed(m.tcgSetId, m.box.id);
  if (!box) { console.warn(`${m.slug}: box ${m.box.id} not in TCG Prices' catalogue, skipped`); continue; }
  const data: SetData = { slug: m.slug, checked: today, box: { ...box, packs: m.box.packs }, pack: sealed(m.tcgSetId, m.pack.id), pools };
  if (m.bundle) {
    const b = sealed(m.tcgSetId, m.bundle.id);
    data.bundle = b ? { ...b, packs: m.bundle.packs } : null;
  }
  // Boxes and cases (owner, 2026-12-18): the box's own case, by TCGplayer id from TCG Prices' catalogue: same TCGplayer set,
  // type Case, named exactly "<box name> Case" (TCGplayer's own naming; every set on 18 Dec had exactly one). None, or two, = no case.
  const boxName = PRODUCT.get(m.box.id)?.name.trim().toLowerCase();
  const cases = catalog.products.filter((p) => p.setId === m.tcgSetId && p.sealedType === "Case" && p.name.trim().toLowerCase() === `${boxName} case`);
  if (cases.length === 1) {
    const c = sealed(m.tcgSetId, cases[0].id);
    if (c && (c.cheapest || c.market)) data.case = { ...c, boxes: caseCount(c.name) };
  }
  const miss = missingPools(m, data);
  if (miss.length) { console.warn(`${m.slug}: no priced cards in ${miss.join(", ")}, skipped`); continue; }
  fs.writeFileSync(path.join(OUT, `${m.slug}.json`), JSON.stringify(data) + "\n");
  wrote++;
  console.log(`${m.slug}: ${Object.entries(pools).map(([k, v]) => `${k}=${v.length}`).join(" ")} box=${box.market}`);
}
if (!wrote) { console.error("sync: no set written"); process.exit(1); }
