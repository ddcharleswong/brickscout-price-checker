# ZoeBrick Price Checker

ZoeBrick is a LEGO price-comparison site. It brings together UK, Hong Kong, and Taiwan pricing, product photography, release information, category browsing, source confidence, and a local watchlist in one responsive catalogue.

## Live sites

- Hostinger production: https://zoebrick.com/
- Hostinger staging: https://yellow-fox-979107.hostingersite.com/
- Original Sites deployment: https://brickscout-price-checker.ukddcharleswong.chatgpt.site/

## Data sources

- UK catalogue and official product information: LEGO UK and selected UK retailers
- LEGO UK official GBP list prices: exact set-number matches on LEGO UK product pages
- Current LEGO UK store price and availability snapshot: [New LEGO Sets and Toys](https://www.lego.com/en-gb/categories/new-sets-and-products), matched to exact LEGO product URLs
- UK member prices: the [Costco UK LEGO category](https://www.costco.co.uk/Toys-Baby-Child/Toys-Games/Lego-Construction-Toys/c/cos_4.1.6) supplies dated GBP offers with direct product links for verified set matches. Costco publishes these prices for [members and online-only annual subscribers](https://www.costco.co.uk/how-we-differ).
- UK retailer asking prices: The Entertainer supplies in-stock GBP offers via its Awin product feed, with per-product Awin tracking links.
- Hong Kong retail asking prices: [HobbyDigi's Traditional Chinese Hong Kong LEGO catalogue](https://www.hobbydigi.com/zh_hant_hk/lego), with exact product-page URLs in the dated observations.
- Carousell Hong Kong marketplace asking prices: [BrickDeal](https://www.carousell.com.hk/u/brickdeal_ins145_ins146/). Marketplace asks can be lower than typical retail asking prices. They provide no evidence of completed sales or independent confirmation of current stock.
- Taiwan prices, categories, and selected product photography: [BidBuy4U](https://www.bidbuy4u.com.tw/pages/sets-category)
- Taiwan prices from the daily Hermes CSV: LEGO Authorized Store Taiwan ([LCSTW](https://www.lcstw.com.tw/)) and Coupang Taiwan as listed by [Yellow Brick DB](https://www.yellowbrickdb.com/coupang_set_list)
- Hong Kong LEGO Certified Store prices: [Kidsland](https://lego.kidslandgroup.com/categories/2026-new), with direct product-page links in the November observations. Later prices come from the daily Hermes CSV, which has the price Kidsland charges (5% off the full price on most sets), not the full price; new sets link to the shop’s product list
- Taiwan LEGO Authorized Store prices: [LCSTW](https://www.lcstw.com.tw/categories/2026), with direct product-page links in the dated observations
- LEGO set-theme classifications: [Rebrickable's downloadable LEGO catalog](https://rebrickable.com/downloads) (`sets.csv.gz` and `themes.csv.gz`, checked 8 October 2026)
- Upcoming 2026 releases: [Jay's Brick Blog](https://jaysbrickblog.com/complete-list-of-upcoming-2026-lego-sets/)

## Product catalogue and name format

The catalogue combines the core LEGO product list with regional-only products that have a source-backed listing. Products are deduplicated by LEGO set number so a set sold in multiple markets appears as one product with separate market offers. HobbyDigi Hong Kong listings can add a product even when it is not yet in the core catalogue; non-LEGO accessories such as display cases, lighting kits, loose minifigures, and parts are excluded from the LEGO set catalogue.

Product names use the format `Lego {set number} {English product name}` (for example, `Lego 11383 Mayor Manor`). Names are maintained in English; where a verified descriptive name is not available, the set-number-only name is used rather than an invented title. Set numbers are the matching key across product and offer records.

The product catalogue is broader than the market-price coverage: a product record does not imply that an offer is available in every market. Offers retain the source, market, currency, and any available list/special-price distinction. HobbyDigi prices are retailer offers, not LEGO official RRP or completed-sale prices; availability is only as current as the captured source record.

Product names, release years, piece counts, set images, and categories for records without those details are matched by exact set number to Rebrickable's downloadable LEGO-set catalogue (`sets.csv.gz` and `themes.csv.gz`); images are stored locally as `public/product-images/{set}.jpg`. Age recommendations are marked unverified when the source catalogue does not provide them. Categories are grouped under parent themes (for example, Technic, Ideas, or Star Wars). A small number of generic `Other` records are assigned a descriptive category from the product itself (such as Gaming or Home & Decor); LEGO part-design numbers are labelled `Parts` rather than treated as set themes. Rebrickable is acknowledged as the source of the catalog data and images; see its [catalog download terms](https://rebrickable.com/downloads).

As of 8 October 2026, the displayed catalogue contains 1,205 products and all 1,205 have a local JPEG image. The four LEGO part-design records previously missing images (2417, 2423, 24866, and 32607) have been removed because the catalogue focuses on sets and collectible Minifigure series, not loose parts.

Prices and availability can change. Retailer records are matched by LEGO set number and retain their local currencies: GBP, HKD, and TWD.

Tower Bridge (21067) has two separately recorded Hong Kong asking prices checked 7 October 2026: HobbyDigi at HK$1,769 (regular HK$2,299; page showed in stock and new), and toysdotcom on Carousell at HK$1,700. The Carousell search result matches set 21067 and describes it as new, but Carousell's direct listing page was blocked by Cloudflare during verification, so current availability is unconfirmed. The recorded Carousell listing is linked as the source of the asking price.

On 7 October 2026, a Carousell Hong Kong search result showed toysdotcom asking HK$180 for set 40924 Megatron Robot & Vehicle. Current stock is unconfirmed.

## Features

- Search by set number, product name, or theme
- Browse LEGO categories and sets
- Retirement Tracker tab lists upcoming and past Brickset exit dates for tracked sets
- Home-page “Best LEGO deals right now” section, chosen automatically from the recorded UK prices
- Switch between UK, Hong Kong, and Taiwan prices
- Search regional-only products by their LEGO set number, including products sourced from HobbyDigi
- Sort by price, discount, piece count, and data confidence
- Product detail views with source links and price evidence
- Current lists include prices checked up to 30 days ago, including day 30. Official LEGO RRPs remain valid until retirement. Older prices remain in history. “Cheapest” excludes sold-out offers. Owner-supplied Amazon UK prices retain their separate 14-day eligibility rule.
- Product cards lead with the cheapest current price and show only the shop, its market and the price in its original currency in each row. Set pages hold check dates, stock and source types. No cross-currency savings are inferred
- Set pages show an interactive price history chart. It opens with the lowest price in every market together, in pounds; each market also has its own chart in its own currency, with LEGO's full price for comparison.
- Browser-local watchlist and demo price alerts
- Responsive desktop and mobile layouts

## Price data and refresh status

Retailer offers are independent, source-specific observations, not a single blended market price. The UK benchmark is the LEGO UK official price in GBP; Hong Kong and Taiwan offers, when recorded, remain in HKD and TWD. Hong Kong listing asks are kept distinct from official RRP and sold-price evidence; user-provided snapshots are retained as source records and are not independently live-verified. Savings are shown only when the offer and benchmark share a currency and market.

The displayed product table covers brick-buildable LEGO sets and collectible Minifigure series, including blind-box packs. Individual loose parts are excluded; buildable mini-builds, polybags, and brick-built display models remain eligible. Collectible Minifigure products are grouped under the dedicated “Collectible Minifigures” category, shown first in the category directory, and retained to support a planned blind-box identification scanner.

LEGO UK product pages were checked on 8 October 2026 by exact set number. The official-price source file contains 1,171 verified LEGO UK GBP list prices across 1,214 distinct product numbers; values and their official source URLs are stored in `app/lego-uk-official-prices.ts`. This is the LEGO UK market, not a Hong Kong price or a currency-converted estimate. Prices are the official list-price field, not a discounted checkout price, and do not imply that a product is currently available. The other 43 product numbers have no verifiable GBP list price on a matching LEGO UK product page (for example, retired pages that are unavailable or pages without a price field) and remain unverified rather than being assigned an inferred historical price.

The LEGO UK “New LEGO Sets and Toys” page listed 137 products when checked on 8 October 2026. Its exact product IDs, listed GBP prices, product-page URLs, and store availability are recorded in `app/lego-uk-new-store-snapshot.ts`. Ninety entries matched existing catalogue products by exact product ID; all 90 listed prices already agreed with the catalogue’s official-price records, and their store availability is now shown separately. The remaining 47 page items are not in this set catalogue (including non-set merchandise); they were not added or matched by name alone. Availability such as “Pre-order”, “Back order”, or “Coming Soon” describes LEGO UK’s listing at the checked time, not stock in another market.

Catalogue prices are currently maintained as checked product records; this repository does **not** yet run an automatic weekly retailer-price refresh or an unattended new-release sync. Record an `offerEnds` date when the sale end is known. Daily builds use the London date to remove expired sales from current prices, while the recorded check date and amount stay in price history. Sales without a known end date stay current for up to 30 calendar days after their check. Retailer-labelled links use the retailer’s own domain, with exact recorded product links preferred. To refresh current prices, re-run the [append-only price recrawl](#append-only-price-recrawl). Missing or unverified offers are labelled as such. Price-history charts use only dated observations; the November 2026 HK/TW store snapshot supplies history for matched products, while coverage still varies by product, market, and seller. Retailer asking prices are not sold-price evidence.

The homepage deals are chosen at build time by `lib/best-deals.ts`: the four biggest UK discounts on LEGO’s full price, one per theme. There is no minimum full price. A set needs a discount of at least 20% and a price checked in the last 7 days that is not marked sold out. Sets whose lowest UK price is at Costco, which is for members, are left out. The large deal is the best one with an uncropped photo on a white background, listed in `data/clean-photos.json`; run `node scripts/update-clean-photos.mjs` after adding photos. Each deal also hides itself in the browser 7 days after its price check, or when the offer ends, so an old build does not show old deals. The section disappears when nothing qualifies.

## Development

Before making changes, read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Every change needs a [CHANGELOG.md](CHANGELOG.md) entry recording what changed, why, who made it, the date in Europe/London, and the pull request link.

Requirements: Node.js 22.19 or newer.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

The static website is written to `dist/client`. `npm run lint` is also available for lint checks.

## Hostinger deployment

Hostinger is connected to the `main` branch of this repository and automatically deploys new commits with these settings:

- Framework preset: Vite
- Node.js: 22.x
- Build command: `npm run build`
- Output directory: `dist/client`

The deployment build bundles Vinext and renders the homepage and price changelog
HTML and RSC directly in Node. The homepage and static set pages share one
Europe/London build date. The build serves the changelog from
`dist/client/changelog/index.html` and checks that the rendered client references
are present in the built JavaScript chunks.
See [snapshot refresh and date verification](scripts/hostinger-fallback/README.md).

## Static catalogue pages

`npm run build` runs `scripts/build-static-pages.mjs` after Vinext and the
Hostinger snapshot steps. The script uses the same catalogue, category matching
and dated price sources as the homepage. It writes HTML into `dist/client`
without a listener and reuses Vinext’s built stylesheet.
Category pages show up to 48 sets per page, including the derived F1 category.
The All sets tile links to the homepage catalogue at `/#catalogue`.

Below the set information, pages show Prices by market, Price history, Related
sets and Sources in that order when those sections have content. Set URLs use
`/<primary-theme-slug>/<set-number>-<english-name-slug>/`. If a theme slug
matches `category`, `categories`, `privacy`, `contact`, `changelog` or `set`, its
set pages use `lego-<theme-slug>`. No current theme uses those reserved slugs.
Legacy `/set/<number>/` links have both an Apache 301 and a static fallback page.
When set numbers, names or primary themes change, run
`node scripts/build-static-pages.mjs --write-url-map` to update the redirects
and release CSV before building.

The generator also writes
the sitemap and Apache’s 404 page. Set `SITE_URL` to override the default
`https://zoebrick.com` origin for canonicals and sitemap URLs. Keep the generated
output out of Git.

### Seasonal collections

The [Seasonal category](/category/seasonal/) still lists every catalogue set in that
category. [Seasonal collections](/seasonal/) groups them by holiday using the
rules in `lib/seasonal.mjs`. Christmas can also match named builds and Advent
calendars in other themes. Exact set-number overrides record the reasoning for
crossovers and ambiguous titles. Sets listed by number follow the holiday named
in the LEGO.com product text. Sets in the Chinese Traditional Festivals theme go
to Lunar New Year unless the rules send them elsewhere, so check new ones. Festival
Calendar is in both Lunar New Year and the Dragon Boat Festival. The birthday
and gift box builds have no holiday, and Ancient Moon-Gazing Inn has none named
by LEGO, so they stay out.

The Christmas collection is available year-round and has 122 sets, including
older Advent Calendars from 1998 through 2026. Its decorative accents
and the featured homepage section follow 1 December through 6 January inclusive
in Europe/London. The build supplies an initial date and the browser checks the
London clock before painting, then rechecks while the page is open. Use
`ZOEBRICK_BUILD_DATE` to verify the prerendered date with JavaScript disabled,
or freeze the browser clock to preview a different date with JavaScript enabled.
The other holidays have a page and a tile all year, with no homepage section or
decoration. Add homepage copy, a seasonal window and accent colours to give one
the same treatment.

## Daily Rebrickable catalogue sync

Run `node scripts/sync-rebrickable-catalogue.mjs` once a day to verify and fill
metadata for tracked sets using Rebrickable’s public sets and themes CSVs. The
command attempts each CDN download at most once per Europe/London calendar day,
reuses that day’s files in the gitignored `data/rebrickable-cache/` directory,
and can fall back to seed files in `/workspace/rebrickable/` when a download
fails. Commit the updated overrides and dated report in `docs/`. Set catalogue
data is credited to [Rebrickable](https://rebrickable.com/downloads) in the
public Affiliate disclosure page.

When names or themes change, regenerate the set URL map and Apache redirects
with `node scripts/build-static-pages.mjs --write-url-map`, then refresh the
[Hostinger fallback snapshots](scripts/hostinger-fallback/README.md).

## Set page facts and photos

Every set page lists Theme, Pieces, Age, Release and Minifigures. Facts missing
from the catalogue come from `data/set-facts.json`. Regenerate it after adding
sets with `node scripts/sync-set-facts.mjs`, which reads Rebrickable’s public
CSVs by exact set number and takes ages from ZoeBrick’s own set guides. A
minifigure count of 0 means the listed inventory has none. DUPLO
figures are not counted there, so a DUPLO count of 0 is left out. A dash means the fact
is not known yet, as with 2027 sets that have no inventory.

`data/set-large-photos.json` lists the sets whose original
`public/product-images/{set}.jpg` shows the same photo as the card and is at
least 500 pixels wide or tall. The build keeps those JPEGs for the photo viewer.
Sets with a gallery use their Cloudflare R2 photos instead.

`data/set-r2-photos.json` lists the sets that had only a 400-pixel photo. Their
large versions are in the `zoebrick-media` R2 bucket at `large/{set}.webp`. They
come from the image links in Rebrickable’s public sets CSV, matched by exact set
number, resized to at most 1,400 pixels and compared with the card photo.

## Brickset retirement dates

On the box, export `BRICKSET_API_KEY` into your shell from the private credential
store, then run `node scripts/sync-brickset-retiring.mjs`. Add `--dry-run` to
preview the request count and date window without sending requests or writing the
snapshot. The sync queries [Brickset API v3](https://brickset.com/article/52664/api-version-3-documentation)
for numeric set numbers ZoeBrick already tracks. It sends up to 250 sets per
request, with 1.5 seconds between requests and a maximum of 15 calls per run
against Brickset’s 100-call daily limit.

Review and commit the generated `data/retiring-soon.json`. It contains Brickset’s
estimated exit dates from today through the next 12 months (Europe/London) and
past exit dates for tracked sets. Sets in the upcoming window stay in Retiring soon
in Brickset exit-date order. If their LEGO UK last-available date precedes the
snapshot date, their cards show “No longer sold by LEGO UK” and the sync counts
them in `retiringSoonLeftUk`. Both sections show 24 cards at a time, with a
Show more button to reveal the next 24. A failed request leaves the previous
snapshot in place. The Retirement Tracker tab credits
Brickset and uses the bundled snapshot. Hostinger never calls Brickset or needs
the API key. The paragraph below the Retirement Tracker heading shows the
combined unique-set count across both Brickset lists, formatted using `en-GB`.
The current snapshot reads “1,098 unique sets across upcoming and past
retirements”. When the retirement snapshot changes, refresh the
[Hostinger fallback snapshots](scripts/hostinger-fallback/README.md) so the
count below the heading stays current on the static fallback.

Product card image badges use the same Brickset lists. Sets in the upcoming
list show “Retiring soon”, sets only in the past list show “Retired”, and
unlisted sets have no image badge.

## Disclaimer

ZoeBrick is an independent price-comparison site and is not affiliated with the LEGO Group or any retailer.

## Unchanged daily prices

`data/prices.json` gets a row only when a price or its stock changes. When the daily
CSV finds the same price again, the importer records the set, amount and date in
`data/price-checks.json` instead. The site then treats that price as checked on that
date, so it can still be marked Cheapest and stay in the deals. A check is ignored once
the shop's latest recorded price has a different amount.

A third value, `In stock`, is kept only for LEGO UK, John Lewis, Argos and BidBuy4U,
where the file's stock column tells in-stock and sold-out prices apart. It fills offer
availability in the structured data for a week and is not shown on the page.

## Multi-market price observations

`data/markets.json` defines market ids, names and currencies. To add a market,
append an entry such as `{ "id": "XX", "name": "Market name", "currency": "EUR" }`
using the actual market and currency. Then append its verified price records to
`data/prices.json`; the product panel and charts discover markets automatically,
with no schema or code changes. The existing catalogue country toggle is separate.

Prices use JSON for native Vite imports. Each object is one spreadsheet-like row:
`setNumber, marketId, seller, sellerUrl, amount, currency, checkedDate, source`.
Optional fields are `listAmount`, `availability`, `condition`, and `sourceType`
(e.g. `official-rrp`, `official-store`, `retailer-ask`, `marketplace-ask`, `sold`). Only add fields
supported by the source. Currency must match the market, amounts are numeric,
and check dates are ISO dates (`YYYY-MM-DD`) or an empty string.

Append a new object for every new check; never overwrite or remove an old price
as a refresh. Keep a seller's name consistent within a market. The latest dated
record per set/market/seller wins, with append order breaking same-day ties.
Undated rows cannot erase a dated observation. Dated data-file records precede
catalogue snapshots for the same seller;
dated catalogue prices with recorded offer links can also contribute to history.

Every displayed price links to its recorded HTTPS source. Use the exact listing
or product page when recorded. Otherwise, use the recorded seller profile or
other seller URL for that observation, including a search or category page.
Use plain seller-owned URLs without affiliate parameters except for approved affiliate links.
For The Entertainer UK, Charles approved on 8 Dec 2026 recording the per-product `aw_deep_link` from the Awin feed for the exact set number, with publisher `3170632` and merchant `1736`.
Keep observations
with no recorded HTTPS link in the source data and omit their prices from
current offers. Carousell
snapshots are seller asking prices. Never invent prices, links, product facts
or check dates. Rows with missing or invalid dates stay in the source file and are excluded from offers, trends and latest-price calculations.

Price history combines verified, dated, HTTPS-linked checks from the price file,
catalogue offers and the LEGO UK official snapshot. Duplicate copies of the
same dated amount count once per seller and market.

A line marks LEGO's full price, taken from LEGO's own store in that market. It is
left out when every recorded LEGO price could be a sale price: only the unmarked
daily UK file has one, or another shop lists a full price over 3% higher.

Set pages open on all markets together, converted to pounds at the fixed rates in
`data/exchange-rates.json`. The daily price deployment refreshes this snapshot before
bundling the homepage or generating set pages. Frankfurter v2 is queried for a
recent date range; use the newest complete HKD/TWD quote date no later than the
London build date. If no newer complete quote is available, the latest validated
published `/exchange-rates.json` or bundled snapshot is retained. The footer and
GBP comparison notes warn if the snapshot is more than seven days old. All
rankings use this same snapshot; native-currency observations are unchanged. A button per market shows it in its own currency. The line is the lowest
price a buyer could find: each shop's price holds until its next check, so checking
different shops on different days does not look like a price change. A last check
older than 30 days counts only when the market has nothing newer. LEGO's official
RRP stands until the set retires. Sold-out prices, ended offers, old sales and
announced prices are left out. Retailers win ties with marketplace asks. The rules
are in `marketLowHistory` in `scripts/price-history.mjs`. The market summaries
remain readable without JavaScript. Individual checks stay in `data/prices.json`.
Owner-supplied Amazon UK prices stay out of history.

## Append-only price recrawl

Run the weekly command from the repository root with public HTTPS/DNS access.

```sh
node scripts/recrawl-prices.mjs
```

Use `--list` to inspect targets without fetching, `--limit=50` to bound a pass, or `--dry-run --limit=50` to fetch and parse while printing a labelled summary to stdout and leaving prices and report files untouched. Use `--resume` to continue the same London-date checkpoint with completed targets and stopped hosts respected.

Discovery starts with recorded HTTPS observations, then adds existing catalogue and snapshot URLs. It covers BidBuy4U boxed product pages, HobbyDigi English and Hong Kong Chinese URLs, official LEGO UK and any recorded official LEGO HK/TW product URLs, Kidsland and LCSTW. The script uses only existing URLs and product slugs.

Every appended observation requires a valid HTTPS `sellerUrl` and records its Europe/London fetch date. Unchanged prices also get a dated observation. Existing rows and catalogue snapshots are preserved. LEGO UK uses exact-set Product JSON-LD and skips unresolved discounts. BidBuy4U requires an exact title and canonical URL plus main NT$ price controls. HobbyDigi search parsing requires one exact LEGO product title in the main results, with matching visible HK$ and Magento final-price values. HobbyDigi Hong Kong Chinese product parsing also requires the recorded canonical URL and a single exact-set Product JSON-LD offer in HKD. Kidsland, LCSTW and official LEGO HK/TW targets are reported as skipped when their storefront prices cannot be verified by a parser. Uncertain product matches, recommendations, ambiguous prices and currency mismatches supply no observation. Cards and market panels use the recorded pay-today `amount`. The optional `listAmount` preserves clearly labelled regular or list prices. Use the seller URL rules above. Avoid logins and block bypasses.

Requests use an identifying User-Agent and at least 1.5 seconds between starts on the same host. HTTP 429, repeated HTTP 403, challenges and transport failures stop the host. The script does not follow redirects or automatically retry failed requests. Each normal run writes `docs/recrawl-YYYY-MM-DD.json` with per-target outcomes and `docs/recrawl-YYYY-MM-DD.md` with coverage, stopped hosts and changes from previous recorded amounts for the same seller, set and market. Run parser and append checks with `node --test scripts/recrawl-prices.test.mjs`.

The [11 November 2026 partial live recrawl](docs/recrawl-2026-11-11.md) covered LEGO UK, HobbyDigi and BidBuy4U: **241 unique URLs attempted, 231 succeeded, 8 skipped and 2 blocked**. It appended 231 observations dated 2026-11-11. LEGO UK and HobbyDigi were stopped on challenges; BidBuy4U completed its URL pass with uncertain prices skipped. This is not a full-catalogue live check. Snapshot dates retain their original meaning, and the footer identifies the selected HK/TW refresh separately.

The [21 November 2026 BidBuy4U refresh](docs/recrawl-2026-11-21.md) ran from 19:55 to 20:35 London time and appended **1,133 observations**, bringing the file to **3,698 rows**. LEGO UK and HobbyDigi stopped on their first HTTP 403 challenge. Kidsland and LCSTW had no verified parser. Sixteen BidBuy4U listings had no unambiguous price, and five BidBuy4U requests and one LCSTW request returned HTTP 302.

### Costco UK LEGO recrawl

Run `node scripts/recrawl-costco-uk.mjs` from the repository root. It reads
the English UK category cards and linked category pagination with default fetch
headers and at least 1.5 seconds between requests. It appends verified
exact-set observations as **Member price** with a London check date and a
plain HTTPS product link. A challenge, HTTP 403 or 429, or transport failure
ends the crawl without appending rows. The script writes a dated report under
`docs/`.

The 21 November 2026 crawl fetched four category pages and inspected 91 product
cards. It matched 89 cards and skipped two assortments with ambiguous model
numbers. One matched card appeared on two pages, leaving 88 unique observations.
Of those set numbers, 58 have ZoeBrick product pages that can show the offer
and 30 are stored pending catalogue coverage. [Crawl report](docs/recrawl-costco-uk-2026-11-21.md)

### BidBuy boxed sync — 2026-11-11

Imported the saved 25-page boxed catalogue without fetching BidBuy again: 1,153
listed LEGO sets, including sold-out listings. Taiwan coverage is 1,154 sets
(the existing 40902 is retained without inventing a new URL). The shelf gains
421 sets: 252 available and 169 sold out. Still-listed sold-out sets belong on
the shelf; delisting is the exclusion criterion. The football parts listing is excluded.

Appended 935 BidBuy4U observations without changing existing history. Existing
same-day rows with matching amount, regular price and product URL are retained;
corrections append new rows. Set 11390 records NT$4,320 as the pay-today market reference and NT$4,799
as its secondary list observation, checked 2026-11-11, sold out. Set 11386
uses the dated NT$6,400 pay-today amount, not the NT$7,999 list figure or stale
NT$7,200 catalogue price. Cards, offers, panels and check
dates now resolve dated observations before catalogue fallbacks. The future
importer uses 48 listings per page until a short/empty page, with a Chrome UA,
Referer, polite delay and no invented product URLs.

### HK/TW authorized-store price baseline — 2026-11-14

Appended 230 dated observations to `data/prices.json`: 115 exact set-number matches from Kidsland in HKD and 115 from LCSTW in TWD. Each row retains the store's displayed pay-today amount, a list amount when shown, its direct product-page URL, and conservative availability wording. These are LEGO Certified/Authorized Store prices, not LEGO.com RRP, and are not a live stock feed. No earlier price observations were overwritten.

Five Kidsland IDs (`11388`, `21375`, `40872`, `40873`, `40883`) and five LCSTW IDs (`11388`, `21375`, `40872`, `40879`, `76470`) were excluded because no exact catalogue match was available; this does not mean the stores do not list them. Set 21067 was listed at HK$2,184 (regular HK$2,299) by Kidsland and NT$7,999 (regular NT$10,999) by LCSTW; both product pages indicated sold out. The public [price changelog](/changelog) includes the snapshot scope and source links.

### HobbyDigi LEGO product-page prices — 2026-11-14

The LEGO category check enumerated 29 pages and 2,281 listing cards; category cards were used for discovery, not as price evidence. Seven previously missing products were added only after their exact HobbyDigi product pages confirmed set identity, price, and page availability: 21375 at HK$2,949 (regular HK$3,299; available to order), 30723/30728/30732/30736 at HK$49 each (in stock), 40898 at HK$499 (in stock), and 40900 at HK$199 (in stock). These are dated HKD retailer observations, not LEGO RRP. LEGO's announced 27 November 2026 release date for 21375 is recorded separately from HobbyDigi's order status. Four entries are polybag mini-builds and are retained as buildable LEGO sets. Other category candidates were not imported without exact product-page verification; this is not a complete price refresh of every HobbyDigi listing.

### BrickDeal Carousell Hong Kong asking prices — 2026-11-15

Added 33 dated HKD `marketplace-ask` observations across the initial visible BrickDeal profile batch and 14 additional exact-set listings. The direct listing pages matched the set number, displayed amount, seller account, and `Brand new` condition. These are asking prices, not completed sales; visible listings do not establish current stock. Listing titles flag packaging notes `爆盒` for 71836 and 77982 and `殘盒` for 71854. A LEGO poster without a set number was excluded. The profile still shows “View more”, and this is a partial snapshot, not an account-wide audit. Set 40897 and newly catalogued set 40899 use identity/details from LEGO's official product pages. No earlier price observations were overwritten.

On 2026-11-16, 10 of those boxed-set listings were rechecked on direct pages and appended as new dated observations without overwriting the 2026-11-15 rows. The rechecked set IDs are `11390`, `11388`, `11377`, `71836`, `11386`, `40900`, `75457`, `40889`, `76334`, and `10371`. The exact direct listing URLs are stored with each observation. Set `71836`'s title notes box damage (`爆盒`). This remains a partial seller sample; no full-profile coverage or current stock is claimed.

The saved user-supplied 15 November profile-text ledger contains 1,011 distinct eligible boxed-set IDs. After excluding the 33 set IDs already recorded, 978 additional HKD `marketplace-ask` observations were appended with the capture date, not presented as a fresh direct-page recheck. These rows retain only the seller profile URL; individual listing URLs and direct-page verification were not retained, and current stock is unverified. The 1,556-card capture is partial: the profile still showed “View more,” so it does not establish a complete seller inventory. The 137 previously missing catalogue records were added using Rebrickable's downloadable set/theme data; 134 matching local JPEGs decode successfully, while `10781`, `10782`, and `60290` have no local image. Age and LEGO RRP are not inferred. A further 294 Minifigure-related cards were left out of set-price history because single figures and complete-series bundles share series set IDs and the current price model has no variant key.
## Product videos

Catalogue products in `app/catalogue-data.ts` may include `videos`, ordered with official
content first. Each entry has `kind` (`official-product` or `designer-interview`),
`title`, `sourceName`, `sourcePageUrl`, and either `mediaType: 'mp4'` with
`mediaUrl`, or `mediaType: 'youtube'` with `youtubeId`. Use verified media and
plain source links, and label third-party interviews truthfully. Adding future
KOL / unboxing videos requires consent; none are included now.

`data/lego-videos.json` lists the video on LEGO’s own UK product page for 102 new sets,
read on 24 December 2026. A file is used only when its name has the exact set number.
It plays from LEGO’s site and loads only when a visitor presses play. `videos` on the
product takes priority. Sets whose LEGO page has no video have none here.

Run `node scripts/check-product-videos.mjs` for focused checks of the recorded videos and players on the static set page.


### Catalogue images and static data

Run `python3 scripts/localize-product-images.py --dry-run` to list external
product images without fetching them. Run the same command without `--dry-run`
to download permitted images and update `data/product-image-manifest.json`.
Rerunning resumes from that manifest. Keep the WebPs and manifest together.
The build uses an existing WebP only for its exact set number and source URL.

Shopline disallows this downloader in its `robots.txt`, so no Shopline images
were downloaded. Run `python3 scripts/convert-local-product-images.py` to
make WebPs for blocked catalogue images that already have a matching
repository JPG. This command runs offline and writes
`data/product-image-local-sources.json` with the JPG path and blocked URL.

The 2 December 2026 catalogue has 1,661 local primary WebPs across 1,708
products. The 73 added Advent Calendars include 72 locally converted Rebrickable
images. The 2022 Friends Advent Calendar (41706) has no catalogue image.
The January release snapshot supplies 45 external primary images, and two
products have no primary image. The retirement view also uses 25 downloaded
LEGO WebPs.

Run `python3 scripts/build-category-images.py` to regenerate the category
thumbnails and F1 audit notes from local set photos. The image scripts require
Pillow with WebP support and the repository's installed Node dependencies.

The build emits `dist/client/catalogue.json`, a listing-only index containing
every set, its current linked offers and precomputed full-price benchmarks, and
`dist/client/retirement.json`, an independently loaded list of set IDs and exit
dates. Complete price histories remain in the original source and the individual
set pages, not the search/Watchlist payload. Ship both files with the other static
assets. The homepage prerenders 12 New releases and 24 general catalogue cards
(6 and 12 visible on phones), with links or controls for the complete listings.
Search and filtered results retain their existing result limits and Show all. After adding prices or localized photos, refresh the Hostinger
fallback from a successful prerender with `node scripts/hostinger-static.mjs
--refresh`.

## Monthly new releases

The homepage lists every set in the catalogue with a recorded release date still
to come, whatever its month, soonest first. Sets released in the last 30 days
follow, newest first. Sets that share a date are ordered with priced sets first.
Sets with the status `Unconfirmed` are left out. Each card shows its release date,
and sets without a price say “No price yet”. Dates use the Europe/London calendar
and are checked again in the browser, so a set moves on its release day without a
new deploy.

The bundled [Brickset snapshot](data/brickset-monthly-releases.json) records the
London fetch date in `fetchedAt` and the months covered by the most recent
successful sync. The sync uses the [Brickset v3 documentation](https://brickset.com/article/52664/api-version-3-documentation)
and posts to `https://brickset.com/api/v3.asmx/getSets`. It scans the catalogue
year or years covering this month and next month, keeps exact primary-variant
set numbers with a valid `launchDate` in those months, and retains prior
snapshot entries. UK RRPs are appended to `data/prices.json` only when Brickset
supplies `LEGOCom.UK.retailPrice`. The API is used only by the sync on the box.
The site build consumes the bundled snapshot without Brickset credentials.

The 2 December 2026 sync completed in four calls. Brickset supplied one
December launch, [Mini Poinsettias (40903)](https://brickset.com/sets/40903-1),
with a 2 December release date and no UK RRP. The snapshot includes 47 January
launches and 45 UK RRPs for the rollover. Minifigures Series 30 (71054) joins
the January group from its existing verified catalogue record.

On the first of each month, Charles or 馬拉糕 can run these commands on the
box from a fresh feature branch based on `main`:

```sh
npm ci
node --env-file=/home/box/secrets/brickset.env scripts/sync-brickset-new-releases.mjs --dry-run
node --env-file=/home/box/secrets/brickset.env scripts/sync-brickset-new-releases.mjs
```

The dry run queries the API and previews the changes. The sync updates the
snapshot, which supplies new catalogue entries and more precise release dates
for exact matches. It also appends any new UK RRPs. Review the diff and set
matches, bump the release and asset versions, update the engineering changelog,
and update the public changelog if UK RRPs were added. Then run:

```sh
node scripts/build-static-pages.mjs --write-url-map
npm run build
node scripts/hostinger-static.mjs --refresh
node --test scripts/*.test.mjs
```

Check the homepage, sitemap, and every newly priced product card and set page
as described in the [price update procedure](docs/PRICE-UPDATE-PROCEDURE.md).
Include the generated URL map, redirect changes and refreshed fallbacks in
the PR. A human reviews the PR, and merging to `main` and deploying live
requires Charles's explicit approval.

### The Entertainer UK product feed

Run `node scripts/import-the-entertainer-feed.mjs <path-to-feed.csv|csv.gz> [--write]`.
The default run reports coverage without writing. With `--write`, the importer appends
GBP observations when the verified price, Awin link or stock state changes, and
replaces the cleaned in-stock snapshot in `data/the-entertainer-lego.json`. Keep the
original download's modification timestamp so its London calendar date is used on reruns.
Missing sets and confirmed stockouts keep the last recorded price and Awin link.
The importer counts invalid tracking links and feed sets outside the catalogue.

### Hermes UK prices

Run `node scripts/import-hermes-prices.mjs <path-to-csv> [--dry-run]` to import
Charles’s Hermes CSV. The importer reads the local file, matches exact catalogue
set numbers and known UK retailer domains, and appends GBP retailer observations
while preserving price history. It skips `未查到` (not found), Amazon, and The
Entertainer rows. The daily Awin feed covers The Entertainer. LEGO UK rows use
the CSV URL when it points to an exact-set product page on `www.lego.com` with a
lowercase slug. For other CSV URLs, the importer looks for an exact-set product
link in recorded UK observations and then the local catalogue. It skips the
row if neither provides a link. Hermes prices show the London check date and
omit availability. The JSON summary includes per-store counts and distinguishes
CSV product links from fallback links. Use `--dry-run` to preview the import.
