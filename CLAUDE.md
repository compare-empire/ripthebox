# Working in this repo

Rip the Box (ripthebox.com): open a virtual booster box where every pulled card carries its real TCGplayer market price, then
see the average box value against the cheapest box today. Built 2026-12-11 on TCG Release Dates' static engine
(`compare-empire/tcgreleasedates`). Read `README.md`, then `DECISIONS.md`. Trading-card side of the network.

## Rules

- **Pull rates only from a named source**: the publisher's own words, or a named community count labelled as an estimate
  (`src/content/packs.ts`, `source.kind`). A set with neither gets no pack. Never invent or "round" a rate; every slot sums
  to 1 (`tests/model.test.ts`).
- **Data only from our own public files, by TCGplayer id**: card prices from `Specifxx/tcgsinglesdb` `data/cards`, box prices
  from `Specifxx/tcgcompare` `data/public` (`scripts/sync.ts`). Never visit a store, never match by title, never a database.
  Never edit `data/` by hand.
- **Never an eBay or Amazon price** (both are tagged search rows), never a converted price, US sellers only for box prices.
- **It is a game, not gambling**: nothing to pay, nothing to win. Say market prices are before fees.
- **Static only**: `generateStaticParams` + `dynamicParams = false`, no `revalidate`, no request reads, `prefetch={false}`,
  the opener runs in the browser (`tests/cost-rules.test.ts`). No image server: share is text + link with a replay seed.
  A link's own picture (what Reddit, Discord and X draw) is a static file too, drawn once at the daily build from TCGplayer's photos
  (`src/lib/link-picture.tsx`, `tests/link-pictures.test.ts`): never drawn on request, never a cover without a real card or box.
  It goes out as a JPEG (`src/lib/jpeg.ts`), never as the PNG `next/og` writes: WhatsApp asks for under 600 KB.
- **No best-price spotlight (owner, 2026-12-30):** the price table lists every in-stock US store (TCGplayer, eBay and Amazon on top), never only the cheapest one;
  no box, button, sentence or title names ONE store as the place to buy. `tests/no-price-spotlight.test.ts`.
- Links: TCGplayer through Impact, eBay through EPN campaign 5339155912, sub id prefix `rtb-` (`src/lib/affiliate.ts`).
  At most ONE link to another Compare Empire site, in the footer.

## Guide thumbnails: a real product photo, always (owner, 2026-12-18)

"Make sure all the guides we output have an image thumbnail of an actual product or card or item ... a requirement for any guide
or blog we write in the future." A guide's index thumbnail, header picture, JSON-LD image and link preview are TCGplayer's own
photos of the boxes it is about (`guidePhotos`, `guideSharePhoto` in `src/lib/guides.ts`, hotlinked). Never a drawn text-only cover,
a generic illustration or AI art. `tests/guide-photos.test.ts`.

## Deploys are gated: never add `[deploy]` to a commit subject

Production builds only a commit whose SUBJECT carries `[deploy]` (`scripts/vercel-ignore-build.sh`). The daily data commit
(`data: daily prices [deploy]`) is the one build a day. "Push to prod" means land on `main` and ride it. `claude/*` branches
never deploy.

## Three rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". Every price table opens with
those three rows, always. A price: "View deal". None: a tagged search with "Check on TCGplayer / eBay / Amazon" and no number. Those three buttons are green, every other
store's is grey (`lib/buy-button.ts`). Never an eBay or Amazon price here. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
