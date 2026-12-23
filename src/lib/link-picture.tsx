// The picture Reddit, Discord, X and iMessage draw for a link to this site (DECISIONS.md, 2026-12-22). Every one is drawn once, at
// the daily build, from the same files as the pages (generateStaticParams, no request reads): a static file, never an image server.
// It shows the real thing: a set's box in front of its two dearest cards, TCGplayer's own photos.
import React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { boxPrice, liveSets, type LiveSet } from "./data";
import { cardImageLg, longDate, usd0 } from "./format";
import { asJpeg } from "./jpeg";
import { lookOf } from "./look";
import { BULK_CENTS, packEv } from "./model";

export const PICTURE = { width: 1200, height: 630 };

// globals.css: --bg, --ink, --mut, --acc, --acc2, --up.
const BG = "#10141f";
const INK = "#eef2fa";
const MUTED = "#9aa6bf";
const ACCENT = "#ff7a1a";
const ACCENT_SOFT = "#ffa35c";
const UP = "#2fbf71";

const font = (file: string): ArrayBuffer => {
  const b = readFileSync(join(process.cwd(), "assets", "fonts", file));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};

/** A TCGplayer photo as a data URL, or null: a photo that cannot be read is left out, never a broken picture. */
export async function photo(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  for (let go = 0; go < 2; go++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      const type = (r.headers.get("content-type") ?? "").split(";")[0];
      if (r.ok && /^image\/(jpeg|png)$/.test(type)) return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
      return null;
    } catch {
      // Once more: a slow answer, not a missing photo.
    }
  }
  return null;
}

export function draw(element: React.ReactElement): Promise<Response> {
  return asJpeg(
    new ImageResponse(element, {
      ...PICTURE,
      fonts: [
        { name: "Geist", data: font("Geist-SemiBold.woff"), weight: 600, style: "normal" },
        { name: "Geist", data: font("Geist-ExtraBold.woff"), weight: 800, style: "normal" },
      ],
      // Lower case on purpose: it replaces next/og's own year-long "cache-control". The file changes with each day's release.
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
    }),
  );
}

/** The header's mark and name. */
const Brand = () => (
  <div style={{ display: "flex", alignItems: "center" }}>
    <div style={{ width: 30, height: 41, borderRadius: 5, background: `linear-gradient(135deg, ${ACCENT}, #ffd2a8 55%, ${ACCENT})`, transform: "rotate(-8deg)" }} />
    <div style={{ display: "flex", marginLeft: 16, fontSize: 32, fontWeight: 800, color: INK, letterSpacing: -0.6 }}>Rip the Box</div>
  </div>
);

/** The set's own wrapper colour, half way to the site's ground: a corner of light behind the box, never a red page. */
const dim = (color: string) => {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  if (!/^#[0-9a-f]{6}$/i.test(color)) return "#24304d";
  const ground = rgb(BG);
  return `rgb(${rgb(color).map((v, i) => Math.round((v + ground[i]) / 2)).join(",")})`;
};

const Ground = ({ glow, children }: { glow: string; children: React.ReactNode }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: `linear-gradient(115deg, ${BG} 0%, ${BG} 44%, ${glow} 118%)`, fontFamily: "Geist", color: INK }}>
    {children}
  </div>
);

/** The words' column: the brand on top, what the page is in the middle, the address at the foot. */
const Words = ({ foot, children }: { foot: string; children: React.ReactNode }) => (
  <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, height: 630, padding: "52px 0 46px 60px" }}>
    <Brand />
    <div style={{ display: "flex", flexDirection: "column" }}>{children}</div>
    <div style={{ display: "flex", fontSize: 24, fontWeight: 600, color: MUTED }}>{foot}</div>
  </div>
);

const LINE: React.CSSProperties = { display: "flex", marginTop: 20, width: 470, fontSize: 33, fontWeight: 600, color: "#d6deec", lineHeight: 1.24 };

const RATIO = 88 / 63;
const SHADOW = "0 16px 34px rgba(0,0,0,0.55)";
const at = (left: number, top: number, turn = 0): React.CSSProperties => ({ position: "absolute", left, top, boxShadow: SHADOW, ...(turn ? { transform: `rotate(${turn}deg)` } : {}) });

const Card = ({ src, w, style }: { src: string; w: number; style: React.CSSProperties }) => (
  <img src={src} alt="" aria-hidden="true" width={w} height={Math.round(w * RATIO)} style={{ borderRadius: Math.round(w * 0.05), ...style }} />
);

// "Phantasmal" at 82 is 478 pixels wide; the cards start at 580.
const titleSize = (s: string) => {
  const word = Math.max(...s.split(/\s+/).map((w) => w.length));
  return word <= 8 ? 96 : word <= 10 ? 82 : 70;
};

/** Cards printed on their side (Riftbound's battlefields): TCGplayer photographs them upright, so the art would lie down. */
export const SIDEWAYS = new Set([722900]); // Packed Amphitheater (Ultimate), Radiance

/** The dearest cards a set's packs can hold, as TCGplayer photographs them. */
export function bestCards(s: LiveSet, n: number): number[] {
  const price = new Map<number, number>();
  for (const rows of Object.values(s.d.pools)) for (const [id, , , cents] of rows) if (!SIDEWAYS.has(id)) price.set(id, Math.max(price.get(id) ?? 0, cents));
  return [...price].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n).map(([id]) => id);
}

const Fact = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div style={{ display: "flex", flexDirection: "column", marginRight: 44 }}>
    <div style={{ display: "flex", fontSize: 23, fontWeight: 600, color: MUTED }}>{label}</div>
    <div style={{ display: "flex", marginTop: 2, fontSize: 46, fontWeight: 800, color, letterSpacing: -1.2 }}>{value}</div>
  </div>
);

/** One set: its box in front of its two dearest cards, and what the page answers, in the words of the home page's set cards. */
export async function setPicture(s: LiveSet): Promise<Response> {
  const { m, d } = s;
  const [one, two, box] = await Promise.all([...bestCards(s, 2).map((id) => photo(cardImageLg(id))), photo(cardImageLg(d.box.id))]);
  const unit = m.box.name.includes("Bundle") ? "bundle" : "box";
  const price = boxPrice(s);
  const ev = packEv(m, d, BULK_CENTS) * m.box.packs;
  const size = titleSize(m.set);
  return draw(
    <Ground glow={dim(lookOf(m)[0])}>
      <Words foot="Open a virtual one, free, at ripthebox.com">
        <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color: MUTED }}>{`${m.game} booster ${unit}`}</div>
        <div style={{ display: "flex", marginTop: 4, fontSize: size, fontWeight: 800, letterSpacing: -size * 0.038, lineHeight: 1.02 }}>{m.set}</div>
        {price != null && (
          <div style={{ display: "flex", marginTop: 26 }}>
            <Fact label={`Real ${unit}`} value={usd0(price)} color={INK} />
            <Fact label="Average pulls, $1+" value={usd0(ev)} color={ev >= price ? UP : ACCENT_SOFT} />
          </div>
        )}
        {price != null && <div style={{ display: "flex", marginTop: 8, fontSize: 21, fontWeight: 600, color: MUTED }}>{longDate(d.checked)}</div>}
      </Words>
      {one && <Card src={one} w={266} style={at(578, 62, -7)} />}
      {two && <Card src={two} w={266} style={at(884, 62, 7)} />}
      {box && (
        <div style={{ ...at(686, 214), display: "flex", alignItems: "center", justifyContent: "center", width: 352, height: 352, borderRadius: 22, background: "#ffffff" }}>
          <img src={box} alt="" aria-hidden="true" width={320} height={320} style={{ objectFit: "contain" }} />
        </div>
      )}
    </Ground>,
  );
}

/** The home page's, and every page's without its own: the dearest card of the newest set of each game, fanned. */
export async function homePicture(): Promise<Response> {
  const newest = liveSets();
  const first = newest.filter((s, i) => newest.findIndex((x) => x.m.game === s.m.game) === i);
  const picks = [...first, ...newest.filter((s) => !first.includes(s))].slice(0, 5).map((s) => bestCards(s, 1)[0]);
  const arts = (await Promise.all(picks.map((id) => photo(cardImageLg(id))))).filter((a): a is string => !!a);
  // Back to front, the first game's card in the middle and on top. A list, not a fragment: satori lays a fragment out as a box.
  const place = [
    { w: 262, style: at(733, 118) },
    { w: 226, style: at(640, 146, -8) },
    { w: 226, style: at(862, 146, 8) },
    { w: 204, style: at(568, 196, -16) },
    { w: 204, style: at(956, 196, 16) },
  ];
  const cards = arts.map((src, i) => ({ src, ...place[i] })).reverse();
  return draw(
    <Ground glow="#3a2417">
      <Words foot="ripthebox.com">
        <div style={{ display: "flex", width: 480, fontSize: 96, fontWeight: 800, letterSpacing: -3.6, lineHeight: 1 }}>Rip a box for free</div>
        <div style={LINE}>Every card at its real price. Then see if the real box is worth buying.</div>
      </Words>
      {cards.map((c) => (
        <Card key={String(c.style.left)} {...c} />
      ))}
    </Ground>,
  );
}

/** A sealed pack as the opener draws it (globals.css `.mini`). */
const Pack = ({ s, w, style }: { s: LiveSet; w: number; style: React.CSSProperties }) => {
  const [a, b] = lookOf(s.m);
  const word = Math.max(6, ...s.m.set.split(/\s+/).map((x) => x.length));
  const crimp = { position: "absolute" as const, left: 0, width: w, height: Math.round(w * 0.115), background: "rgba(255,255,255,0.28)" };
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: w, height: Math.round((w * 5) / 3), borderRadius: 10, overflow: "hidden", background: `linear-gradient(155deg, ${a} 0%, ${a} 55%, ${b} 100%)`, ...style }}>
      <div style={{ ...crimp, top: 0 }} />
      <div style={{ ...crimp, bottom: 0 }} />
      <div style={{ display: "flex", justifyContent: "center", width: w - 16, textAlign: "center", fontSize: Math.min(w * 0.17, (w * 1.2) / word), fontWeight: 800, lineHeight: 1.08, color: "#ffffff" }}>{s.m.set.toUpperCase()}</div>
    </div>
  );
};

/** The daily pack: three sealed packs of one set, as they lie on the table, and the kind of card one can hold. */
export async function dailyPicture(): Promise<Response> {
  const s = liveSets()[0];
  const hit = await photo(cardImageLg(bestCards(s, 1)[0]));
  return draw(
    <Ground glow={dim(lookOf(s.m)[0])}>
      <Words foot="ripthebox.com/daily">
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, letterSpacing: -3.4, lineHeight: 1.02 }}>Daily pack</div>
        <div style={LINE}>Three sealed packs, the same three for everyone. Pick one. A new set every day, free.</div>
      </Words>
      {hit && <Card src={hit} w={226} style={at(784, 44, 5)} />}
      {[0, 1, 2].map((i) => (
        <Pack key={i} s={s} w={188} style={at(574 + i * 204, i === 1 ? 244 : 216, i === 0 ? -4 : i === 2 ? 4 : 0)} />
      ))}
    </Ground>,
  );
}
