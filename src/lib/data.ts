// Reads the committed data/sets/*.json at build. Pages are prerendered; nothing here runs on a visit.
import fs from "node:fs";
import path from "node:path";
import { PACKS } from "@/content/packs";
import { missingPools, packEv } from "./model";
import type { PackModel, SetData } from "./types";

const DIR = path.join(process.cwd(), "data", "sets");

export interface LiveSet { m: PackModel; d: SetData; ev: number }

let cache: LiveSet[] | null = null;
export function liveSets(): LiveSet[] {
  if (cache) return cache;
  const out: LiveSet[] = [];
  for (const m of PACKS) {
    const f = path.join(DIR, `${m.slug}.json`);
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, "utf8")) as SetData;
    if (missingPools(m, d).length) continue;
    out.push({ m, d, ev: packEv(m, d) });
  }
  cache = out.sort((a, b) => b.m.released.localeCompare(a.m.released));
  return cache;
}

export function setBySlug(slug: string): LiveSet | undefined {
  return liveSets().find((s) => s.m.slug === slug);
}

/** What a box costs today: the cheapest in-stock US seller, else TCGplayer's market price. */
export function boxPrice(s: LiveSet): number | null {
  return s.d.box.cheapest?.cents ?? s.d.box.market;
}

export function checkedDate(): string {
  return liveSets().map((s) => s.d.checked).sort().pop() ?? "";
}
