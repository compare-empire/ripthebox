# Decisions

## 2026-12-11: Why this site exists

The owner asked for "the next viral website" (10 Dec). TCG Release Dates had just put 193 of 209 pages into Google in six
days with a small static build, so this site copies that build and adds the one thing none of our sites has: a reason to
share. A visitor rips a virtual box, every card carries its real price, and the end screen compares the total with the
cheapest real box, with buy links for the box and the chase cards. Each set page also answers "is the box worth it" for Google.
The owner picked it on a decision card and chose the domain ripthebox.com (US$11.90 on Vercel, auto-renew off).

- First sets: Riftbound Origins (Riot's own published rates) and Pokémon 30th Celebration (community estimate from 4,063
  streamed packs, labelled). Where a publisher leaves a rate out (Riftbound's foil-slot upgrades) we leave the upgrade out and
  say so, which makes the box value slightly low rather than invented.
- Static and cheap on purpose: the site cut on 9 Dec (Motor, SportsCardCompare, Figure) cost more than it earned.
- Reads: two weeks after launch (rips per visitor, shares, buy clickers per 100, cost). Kill if under A$10 earned in the first
  four weeks.

## 2026-12-11: public repository, first release by hand

Vercel blocks a deployment whose commit author is not a team member on a private repository, so the bot's daily
`data: daily prices [deploy]` commit was blocked. The owner made the repository public (card, 11 Dec), as TCG Release Dates
is, and asked for the first release now rather than at the next daily commit. A blocked deployment cannot be redeployed,
so this entry's merge carries the one `[deploy]` marker, on the owner's word. Nothing private lives here.

## 2026-12-11: review fixes (independent test of the launch)

- **A shared rip replays in TCGplayer id order.** The set file lists each pool dearest first and the opener picks a card by
  its place in the pool, so a day's price moves would have made yesterday's `?r=` link replay other cards. `liveSets()` now
  puts every pool in id order (`stablePool`). The prices on a replay are still today's, so its total can drift; a card that
  gains or loses its price still shifts the pool.
- **The box price is in stock only.** `scripts/sync.ts` took any row with the in-stock OR the pre-order bit; the page says
  "in stock", so a pre-order row no longer counts.
- **Price table order**: TCGplayer, the eBay search (Ad), then the cheapest store, as on every Compare Empire price table
  (owner, 3 and 5 Dec). The "cheapest box today" figure is unchanged.
- Wording: a bundle is called a bundle in the verdict and its buy button; "a Origins" is gone; the page says the showcase
  cards take a common's place (Riot does not name the slot). The home page has its canonical.

## 2026-12-11: the pack opening rebuilt, bulk counted at nothing, 13 sets

Owner: "it should feel like you're opening a pack ... turn it on or off ... a quick open ... edge the cards ... as many more
products". The opener is now a three.js foil pack you tear open by swiping across its top (our own two-colour design drawn
on a canvas, never publisher art; a flat CSS pack when WebGL is missing), then a hand of cards you flick away, drag down to
edge the next one and tilt for the holo foil. Hits are held to the back of the hand, as in a real pack. Three switches,
kept in localStorage: Animations (off by default under prefers-reduced-motion), Quick open, Sound (WebAudio, synthesised,
no files). three.js loads only when a pack is opened.

The headline value now counts only cards worth $1 or more (`BULK_CENTS`): bulk at full market value made "the average box
pulls $212" a claim no one could cash. The market total with bulk is still shown beside it.

New sets, each rate from a named source (`src/content/packs.ts`): Pokémon Mega Evolution, Phantasmal Flames, Perfect Order,
Chaos Rising and Pitch Black (TCGplayer Authentication Center counts, listed by UltraBall), Delta Reign (TCGTalk, 252
packs); Riftbound Radiance (TCGTalk + Riot's Ultimate rate), Unleashed and Vendetta (TCGTalk); Lorcana Hyperia City (The
Deck Box, 1,056 packs); Magic The Hobbit (Wizards' own rates). The Pokémon sets can also be opened as a Booster Bundle
(6 packs, `bundle`), with its own price and buy link; a shared bundle rip carries `&b=1`. Left out on purpose: Magic
Reality Fracture (its echoed pairs need a model of their own) and One Piece (no English count we trust).

## 2026-12-11: review of the rebuild (Fable)

Pass. Rates re-read at their sources (UltraBall, TCGTalk, Nerd Snack, Wizards), every slot sums to 1, the 13 set files
rebuilt from tcgsinglesdb and tcgcompare match the committed ones card for card. One bug fixed: after the last card of a
pack was flicked, the pack was counted both in the box so far and as the pack in hand for a quarter of a second, so "Your
pulls" jumped to double and rolled back; "Show all cards" pressed in that moment would have added the pack twice.

## 2026-12-12: backup schedules for the daily prices; the pack canvas is kept for the visit

- **The daily job has two backup schedules** (01:41 and 05:41 UTC). GitHub never started the first scheduled 23:41 UTC run
  (11 Dec), so the rebuild sat unreleased until the owner saw "only 2 boxes" and the job was run by hand. A backup run does
  nothing when a `data: daily prices` commit landed in the last 20 hours, so it is still one build a day.
- **The WebGL pack is mounted once and hidden between packs** (`PackStage` `pack` / `show`, `PackGL.reset`). Measured on the
  live site in Chrome: taking the WebGL canvas out of the page froze the tab for about 270 ms exactly as the cards were
  revealed, every pack (no freeze with the flat pack; not image decoding, not the GL deletes). A bonus: the second pack no
  longer pays the 150-200 ms it takes to build the scene.
- **Sound starts on the tap that opens a pack** (`sfx.prime`), not on the first crackle: starting the audio there froze the
  first tear for about 270 ms.

## 2026-12-13: the reveal stutter was the render loop stopping, not the canvas leaving

Checked on the live site after the 12 Dec release. The first-tear freeze is gone (sound starts on the open tap). The
freeze as the cards appear was NOT fixed by keeping the canvas: it is still there with the canvas hidden, and with it left
visible. Holding the pack's `requestAnimationFrame` loop by hand reproduces it exactly (one gap of about 267 ms, every
time; a bare WebGL canvas that stops does not), so the cause is our three.js loop going quiet, whatever happens to the
canvas. The loop now runs on through the card reveal (`PackStage` `live`; the pack has dropped out of view) and stops 1.6
seconds after the opened pack is laid out, when nothing on the page is moving. The 12 Dec entry's explanation ("taking the
canvas out of the page") was wrong; keeping one canvas for the visit stays, because the second pack opens without building
the scene again.

## 2026-12-16: the takeover pop-up

Owner, 16 Dec: "All sites should have popups", by the programmes each site has (here TCGplayer and eBay), "deploy these urgently".
The shared kit (`lib/takeover-kit.ts`, `components/TakeoverKit.tsx`, the same files on every Compare Empire site; DexCompare's
11-16 Dec rules: every page, 5 s close lock, once more 45 s after a close, at most 12 a visit, never while typing, never Amazon)
through `components/SiteTakeover.tsx`, 16 Dec to 16 Jan 2027. No Tailwind here, so the kit's classes are `app/takeover-kit.css`,
scoped to `[data-tko-scope]`. Products from the static `/takeover.json` (every live set's box and pack); each browser gets TCGplayer
(market price US$, sub id `rtb-<market>-takeover-tcg`) or eBay (a tagged search, `rtb-<market>-takeover-ebay`), 50/50. Still a game,
not gambling: the pop-up sells nothing of ours. Off: `SITE_TAKEOVER_ON = false`.

## 2026-12-18: The case beside the box (owner: "boxes and cases everywhere")

Owner, 2026-12-18: "yes we need boxes and cases everywhere please" (plan `/mnt/project-files/strategy/boxes-cases-plan-2026-12-18.md`, W8).
Each set page shows "A whole case today" next to the cheapest box and a "Rip a whole case" line (TCGplayer through Impact, a tagged eBay
search labelled Ad). The case is found in TCG Prices' catalogue by TCGplayer id: same TCGplayer set, type Case, named exactly
"<box name> Case" (TCGplayer's own naming; all 13 sets had exactly one on 18 Dec); none or two means no case. Its price follows the
box's rules (cheapest in-stock US seller, else TCGplayer market, never eBay). A per-box figure shows only when the case's own title
states how many boxes it holds (`src/lib/sealed-rank.ts` `caseCount`, a byte copy of the network's shared file); no count is ever guessed.

## 2026-12-18 — The takeover is TCGplayer only

Owner, 18 Dec: "TCG player is our biggest lever … the pop-up ads should be more focused around TCG player." The takeover kit's arms
were TCGplayer and eBay 50/50 (plus the holdout) from 16 Dec. Takeover tags 12-18 Dec across the network: TCGplayer tiles A$191.56 from
14 orders against eBay tiles A$29.98 from 4; tile clicks per browser shown 16-18 Dec, Rift 3.5% against 1.4% and OP 3.2% against 2.6%.
`SiteTakeover.tsx` now offers TCGplayer only. The holdout stays, so the pop-up's net effect stays readable; a browser that kept "ebay"
is dealt again (`kitArm`). No Amazon, the Ad tag, the close lock and the window are unchanged.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## Guides on the home page (owner, 2026-12-20)

Bill: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites putting it on the homepage." The home page
had no guides. Both guides now show as photo cards (their TCGplayer box photos, `guidePhotos`) right after the first game's boxes.

## 2026-12-22: Bing is told when a page changes (IndexNow)

Bing's index also answers Yahoo, DuckDuckGo and Copilot. This site was the only one, with TCG Release Dates, that never pinged it, so Bing found new
pages in its own time.

- `.github/workflows/indexnow.yml`, daily after the release: every page of the live sitemap that was never sent, and the rest about once
  a week. Bing asks for changes, not the whole sitemap every day (DexCompare, 2026-11-08).
- The key is public by design (`/indexnow.txt`). A refused ping fails the run, which emails the owner. `tests/indexnow.test.ts`.

## 2026-12-22: a daily pack, and a phone pass (owner: "our new sites we need opus to show some love to as well")

The site had nothing to come back for: a visitor ripped a box once and left. `/daily` is the reason to return.

- **Daily pack** (`src/lib/daily.ts`, `components/Daily.tsx`): one set a day, three sealed packs, the same three for everyone; pick one,
  open it, see what the other two held. The day is the visitor's own calendar day, the packs come from the day's number, sets take turns.
- Streak and binder (cards worth $1 or more) live in the visitor's own browser (`rtb:daily`), never sent anywhere. No account, no
  function: the browser reads one static file, `/packs/<set>.json`. Still a game: nothing to pay, nothing to win.
- Opened with the same `Opener`, given one `fixed` pack. Events: `rip` kind `daily`, `daily_done`, `share` set `daily`.
- **Phones:** a set is one row, not one screen; set pages no longer scroll sideways (the pull-rate table was 66px too wide); the guide
  tables show every column; pack titles are sized by their longest word, so "CELEBRATION" is never cut; the header is one line.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: A link shows the box and its cards

Reddit, Discord, X and iMessage draw a picture beside a link. Ours had none on the home page, a set or the daily pack: a grey box, or
nothing. The posts that brought the most real visitors this autumn were lists and galleries with pictures, so every page has one now.

- `src/lib/link-picture.tsx`: a set shows its box in front of its two dearest cards, with today's box price and what an average box
  pulls, dated; the home page fans the dearest card of the newest sets; `/daily` shows three sealed packs. TCGplayer's own photos only.
- **Drawn once, at the daily build** (`opengraph-image.tsx` with `generateStaticParams` and `dynamicParams = false`): static files, no
  image server, nothing drawn on request (owner, 14 October: share images are fixed, or held a day or more).
- A photo that does not answer is left out, never a broken picture. A card printed on its side (`SIDEWAYS`) is passed over for the
  next dearest: TCGplayer photographs it upright, so its art lies down.
- Guides keep their own box photo. All 15 pictures were drawn with the real photos and looked at before this shipped.
- `tests/link-pictures.test.ts`.

## 2026-12-23: Link pictures are JPEGs, light enough for WhatsApp

WhatsApp asks for link pictures "under 600KB in size" and says a link may otherwise be "not previewed"
(https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/). Fourteen of our sixteen weighed 599 to 700 KB, because
`next/og` writes PNG and nothing else, and card art makes a heavy PNG.

- `draw` (`src/lib/link-picture.tsx`) turns the drawing into a JPEG of quality 88 (`src/lib/jpeg.ts`, the same file as RiftCompare's; `jpeg-js` is all
  JavaScript, so there is no binary to pack). A trial build on GitHub's runner drew all fifteen with the real photos: 130 to 199 KB, each looked at.
- Still static files, drawn once at the daily build. A drawing that fails still fails the build, so a release never carries a missing picture.
- `tests/link-pictures.test.ts`: every route states `image/jpeg`, and a drawing read back has the drawn colours.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down

Owner: "for premium, we want something that people actually want and will actually pay for", plans laid out on one page, a drop-down
with every feature on computers and phones, on every site. The same plans, prices and tools as the sister sites (`lib/plans.ts`):
Silver is the old Premium at the old price, Gold adds nine price tools, Diamond adds two reports for shops.

- **Plans** on `/premium` (`components/plans/`), `/account` is only the account now. Checkout, billing and passes stay the shared
  service's. Current members keep what they pay for. Every price on the site stays free.
- **Tools** at `/premium/<tool>`: static, noindex, the first rows free. `scripts/gold.ts` reads TCG Prices' public files (US stores, by TCGplayer id) for the sets we open
  and folds the day into `data/gold/store-history.json` (seeded with TCG Prices' own 40 days), then writes `public/gold/`. Only
  independent stores' in-stock prices: TCGplayer, eBay and Amazon may not feed a paid tool, and a pre-order is not stock.
- **The daily job never waits for them** (continue-on-error), but its last step fails the run when they are over two days old.
- No price alerts or watch list are claimed: this site has none. `tests/gold.test.ts`.

## 2026-12-25: One full-screen hero, scroll motion and a burst of holo foil

Owner, 25 Dec: the hero should be "just one massive screen, and it filled up the entire screen", with "more scroll animations", graphics
instead of one flat colour, and never a red block. The home page now opens on the same headline and answer line over a burst of foil colours, then the newest box of each
game (five in all) with the real box's price, fanned in 3D and opening as you scroll, and a bar with every game. The daily pack card sits
right under it, and a button in the hero opens it. Boxes, guides and every heading are unchanged.

All of the look is one block at the end of `globals.css` (`show:start` to `show:end`): delete it and the hero's markup to undo. Motion is
CSS scroll timelines only: transforms, nothing fades in or hides, no script, and all of it is off for reduced motion.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  RiftCompare's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- The header was already one row on a phone; only the button changes here.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-29 · Chase card odds guide, and scroll-driven blocks

Bill, 29 Dec: new-year guides on every site, with scroll animations. `/guides/chase-card-odds-2026-sets` answers one question the box pages
don't: for each 2026 set, the odds of its dearest card and what an even chance costs in boxes against the single. All worked out at build
from the pack models and today's prices (`chaseRows`, `tests/chase-odds.test.ts`); no figure is typed in.

- `src/lib/story.ts` and `src/app/story.css`: plain HTML and CSS scroll timelines, no script, readable without motion.
- 2027 sets are named with their dates only. A set opens here when a named source has its pull rates, never before.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30: Every store has a row, never only the cheapest one

Bill: "we should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a
non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top."

- "Where to buy" showed TCGplayer, eBay and ONE store, the cheapest. The sync now keeps every in-stock US store's lowest price (`stores`), and
  the table lists them all: ten, then "Show more". TCGplayer and eBay stay on top. The number box says "Box price today, from".
- `tests/no-price-spotlight.test.ts`.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-31: Edit values, and one opener for every card site

Bill: "there should be like a little button where it says like edit values, like where you can edit like the odds and stuff, and adjust the calculators
based on people's own odds. Even though we have the defaults", and "make it feel like a real pack opening experience ... for all of our TCG websites".

- `src/components/rip/` is the opener (box on the counter, tear, deal, turn a hit over yourself, best pulls) and the Edit values sheet. It is the SAME FILES in
  every card site with a simulator; `src/lib/rip-source.ts` and `Opener.tsx` are this site's own adapter. Change it here first, then copy the folder.
- Our values never change: a visitor's own odds, packs, price, smallest counted card and selling share are kept beside them in their browser only
  (`rip:mine:<set>`), always called "Your values", with ours next to each and one button back. Every slot still holds exactly one card: the common
  fallback of each slot takes up the difference (`applyOdds`, `tests/rip-kit.test.ts`).
- The HTML and structured data carry our values only. The set page's facts and odds table follow the visitor's in the browser (`BoxFacts.tsx`).
- A shared box replays with the sender's odds. The daily pack is always our odds, the same for everyone.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: TCGplayer, eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites.

- The three rows are always drawn, in that order, each a tagged link; with no price the button says where it goes and no number is shown.
- The buy table's "link" text, "Buy the card" and "Buy it" are "View deal" too.
- Amazon is a tagged search with no price of its own, and the footer now carries Amazon's own disclosure line, which its terms ask for.
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.
