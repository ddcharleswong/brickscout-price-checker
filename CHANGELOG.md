# Changelog

The site version comes from `package.json`. Bump it and the lockfile's root version on every live change. Releases use this changelog without Git tags.

## v2.8.33 — 2027-01-02

- On 2027-01-02, 馬拉糕 via Claude Code added the four rescanned Muse shops left out of [PR #162](https://github.com/ddcharleswong/brickscout-price-checker/pull/162) to product cards and Prices by market, so visitors can see today’s Hamleys UK and Carousell HK prices. Appended six observations. Updated the asset cache to `?v=20270102c`. [PR #164](https://github.com/ddcharleswong/brickscout-price-checker/pull/164)
- Hamleys UK’s complete 50-set list confirmed 50 unchanged offers and ended two (60466 and 75437), which Hamleys has delisted.
- Confirmed 1,815 unchanged Carousell HK asking prices (509 Brick Empire, 922 BrickDeal and 384 toysdotcom). Six asks changed: Brick Empire 76348 (HK$880 to HK$980), 76294 (HK$3,450 to HK$3,150), 72160 (HK$620 to HK$580) and 76313 (HK$829 to HK$980), BrickDeal 71836 (HK$600 to HK$680) and toysdotcom 31214 (HK$430 to HK$450). Ended no Carousell offers because those scans are not full lists.
- Held 24 new Carousell listings from three short runs in the scan because their prices did not fit their set numbers, such as BrickDeal 71861 at HK$600 while the shop’s recorded listing stayed at HK$2,100. Offers the scan confirmed through another listing kept their recorded prices. toysdotcom 43249 and 76328 had no other listing, so they keep their last checked prices.
- Skipped 13 rows without a set number, 275 without a catalogue match and 159 new seller-set candidates. Consolidated 40 additional listings and kept nine listings for gift-with-purchase sets unpriced.

## v2.8.32 — 2027-01-02

- On 2027-01-02, 馬拉糕 via Codex routine ran the daily Muse price import for 2027-01-02 to refresh product cards and Prices by market. Confirmed 5,959 offers, appended 95 observations and added no new listings at any store. Bumped the asset cache to `?v=20270102b`. [PR #162](https://github.com/ddcharleswong/brickscout-price-checker/pull/162)
- Argos confirmed 843 regular prices, LEGO UK confirmed 714 and Smyths Toys confirmed 400. None had imported changes or endings. We held back 22 unconfirmed LEGO UK prices.
- BidBuy4U confirmed 978 offers and changed one stock status. Kidsland confirmed 1,286 and changed three stock statuses. LCSTW confirmed 532 and changed two stock statuses. None had price changes or endings.
- John Lewis confirmed 326 offers, changed 14 prices and updated 31 stock statuses. No offers ended.
- HobbyDigi confirmed 593 offers and ended four with no price or stock changes. Coupang Taiwan (Yellow Brick DB) confirmed 287, changed 44 prices and ended 20 offers with no stock changes.
- Excluded Hamleys because today’s 50-row scan missed sets 60466 and 75437 from yesterday’s 52 verified sets. The three Carousell HK shops had no rows dated today. Skipped Costco as unreliable. The Entertainer uses a separate feed.

## v2.8.31 — 2027-01-02

- On 2027-01-02 (Europe/London), 馬拉糕 daily routine imported The Entertainer UK’s daily Awin feed for the daily Entertainer feed refresh, so product cards and Prices by market stay current. No listed prices changed. Set 75427 Star Wars SMART Play With SMART Brick Throne Room Duel and A-Wing went out of stock (£100). No sets returned to stock. Appended one out-of-stock observation, preserved all previous history, and found no new set numbers outside the catalogue. Bumped the asset cache to `?v=20270102a` and refreshed the Hostinger fallback snapshots. [PR #161](https://github.com/ddcharleswong/brickscout-price-checker/pull/161)

## v2.8.30 — 2027-01-01

- On 2027-01-01, 馬拉糕 via Codex updated the homepage at Charles’s request on 2027-01-01 to celebrate the new year. CSS bricks build 2026, replace the 6 with a 7, then reveal Chinese and English greetings. Visitors who prefer reduced motion see the final greeting immediately. The headline moved to the right. The headline is now visible on mobile, and the desktop shop button sits to the left of the search area. Updated the asset cache to `?v=20270101e`. [PR](https://github.com/ddcharleswong/brickscout-price-checker/pull/160)

## v2.8.29 — 2027-01-01

- On 2027-01-01, 馬拉糕 via Codex added Batch 13 English copy by 蛋撻 and 445 Cloudflare R2 gallery images for 80 more ZoeBrick sets, bringing the total to 988. Buyers can review photos, highlights and FAQs before comparing offers. Updated the asset cache to `?v=20270101d`. [PR #159](https://github.com/ddcharleswong/brickscout-price-checker/pull/159)

## v2.8.28 — 2027-01-01

- On 2027-01-01, 馬拉糕 via Codex added the four Muse rescans omitted from [PR #157](https://github.com/ddcharleswong/brickscout-price-checker/pull/157) to product cards and Prices by market so visitors can see today's Hamleys UK and Carousell HK prices. Updated the asset cache to `?v=20270101c`. [PR #158](https://github.com/ddcharleswong/brickscout-price-checker/pull/158)
- Hamleys UK verified 52 product pages. Confirmed 48 unchanged offers, marked three back in stock, restored 76787 at £28 and ended four absent offers.
- Muse confirmed 1,826 unchanged Carousell HK asking prices from listing pages (513 Brick Empire, 928 BrickDeal and 385 toysdotcom). Following PR #155, recorded checks only because a different listing URL at the same price does not establish a price change. Preserved seller links, conditions and notes. Added or ended no Carousell offers because the scans cover existing seller-set pairs and are partial lists.
- Consolidated three additional listings, skipped 153 rows without catalogue matches and four new seller-set candidates, and kept eight listings for three gift-with-purchase sets unpriced.

## v2.8.27 — 2027-01-01

- On 2027-01-01, 馬拉糕 via Codex routine ran the daily Muse price import for 2027-01-01. Confirmed 5,844 existing prices and appended 200 observations. Six John Lewis offers changed both price and stock. No store gained new listings. [PR #157](https://github.com/ddcharleswong/brickscout-price-checker/pull/157)
- Argos confirmed 843 regular prices, LEGO UK confirmed 714, LCSTW confirmed 534 and Smyths Toys confirmed 400. None had imported price changes, stock changes or new endings. We held back 22 unconfirmed LEGO UK price changes.
- BidBuy4U confirmed 977 prices and changed two stock statuses. John Lewis confirmed 302 prices, changed 30 prices and updated 24 stock statuses. Neither store ended offers. BidBuy4U had no price changes.
- HobbyDigi confirmed 597 prices and ended five offers, with no price or stock changes. Kidsland confirmed 1,283 prices, changed two prices, updated three stock statuses and ended one offer. Coupang Taiwan (Yellow Brick DB) confirmed 194 prices, changed 145 and ended 17 offers, with no stock changes.
- Excluded Hamleys because today’s 52-row scan was incomplete compared with yesterday’s 55 verified sets. The three Carousell HK shops had no rows dated today. Skipped Costco as unreliable. The Entertainer uses a separate feed.
- On 2027-01-01, 馬拉糕 via Codex merged origin/main (PR #156) into PR #157 to combine the test date fixes and The Entertainer prices with the Muse import.

## v2.8.26 — 2027-01-01

- 馬拉糕 via Codex added 68 first-time, in-stock The Entertainer UK prices to cards and Prices by market, preserving existing prices and history. Kept 38 unmatched sets in the feed snapshot only. Updated tests for the New Year retirement and release transitions and for lower announced RRPs when a shop price becomes available. Bumped the asset cache to `?v=20270101a` and refreshed Hostinger fallbacks so visitors see the update. This unblocks the daily price imports that failed on 2027-01-01. [PR #156](https://github.com/ddcharleswong/brickscout-price-checker/pull/156)

## v2.8.25 — 2026-12-31

- Charles asked on 2026-12-31 whether today’s price update was done. On 2026-12-31, 馬拉糕 (via Codex CLI) from the Muse CSV refreshed existing offers on product cards and Prices by market. Appended 198 observations covering 84 price changes at Coupang Taiwan, 40 prices and 35 stock changes at John Lewis, two prices and eight stock changes at Kidsland, two prices at HobbyDigi, one price and 34 stock changes at BidBuy4U and one stock change at LCSTW. No new listings were added. [PR #155](https://github.com/ddcharleswong/brickscout-price-checker/pull/155)
- Confirmed or retained 5,887 prices across Kidsland (1,279), BidBuy4U (945), Argos (843), LEGO UK (735), HobbyDigi (600), LCSTW (533), Smyths Toys (400), John Lewis (302) and Coupang Taiwan (250). Full lists ended 23 Coupang Taiwan, four HobbyDigi, two BidBuy4U and one LCSTW offer. Kept Argos regular prices, preserved earlier HobbyDigi endings and skipped five unconfirmed LEGO UK changes.
- On 2026-12-31, Muse rescanned listing pages for three Carousell HK shops on Charles’s PC. Charles asked to include them in the same release. 馬拉糕 (via Codex CLI) used the Muse CSV to confirm 507 asking prices and update seven at Brick Empire, confirm 924 and update eight at BrickDeal, and confirm 387 at toysdotcom with no changes. This added 15 observations. No Carousell offers were added or ended. [PR #155](https://github.com/ddcharleswong/brickscout-price-checker/pull/155)
- On 2026-12-31, 馬拉糕 via Codex included Hamleys UK in the same release at Charles’s request. Earlier scans paired prices with the wrong sets, so the replacement scan read each set number and price directly from its product page. The full list confirmed all 51 existing prices, updated 49 product links and marked five existing offers out of stock. Two offers were unchanged. Added four offers (including one out of stock), restored three and ended 11 missing from the list. The 53 appended observations bring the release total to 266. [PR #155](https://github.com/ddcharleswong/brickscout-price-checker/pull/155)
- Excluded unreliable Costco results. Preserved The Entertainer’s separate daily feed. Updated the asset cache to `?v=20261231c` and refreshed the Hostinger fallback snapshots.

## v2.8.24 — 2026-12-31

- On 2026-12-31, 馬拉糕 via Codex added Batch 12 English copy by 蛋撻 and 429 Cloudflare R2 gallery images for 80 more ZoeBrick sets, bringing the total to 908. Buyers can review photos, highlights and FAQs before comparing offers. Marked piece counts for 71051 and 71052 as unknown so cards omit misleading zeroes. [PR #154](https://github.com/ddcharleswong/brickscout-price-checker/pull/154)

## v2.8.23 — 2026-12-31

- On 2026-12-31 (Europe/London), 馬拉糕 daily routine imported The Entertainer UK’s daily Awin feed for the daily Entertainer feed refresh, so product cards and Prices by market stay current. No listed prices changed. Sets 43292 Disney Moana Pua (£48) and 43294 Disney Rapunzel's Mini Tower (£18) went out of stock, and no sets returned to stock. Appended two observations, preserved all previous history, and found no new sets outside the catalogue. Bumped the asset cache to `?v=20261231a` and refreshed the Hostinger fallback snapshots. [PR #153](https://github.com/ddcharleswong/brickscout-price-checker/pull/153)

## v2.8.22 — 2026-12-30

- On 2026-12-30, 馬拉糕 via Codex added only the four new Hamleys UK prices Charles approved that day from Muse’s 29 Dec afternoon rescan. Product cards and Prices by market now include 10954 (£17.99), 60466 (£54.99), 76446 (£44.99) and 76340 (£29.99), all in stock when checked on 2026-12-29. Excluded this partial Hamleys list from automatic offer endings so no other Hamleys offers changed. Bumped the asset cache to `?v=20261230e` and refreshed the Hostinger fallback snapshots. [PR #152](https://github.com/ddcharleswong/brickscout-price-checker/pull/152)

## v2.8.21 — 2026-12-30

- On 2026-12-30, 馬拉糕 via Codex merged main (v2.8.20, PR #151 Muse prices) into the Batch 11 branch so [PR #150](https://github.com/ddcharleswong/brickscout-price-checker/pull/150) can be released after #151. Kept both the Batch 11 rich content and the 30 Dec prices, bumped the asset cache to `?v=20261230d` and refreshed the Hostinger fallback snapshots.

## v2.8.20 — 2026-12-30

- Charles asked whether today’s new Muse prices were on the site. On 2026-12-30, 馬拉糕 (via Codex CLI) from the Muse CSV refreshed existing offers for product cards and Prices by market. Appended 211 observations covering 75 price changes at Coupang Taiwan, 55 prices and 77 stock changes at John Lewis, 14 stock changes at BidBuy4U and one price increase at Smyths Toys. LCSTW listed 71857 as sold out at NT$2,799. No new seller listings were added. [PR #151](https://github.com/ddcharleswong/brickscout-price-checker/pull/151)
- Confirmed or retained prices at BidBuy4U (963), Argos (843), LEGO UK (734), HobbyDigi (606), LCSTW (534), Smyths Toys (399), Coupang Taiwan (270) and John Lewis (256). Full listings ended 21 HobbyDigi, 20 Coupang Taiwan, five BidBuy4U and one Argos offer. HobbyDigi offers for 80121, 42231 and 42125 remain ended because the lower CSV prices were held back. Kept Argos regular prices, held questionable HobbyDigi values and skipped the unconfirmed LEGO UK reduction on 10474.
- Excluded Hamleys pending Charles’s approval and Costco because its search results are unreliable. Kidsland, BrickDeal, Toysdotcom and Brick Empire had no new rows. Preserved The Entertainer’s separate daily refresh. Updated the asset cache to `?v=20261230c` and refreshed the Hostinger fallback snapshots.

## v2.8.19 — 2026-12-30

- On 2026-12-30, 馬拉糕 via Codex added Batch 11 English copy by 蛋撻 and 461 Cloudflare R2 gallery images for 80 more ZoeBrick sets, bringing the total to 828. Buyers can now review photos, highlights and FAQs for these sets before comparing offers. [PR #150](https://github.com/ddcharleswong/brickscout-price-checker/pull/150)

## v2.8.18 — 2026-12-30

- On 2026-12-30 (Europe/London), 馬拉糕 daily routine imported The Entertainer UK’s daily Awin feed for the daily Entertainer feed refresh, so product cards and Prices by market stay current. Prices changed for 72150 Pokemon Munchlax (£48 to £60) and 72151 Pokemon Eevee (£44 to £55). Set 75646 One Piece Garp's Marine Battleship went out of stock (£120). Set 31163 Creator 3 in 1 Playful Cat returned to stock (£20). Appended four observations, preserved all previous history, and found no new sets outside the catalogue. Bumped the asset cache to `?v=20261230a` and refreshed the Hostinger fallback snapshots. [PR #149](https://github.com/ddcharleswong/brickscout-price-checker/pull/149)

## v2.8.17 — 2026-12-29

- 馬拉糕 via Codex removed the £50 minimum full price from the homepage’s “Best LEGO deals right now” section at Charles’s request on 2026-12-29 so low-price deals like LEGO 40808 can qualify under the same ranking and selection rules. [PR #148](https://github.com/ddcharleswong/brickscout-price-checker/pull/148)

## v2.8.16 — 2026-12-29

- On 2026-12-29 (Europe/London), 馬拉糕 via Codex CLI imported The Entertainer UK’s daily Awin feed to keep product cards and Prices by market current. Sets 43031, 77261 and 75411 went out of stock. Prices were unchanged and no sets returned to stock. Appended three observations, preserved all previous history, bumped the asset cache to `?v=20261229c` and refreshed the Hostinger fallback snapshots. [PR #147](https://github.com/ddcharleswong/brickscout-price-checker/pull/147)

## v2.8.15 — 2026-12-29

- On 2026-12-29, 馬拉糕 (via Codex CLI, copy by 蛋撻 · ZoeBrick 內容) added original English descriptions and Cloudflare R2 galleries with 432 WebP images for 80 sets in Batch 10, bringing rich set pages from 668 to 748 of 1,806 as part of the daily ZoeBrick gallery and introduction expansion. Sets 30420 and 42233 have only their main image. Bumped the asset cache to `?v=20261229b` and refreshed the Hostinger fallback snapshots. [PR #146](https://github.com/ddcharleswong/brickscout-price-checker/pull/146)

## v2.8.14 — 2026-12-29

- Charles reported that Muse had updated its CSV. 馬拉糕 (via Codex CLI) appended 153 observations for existing offers. BidBuy4U had 23 price and 2 stock changes, John Lewis had 6 price changes, 92 stock changes and 4 improved product links, Coupang Taiwan had 24 price changes, HobbyDigi had 3 and Brick Empire had 1. Some John Lewis rows changed in more than one way. [PR #145](https://github.com/ddcharleswong/brickscout-price-checker/pull/145)
- Confirmed 4,704 unchanged prices across BidBuy4U (955), Argos (844), LEGO UK (742), HobbyDigi (622), LCSTW (535), Smyths Toys (400), Coupang Taiwan (327) and John Lewis (279). Kept regular Argos prices and held back conflicting or lower HobbyDigi prices and two unconfirmed LEGO UK changes. Full lists ended 39 Coupang Taiwan, 20 HobbyDigi and 2 Argos offers. Their history remains available.
- Skipped inconsistent 29 December Hamleys rows and unreliable Costco price matches. Kidsland, BrickDeal and toysdotcom had no new rows. No new seller and set combinations were added.
- Updated the asset version to `?v=20261229a`. The Carousell link test now dates its fixture to the build day so the 30-day filter keeps it visible.

## v2.8.13 — 2026-12-28

- 馬拉糕 via Codex CLI added only the owner-supplied Amazon UK price of £5.49 for 40808 and its verified ASIN. At Charles’s request, the out-of-stock Joybuy UK row for 76467 was removed before release. [PR #144](https://github.com/ddcharleswong/brickscout-price-checker/pull/144)

## v2.8.12 — 2026-12-28

- After Charles reported 10254, retired sets no longer list LEGO's old official UK price as a current price on cards, set pages or in structured data. LEGO does not sell them any more, so £74.99 for a 2016 set misled. PR #138 ended that price for 10214 only; the rule now covers every set whose Brickset exit date has passed, 318 set pages at this build, and replaces the v2.8.6 decision to keep those prices for reference. A set LEGO UK still sells after that date keeps its checked shop price.
- The price history keeps the amounts. For a retired set, LEGO's official price now counts there for 30 days after its last check and then reads “Last price” and “No current price”.
- Set pages with recorded prices but none current say “No current prices” instead of “No dated prices recorded”.
- Advent calendars from earlier years are not on Brickset's retired list and keep their official prices for now.
- Bumped the asset query to `?v=20261228d` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-28. [PR #143](https://github.com/ddcharleswong/brickscout-price-checker/pull/143)

## v2.8.11 — 2026-12-28

- Imported 182 prices and stock changes for 28 December: 74 Coupang Taiwan, 64 John Lewis, 41 BidBuy4U, 1 LEGO Taiwan and 1 Argos from `zoebrick-prices.csv`, and 1 from the Costco UK website. The site now shows 7,312 unchanged prices as checked that day.
- Read all 16 Argos LEGO pages and all 19 Yellow Brick DB pages the same day. Argos keeps its full price: 43018 is £160, now on sale at half that. Offers still on those pages stay current where the CSV leaves them out or marks them out of stock. 37 offers that left their shop's list have ended and stay in the price history.
- Left out all HobbyDigi prices. 473 of them changed in one day, 472 downwards and mostly back to the 22 December amounts, and its site could not be read to confirm them. The 27 December prices stay. The 55 Costco rows in the CSV were not used: they pair sets with the wrong prices and item numbers (21597 at £24.99, where Costco sells it for £79.99). All 57 LEGO products on Costco’s own two listing pages were read instead: 54 prices are unchanged, 42698 is now £12.97, and two listings that cover several models are left out. Four Coupang prices that are no longer listed, LEGO UK 10474 and 42199, and sets that launch in 2027 are also left out.
- Kidsland and the three Carousell shops had no rows for 28 December. Charles confirmed that none of their prices had changed, so their 27 December prices count as checked on 28 December.
- Two tests expected the 27 December check dates and would have failed on every later import. They now follow the latest check.
- Refreshed the GBP exchange rates. Bumped the asset query to `?v=20261228c` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-28. [PR #142](https://github.com/ddcharleswong/brickscout-price-checker/pull/142)

## v2.8.10 — 2026-12-28

- On 2026-12-28, 馬拉糕 (via Codex CLI) + 蛋撻 · ZoeBrick 內容 added original English descriptions and Cloudflare R2 galleries with 466 WebP images for 80 sets in Batch 9, bringing rich set pages from 588 to 668 of 1,806 as part of the daily ZoeBrick gallery and introduction expansion. Set 71054 has only its main image because Brickset lists no additional images for it. Bumped the asset cache to `?v=20261228b` and refreshed the Hostinger fallback snapshots. [PR #141](https://github.com/ddcharleswong/brickscout-price-checker/pull/141)

## v2.8.9 — 2026-12-28

- Refreshed The Entertainer UK prices from the 28 December Awin feed for the daily Entertainer feed refresh. No Entertainer prices changed. 3 sets went out of stock: 21066 Architecture New York City (£98), 43288 Disney Sally's Flowerpot (£36) and 76339 Marvel The Fantastic Four H.E.R.B.I.E. (£40). No sets came back in stock. The feed had no set numbers outside the catalogue. Appended 3 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261228a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-28. [PR #139](https://github.com/ddcharleswong/brickscout-price-checker/pull/139)

## v2.8.8 — 2026-12-27

- Dot (ChatGPT) at Charles's request marked the retired LEGO UK 10214 £219.99 reference as ended on 27 December, removing it from current cards, set offers and structured data while retaining the original observation and HobbyDigi price. Repaired the daily FX refresh to use a complete non-future dated snapshot, retain the latest deployed/bundled rates on failure, and warn after seven days; all cross-market comparisons share the same snapshot. [PR #138](https://github.com/ddcharleswong/brickscout-price-checker/pull/138).
- Dot (ChatGPT) reduced the homepage catalogue previews to 24 cards (12 on phones), new releases to 12 (6 on phones), split retirement metadata into a separate lazy-loaded file, and precomputed current-price and full-price listing data so search and Watchlist retain the same results without downloading historical observations.

- Dot (ChatGPT) verified 756 exact Argos product links from its 16 public category pages against the recorded price/full price, including 76320 (£18), and added explicit set-number search cues for generic retailer and Carousell profile links. Existing prices, stock, original observations and approved seller profiles stay unchanged.

## v2.8.7 — 2026-12-27

- Dot (ChatGPT) removed the aggregate price, “Lowest now” and percentage ranking from All markets at Charles's request. The view now compares recorded UK, Hong Kong and Taiwan price history on one chart, keeping individual market lines, date ranges, tooltips and fixed exchange rates. No price data or shop eligibility changed. [PR #137](https://github.com/ddcharleswong/brickscout-price-checker/pull/137).

## v2.8.6 — 2026-12-27

- On 2026-12-27, 馬拉糕 (via Codex CLI) refreshed UK, Hong Kong and Taiwan prices from Muse, added individual product links and marked delisted offers as ended. Cards and set pages hide shop prices older than 30 days. All official LEGO RRPs stay visible for reference, including those for retired sets. An old RRP for a retired set cannot be Cheapest. Price history is preserved. [PR #136](https://github.com/ddcharleswong/brickscout-price-checker/pull/136)

## v2.8.5 — 2026-12-27

- On 2026-12-27, 馬拉糕 (via Codex CLI) + 蛋撻 · ZoeBrick 內容 added original English descriptions and Cloudflare R2 galleries with 451 WebP images for 80 sets in Batch 8, bringing rich set pages from 508 to 588 of 1,806 as part of the daily ZoeBrick gallery and introduction expansion. Sets 30364, 30342 and 71053 have only their main image because Brickset lists no additional images for them. Bumped the asset cache to `?v=20261227b` and refreshed the Hostinger fallback snapshots. [PR #135](https://github.com/ddcharleswong/brickscout-price-checker/pull/135)

## v2.8.4 — 2026-12-27

- Refreshed The Entertainer UK prices from the 27 December Awin feed for the daily Entertainer feed refresh. 1 Entertainer price changed: 75440 £51 → £48. 2 sets went out of stock: 11376 and 21067. 4 sets came back in stock: 31389, 43294, 75411 and 77261. 42679 is newly listed at The Entertainer for £20. The feed had no set numbers outside the catalogue. Appended 8 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Updated the 21067 structured-data test so its last offer matches the newly recorded Out of stock label. Bumped the asset cache version to `?v=20261227a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-27. [PR #134](https://github.com/ddcharleswong/brickscout-price-checker/pull/134)

## v2.8.3 — 2026-12-26

- On 2026-12-26, 馬拉糕 (via Codex CLI) + 蛋撻 · ZoeBrick 內容 added original English descriptions and Cloudflare R2 galleries with 1,011 WebP images for 176 sets, bringing rich set pages from 332 to 508 of 1,806. This daily ZoeBrick gallery and introduction expansion combines the unmerged Batch 6 from PR #101 (80 sets, 470 images) with today's Batch 7 (80 sets, 456 images) and Batch 7b (16 sets, 85 images). Set 60494 currently has only its main image. The other 11 images will be added later. Bumped the asset cache to `?v=20261226d` and refreshed the Hostinger fallback snapshots. [PR #133](https://github.com/ddcharleswong/brickscout-price-checker/pull/133)

## v2.8.2 — 2026-12-26

- Replaced the row of shop buttons under the search bar with one picture of a brick toy shop: the first tile in the phone category row ("In a shop?"), and beside the heading on wider screens. Both open a list of UK shops, each with its logo (plain bricks for LEGO UK), how many it has and its biggest discount. The shop chosen last time comes first, which is remembered only in the visitor's browser. The privacy page says so. Links such as `/#best-at-smyths-toys` still work.
- Bumped the asset query to `?v=20261226c` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-26. [PR #132](https://github.com/ddcharleswong/brickscout-price-checker/pull/132)

## v2.8.1 — 2026-12-26

- Stopped showing Coupang prices as current once they leave the Yellow Brick DB list. They used to stay for up to 30 days, so 67 of 420 sets showed a Coupang price that the latest list no longer confirmed, including the Death Star (75419) at NT$25,379. The price history keeps them and ends them on the first list without them. Other shops are not affected.
- Bumped the asset query to `?v=20261226b` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-26. [PR #131](https://github.com/ddcharleswong/brickscout-price-checker/pull/131)

## v2.8.0 — 2026-12-26

- Added "In a shop now? See its best buys" near the top of the homepage. One tap on a UK shop lists the sets it sells below LEGO's full price where no other UK shop we track is cheaper, biggest discount first, with the next lowest price on each card. The address keeps the shop (such as `/#best-at-smyths-toys`), so it can be bookmarked. The same button appears after choosing any single shop in the filters. Shop prices checked more than seven days ago, sold-out prices, marketplace asks and member-only prices do not count.
- Added a notice to every page's footer: prices are a guide, and the price the shop charges when you buy is the final price.
- Added `/about/`, linked from the footer.
- Imported 103 prices from the 26 December Hermes `zoebrick-prices.csv`: 47 Coupang Taiwan, 35 John Lewis, 11 BidBuy4U, 5 Brick Empire, 4 Kidsland and 1 LEGO Taiwan. The site now shows 6,019 prices as checked that day. All 16 Argos LEGO pages were read again and no full price has changed.
- Left out 10 Coupang prices that did not match the Yellow Brick DB list, three HobbyDigi sets with two prices each, and sets that launch in 2027.
- Bumped the asset query to `?v=20261226a` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-26. [PR #130](https://github.com/ddcharleswong/brickscout-price-checker/pull/130)

## v2.7.0 — 2026-12-25

- Added `/compare-prices/`, which lists every set with a current shop price in the UK, Hong Kong and Taiwan, compared in pounds with the biggest difference first. It leaves out marketplace asking prices, member-only shops, sold-out prices and prices checked more than 30 days ago, and says that delivery and import charges are not included. The main menu ("UK vs HK vs Taiwan"), the footer, the deals page and `llms.txt` link to it.
- Wrapped the homepage menu onto two lines on tablets, where the last items ran off the screen.
- Bumped the asset query to `?v=20261225e` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-25. [PR #129](https://github.com/ddcharleswong/brickscout-price-checker/pull/129)

## v2.6.0 — 2026-12-25

- Added three pages for common searches: `/deals/` (UK prices at least 20% below LEGO's full price), `/new-releases/` and `/retiring-soon/`. The homepage, the footer and `llms.txt` link to them. Each deal hides itself once its price check is more than seven days old.
- Structured data now marks an offer as in stock when the daily file confirms it at LEGO UK, John Lewis, Argos or BidBuy4U. Other shops are left without a stock state because the file does not tell their in-stock and sold-out prices apart, or the source does not verify stock.
- The sitemap now dates the homepage, category, seasonal and landing pages as well as set pages. A repeat check of the same price no longer counts as an update.
- Bumped the asset query to `?v=20261225d` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-25. [PR #128](https://github.com/ddcharleswong/brickscout-price-checker/pull/128)

## v2.5.0 — 2026-12-25

- The daily price file confirms thousands of prices that have not changed, but the site kept showing the date they last changed. Homepage deals would have dropped off from 30 December, and LEGO UK prices could not be marked Cheapest from 8 January. Unchanged prices are now recorded in `data/price-checks.json` and count as checked that day: 6,083 prices from the 25 December file. Prices the file lists as out of stock, with no sold-out note on the site, are left out.
- Sets now move from Retiring soon to Retired when their Brickset exit date has passed, on badges and in the Retirement Tracker. The lists used to stay as they were on the day of the last sync.
- “Highest discount” now counts the best current price at every UK shop against LEGO’s full price, not only LEGO UK’s own sales, and the card shows that percentage.
- Fixed “1 products” and “1 sets”.
- Bumped the asset query to `?v=20261225c` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-25. [PR #127](https://github.com/ddcharleswong/brickscout-price-checker/pull/127)

## v2.4.99 — 2026-12-25

- At Charles’s request, Argos now shows only its full price. Sale prices and coupon codes are ignored, because they change too fast. Updated 158 Argos prices: 90 from the Hermes `zoebrick-prices.csv`, and 68 sets on sale where the CSV holds the sale price, so the full price printed on the Argos LEGO pages is used instead.
- All 16 Argos LEGO pages were read on 25 December, and every Argos price on the site that is listed there matches its full price.
- Charles confirmed that HobbyDigi’s higher prices in the CSV are right (60510 is HK$199), so imported 528 HobbyDigi prices: 523 changed and 5 new. Left out 11390, 31208 and 10295, which have two different prices in the CSV, and sets that launch in 2027.
- Bumped the asset query to `?v=20261225b` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-25. [PR #126](https://github.com/ddcharleswong/brickscout-price-checker/pull/126)

## v2.4.98 — 2026-12-25

- Charles reported that cards for new releases had no LOW to HIGH price scale. LEGO’s announced price for a set not out yet had no place in the order, so it went last and hid the scale. It now sits by amount, and every card with two or more prices shows the scale.
- An announced LEGO price can now be marked Cheapest, but only when it is lower than another shop’s price. This changes 31222 Almond Blossom and 42728, where LEGO is 1p below Argos.
- Set pages now always mark the lowest price as Cheapest, as cards do. They used to prefer an in-stock shop within 1% of the lowest price, which hid the scale and could name a different shop from the card.
- At Charles’s request, imported 215 observations from the 25 December update of the Hermes `zoebrick-prices.csv`: Coupang Taiwan (107), John Lewis (60), LCSTW (19), BidBuy4U (9), Kidsland (6), Smyths Toys (4), Brick Empire (3), BrickDeal (2), toysdotcom (2), Hamleys (2) and LEGO UK (1). Only new or changed prices and stock were appended. Coupang prices were matched to the live Yellow Brick DB list, and the LEGO UK sale and three John Lewis prices to the shops’ own pages.
- Left out 90 Argos prices because the CSV now has the crossed-out full price, not the sale price: six checked on the Argos site were still on sale at the recorded price. Left out every HobbyDigi row because the prices match the regular prices already rejected on 24 December. Also left out new prices for sets that launch in 2027, 11 Coupang prices that differ from the live list and 2 unconfirmed LEGO UK changes (10474 and 42199).
- Bumped the asset query to `?v=20261225a` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-25. [PR #125](https://github.com/ddcharleswong/brickscout-price-checker/pull/125)

## v2.4.97 — 2026-12-24

- Updated the Amazon UK price for 31215 Vincent van Gogh – Sunflowers from £117.99 to £114.99, from Charles’s screenshot. Bumped the asset query to `?v=20261224t` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #124](https://github.com/ddcharleswong/brickscout-price-checker/pull/124)

## v2.4.96 — 2026-12-24

- Updated the Amazon UK price for 31218 Japanese Cherry Blossom Landscape from £70.99 to £94.99, from Charles’s screenshot.
- Removed the Amazon UK price of £26 for 21034 London. Charles’s screenshot shows Amazon has no main offer for it now, only “See All Buying Options”. The product code stays for when a price returns.
- Rechecked 75453 Offworld Sandcrawler and Mudhorn: Amazon still has no main offer, so it stays off the page.
- Charles reported that 31215 Sunflowers listed its £117.99 Amazon price after dearer shops. Amazon prices over 14 days old went to the end of the list. They now keep their place by amount, on cards and set pages, and still cannot be marked Cheapest.
- The test for the 14-day Amazon price rule now uses a fixed rival price instead of the live London prices.
- Bumped the asset query to `?v=20261224s` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #123](https://github.com/ddcharleswong/brickscout-price-checker/pull/123)

## v2.4.95 — 2026-12-24

- Updated the Amazon UK price for 40815 Birthday Party Cake from £9.99 to £10.00, from Charles’s screenshot, and linked its button straight to the Amazon product.
- Rechecked the Amazon UK price of 11383 Mayor Manor, still £60.00, and linked its button straight to the Amazon product.
- Linked the 77256 Time Machine from Back to the Future button straight to the Amazon product. Every set with an Amazon price now has a direct link.
- Removed the Amazon UK price of £115 for 75453 Offworld Sandcrawler and Mudhorn. Charles’s screenshot shows Amazon has no main offer for it now, only “See All Buying Options”. Recorded the product code for when a price returns.
- Bumped the asset query to `?v=20261224r` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #122](https://github.com/ddcharleswong/brickscout-price-checker/pull/122)

## v2.4.94 — 2026-12-24

- Removed the Amazon UK price of £100 for 72037 Mario & Standard Kart. Charles’s screenshot shows Amazon has no main offer for it now, only “See All Buying Options”, but the site still marked it Cheapest. HobbyDigi is now the cheapest shop. Recorded the Amazon product code for when a price returns. Bumped the asset query to `?v=20261224q` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #121](https://github.com/ddcharleswong/brickscout-price-checker/pull/121)

## v2.4.93 — 2026-12-24

- Added 13 Amazon UK prices from Charles’s screenshots and links: 72537 Derpy Tiger and Sussie Bird at £39.99, 11518 Lovely Plants at £17.99 on pre-order, 77256 Time Machine from Back to the Future at £15.99, 11501 Tulip Bouquet at £38.98, 11502 Sunflower Bouquet at £35.99, 31220 Claude Monet at £125, 76330 Batman Logo at £54.95, 67006 The Marvel Skyline at £82.99 on pre-order, 43018 Lionel Messi at £68.95 from marketplace seller REGAL SMITH COLLECTIONS, 21067 Tower Bridge at £190, 67012 The Joker at £140.99 on pre-order, 40824 Sweetheart Tweety Bird at £14.99 and 72154 Poké Ball at £149.98. Twelve link straight to the Amazon product; 77256 links to an Amazon search because no product link was supplied. Bumped the asset query to `?v=20261224p` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #120](https://github.com/ddcharleswong/brickscout-price-checker/pull/120)

## v2.4.92 — 2026-12-24

- At Charles’s request, set pages now list only shops with a recorded price. Rows reading “See price on Amazon” or “Price unavailable” are gone, for example Amazon UK and BidBuy4U on 21323 Grand Piano. Amazon UK stays on the sets where Charles supplied a price. Shops with a price but no stock still show “Out of stock”. Sets with no price at all say “No dated prices recorded”. Bumped the asset query to `?v=20261224o` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #119](https://github.com/ddcharleswong/brickscout-price-checker/pull/119)

## v2.4.91 — 2026-12-24

- Charles reported that the three-line menu button disappeared on phones on the Seasonal and Categories pages. Only the homepage had it; every other page spread the links over two lines under the logo. All pages now have the same button and menu as the homepage on phones, and the header is shorter. Wider screens are unchanged. Bumped the asset query to `?v=20261224n` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #118](https://github.com/ddcharleswong/brickscout-price-checker/pull/118)

## v2.4.90 — 2026-12-24

- At Charles’s request, added six holidays to the Seasonal page: Lunar New Year (29 sets), Valentine’s Day (11), Easter (12), Dragon Boat Festival (2), Halloween (5) and Day of the Dead (3). The page showed only Christmas. Each holiday has its own page, tile and icon. Sets were matched by name or by the holiday in LEGO’s product text. Ancient Moon-Gazing Inn stays out because LEGO does not link it to the Mid-Autumn Festival. Made by Claude Code on 2026-12-24. [PR #117](https://github.com/ddcharleswong/brickscout-price-checker/pull/117)
- Charles reported that the logo turned into patches on a phone in dark mode. The logo file had a solid white background, which showed when a browser darkened the page. The background is now transparent with a thin white edge, so the name stays readable on dark and looks the same on white. Phones can still darken the site. Made by Claude Code on 2026-12-24. [PR #117](https://github.com/ddcharleswong/brickscout-price-checker/pull/117)
- At Charles’s request, checked the 121 Christmas sets. None was wrong, and 21330 Home Alone was missing, so the collection now has 122. Holiday pages now have titles such as “LEGO Christmas sets”. Bumped the asset query to `?v=20261224m` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #117](https://github.com/ddcharleswong/brickscout-price-checker/pull/117)

## v2.4.89 — 2026-12-24

- At Charles’s request, spread the links between set pages evenly. “Related sets” showed the first six sets of the category on every page, so 1,321 of 1,806 set pages had one link from the rest of the site, and Google had found 1,187 pages without indexing them. Each page now shows the next six sets in its category, so every set in a category of seven or more gets six links from other sets. Bumped the asset query to `?v=20261224l` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #116](https://github.com/ddcharleswong/brickscout-price-checker/pull/116)

## v2.4.88 — 2026-12-24

- At Charles’s request, replaced the homepage’s featured carousel with “Best LEGO deals right now”. The carousel showed the same five hand-picked sets since 24 November, showed “Price unverified” for the first one, cropped the photos and was hidden on phones. The new section shows four sets at once, with the price, the shop, the discount and LEGO’s full price, and also appears on phones, below the search box and themes. The sets are chosen automatically at each build: the biggest UK discounts on LEGO’s full price among prices checked in the last 7 days, one per theme. Sold-out prices, Costco’s member prices and sets with a full price below £50 are left out. A deal hides itself once its price check is over 7 days old, even without a new build. Added `data/clean-photos.json` so the large deal uses an uncropped photo on a white background.
- At Charles’s request, “New releases” no longer shows one month at a time. It lists every announced set in the catalogue, soonest first, then the sets released in the last 30 days: 137 sets instead of 4. Each card shows its release date, and sets without a price say “No price yet”. Unconfirmed sets are still left out.
- At Charles’s request, the search box is now first on the homepage on every screen, with the deals below it. Its text no longer names three markets. “LEGO” before a name is ignored, so “lego mona lisa” finds 31213; it found nothing before.
- At Charles’s request, added LEGO’s own product video to 102 new sets, from their pages on LEGO.com. The videos play from LEGO’s site and load only when a visitor presses play. 14 sets have a LEGO page without a video, and 17 have no page yet; no other videos were used in their place.
- At Charles’s request, the All categories page shows a set photo for each category and no longer lists “All sets”. New photos were chosen for Minecraft, City, Monkie Kid and VIDIYO. 11390 Dragon Ball: Shenron & Goku now also appears under Dragon Ball.
- At Charles’s request, every page has the same menu in the same order. “Categories” was missing on the homepage; it now opens the All categories page everywhere. “All sets” did nothing on the homepage and stopped at the top of the homepage from other pages; it now goes to the full list.
- Fixed the photo of the Traditional Chess Set (40719), which showed the PlayStation set.
- Fixed a crash: typing “dragon” in the homepage’s category search broke the page, because Dragon Ball had no category photo.
- Bumped the asset query to `?v=20261224k` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #115](https://github.com/ddcharleswong/brickscout-price-checker/pull/115)

## v2.4.87 — 2026-12-24

- At Charles’s request, the price history opens on a new “All markets” view with the UK, Hong Kong and Taiwan together. Each market has its own line, labelled at the end with its price. Prices are converted to pounds at one fixed set of rates, so a change in the exchange rate never looks like a price change. The tooltip shows both currencies. A sentence says which market is lowest now and how much higher the others are, before shipping and import tax. The buttons still open one market in its own currency, with LEGO’s full price. Sets sold in one market keep the single chart. Bumped the asset query to `?v=20261224j` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #114](https://github.com/ddcharleswong/brickscout-price-checker/pull/114)

## v2.4.86 — 2026-12-24

- At Charles’s request, imported 1,283 Hong Kong prices from Kidsland, the LEGO Certified Store, from the 24 December update of the Hermes `zoebrick-prices.csv`. 1,173 sets had no Kidsland price before; the other 110 replace checks from 14 November, all at the same price. 558 are recorded as sold out, following the CSV. The CSV has the price Kidsland charges, which is 5% off the full price on most sets, so `legoFullPrice` no longer takes a Kidsland price as LEGO’s full price unless a full price was recorded with it. Kidsland’s site refused automated requests, so stock was not checked against it, and sets without a recorded product page link to its product list. Left out 574 set numbers that are not in the catalogue. Bumped the asset query to `?v=20261224i` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #113](https://github.com/ddcharleswong/brickscout-price-checker/pull/113)

## v2.4.85 — 2026-12-24

- At Charles’s request, added LEGO’s full price as a line on the price history chart, so visitors can see how far below it the lowest price is. The tooltip and the summary sentence give the difference. The price comes from LEGO’s own store in each market. It is left out when it could be a sale price: the daily UK file does not mark sales, so 43258 at £53.99 would have looked like the full price while John Lewis asks £64.99. Bumped the asset query to `?v=20261224h` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #112](https://github.com/ddcharleswong/brickscout-price-checker/pull/112)

## v2.4.84 — 2026-12-24

- At Charles’s request, redesigned the price history on set pages so rises and falls are easy to see. The old chart put the UK, Hong Kong and Taiwan on one GBP scale and plotted the cheapest shop checked on each day, so checking a dearer shop looked like a price rise. The new chart shows one market at a time in its own currency. Each market has a button with its lowest price, the shop and the change since the first check. A shop’s price now holds until its next check, so the line moves only when the lowest price does. Sold-out prices, ended offers and announced prices are left out, matching the price list. A dashed line bridges times with no price. Markets with no change show a sentence instead of a flat chart. Date ranges appear only when there is enough history. Also removed the “Chart data” table and the “Observations” list; every check stays in `data/prices.json`. Bumped the asset query to `?v=20261224g` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #111](https://github.com/ddcharleswong/brickscout-price-checker/pull/111)

## v2.4.83 — 2026-12-24

- At Charles’s request, imported 1,462 observations from the 24 December update of the Hermes `zoebrick-prices.csv` and added two Taiwan sources. LCS TW is recorded under its existing name, LEGO Authorized Store Taiwan (LCSTW), with 452 rows. Yellow Brick DB lists Coupang Taiwan’s prices, so its 384 rows are labelled “Coupang Taiwan (Yellow Brick DB)” and link to the set’s page there. The other rows are BidBuy4U (411), LEGO UK (121), John Lewis (64), Smyths Toys (23), Hamleys (5) and Argos (2). Only new or changed prices and stock were appended. LEGO UK sale prices were checked against LEGO’s sale page, or recorded as sold out when the CSV marked the set unavailable. BidBuy4U, LCSTW and John Lewis stock flags are used because spot checks matched the shops. Left out every HobbyDigi row because the prices match the regular prices recorded in November, not the special prices. Also left out new prices for sets that launch in 2027, Argos stock flags (pre-orders are marked out of stock), 5 Coupang prices no longer on the Yellow Brick DB list, 2 unconfirmed LEGO UK changes (10474 and 42199) and 2 LCSTW prices (75367 and 76337). Bumped the asset query to `?v=20261224f` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #110](https://github.com/ddcharleswong/brickscout-price-checker/pull/110)

## v2.4.82 — 2026-12-24

- After Hostinger reported 18 vulnerable dependencies, pinned patched versions through npm overrides: ws 8.23.4 (was 8.23.1), undici 8.14.1 (was 8.13.1) and postcss-selector-parser 7.2.1 (was 7.1.6). Wrangler, Miniflare and the Cloudflare Vite plugin still pin the older ws and undici. These are build and development tools; none is in the pages visitors load. Bumped the asset query to `?v=20261224e` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #109](https://github.com/ddcharleswong/brickscout-price-checker/pull/109)

## v2.4.81 — 2026-12-24

- After Charles asked for a site audit, fixed when a price is called “Cheapest”. The badge could sit on a price recorded as sold out, or on one last checked in October. It now needs a price that is not marked sold out and was checked in the last 30 days. LEGO’s official RRP still counts until Brickset lists the set as retired. Sets with no such price keep their lowest recorded price without the badge, so sorting and price filters still work. Cards leave out sold-out and old prices that look cheaper than the cheapest one. Set pages list those below the price scale, show the check date on every dated price, and say “Out of stock” for every shop, not only The Entertainer. Also replaced a wrong “Minifigures 0” with a dash on 59 DUPLO sets, a mistake from [PR #106](https://github.com/ddcharleswong/brickscout-price-checker/pull/106). Bumped the asset query to `?v=20261224d` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #108](https://github.com/ddcharleswong/brickscout-price-checker/pull/108)

## v2.4.80 — 2026-12-24

- At Charles’s request, added large photos for 427 sets that had only a 400-pixel version, so clicking the photo now enlarges it properly. The files are on Cloudflare R2 (`zoebrick-media/large/`) and come from the image links in Rebrickable’s public sets CSV. Kept the existing photos for 71054, whose source image shows a single figure, and for 7 sets whose source image is no larger. Bumped the asset query to `?v=20261224c` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #107](https://github.com/ddcharleswong/brickscout-price-checker/pull/107)

## v2.4.79 — 2026-12-24

- At Charles’s request, tidied the set pages. Removed the “lowest recorded price” sentence under the title. “Upcoming”, “Coming soon”, “Pre-order” and “Announced” badges now disappear once the recorded release date arrives; they were typed in by hand and never checked against the date. Every page lists Theme, Pieces, Age, Release and Minifigures, with a dash when a fact is unknown and the year when no exact release date is recorded. Release years, minifigure counts for 1,680 sets and 15 missing piece counts come from Rebrickable, and 73 ages from ZoeBrick’s own set guides (`data/set-facts.json`). Clicking a photo opens a full-screen viewer. It uses the Cloudflare gallery photos for 332 sets and the original JPEGs, which the build now keeps, for 1,038 more. Added the 18+ age printed on the 72154 box, and stopped set pages with a gallery from running wider than a phone screen. Bumped the asset query to `?v=20261224b` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #106](https://github.com/ddcharleswong/brickscout-price-checker/pull/106)

## v2.4.78 — 2026-12-24

- At Charles’s request, product and related-set cards show only the shop and price in each row again, as set in [PR #19](https://github.com/ddcharleswong/brickscout-price-checker/pull/19). Removed the check dates, “Official RRP”, “Official store” and “Out of stock” labels that later changes had added. Set pages still show them. A new test checks every price row on every card. Bumped the asset query to `?v=20261224a` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-24. [PR #105](https://github.com/ddcharleswong/brickscout-price-checker/pull/105)

## v2.4.77 — 2026-12-23

- At Charles’s request, removed BuyMyBricks and Coolshop from the site because each listed only one set (41131 and 21034). Cards, set pages, price history and the shop filter no longer show them, and the Hermes importer skips them. Their observations stay in `data/prices.json`. Bumped the asset query to `?v=20261223e` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-23. [PR #104](https://github.com/ddcharleswong/brickscout-price-checker/pull/104)

## v2.4.76 — 2026-12-23

- At Charles’s request, fixed the catalogue sidebar filters. Shop counts now follow the search, theme and price range instead of staying at the full-catalogue totals. With shops selected, the price range now uses the selected shops’ own prices instead of the cheapest price anywhere. Each price range shows its count. Options with no matches are dimmed and disabled, “All sets” clears every filter, and the Filters button is hidden on desktop, where the sidebar is always open. The shop counts build on Charles’s uncommitted `fix/sidebar-shop-counts` work. Bumped the asset query to `?v=20261223d` and refreshed the Hostinger snapshots. Made by Claude Code on 2026-12-23. [PR #103](https://github.com/ddcharleswong/brickscout-price-checker/pull/103)

## v2.4.75 — 2026-12-23

- At Charles’s request, imported 535 observations from the 23 December update of the Hermes `zoebrick-prices.csv`: John Lewis (287), HobbyDigi (154), BidBuy4U (53), Smyths Toys (33) and Argos (8). Only new or changed prices were appended. Hamleys prices were unchanged. Left out all 27 LEGO UK sets whose price was new, changed or conflicting because the rows disagree with each other or with other shops, 6 other sets with conflicting prices, John Lewis sets marked out of stock, 3 gift-with-purchase sets, first prices for 3 unreleased sets (11394, 31222 and 42728) and BidBuy4U stock flags that could not be verified. Bumped the asset query to `?v=20261223c` and refreshed the Hostinger snapshots. Version v2.4.74 is reserved by PR #101. Made by Claude Code on 2026-12-23. [PR #102](https://github.com/ddcharleswong/brickscout-price-checker/pull/102)

## v2.4.73 — 2026-12-23

- Refreshed The Entertainer UK prices from the 23 December Awin feed for the daily Entertainer feed refresh. No Entertainer prices changed. 3 sets went out of stock: 21277, 72046 and 75398. 1 set came back in stock: 21582. The feed had no set numbers outside the catalogue. Appended 4 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261223a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-23. [PR #100](https://github.com/ddcharleswong/brickscout-price-checker/pull/100)

## v2.4.72 — 2026-12-22

- At Charles’s request, Codex CLI via 馬拉糕 imported 3,692 observations from the updated Hermes `zoebrick-prices.csv` on 2026-12-22. The UK additions cover LEGO UK (12), Argos (851), Smyths Toys (373) and Hamleys (73). Taiwan gained 961 BidBuy4U observations. Hong Kong gained 581 HobbyDigi prices and Carousell asks from BrickDeal (112), toysdotcom (293) and Brick Empire (436). Skipped nine resale observations for three gift-with-purchase sets to keep their cards and detail pages unpriced. Bumped the asset query to `?v=20261222d` and refreshed the Hostinger snapshots. Updated price regression tests and resolved existing lint findings to pass the release checks. [PR #99](https://github.com/ddcharleswong/brickscout-price-checker/pull/99)

## v2.4.71 — 2026-12-22

- Added original English descriptions and Cloudflare R2 galleries with 426 WebP images for 80 Batch 5 sets, bringing the number of rich set pages from 252 to 332 of 1,806 sets. The new pages give buyers more product details and improve search visibility. Bumped the asset cache version to `?v=20261222c` and refreshed the Hostinger fallback snapshots. 蛋撻 · ZoeBrick 內容 wrote the English copy and 馬拉糕 integrated it via Codex CLI on 2026-12-22. [PR #98](https://github.com/ddcharleswong/brickscout-price-checker/pull/98)

## v2.4.70 — 2026-12-22

- Charles approved all 10 items of the 21 Dec X LEGO news list. Added them to the public changelog with source links, four set links and the Retirement Tracker, fixed the Smyths comparison test to use the observation date, bumped the asset version to `?v=20261222b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 via Codex CLI on 2026-12-22. [PR #96](https://github.com/ddcharleswong/brickscout-price-checker/pull/96)

## v2.4.69 — 2026-12-22

- Rechecked 24 expired Smyths Toys UK prices on the Smyths website on 2026-12-22 and appended the listings without assuming stock. Set 42228 fell from £143.99 to £139.99 and 77261 rose from £16.99 to £19.99. Applied the 30-day expiry to Smyths shelf labels even when the RRP was unreadable. Six checks remain unchanged and expired because search found no result for 76917 and Smyths blocked requests for 42238, 21066, 21064, 43023 and 43017. The daily 22 December Entertainer feed changed 21 prices, including 72306 from £140 to £119 and 75436 from £7.20 to £9, and marked 10696, 31163, 31389, 76346 and 77243 out of stock. Bumped the asset cache version to `?v=20261222a` and refreshed the Hostinger fallback snapshots for the daily price refresh. Made by 馬拉糕 (via Codex CLI) on 2026-12-22. [Pull request #97](https://github.com/ddcharleswong/brickscout-price-checker/pull/97)

## v2.4.68 — 2026-12-21

- Added original English descriptions and Cloudflare R2 galleries with 480 WebP images for 80 Batch 4 sets, bringing the number of rich set pages from 172 to 252 of 1,806 sets. The new pages give buyers more product details and improve search visibility. Bumped the asset cache version to `?v=20261221b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 (via Codex CLI) + 蛋撻 on 2026-12-21. [PR #95](https://github.com/ddcharleswong/brickscout-price-checker/pull/95)

## v2.4.66 — 2026-12-20

- Added original English descriptions and Cloudflare R2 galleries with 446 WebP images for 76 Batch 3 sets, bringing the number of rich set pages from 96 to 172 of 1,728 sets. The new pages extend buyer guidance and improve search visibility for more sets. Bumped the asset cache version to `?v=20261220c` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 (via Codex CLI) + 蛋撻 on 2026-12-20. [Pull request #93](https://github.com/ddcharleswong/brickscout-price-checker/pull/93)

## v2.4.65 — 2026-12-20

- Synced Brickset New releases so the homepage rolls over to January on 1 January 2027. The snapshot now includes 125 January sets (78 added) and four December 2026 launches (three added). Sets 40995 and 77280 gained UK RRPs. Appended 109 LEGO UK RRP observations, regenerated the URL map and redirects, bumped the asset cache to `?v=20261220b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 via Codex CLI on 2026-12-20. [PR #92](https://github.com/ddcharleswong/brickscout-price-checker/pull/92)

## v2.4.64 — 2026-12-20

- Refreshed The Entertainer UK prices from the 20 December Awin feed for the daily Entertainer feed refresh. No Entertainer prices changed on sets in stock before and after. 9 sets went out of stock: 10479, 11505, 31387, 72168, 75446, 75451, 75454, 76335 and 77082. No sets came back in stock. 77243 appeared at The Entertainer for the first time at £20.00. The feed had no set numbers outside the catalogue. Appended 10 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261220a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-20.

## v2.4.63 — 2026-12-19

- Appended nine Costco UK warehouse observations from the owner’s price-sign photos, recording the VAT-inclusive amounts shoppers pay. 72051 £129.99 → £119.98, 72154 £209.98 → £149.98, 40806 £49.99 → £17.96, 42231 £124.99 → £119.98, 72306 £124.99 → £119.98, 72160 £79.99 → £71.98, 11386 £169.99 → £137.98, 21370 £109.99 → £77.98, 72050 £139.99 → £95.96. Updated the public changelog, bumped assets to `?v=20261219b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 (via Codex CLI) on 2026-12-19. [PR #90](https://github.com/ddcharleswong/brickscout-price-checker/pull/90)

## v2.4.62 — 2026-12-19

- Added original English descriptions and Cloudflare R2 galleries with 243 WebP images for 43 Batch 2 sets, bringing the number of rich set pages from 53 to 96. The new pages extend buyer guidance and improve search visibility for more sets. Bumped the asset cache version to `?v=20261219b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 (via Codex CLI) with copy by 蛋撻 on 2026-12-19. [Pull request #89](https://github.com/ddcharleswong/brickscout-price-checker/pull/89)

## v2.4.61 — 2026-12-19

- Addressed Hostinger’s “Fix vulnerabilities 99+” alert by updating React, React DOM and react-server-dom-webpack to 19.3.1, @types/react to 19.3.4, @types/react-dom to 19.3.0, Vinext to 1.4.9, @vitejs/plugin-rsc to 0.5.41, Vite to 8.4.4, Rolldown to 1.5.1, shadcn to 4.24.1, oxfmt to 0.83.0, @cloudflare/vite-plugin to 1.72.3, @cloudflare/workers-types to 5.20261210.1 and Wrangler to 4.175.0. Overrode Satori’s pinned fflate 0.7.3 with patched 0.7.5. Raised the minimum Node.js version to 22.19 for Wrangler. Adapted Hostinger prerendering and stylesheet discovery to stable Vinext, preserved the changelog canonical URL and refreshed all four fallback snapshots. The full npm audit baseline was 32 findings (5 critical, 12 high, 14 moderate, 1 low). The production baseline was 25 (3 critical, 9 high, 12 moderate, 1 low). Both interim audits reported 6 (1 critical, 2 high, 3 moderate, 0 low). After the changes, npm audit reports 0 vulnerabilities (0 critical, 0 high, 0 moderate, 0 low), both for the full tree and for production dependencies (--omit=dev). Made by 馬拉糕 via Codex CLI. [Pull request #88](https://github.com/ddcharleswong/brickscout-price-checker/pull/88)

## v2.4.60 — 2026-12-19

- Refreshed The Entertainer UK prices from the 19 December Awin feed for the daily Entertainer feed refresh. No Entertainer prices changed on sets in stock before and after. 7 sets went out of stock: 11212, 21584, 40807, 43016, 43029, 71857 and 76336. 5 sets came back in stock: 10479 (£18.00), 21277 (£50.00), 31376 (£9.00), 31389 (£65.00) and 42676 (£25.00). The feed had no set numbers outside the catalogue. Appended 12 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261219a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-19. [Pull request #87](https://github.com/ddcharleswong/brickscout-price-checker/pull/87).

## v2.4.59 — 2026-12-18

- Added original English descriptions and galleries for 43 Batch 1 sets, with images served from Cloudflare R2 (zoebrick-media). R2 main images now appear on cards and set pages for 19 previously unillustrated sets so shoppers can identify and compare them. Allowed the R2 host in CSP img-src and extended coverage to all 53 rich sets. By 馬拉糕 (via Codex CLI) + 蛋撻. [Pull request #86](https://github.com/ddcharleswong/brickscout-price-checker/pull/86)

## v2.4.58 — 2026-12-18

- Charles approved all 10 items of the 18 Dec X LEGO news list. Added them to the public changelog, recorded Amazon UK’s £60.00 Mayor Manor (11383) offer for cards and the set page, bumped the asset version to `?v=20261218b` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 via Codex CLI. [Pull request #85](https://github.com/ddcharleswong/brickscout-price-checker/pull/85)

## v2.4.57 — 2026-12-18

- Refreshed The Entertainer UK prices from the 18 December Awin feed for the daily Entertainer feed refresh. No Entertainer prices changed on sets in stock before and after. 13 sets went out of stock: 10479, 11221, 21582, 40809, 42218, 42219, 42676, 43286, 43303, 60509, 75438, 75447 and 76462. One set came back in stock: 21584 (£13.00). The feed had no set numbers outside the catalogue. Appended 14 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261218a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-18. [Pull request #84](https://github.com/ddcharleswong/brickscout-price-checker/pull/84).

## v2.4.56 — 2026-12-17

- Charles approved items 1–8 of the 17 Dec X LEGO news list. 馬拉糕 via Codex CLI added the £100.00 Amazon UK check for Mario & Standard Kart (72037) to cards and the set page, covered the deal, Winter Gazebo gift, Star Wars news, LEGO Ideas milestones and three unconfirmed reports on the public changelog, and refreshed the asset version and Hostinger snapshots. [Pull request #83](https://github.com/ddcharleswong/brickscout-price-checker/pull/83)

## v2.4.55 — 2026-12-17

- Refreshed The Entertainer UK prices from the 17 December Awin feed for the daily Entertainer feed refresh. 38 Entertainer prices changed: 11217 rose from £45.00 to £48.00; 11382 fell from £120.00 to £95.00; 11383 fell from £100.00 to £70.00; 11386 fell from £190.00 to £150.00; 11510 rose from £40.50 to £45.00; 21066 fell from £115.00 to £98.00; 21067 fell from £230.00 to £190.00; 21370 fell from £120.00 to £100.00; 21597 fell from £90.00 to £72.00; 31387 fell from £90.00 to £67.50; 31392 rose from £28.00 to £35.00; 40825 fell from £35.00 to £24.50; 42231 fell from £120.00 to £112.00; 42239 fell from £170.00 to £140.00; 42240 fell from £160.00 to £140.00; 42694 rose from £9.75 to £13.00; 43018 fell from £100.00 to £80.00; 43280 rose from £13.50 to £14.00; 43290 rose from £41.00 to £45.00; 60489 fell from £25.00 to £20.00; 60499 fell from £55.00 to £48.00; 60506 fell from £60.00 to £50.00; 71870 fell from £120.00 to £100.00; 71872 fell from £180.00 to £144.00; 72050 fell from £150.00 to £130.00; 72164 fell from £60.00 to £48.00; 72167 fell from £110.00 to £88.00; 72168 fell from £120.00 to £95.00; 75398 fell from £125.00 to £90.00; 75427 fell from £120.00 to £100.00; 75453 fell from £140.00 to £115.00; 75454 fell from £140.00 to £115.00; 75455 fell from £150.00 to £125.00; 75644 fell from £70.00 to £56.00; 75646 fell from £150.00 to £120.00; 76461 rose from £18.75 to £25.00; 77082 fell from £150.00 to £135.00; 77256 rose from £18.40 to £23.00. 19 sets went out of stock: 10344, 10357, 11380, 21277, 21583, 31389, 42223, 42224, 43013, 43294, 60492, 60508, 71847, 75437, 75449, 75687, 76469, 77261 and 77263. One set came back in stock: 77259 (£23.00, was £18.40). 6 sets were recorded from The Entertainer for the first time, in stock: 11221 (£20.00), 42681 (£9.00), 43029 (£36.00), 43288 (£36.00), 72306 (£140.00) and 76336 (£18.00); all are already in the site catalogue. The feed had no set numbers outside the catalogue. Appended 64 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261217a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-17. [Pull request #82](https://github.com/ddcharleswong/brickscout-price-checker/pull/82).

## v2.4.54 — 2026-12-16

- Refreshed The Entertainer UK prices from the 16 December Awin feed for the daily Entertainer feed refresh. 41 Entertainer prices changed: 11217 rose from £45.00 to £48.00; 11380 fell from £110.00 to £83.00; 11382 fell from £120.00 to £95.00; 11383 fell from £100.00 to £70.00; 11386 fell from £190.00 to £150.00; 11510 rose from £40.50 to £45.00; 21066 fell from £115.00 to £98.00; 21067 fell from £230.00 to £190.00; 21370 fell from £120.00 to £100.00; 21597 fell from £90.00 to £72.00; 31387 fell from £90.00 to £67.50; 31389 fell from £80.00 to £65.00; 31392 rose from £28.00 to £35.00; 40825 fell from £35.00 to £24.50; 42231 fell from £120.00 to £112.00; 42239 fell from £170.00 to £140.00; 42240 fell from £160.00 to £140.00; 42694 rose from £9.75 to £13.00; 43018 fell from £100.00 to £80.00; 43280 rose from £13.50 to £14.00; 43290 rose from £41.00 to £45.00; 60489 fell from £25.00 to £20.00; 60499 fell from £55.00 to £48.00; 60506 fell from £60.00 to £50.00; 60508 fell from £150.00 to £125.00; 71870 fell from £120.00 to £100.00; 71872 fell from £180.00 to £144.00; 72050 fell from £150.00 to £130.00; 72164 fell from £60.00 to £48.00; 72167 fell from £110.00 to £88.00; 72168 fell from £120.00 to £95.00; 75398 fell from £125.00 to £90.00; 75427 fell from £120.00 to £100.00; 75453 fell from £140.00 to £115.00; 75454 fell from £140.00 to £115.00; 75455 fell from £150.00 to £125.00; 75644 fell from £70.00 to £56.00; 75646 fell from £150.00 to £120.00; 76461 rose from £18.75 to £25.00; 77082 fell from £150.00 to £135.00; 77256 rose from £18.40 to £23.00. Nine sets went out of stock: 10344, 21277, 21583, 60492, 71847, 75437, 75687, 76469 and 77263. Ten sets came back in stock: 10479 (£18.00), 40809 (£35.00), 42218 (£9.00), 42676 (£25.00), 43286 (£26.25), 43303 (£8.00), 60509 (£90.00), 75447 (£100.00), 76462 (£36.00) and 77259 (£23.00). Three sets were recorded from The Entertainer for the first time, in stock: 21582 (£25.00), 42681 (£9.00) and 76336 (£18.00); all three are already in the site catalogue. The feed had no set numbers outside the catalogue. Appended 63 observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261216a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-16. [Pull request #81](https://github.com/ddcharleswong/brickscout-price-checker/pull/81).

## v2.4.53 — 2026-12-15

- Charles approved the 15 Dec X LEGO news list. 馬拉糕 via Codex added the 15 December Amazon UK checks for Birthday Party Cake (40815, £9.99) and Offworld Sandcrawler and Mudhorn (75453, £115.00) to cards and set pages, announced Friends Heartlake City Art & Design School (42728) with its £64.99 UK RRP and redirect, and linked The Brick Fan’s 75646 and BricksFanz’s 72054 reviews on their respective set pages. The public changelog covers both Amazon deals, the Hope Assembles fan vote, LEGO.com UK offers ending 16 December, Brick Fanatics’ most improved themes and Brickset’s updated filament colour chart. Updated the asset version and Hostinger snapshots and pinned historical sale tests to 14 December so they exercise offers before expiry. [Pull request #80](https://github.com/ddcharleswong/brickscout-price-checker/pull/80)

## v2.4.52 — 2026-12-14

- Ran the 14 December weekly recrawl to track price changes over time. Of 3,396 targets, 1,386 were attempted, with 958 successful checks, 426 skips and 2 blocks. Cloudflare returned HTTP 403 for LEGO UK and HobbyDigi, so their observations stayed unchanged. BidBuy4U coverage was 1,154 of 1,154. Six BidBuy4U prices changed (TWD), with 43018 from 5,440 to 5,100, 21356 from 8,850 to 9,440, 40516 from 1,350 to 1,080, 40619 from 600 to 630, 40797 from 335 to 405, and 72306 from 5,400 to 4,800. Merged main after #77 and #78 because PR #79 conflicted with the merged #78 refresh. Resolved the conflicts, kept both Entertainer refreshes, bumped the asset cache version to `?v=20261214b` and regenerated the Hostinger fallback snapshots. Made by 馬拉糕 via Codex for Charles on 14 December 2026. [Pull request #79](https://github.com/ddcharleswong/brickscout-price-checker/pull/79).

## v2.4.51 — 2026-12-14

- Refreshed The Entertainer UK stock from the daily 14 December Awin feed and merged main into PR #78 to resolve conflicts after #77. No price amounts changed. Five sets went out of stock (10472, 40811, 40822, 43303 and 60509). The feed omitted 76337, so the importer marked it out of stock at its last recorded price of £10.40. Sets 42238, 75411, 75425 and 76348 remained out of stock, and 75449 remained in stock at £14.40. Preserved the existing price history and appended eleven 14 December observations, including five confirmations of the previous day's stock status. Updated the feed snapshot, bumped the asset version to `?v=20261214a`, and refreshed the Hostinger fallback files. Made by 馬拉糕 via Codex for Charles on 14 December 2026. [Pull request #78](https://github.com/ddcharleswong/brickscout-price-checker/pull/78).

## v2.4.50 — 2026-12-13

- Refreshed The Entertainer UK prices from the 13 December Awin feed for the daily Entertainer feed refresh. No Entertainer price amount changed. Four sets went out of stock: 42238, 75411, 75425 and 76348. One set came back in stock: 75449 at £14.40. Set 76337 was recorded from The Entertainer for the first time, in stock at £10.40. The feed had no set numbers outside the catalogue. Appended six observations to `data/prices.json` and updated `data/the-entertainer-lego.json`. Bumped the asset cache version to `?v=20261213a` and refreshed the Hostinger fallback snapshots. Made by 馬拉糕 daily routine on 2026-12-13. [Pull request #77](https://github.com/ddcharleswong/brickscout-price-checker/pull/77).

## v2.4.49 — 2026-12-12

- Moved the set-page exchange-rate note to a linked footnote and added space around buyer content for easier reading on mobile and desktop. Consolidated legacy and community media on rich set pages, added structured data for the 11390 designer interview, and removed the stray caption label on 40763. Bumped the asset cache version to `?v=20261212c`. Made by 馬拉糕 / Codex on 12 December 2026. [Pull request #76](https://github.com/ddcharleswong/brickscout-price-checker/pull/76).

## v2.4.48 — 2026-12-12

- Added photo galleries, overviews, buying highlights, FAQs and community media to ten pilot set pages, with UK price-comparison titles, structured data and sitemap modification dates. The pages previously had one small image and around 20 words of copy. The pilot aims to improve indexing and engagement. Bumped the asset cache version to `?v=20261212b` and refreshed the Hostinger snapshots. Made by 馬拉糕 / 蛋撻 (copy) / Codex on 2026-12-12. PR link pending (`[Pull request #75](https://github.com/ddcharleswong/brickscout-price-checker/pull/75)`).

## v2.4.47 — 2026-12-12

- Refreshed The Entertainer UK prices from the 12 December Awin feed for the daily price update. Three prices changed: 11217 fell from £60.00 to £45.00, 43280 from £18.00 to £13.50, and 43290 from £55.00 to £41.00. Six sets went out of stock: 21584, 40806, 75447, 76334, 77253 and 77259. One set came back in stock: 60509. Set 75411 was recorded from The Entertainer for the first time, in stock at £13.00. The feed had no set numbers outside the catalogue. Bumped the asset cache version to `?v=20261212a`. Made by 馬拉糕 daily routine on 12 December 2026. On 12 December 2026, 馬拉糕 and Codex updated the 10214 HobbyDigi and 60510 BidBuy4U link assertions in `scripts/display-price-links.test.mjs` to follow the same 30-day rule as the product cards. Both unscheduled sales were checked on 11 November 2026 and expired after day 30, so the cards correctly omit their links. The test uses the recorded check dates. [Pull request #74](https://github.com/ddcharleswong/brickscout-price-checker/pull/74).

## v2.4.46 — 2026-12-11

- Refreshed The Entertainer UK prices from the 11 December Awin feed for the daily price update. No Entertainer price changed. Six sets went out of stock: 10478, 40812, 42676, 71846, 76352 and 77254. Three sets came back in stock: 42219, 76334 and 76348. The feed had no set numbers outside the catalogue. Bumped the asset cache version to `?v=20261211a`. Made by 馬拉糕 daily routine on 11 December 2026. [Pull request #73](https://github.com/ddcharleswong/brickscout-price-checker/pull/73).

## v2.4.45 — 2026-12-10

- Promoted 67021 from an Unconfirmed watch entry to an Announced upcoming set after Charles picked item 1 from the daily X LEGO news on 2026-12-10. Brickset names it Doctor Doom Collector’s Edition and lists 1,421 pieces, ages 18+ and a 1 March 2027 release. Added the Brickset image and left the price unset because Brickset lists no RRP. Permanently redirected `/marvel/67021-buildable-doctor-doom/` to `/marvel/67021-doctor-doom-collector-s-edition/`. Made by 馬拉糕 via Codex. [Pull request #72](https://github.com/ddcharleswong/brickscout-price-checker/pull/72).

## v2.4.44 — 2026-12-10

- Imported 29 observations from The Entertainer’s 10 December Awin feed for the daily price update. Set 75438 fell from £30.00 to £29.50 and was in stock. Nine sets were newly recorded in stock and 19 went out of stock. Fixed the card and detail LOW/HIGH scales to use displayed GBP amounts for out-of-stock Entertainer rows while keeping those rows ineligible for Cheapest. The stock changes exposed a scale test failure and a test that still expected 8 December data. The card and detail test now uses the latest Entertainer row per set. The importer skips sets outside the catalogue, and the Hostinger verifier accepts valid build dates from 30 November 2026 onward. Made by 馬拉糕 via Codex CLI on 10 December 2026. [Pull request #71](https://github.com/ddcharleswong/brickscout-price-checker/pull/71).

## v2.4.43 — 2026-12-10

- Combined the homepage Organization and WebSite JSON-LD into one `@graph`. The Organization now has a stable `@id`, a square brand icon as its logo, and the homepage description. The WebSite identifies the Organization as its publisher. This helps Google recognise ZoeBrick as a brand after a Google AI Overview failed to recognise it. Made by 馬拉糕 via Codex on 10 December 2026. [Pull request #70](https://github.com/ddcharleswong/brickscout-price-checker/pull/70).

## v2.4.42 — 2026-12-09

- Imported 842 LEGO UK, 58 Costco UK, and 1 BuyMyBricks price from the revised 9 December Hermes CSV at Charles’s request. Exact LEGO UK product links were taken from the CSV where valid. The local product URL workaround applies only to rows without a proper CSV product URL and resolved one row. The import skipped 2,558 `未查到` (not found) rows and 237 Entertainer rows covered by the daily Awin feed. One LEGO UK price was unchanged. Made by 馬拉糕 via Codex on 9 December 2026. [Pull request #69](https://github.com/ddcharleswong/brickscout-price-checker/pull/69).

## v2.4.41 — 2026-12-08

- Added an importer for Charles’s Hermes agent and imported five UK prices for London (21034) from John Lewis, Coolshop, LEGO UK, Smyths Toys, and Hamleys. Cards and set pages show the checked date and omit availability for Hermes prices. Made by 馬拉糕 via Codex on 8 December 2026 at Charles’s request. [Pull request #68](https://github.com/ddcharleswong/brickscout-price-checker/pull/68).

## v2.4.40 — 2026-12-08

- Replaced Data coverage with a Shop filter that shows retailer counts by market on initial render and removed Availability from the catalogue sidebar. Charles requested this on 8 Dec 2026 because the Data coverage and Availability filters weren't useful. On mobile, the filter panel now starts just below the site header, keeping the whole header, the panel heading, and the close button visible. Made by 馬拉糕 via Codex. [Pull request #67](https://github.com/ddcharleswong/brickscout-price-checker/pull/67).

## v2.4.39 — 2026-12-08

- On mobile (≤760px), removed the visible hero by moving catalogue search directly under the logo header, hiding the featured-pick carousel and visually hiding the hero `h1` and subtitle while keeping both in the HTML. Added a horizontally scrollable, mobile-only image tile row directly under the search bar for Star Wars, Technic, Icons, City (60316 Police Station), LEGO Art, Harry Potter, Retirement Tracker (21323 Grand Piano, a retiring-soon set), and All categories. The tiles use tightly cropped 160×160 WebP thumbnails, with the first four loaded eagerly and a `<picture>` media query preventing desktop browsers from downloading the mobile thumbnails. Charles requested the mobile UI changes on 8 Dec 2026 and approved variant A with pictures. Made by 馬拉糕 via Codex. [Pull request #66](https://github.com/ddcharleswong/brickscout-price-checker/pull/66)

## v2.4.38 — 2026-12-08

- Added 31222 Vincent van Gogh – Almond Blossom and 11394 French Bulldog Puppy as announced sets with their UK launch RRPs for 1 January 2027. Charles asked to add both sets on 8 Dec 2026. Made by 馬拉糕 via Codex on Charles's request. [Pull request #65](https://github.com/ddcharleswong/brickscout-price-checker/pull/65).

## v2.4.37 — 2026-12-08

- Keep the last recorded Awin price and link for unavailable Entertainer sets, label the offer “Out of stock”, and exclude it from Cheapest comparisons. Append feed observations only when the price, link or stock state changes. Charles approved keeping unavailable prices on 8 Dec 2026 at 15:09. 馬拉糕 via Codex CLI. [Pull request #64](https://github.com/ddcharleswong/brickscout-price-checker/pull/64)

## v2.4.36 — 2026-12-08

- Switched the 230 The Entertainer offers to exact-set Awin tracking links on cards and set pages so ZoeBrick can earn commission from qualifying purchases. Validated tracking links in the importer and updated the affiliate disclosure. Charles approved the change on 8 Dec 2026. Made by 馬拉糕 via Codex CLI. [Pull request #63](https://github.com/ddcharleswong/brickscout-price-checker/pull/63).

- Added The Entertainer as a UK price source to broaden GBP retailer coverage on cards and set pages. Of 4,671 feed rows, 255 were LEGO and 232 had set numbers. Appended 230 observations for 215 existing sets and 15 new Pokémon and Star Wars sets. Skipped 23 LEGO non-set rows, both ambiguous 51320 puzzle rows, and 4,416 non-LEGO rows. All 230 imported sets were in stock in the feed. The new pages use the existing image placeholder because the feed image hosts were unreachable during the import. Added a repeatable importer, refreshed the asset version and Hostinger fallback snapshots, and published the price update. Made by 馬拉糕 via Codex CLI. https://github.com/ddcharleswong/brickscout-price-checker/pull/63.

## v2.4.35 — 2026-12-07

- Added 11391 Clock Tower with its official Brickset image, announced UK RRP and January launch, added 67021 Buildable Doctor Doom to the Unconfirmed watch, and published the Strange Supreme Sanctum, Arendelle Castle and LEGO Ideas reports in the public changelog. This records confirmed launch pricing and keeps rumoured prices out of price comparisons. Charles approved items 1–5 on 7 December 2026 (Europe/London). Made by 馬拉糕 via Codex. [Pull request #62](https://github.com/ddcharleswong/brickscout-price-checker/pull/62).

## v2.4.34 — 2026-12-05

- Wired up all sidebar filter checkboxes (`Available today`, `Upcoming / pre-order`, `Official exclusive`, `UK price verified`, `Hong Kong price verified`, `Taiwan price verified`, and the four GBP price bands) in [app/catalogue.tsx](app/catalogue.tsx), implemented `Best price per piece` sorting, removed two unbacked sort options (`Lowest landed price` and `Most recent sold price`), connected the `⌘ K` / `Ctrl+K` search keyboard shortcut, added `#watchlist` hash routing, and surfaced active UK discount matches inside the Watchlist alerts panel. Why: site audit found placeholder filter controls, dead sort options, and an inactive keyboard hint. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Polished responsive layout and visual alignment in [app/globals.css](app/globals.css) and static page navigation in [scripts/build-static-pages.mjs](scripts/build-static-pages.mjs): prevented mid-word nav wrapping around 769px, aligned product card CTA buttons to card bottoms, removed the stacking context on `.featured-image > .product-art` so `mix-blend-mode: multiply` blends white hero product backgrounds into the warm hero frame, tightened hero height so the primary search input sits higher above the fold, moved page-wide snow behind content (`z-index: 0`), anchored the footer to the bottom of short static pages, adjusted narrow-screen cookie banner width/spacing, and added `All sets` and `Watchlist` links to static page headers. Why: resolve visual, responsive, and navigation inconsistencies observed on `zoebrick.com`. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Added a `Content-Security-Policy` header and `includeSubDomains` on `Strict-Transport-Security` in [public/.htaccess](public/.htaccess). Why: strengthen browser transport and script/frame security headers beyond `upgrade-insecure-requests`. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Cleaned up repository and deployment bloat across [package.json](package.json), [package-lock.json](package-lock.json), `app/`, `components/ui/`, `public/`, and [scripts/hostinger-static.mjs](scripts/hostinger-static.mjs): removed committed macOS duplicate files (`app/page 2.tsx`, `app/globals 2.css`), 8 unreferenced root JSON files (`lego_all_images.json`, `lego_images.json`, `lego_batch_*.json`), legacy unreferenced assets (`public/og.png`, `public/space-set.png`, `public/brickscout-logo.svg`), 201 unreferenced `.jpg` files in `public/product-images/` (~24.5 MB), all 60 unused `components/ui/` files, and 10 unused npm dependencies, and added build-time pruning of superseded `.jpg` files from `dist/client/product-images/`. Why: eliminate dead files and cut ~210 MB of unused JPEG assets from Hostinger deployments. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Bumped `package.json` and `package-lock.json` to `2.4.34` and refreshed `scripts/hostinger-fallback/*.gz` from a clean `npm ci` production build. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Bumped the asset cache-busting query to `?v=20261205a` and synchronized the verifier and test assertions so browsers fetch updated assets after deployment. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Allowed Google Analytics and Tag Manager wildcard hosts for connections and images, and added the Analytics wildcard host to connection sources so regional analytics requests can pass the CSP. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).
- Let the static page header grow and wrap at widths up to 760px so all five navigation links remain visible below the logo. Made by Antigravity AI on Charles's Mac; reviewed and fixed up by 馬拉糕 via Codex. [Pull request #61](https://github.com/ddcharleswong/brickscout-price-checker/pull/61).


## v2.4.33 — 2026-12-02

- Added a LOW to HIGH scale and green-to-amber left borders to comparable prices on product cards, related sets and set details. Removed the sort banner and rank numbers. Charles chose Design E on 2 December 2026 because the scale already makes the cheapest-to-most-expensive order clear. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Updated the homepage and social descriptions to describe worldwide price comparison, and added homepage Organization JSON-LD alongside the updated WebSite JSON-LD to identify ZoeBrick. Charles requested this on 2 December 2026. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Made card price boxes full width, added a Cheapest label and ordered card prices by their GBP equivalents. Charles asked for a clearer cheapest-to-most-expensive cue on 2 December 2026. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Simplified displayed price rows to seller and price, retaining official price labels. Included current official RRPs in the Cheapest comparison so set 41131 highlights LEGO UK’s £19.99 RRP. Charles requested both fixes before merge. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Added 73 older LEGO Advent Calendars from 1998–2025 after Charles asked on 2 December 2026 to include all Advent Calendars in the Christmas collection. The collection now has 120 sets, including 82 calendars. Published set pages and URL redirects with 72 locally converted Rebrickable images. Set 41706 has no verified image. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Added Brickset-recorded UK RRPs for 68 calendars. Five use the existing unavailable-price display. Added one in-stock £45.99 resale offer from BuyMyBricks for sealed retired set 41131. Research by OpenRouter 研究生 from Brickset set pages and verification by 馬拉糕 against Brickset and Rebrickable. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).
- Excluded 5007710 because it is an activity book, COMCON015 because it has a non-numeric Comic-Con exclusive ID and only a US RRP, and 5702011900045 and 5702011900076 because their barcode-style IDs could not be verified and Brickset supplies no theme, RRP or image. Codex via 馬拉糕. [Pull request #60](https://github.com/ddcharleswong/brickscout-price-checker/pull/60).

## v2.4.32 — 2026-12-02

- Updated the README because it still said the homepage Retirement Tracker nav badge reflected the snapshot count after the badge was removed in v2.4.30 (PR #57). The README now explains the combined unique-set count below the tracker heading, why the static fallback needs a refresh when the retirement snapshot changes, and how product card image badges still work. Codex via 馬拉糕. [Pull request #59](https://github.com/ddcharleswong/brickscout-price-checker/pull/59).
- Bumped `package.json` and the lockfile root to 2.4.32 as required for every pull request. Asset `?v=` stays at `20261202f` because no public assets changed. Codex via 馬拉糕. [Pull request #59](https://github.com/ddcharleswong/brickscout-price-checker/pull/59).

## v2.4.31 — 2026-12-02

- Hide expired sales from current prices and simplify price rows while preserving every recorded observation. Charles requested this on 2 Dec 2026 (Europe/London). Codex for Charles via 馬拉糕. [Pull request #58](https://github.com/ddcharleswong/brickscout-price-checker/pull/58).
- Keep 11379’s ended Amazon UK discount in history and show the LEGO UK RRP as its current UK price. Expire sales without an end date after 30 days and direct seller-labelled price links to retailer domains across cards, set pages and price history. Charles requested these follow-ups on 2 Dec 2026 (Europe/London). Codex for Charles via 馬拉糕. [Pull request #58](https://github.com/ddcharleswong/brickscout-price-checker/pull/58).

## v2.4.30 — 2026-12-02

- Added lightweight page-wide Christmas snow within the existing London date window, matched the Christmas title to other homepage section headings and framed the entire shelf with a festive border, moved Seasonal ahead of Watchlist, and gave published seasonal collections square tiles so they are easier to find and browse. Removed the Retirement Tracker nav badge because 1098 counted both Brickset lists (436 retiring soon and 662 already retired, with every set matched and no overlap). The tracker heading now explains the combined unique-set count beside the section totals, with 24 cards per section initially. 馬拉糕 via Codex CLI (OpenAI). https://github.com/ddcharleswong/brickscout-price-checker/pull/57.

## v2.4.29 — 2026-12-02

- Added London-date Christmas decoration and a featured homepage shelf, plus a year-round Seasonal directory and Christmas collection connected to the existing Seasonal category. The collection makes past and present holiday builds easier to find using existing catalogue records and prices. Added a visible garland, light snowfall and frosted accents to the homepage and Christmas archive. 馬拉糕 via Codex CLI (OpenAI). https://github.com/ddcharleswong/brickscout-price-checker/pull/56.

## v2.4.28 — 2026-12-02

- Made homepage New releases follow the London calendar and fall forward to the next recorded month. The Brickset sync verified one December 2026 launch, [Mini Poinsettias (40903)](https://brickset.com/sets/40903-1), on 2 December with no UK RRP supplied. Prefetched 47 January releases and appended 45 UK RRPs for the rollover. The homepage shows 24 releases at a time, and the public price changelog lists the new RRP coverage. 馬拉糕 via Codex. [Pull request #55](https://github.com/ddcharleswong/brickscout-price-checker/pull/55).

## v2.4.27 — 2026-12-02

- Added the announced LEGO Minifigures Series 30 random pack (71054) so readers can find its release date and Brickset-sourced £3.49 UK RRP on catalogue cards and the set page. Added official press renders for all 12 figures with their Brickset reveal names, plus the group render for the catalogue card and set page. Updated the public price changelog and refreshed the Hostinger fallback. 馬拉糕 via Codex. [Pull request #54](https://github.com/ddcharleswong/brickscout-price-checker/pull/54).

## v2.4.26 — 2026-11-30

- On 30 Nov 2026 (Europe/London), Charles chose to include expired sales in the lowest-recorded set summary and metadata and to render the homepage from the same London build date as set pages so Hostinger rebuilds show the right featured prices. 馬拉糕 via Codex. [Pull request #53](https://github.com/ddcharleswong/brickscout-price-checker/pull/53).

## v2.4.25 — 2026-11-29

- Corrected the end date on 78 existing LEGO UK Black Friday sale observations to Cyber Monday, 30 November, under the [official LEGO UK Black Friday terms](https://www.lego.com/en-gb/black-friday-deals). The inclusive `offerEnds` comparison keeps the sales current at the 30 November 00:30 London rebuild and marks them past at the 1 December 00:30 rebuild. Confirmed the recorded sale prices for Titanic (10294), Home Alone (21330), Star Trek U.S.S. Enterprise NCC-1701-D (10356), The X-Files (21369), and Christmas sets 40875, 40806, 40820, 40865 and 40743. Linked 40743 to its official product page and recorded its £39.99 official RRP. Full-price holiday sets 11387, 40874, 40862, 40958, 40812, 40866, 75456, 40809, 41843 and 10370 had no official sale price to record. Updated the public price changelog and refreshed the fallback assets. Codex for Charles via 馬拉糕. Charles approved the expiry correction on 29 Nov 2026 (Europe/London). [Pull request #52](https://github.com/ddcharleswong/brickscout-price-checker/pull/52).

## v2.4.24 — 2026-11-29

- Recorded sourced UK Black Friday deals with London-date expiry on cards and set pages so expired deals remain visible without winning current prices. Added the gift-with-purchase update, two unconfirmed watch entries, and the public price changelog. Codex for Charles via 馬拉糕, approved by Charles on 29 Nov 2026 (Europe/London). [Pull request #51](https://github.com/ddcharleswong/brickscout-price-checker/pull/51).

## v2.4.23 — 2026-11-29

- Codex for Charles via 馬拉糕 prioritized the first featured and category images and removed unused Geist webfonts to speed up the homepage. Product structured data now includes recorded seller names. The existing Eiffel Tower entry gained the official 18+ age rating, and its recorded £554.99 LEGO UK RRP was verified on the card and set page. Charles approved the changes on 29 Nov 2026 (Europe/London). [Pull request #50](https://github.com/ddcharleswong/brickscout-price-checker/pull/50).

## v2.4.22 — 2026-11-29

- Codex for Charles via 馬拉糕 added factual Product descriptions, Offer availability based on recorded labels, a short lowest-recorded-price summary on set pages, and a site brief at `/llms.txt`. Charles approved this GEO / AI-search pass so AI crawlers and shoppers can read the catalogue facts, availability and recorded prices more easily. [Pull request #49](https://github.com/ddcharleswong/brickscout-price-checker/pull/49).

## v2.4.21 — 2026-11-28

- On 28 Nov 2026 (Europe/London), Codex fixed the React and static footer layouts at Charles's request because the crowded non-wrapping flex row squeezed the brand and links. The simplified footer keeps the brand, four controls and one disclosure: “Not affiliated with the LEGO Group. As an Amazon Associate I earn from qualifying purchases.” Codex moved the Rebrickable credit to the Affiliate disclosure page and removed release dates and years from product card stats.
- At Charles's request, Codex removed the homepage data summary, methodology copy, and redundant labels to make search, browsing and product listings easier to find. Static category listings keep their set counts and grids.
- Codex recorded Charles's 28 Nov 2026 LEGO UK check at 19:21 Europe/London for set 40875. The current offer was £43.99, down 20% from the £54.99 RRP, and available at the time of the check. The £54.99 history was preserved.
- Codex recorded LEGO UK Black Friday sale prices for 37 sets supplied by Charles from the sale page on 28 Nov 2026 (Europe/London). No other price changes for this batch.
- On 28 Nov 2026 (Europe/London), Codex recorded 38 more LEGO UK Black Friday sale prices supplied by Charles and 91 brand-new asking prices from Charles's screenshots of the toysdotcom Carousell HK profile. The Carousell checks record seller asks and condition, with stock unconfirmed. Prior observations were preserved.
- At Charles's request, Codex linked the two Carousell sellers’ price rows to their recorded listings or seller profiles from product cards and set pages, with links opening in a new tab.
- At Charles's request, Codex made the ZoeBrick header logo a home link on every page that resets the catalogue to All sets on a plain click. [Pull request #48](https://github.com/ddcharleswong/brickscout-price-checker/pull/48).

## v2.4.20 — 2026-11-28

- On 28 Nov 2026 (Europe/London), Codex removed the duplicate LEGO UK “Last Chance to Buy” sample, Marvel and Brick Fanatics sections from the Retiring soon tab at Charles’s request because the two Brickset sections cover their sets apart from two approved removals. Set 31378 is outside the catalogue and set 10326 has a Brickset exit date in December 2027, outside the 12-month window. Both sets were dropped from the tab. At Charles’s request, Codex renamed the tab to Retirement Tracker and replaced the former top-right product card badges with three states across the site: “Retiring soon” for upcoming Brickset exits, “Retired” for past Brickset exits, or no badge for unlisted sets. Upcoming exits take precedence if both lists contain the set. The navigation badge counts unique sets across the two Brickset sections. Codex also simplified product card stats to recorded pieces and release dates or years and renamed the existing Art category to LEGO Art at Charles’s request. The category keeps its existing route, image and 11 sets. No price changes. [Pull request #47](https://github.com/ddcharleswong/brickscout-price-checker/pull/47)

## v2.4.19 — 2026-11-28

- On 28 Nov 2026 (Europe/London), Codex added credited Retiring soon and Already retired sections to the existing Retiring soon tab after Charles asked to see upcoming and past Brickset exit dates. The 28 Nov 2026 box-only re-sync made seven Brickset API calls. The data in `data/retiring-soon.json` now holds 436 upcoming retirements and 662 already-retired sets. The upcoming total includes 126 sets that already left LEGO UK before their Brickset exit date. These sets are sorted with the other upcoming sets and their cards show “No longer sold by LEGO UK”. Both sections start with 24 cards and reveal 24 more at a time. The Hostinger fallback snapshots were regenerated. The API key stays out of the repository and build, and the Hostinger build never calls Brickset. Codex made the site English-only by replacing remaining Chinese in listing-condition notes, pre-order dates and the price changelog page with English wording, with no price changes. [Pull request #46](https://github.com/ddcharleswong/brickscout-price-checker/pull/46).

## v2.4.18 — 2026-11-28

- 馬拉糕 via Codex added a daily Rebrickable CSV sync to verify and fill names, themes, release years and piece counts for sets ZoeBrick already tracks. Charles requested a daily sync on 24 Nov 2026 and asked to check PR #32 again on 28 Nov 2026 (Europe/London). This replaces [conflicting PR #32](https://github.com/ddcharleswong/brickscout-price-checker/pull/32) after main reached v2.4.17. [Pull request #44](https://github.com/ddcharleswong/brickscout-price-checker/pull/44).

## v2.4.17 — 2026-11-28

- On 28 Nov 2026 (Europe/London), 馬拉糕 via Codex combined set price history into one GBP chart at Charles’s request so shoppers can compare the UK, Hong Kong and Taiwan on the same scale. Each market plots its lowest linked price per date, including official prices and marketplace asks. A linked data table shows the seller and native price for every plotted point. Owner-supplied Amazon UK prices stay outside history. [Pull request #43](https://github.com/ddcharleswong/brickscout-price-checker/pull/43).

- On 28 Nov 2026 (Europe/London), 馬拉糕 via Codex fixed the v2.4.17 Hostinger build failure caused by committed homepage and `/changelog` fallback snapshots that referenced client IDs from a symlinked `node_modules`. The snapshots were regenerated from a clean install, and the refresh command now refuses a symlinked `node_modules`. [Pull request #45](https://github.com/ddcharleswong/brickscout-price-checker/pull/45).

## v2.4.16 — 2026-11-27

- On 27 Nov 2026 (Europe/London), 馬拉糕 via Codex cleaned up set details at Charles’s request. The H1 badges keep Announced, Coming soon, Upcoming, Pre-order, Recently released, Reported retiring · 2026, Officially retiring soon and Gift with purchase. They hide HobbyDigi HK price, Carousell listing, Marketplace snapshot, More verification needed, Available, Current, Price unavailable and Back order. LEGO UK’s availability and checked-date chips move to the official RRP row, and the HK/TW fact rows move to relevant retailer rows with short, normalised availability. Prices by market is one list with the shared Cheapest winner first and the remaining prices sorted by GBP equivalent, with stale Amazon and unpriced rows at the end. This replaces both the separate Best price now block and the market headings. The shared winner rules are unchanged. [Pull request #42](https://github.com/ddcharleswong/brickscout-price-checker/pull/42).

## v2.4.15 — 2026-11-27

- On 27 Nov 2026 (Europe/London), 馬拉糕 via Codex added the Best price now card and highlighted the winning market row at Charles’s request. Listing cards, related sets and price sorting now use the same comparison, including fresh owner-supplied Amazon UK prices, so shoppers see the same winner on both surfaces. [Pull request #41](https://github.com/ddcharleswong/brickscout-price-checker/pull/41), replacing stacked [pull request #40](https://github.com/ddcharleswong/brickscout-price-checker/pull/40) after #39 was squash-merged.

## v2.4.14 — 2026-11-27

- On 27 Nov 2026 (Europe/London), 馬拉糕 via Codex updated listing and related-set cards after Charles found that set 31215’s card still omitted the Amazon UK price in v2.4.13. Cards now show the same owner-supplied Amazon UK prices as set detail pages. These display-only prices stay outside featured and cheapest-price calculations, structured offers, Sources and price history. The price-update procedure and automated consistency test require both surfaces to be updated together. [Pull request #39](https://github.com/ddcharleswong/brickscout-price-checker/pull/39).

## v2.4.13 — 2026-11-27

- On 27 Nov 2026 (Europe/London), 馬拉糕 via Codex moved the Amazon UK link into the United Kingdom panel in Prices by market at Charles’s request. The card displays owner-supplied prices from his Amazon.co.uk screenshots for 31215 (£117.99), 31218 (£70.99) and 21034 (£26.00), excluding the unapplied 21034 voucher. These amounts are display-only and excluded from structured offers, price history and cheapest-price calculations. The Associates statement appears only in the set-page footer alongside the Affiliate disclosure link. The yellow buy button uses text only because the [UK Associates Trademark Guidelines](https://affiliate-program.amazon.co.uk/help/operating/policies/) require Amazon-supplied, unaltered marks. [Pull request #38](https://github.com/ddcharleswong/brickscout-price-checker/pull/38).

## v2.4.12 — 2026-11-27

- On 27 Nov 2026 (Europe/London), 馬拉糕 via Codex added an affiliate disclosure page, footer disclosures, and Amazon UK search links on set pages after Charles created Associates ID `zoebrick-21` and approved opening this pull request. The existing Contact Us page remains available. At Charles’s request, a per-set ASIN override map replaces the catalogue-number search link with a direct Amazon UK product link for approved entries, including `31218` → `B0FPXFJKPN`, `31215` → `B0DHSF7W4X` (Vincent van Gogh – Sunflowers), and `21034` → `B01J41MPF8` (Architecture London). Recorded prices exclude Amazon. [Pull request #37](https://github.com/ddcharleswong/brickscout-price-checker/pull/37).

## v2.4.11 — 2026-11-25

- On 25 Nov 2026 (Europe/London), 馬拉糕 via Codex regenerated the Hostinger homepage and `/changelog` snapshots so their client-reference IDs match the deployed bundle and added a build-time check for those IDs. The v2.4.10 snapshots came from a checkout with a symlinked `node_modules`, so both routes showed “This page couldn't load” from about 19:46 until the fix. Set and category pages were unaffected. [Pull request #36](https://github.com/ddcharleswong/brickscout-price-checker/pull/36).

## v2.4.10 — 2026-11-25

- On 25 Nov 2026 (Europe/London), 馬拉糕 via Codex added interactive charts and source-linked recorded price ranges to set pages after Charles asked for camelcamelcamel-style price history. Charts keep each currency on its own scale and separate Carousell asking prices from retailer prices. Sources now appears at the bottom of each set page where source links remain after de-duplication, as Charles requested. [Pull request #35](https://github.com/ddcharleswong/brickscout-price-checker/pull/35).

## v2.4.9 — 2026-11-25

- On 25 Nov 2026 (Europe/London), 馬拉糕 via Codex made Prices by market amounts open their stored sources after Charles reported that clicking the Godzilla prices did nothing. Set 21375’s UK RRP opens Brickset, the stored source. No official LEGO UK product listing is recorded for that price. At 19:16–19:17, Charles also requested compact Related sets cards with one featured price and its shop, product card images that open their set pages, and removal of the homepage October 2026 archive control and filter. October sets remain in the catalogue. At 19:18–19:19, Charles asked to remove the BidBuy4U link beside Browse categories and replace the rounded active navigation underline with darker, bolder text. [Pull request #34](https://github.com/ddcharleswong/brickscout-price-checker/pull/34).

## v2.4.8 — 2026-11-24

- On 24 Nov 2026 (Europe/London), 馬拉糕 via Codex CLI added a Contact Us page at `/contact/` and footer links after zoebrick.com email was set up that day. The page links to `hello@zoebrick.com` via mailto and has no form. [Pull request #33](https://github.com/ddcharleswong/brickscout-price-checker/pull/33).

## v2.4.6 — 2026-11-24

- 馬拉糕 via Codex for Charles added 17 Marvel sets to Retiring soon using LEGO UK product pages checked on 24 Nov 2026, alongside the 7 Oct Last Chance to Buy sample. Charles sent the Instagram reel and asked to add these sets on 24 Nov 2026 (Europe/London). [Pull request #31](https://github.com/ddcharleswong/brickscout-price-checker/pull/31).

## v2.4.5 — 2026-11-24

- 馬拉糕 via Codex removed Notes from set pages, kept gift-with-purchase conditions, and added the Rebrickable catalogue credit to the site footer. Charles asked at 01:01 Europe/London on 24 Nov 2026 whether the product-page Notes block could be removed. [Pull request #30](https://github.com/ddcharleswong/brickscout-price-checker/pull/30).

## v2.4.4 — 2026-11-24

- 馬拉糕 via Codex added LEGO 67006 The Marvel Skyline to the catalogue with its own Marvel set page, local official photo and a fifth spot in the homepage featured picks. Charles approved the catalogue and featured addition at 00:27 Europe/London on 24 Nov 2026. [Pull request #29](https://github.com/ddcharleswong/brickscout-price-checker/pull/29).

## v2.4.3 — 2026-11-23

- On 23 Nov 2026, 馬拉糕 via Codex hid the featured carousel, category directory and New releases while a catalogue search or filter is active, so results follow the search hero. Catalogue search now matches accented and spaced names such as “Poké Ball” when visitors type “Pokeball”. Charles requested the change at 15:27 on 23 Nov 2026 after searching for Pokeball on his phone and finding New releases between the search box and the results. [Pull request #28](https://github.com/ddcharleswong/brickscout-price-checker/pull/28).

## v2.4.2 — 2026-11-23

- 馬拉糕 via Codex removed the price changelog from site navigation and the sitemap and added `noindex, follow` to the page while keeping its direct URL working. Charles asked on 23 Nov 2026 to hide the public changelog from visitors and search engines. [Pull request #27](https://github.com/ddcharleswong/brickscout-price-checker/pull/27).
- 馬拉糕 via Codex updated the homepage to the featured picks Charles chose on 23 Nov 2026: Dragon Ball (11390), Eiffel Tower (10307), Grand Piano (21323), and Godzilla (21375). Added Eiffel Tower to the catalogue with its own set page so it could appear among the picks. [Pull request #27](https://github.com/ddcharleswong/brickscout-price-checker/pull/27).

## v2.4.1 — 2026-11-22

- 馬拉糕 via Codex wired WebP thumbnails from 18 repository JPEGs, 430 Rebrickable images, and 3 Brickset replacements into the catalogue, set pages, and social previews. This filled 52 missing images and removed 399 hotlinks so the catalogue can serve its product photos locally. Shopline was left unfetched because its robots.txt disallows this crawler. Bumped the public asset cache token to `20261122h`. [Pull request #26](https://github.com/ddcharleswong/brickscout-price-checker/pull/26).

## v2.4.0 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex moved recorded videos, set facts, source links, price history, and watchlist controls to the static set pages at Charles's request. Catalogue cards and featured picks now open those pages directly, so visitors can compare recorded prices and sources in one place. Removed the demo price alert, condition selector, and placeholder market-value and confidence UI. [Pull request #25](https://github.com/ddcharleswong/brickscout-price-checker/pull/25).

## v2.3.3 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex made sitemap.xml and other XML files declare UTF-8 with a response header, because Hostinger ignored the v2.3.2 ForceType rule, at Charles's request, so the sitemap's encoding is explicit. Link: [Pull request #24](https://github.com/ddcharleswong/brickscout-price-checker/pull/24).

## v2.3.2 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex gave PNG images a one-week cache because Hostinger did not apply the versioned-asset rule to PNGs, and made sitemap.xml declare UTF-8, at Charles's request after the v2.3.1 live check, so repeat visits load faster and the sitemap's encoding is explicit. [Pull request #23](https://github.com/ddcharleswong/brickscout-price-checker/pull/23).

## v2.3.1 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex enabled the hosting rules prepared in v2.3.0 after Charles approved them. Redirected www to apex, guarded HTTP-to-HTTPS redirects, redirected /index.html to /, enabled UTF-8, and added cache headers that require HTML revalidation and keep versioned assets for a year. These changes remove duplicate URLs for search engines and speed up repeat visits. [Pull request #22](https://github.com/ddcharleswong/brickscout-price-checker/pull/22).

## v2.3.0 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex applied Charles’s requested audit fixes and introduced theme-and-name URLs for sets. Updated search and social metadata, hid unrecorded facts, and converted referenced local JPEGs to smaller WebP images. Added permanent redirects and fallback pages to preserve existing set links. Prepared additional hosting rules for Charles’s approval. [Pull request #21](https://github.com/ddcharleswong/brickscout-price-checker/pull/21).
- On 2026-11-22, 馬拉糕 via Codex added Modular Buildings search aliases, including 街景, and nine missing sets at Charles’s request. Exact set numbers, English names, release years, and piece counts came from Rebrickable’s public dumps. The new sets have no recorded price. [Pull request #21](https://github.com/ddcharleswong/brickscout-price-checker/pull/21).

## v2.2.0 — 2026-11-22

- On 2026-11-22, 馬拉糕 via Codex applied verified English names and theme assignments so sets are easier to find across the catalogue. Converted 721 Chinese or mixed-language names, reduced Other LEGO Sets by 289, and added a VIDIYO category for its three sets. Recorded two unresolved theme assignments for review and refreshed the category thumbnails and Hostinger snapshots. [Pull request #20](https://github.com/ddcharleswong/brickscout-price-checker/pull/20).

## v2.1.0 — 2026-11-21

- On 2026-11-21, 馬拉糕 via Codex updated shared product cards to show the three cheapest prices, with a chevron to expand the rest. Charles requested the change to keep collapsed card heights consistent. [Pull request #19](https://github.com/ddcharleswong/brickscout-price-checker/pull/19).

- On 2026-11-21, 馬拉糕 via Codex simplified product cards at Charles’s request to show only the seller and price in each offer row. All prices are bold and the cheapest is largest. Check dates, stock, source types and other offer details are available on the set page. [Pull request #19](https://github.com/ddcharleswong/brickscout-price-checker/pull/19).

- On 2026-11-21, 馬拉糕 via Codex, requested by Charles, made the homepage category shortcuts fill one row, with All sets first and the remaining categories ranked by catalogue set count. The previous nine-tile grid wrapped into a row and a half on desktop. The row scrolls horizontally on mobile. [Pull request #19](https://github.com/ddcharleswong/brickscout-price-checker/pull/19).

- 馬拉糕 via Codex, requested by Charles, added opt-in Google Analytics 4 across the site, a cookie banner with a footer control to withdraw consent, and a Privacy & Cookies page so visitors can make an informed choice about analytics. Added popular category shortcuts, alias-aware search and a full A–Z category directory to make themes easier to find. Unified product cards across the site and made the cheapest recorded offer easier to distinguish from other prices. Updated the homepage and metadata to describe price comparison across the whole LEGO catalogue. Refreshed the Hostinger snapshots to ship the changes on the homepage and price changelog. [Pull request #19](https://github.com/ddcharleswong/brickscout-price-checker/pull/19).

## v2.0.0 — 2026-11-21

- Codex for Charles via 馬拉糕 added static category and set pages, SEO metadata and JSON-LD, an expanded sitemap, Apache routing, and a styled 404 page because the owner approved the planned category and product pages release. [Pull request #18](https://github.com/ddcharleswong/brickscout-price-checker/pull/18).

## v1.3.0 — 2026-11-21

- Codex for Charles via 馬拉糕 removed prototype and research wording, replaced the top banner with a small price-date note, and merged the category tiles into one uniform, de-duplicated grid with normalized filters and counts because the owner said the site is live and reported inconsistent, duplicated category tiles. Added a footer version label sourced from `package.json` so readers can identify the live release. [Pull request #17](https://github.com/ddcharleswong/brickscout-price-checker/pull/17).

## v1.2.0 — 2026-11-21

Version assigned retroactively.

- Codex for Charles via 馬拉糕 added product-image localization, moved the full catalogue out of the initial JavaScript, added pictured category tiles and an F1 filter, and enlarged site typography because the owner asked to finish the deferred audit items and requested category tiles with pictures and larger fonts. Rounded panels, cards and controls and added subtle motion because the owner asked for a rounder, livelier site. Converted 729 existing repository JPGs so 738 catalogue products now use local WebPs, including nine downloaded LEGO images. Shopline images were not downloaded because its robots.txt disallows the downloader. Included the operator’s 1,133 BidBuy4U recrawl observations and recorded the refresh publicly. Marked the undated set 10214 HobbyDigi row unverified and excluded undated or invalid-date rows from offers, trends and latest-price calculations. [Pull request #16](https://github.com/ddcharleswong/brickscout-price-checker/pull/16).

## v1.1.0 — 2026-11-21

Version assigned retroactively.

- Codex for Charles via 馬拉糕 updated the public domain, page metadata, crawler files, favicon, product image handling, initial catalogue rendering and Apache response headers for the 21 November 2026 site audit. Added the ZoeBrick name, logo, icons and social sharing image after the owner chose the ZoeBrick brand and zoebrick.com domain. [Pull request #15](https://github.com/ddcharleswong/brickscout-price-checker/pull/15).

## Before v1.1.0

## 2026-11-21

- Codex for Charles via 馬拉糕 appended 22 more UK Smyths Toys in-store shelf-price observations across Speed Champions, Technic, Architecture and Editions/Botanicals after the owner sent four more photos from the same visit (request t835u). Updated the visit notes, public price changelog and regression tests. [Pull request #14](https://github.com/ddcharleswong/brickscout-price-checker/pull/14).

- Codex for Charles via 馬拉糕 appended eight UK LEGO Speed Champions observations to record Black Friday shelf deals seen in a Smyths Toys store on 21 November 2026. Documented the shelf labels, updated the public price changelog, added display coverage and refreshed the Hostinger fallback. Pull request `https://github.com/ddcharleswong/brickscout-price-checker/pull/14`.

- Codex for Charles via 馬拉糕 added six announced LEGO set pages so shoppers can check sourced launch details, gift-with-purchase terms, and announced UK RRPs. Appended four linked RRP observations including the existing Godzilla set and kept those references out of retailer offer rankings. Recorded the conflicting Prosperity Lion reports, updated the public price changelog, and refreshed the Hostinger fallback for both routes. Pull request `https://github.com/ddcharleswong/brickscout-price-checker/pull/12`.

- Codex for Charles via 馬拉糕 updated the regression test for set 11386 to expect the latest product check date after the Costco UK price append, while preserving the BidBuy4U pay-today and list-price assertions. Pull request `https://github.com/ddcharleswong/brickscout-price-checker/pull/13`.

- Codex for Charles via 馬拉糕 fixed the Costco UK recrawl to keep slugged HTTPS product links ending in a numeric `/p/{id}`, so real category cards can produce price observations. Added regression coverage for the full path and tracking removal. Pull request `https://github.com/ddcharleswong/brickscout-price-checker/pull/13`.

- Codex for Charles via 馬拉糕 added Costco UK as a price source so BrickScout can compare verified UK member prices. The 2026-11-21 London crawl fetched four LEGO category pages and inspected 91 cards. It matched 89 cards to unambiguous set numbers, skipped two assortments with multiple model numbers and removed one cross-page duplicate before appending 88 unique observations. Each is labelled **Member price**, dated 2026-11-21 and linked to the exact HTTPS product page. Of the 88 set numbers, 58 have existing BrickScout product pages and 30 are stored for future catalogue coverage. Pull request `https://github.com/ddcharleswong/brickscout-price-checker/pull/13`.

## 2026-11-20

- On 2026-11-20 (Europe/London), Codex via 馬拉糕 refreshed the committed Hostinger prerender fallback from a successful local production prerender of current main after PRs #9 and #10. The refresh updates `index.html.gz` and `index.rsc.gz` and adds `changelog.html.gz` and `changelog.rsc.gz` so Hostinger can serve `/changelog`. Hostinger cannot prerender, so deployments were still serving a stale snapshot with an old catalogue and NobrickDeal offers, and `/changelog` returned 404. Pull request: `https://github.com/ddcharleswong/brickscout-price-checker/pull/11`.
- Codex via 馬拉糕 updated the product-page Price history panel with a zero-based ranked comparison displaying prices in their original currencies so similar prices aren't visually exaggerated. The panel includes dated official LEGO UK prices with HTTPS links and shows sparklines only for seller series with observations on at least two distinct dates. This PR also expands weekly recrawl discovery, dry-run checks and reporting so maintainers can assess coverage safely. Pull request: `https://github.com/ddcharleswong/brickscout-price-checker/pull/10`.
- Codex via 馬拉糕 made the cheapest linked regional offer prominent on catalogue cards in its original currency with its market and seller, and uses the same winner for “Lowest current price” sorting. FX conversion to GBP is internal only. Builds check Frankfurter v2 at most once per Europe/London day and retain the last cached rates if the refresh fails. The initial cache uses the Federal Reserve Board H.10 release. Offers need a recorded HTTPS seller link and a rate. Sold-out and marketplace asking prices stay eligible and keep their labels. Within 1% of the minimum, confirmed current retail gets priority, then the lower GBP comparison amount, UK/HK/TW order, and existing seller order. Official RRP is a reference fallback only when there are no linked non-RRP offers. Removed the header UK/HK/TW selector because the site is English only. The top offer is shown only once on each catalogue card because Charles saw the same BrickDeal HK$120 row under the top price on set 10371. Catalogue cards now also list recorded official LEGO UK prices and any recorded official HK or TW prices in their original currency, with the source link and recorded availability. Charles noticed the card for set 10371 omitted the official £17.99 Coming Soon price even though the product page and price were recorded in the repo. Card offers also deduplicate Carousell URLs that share a listing ID. Remaining card offers and the detail price comparison now sort cheapest to most expensive using the same internal GBP conversion as the top price. Charles saw £17.99 listed second on set 10371 even though cheaper offers were available. Pull request: `https://github.com/ddcharleswong/brickscout-price-checker/pull/9`.
- Codex via 馬拉糕 backfilled the missing HobbyDigi and BrickDeal changelog entries, replaced Carousell links that used LEGO set numbers as listing IDs with recorded BrickDeal listing URLs, and clarified the Carousell and HobbyDigi Hong Kong sources in the README and the Carousell source wording on `/changelog`. Pull request: `https://github.com/ddcharleswong/brickscout-price-checker/pull/8`.
- Codex via 馬拉糕 removed NobrickDeal at Charles’s request because its Carousell account no longer exists. This is an explicit exception to the append-only price history policy. Removed 3 `nobrickdeal (Carousell)` offers and 857 `nobrickdeal (In's Point)` snapshot offers. Of the snapshot offers, 535 were attached to sets that remain in the catalogue and 322 were the sole source for products that leave the catalogue. Sets 11382 (Hubble Space Telescope), 21372 (La Catrina) and 72537 (Derpy Tiger and Sussie Bird) remain available in the catalogue from other sources and lose both NobrickDeal offers. [PR #8](https://github.com/ddcharleswong/brickscout-price-checker/pull/8).
- Codex via 馬拉糕 restored catalogue pages for 122 BrickDeal sets after the NobrickDeal snapshot removal. Every displayed price links to its recorded HTTPS source. This can be an exact listing or product page, a seller profile, or another recorded seller URL such as a search or category page. [PR #8](https://github.com/ddcharleswong/brickscout-price-checker/pull/8).
- Codex via 馬拉糕 added `AGENTS.md`, `CONTRIBUTING.md`, and a README pointer requiring humans and AI tools to record what changed, why, who made the change, the Europe/London date, and the pull request link for every change so later contributors can see past work. Pull request: `https://github.com/ddcharleswong/brickscout-price-checker/pull/7`.

## 2026-11-16

- @ddcharleswong added the BrickDeal profile snapshot (`74ff491`). The 15 November records cover 19 visible-listing asking prices and 14 additional boxed-set listings, for 33 already-recorded set IDs. Ten direct-page rechecks on 16 November covered 11390, 11388, 11377, 71836, 11386, 40900, 75457, 40889, 76334 and 10371, preserving the 15 November rows.
- Appended 978 HKD marketplace asking-price observations from the user-supplied 15 November profile-text snapshot, covering the remaining eligible boxed-set IDs after excluding the 33 already recorded from the 1,011 distinct eligible IDs. The batch retains only the seller profile URL, with no individual listing URLs or direct-page verification. The 1,556-card capture was partial because the profile still showed “View more”. The prices are seller asks, with no completed-sale evidence or independent confirmation of current stock.
- Added 137 catalogue records from Rebrickable set and theme data in `app/brickdeal-snapshot-products.ts`, without inferring ages or LEGO RRP. Of these, 134 local JPEGs decode and 10781, 10782 and 60290 have no local image. Excluded 294 Minifigure-related cards because single figures and complete-series bundles share series set IDs.

## 2026-11-15

- @ddcharleswong added seven HobbyDigi Hong Kong offers (`42fedd8`) after checking exact product pages on 2026-11-14. Set 21375 was available to order at HK$2,949 (regular HK$3,299), with LEGO's announced release from 27 November 2026 recorded separately. Sets 30723, 30728, 30732 and 30736 were in stock at HK$49 each and retained as buildable polybag mini-builds. Sets 40898 and 40900 were in stock at HK$499 and HK$199 respectively. Category pages were used only for discovery, so this was a targeted update. The README and public `/changelog` were updated.

## 2026-11-14

- @ddcharleswong appended 17 dated HobbyDigi Hong Kong product-page observations for already-catalogued sets (`a096ef7`). The Traditional Chinese Hong Kong (`zh_hant_hk`) records were checked on 2026-11-14 and retain displayed HKD prices and availability wording, including pre-order windows where shown. All rows are `retailer-ask` observations, and previous rows were preserved.
- Append 230 dated LEGO Certified/Authorized Store price observations to `data/prices.json`: 115 Kidsland Hong Kong offers in HKD and 115 LCSTW Taiwan offers in TWD. Preserve direct product URLs, displayed prices, optional list prices, check dates and cautious availability; exact set-number matching only, with five unmatched source IDs per market excluded. Existing price history is unchanged.
- Add a public `/changelog` page and catalogue-footer link documenting the snapshot scope, sources and matching caveats; mirror its static HTML to a directory index for Hostinger's extensionless route. Set 21067 was recorded at HK$2,184 (regular HK$2,299) and NT$7,999 (regular NT$10,999); both store pages indicated sold out.

## 2026-11-12

- Add a phone product-page layout: stacked product header, 2×2 metrics, comparison cards, wrapping evidence, market panels and monthly charts, and a full-width 16:9 video player with stacked video choices. Preserve the measured desktop header grid (`300px 1fr 280px`) and typography. CSS parse/rule checks pass at 360/390/430px and 1440px, and the two-video integrity check passes. Visual checks at 360/390/430px and 1280px desktop on 12 Nov 2026 (Europe/London) confirm the stacked phone layout, 2×2 metrics, comparison cards, 16:9 player, no horizontal page overflow (`scrollWidth` equals `clientWidth`), and the unchanged desktop header grid.

- Refresh the committed Hostinger HTML/RSC fallback from a successful local production prerender on 12 Nov 2026 (Europe/London), so staging serves the 11390 video-section assets and the new phone product-page CSS (`index.EB1IKv-E.css`). Catalogue typography remains 1,626 researched sets and NT$4,320; the four remaining 1205 strings are set number 11205 only.

- Refresh the committed Hostinger HTML/RSC fallback from the verified clean `8b2eb67` prerender to the post-BidBuy 1,626-product catalogue (12 Nov 2026, Europe/London). Product data is unchanged. Verified both artifact hashes, decompressed catalogue headings and NT$4,320, and deletion/restoration through the Hostinger static and asset-retarget scripts. The local production build generated assets but could not prerender because localhost listeners are blocked (`listen EPERM`); used the verified earlier build artifacts.

## 2026-11-11

Validation for this sync: coverage and history-prefix checks match 1,205 prior shelf sets, 421 additions (169 sold out), and 935 appended observations. BidBuy sync regression tests (3 checks), existing recrawl parser tests, importer syntax and `git diff --check` pass. Full build/lint/typecheck could not run: dependency installation failed with registry DNS `EAI_AGAIN`; Vinext/Oxlint/TypeScript are unavailable in this checkout.

- Sync the saved BidBuy boxed crawl: 1,153 currently listed sets plus retained 40902 (1,154 Taiwan records); add 421 shelf sets including 169 still-listed sold-out sets. Append 935 dated BidBuy4U price observations without rewriting history. Use the recorded pay-today checkout/payment amount as the displayed market reference across all markets and sellers; retain list/original figures only as secondary observation data (11390: NT$4,320 reference, NT$4,799 list, sold out; 11386: NT$6,400 reference). Wire dated prices into cards and offers as well as market panels, use pay-today amounts and current check dates, and clarify the footer. Remove the importer’s five-page cap: fetch 48 at a time until a short/empty page with polite headers/delay and exact source URLs. No live BidBuy fetch was used for this sync.

- Use £, HK$ and NT$ consistently in the market panel and history tooltips. Remove invented September card check dates; prefer the latest dated observation for the selected market/seller, then real catalogue dates, with an explicit missing-date label. Label the October navigation as an archive, keep snapshot dates source-specific in the footer, and fix watchlist set/sets pluralisation.
- Add polite, append-only price recrawling with reviewed BidBuy4U/HobbyDigi HTML parsers, parser checks and refresh instructions. Live coverage on 11 November: 241 unique URLs attempted, 231 succeeded, 8 skipped and 2 blocked across LEGO UK, HobbyDigi and BidBuy4U; append 231 dated rows while preserving both original 10214 records. Stop UK/HobbyDigi on challenges; skip uncertain pages and redirects. HobbyDigi 10214 remains HK$2,099 and now shows backorder; no new UK price was verified. See `docs/recrawl-2026-11-11.md`; full-catalogue verification remains outstanding.

- Add a multi-video product section with one switchable HTML5 / privacy-friendly YouTube player and labelled source links. Migrate the existing 11390 LEGO official 30-second shopper MP4 into the video list, followed by the Blocks magazine designer interview (a third-party interview, not an official LEGO upload). These are the only two videos on 11390; no KOL or unboxing videos added. Sources verified 11 November 2026 (Europe/London). Focused checks: `node scripts/check-product-videos.mjs` passes; lint remains at 133 errors and TypeScript at 98, with identical diagnostics to HEAD. Build is blocked by sandbox `listen EPERM` on `127.0.0.1`; desktop / 390px browser validation remains pending.


- Add append-only multi-market price observations and data-defined Hong Kong, Taiwan and UK markets. Seed Tower Bridge’s recorded LEGO UK RRP and undated HobbyDigi asking price. Product details show latest prices per seller across markets, with catalogue observations for unmigrated sellers and explicit missing-price/date labels. Add monthly Recharts bars from dated data-file observations, separate currency scales, and contributor instructions for adding prices and markets.

- Replace the stale 7 Oct Hostinger HTML/RSC snapshot with a current prerender of all 1,205 products. Existing Vinext prerenders are kept; the snapshot is restored only when HTML is missing, and `scripts/hostinger-retarget.mjs` still rewrites asset hashes. Refresh the committed fallback after a successful local prerender with `node scripts/hostinger-static.mjs --refresh`.
- Configure metadata with `SITE_URL` / `NEXT_PUBLIC_SITE_URL`, defaulting to `https://yellow-fox-979107.hostingersite.com`. Localhost metadata bases are rejected, and the fallback script applies the configured public base. Published HTML no longer uses `http://localhost:3000` for og/metadata URLs.
- Replace 527 broken HobbyDigi `/en_us/legor-NNNNN` links with the verified Magento search URL `https://www.hobbydigi.com/en_us/catalogsearch/result/index/q/{setNumber}`. Keep the already-verified 21067 product URL. Do not invent product slugs. Hide product/offer anchors when the value is not an absolute http(s) URL, including `hkSource: 'None'` and `source: 'Carousell Hong Kong listing snapshot'`. Prices and other product fields are unchanged.
- Persist an initially empty watchlist in `localStorage` under `brickscout.watchlist` after mount (no 21371 pre-seed). The bell button opens a simple "no alerts yet" panel; the mobile menu button toggles header navigation. Both controls have accessible names.

Verification (11 Nov 2026, Europe/London): `npm run build` exits 0 and prerenders the current catalogue ("Explore 1205 researched sets"). Built and fallback-restored `index.html` have `og:image` `https://yellow-fox-979107.hostingersite.com/og.png` and no localhost metadata. Removing the prerendered HTML and running the Hostinger scripts restores the current fallback byte-for-byte after retargeting; a custom `SITE_URL` is applied. Locally served homepage and hashed assets return HTTP 200. 21/21 sampled HobbyDigi links return HTTP 200 (20 search URLs plus the 21067 product URL); no short `/en_us/legor-NNNNN` links remain. Lint: 133 errors versus 134 on HEAD (one pre-existing unlabelled-control error fixed by the new button aria-labels); no new lint errors. TypeScript: 98 errors, unchanged versus HEAD, no new errors.
