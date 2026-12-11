# Rip the Box

Open a virtual booster box with real card prices, then see if the real box is worth buying. ripthebox.com.

- `src/content/packs.ts`: pack layouts and pull rates, each with its source.
- `scripts/sync.ts`: daily, builds `data/sets/<slug>.json` from TCG Singles DB card prices and TCG Prices box prices.
- `src/lib/model.ts`: expected value, the seeded opener, and how often a box beats its price.
- `src/app/[set]/page.tsx`: the opener, "is it worth it", where to buy, chase cards, pull-rate table.

```
SINGLES_DIR=../tcgsinglesdb TCGPRICES_DIR=../tcgcompare npx tsx scripts/sync.ts
npm run build
```
