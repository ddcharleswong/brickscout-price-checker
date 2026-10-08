# BrickScout Price Checker

BrickScout is a LEGO price-comparison and market-intelligence website focused on new and upcoming sets. It brings together UK, Hong Kong, and Taiwan pricing, product photography, release information, category browsing, source confidence, and a local watchlist in one responsive catalogue.

## Live sites

- Hostinger: https://yellow-fox-979107.hostingersite.com/
- Original Sites deployment: https://brickscout-price-checker.ukddcharleswong.chatgpt.site/

## Data sources

- UK catalogue and official product information: LEGO UK and selected UK retailers
- Hong Kong price reference: [HobbyDigi](https://www.hobbydigi.com/en_us/brands/lego) and a user-provided Hong Kong listings snapshot
- Taiwan prices, categories, and selected product photography: [BidBuy4U](https://www.bidbuy4u.com.tw/pages/sets-category)
- LEGO set-theme classifications: [Rebrickable's downloadable LEGO catalog](https://rebrickable.com/downloads) (`sets.csv.gz` and `themes.csv.gz`, checked 8 October 2026)
- Upcoming 2026 releases: [Jay's Brick Blog](https://jaysbrickblog.com/complete-list-of-upcoming-2026-lego-sets/)

## Product catalogue and name format

The catalogue combines the core LEGO product list with regional-only products that have a source-backed listing. Products are deduplicated by LEGO set number so a set sold in multiple markets appears as one product with separate market offers. HobbyDigi Hong Kong listings can add a product even when it is not yet in the core catalogue; non-LEGO accessories such as display cases, lighting kits, loose minifigures, and parts are excluded from the LEGO set catalogue.

Product names use the format `Lego {set number} {English product name}` (for example, `Lego 11383 Mayor Manor`). Names are maintained in English; where a verified descriptive name is not available, the set-number-only name is used rather than an invented title. Set numbers are the matching key across product and offer records.

The product catalogue is broader than the market-price coverage: a product record does not imply that an offer is available in every market. Offers retain the source, market, currency, and any available list/special-price distinction. HobbyDigi prices are retailer offers, not LEGO official RRP or completed-sale prices; availability is only as current as the captured source record.

Product categories are matched by set number to Rebrickable's official-set/theme data and grouped under the parent theme (for example, Technic, Ideas, or Star Wars). A small number of generic `Other` records are assigned a descriptive category from the product itself (such as Gaming or Home & Decor); LEGO part-design numbers are labelled `Parts` rather than treated as set themes. Rebrickable is acknowledged as the source of the theme data; see its [catalog download terms](https://rebrickable.com/downloads).

Prices and availability can change. Retailer records are matched by LEGO set number and retain their local currencies: GBP, HKD, and TWD.

Tower Bridge (21067) has two separately recorded Hong Kong asking prices checked 7 October 2026: HobbyDigi at HK$1,769 (regular HK$2,299; page showed in stock and new), and toysdotcom on Carousell at HK$1,700. The Carousell search result matches set 21067 and describes it as new, but Carousell's direct listing page was blocked by Cloudflare during verification, so current availability is unconfirmed. Seller listings are not linked as purchase offers in the catalogue.

Additional Hong Kong Carousell asking-price observations checked 7 October 2026 are recorded separately by set number: 11382 Hubble Space Telescope HK$740, 21372 La Catrina HK$720, 72537 Derpy Tiger and Sussie Bird HK$370, and 40924 Megatron Robot & Vehicle HK$180. These are asking prices, not completed-sale evidence; current availability is unconfirmed. The catalogue labels them as Hong Kong prices and does not expose seller purchase links. The sample is not a complete seller inventory.

A user-provided Hong Kong listings snapshot dated 7 October 2026 added 105 asking-price records for products already in the catalogue. The import matched the listing's primary LEGO set number to an existing product; 108 distinct matches were found, and three same-set/same-price records already present were not duplicated. Entries shown before the snapshot's RESERVED and SOLD sections were considered, while explicit multi-set bundles were excluded. The displayed condition is copied from the snapshot; stock and current price have not been independently rechecked. These are Hong Kong asking prices, not sold-price evidence, and no seller purchase links are shown. Other listings were not added as new product records where an exact existing catalogue match was unavailable.

## Features

- Search by set number, product name, or theme
- Browse LEGO categories and October 2026 releases
- Retirement directory separates a dated, selected sample of LEGO UK “Last Chance to Buy” listings from third-party retirement forecasts
- Home-page featured carousel for curated product picks, with Dragon Ball: Shenron & Goku first in the rotation
- Switch between UK, Hong Kong, and Taiwan prices
- Search regional-only products by their LEGO set number, including products sourced from HobbyDigi
- Sort by price, discount, piece count, and data confidence
- Product detail views with source links and price evidence
- Product cards use the LEGO UK official price as the prominent benchmark and list retailer or Hong Kong asking prices with their market, currency, and check date; seller purchase links are not shown for Hong Kong listing snapshots, and no cross-currency savings are inferred
- Price history is shown only when dated, source-backed observations exist; otherwise the product page displays an explicit empty state
- Browser-local watchlist and demo price alerts
- Responsive desktop and mobile layouts

## Price data and refresh status

Retailer offers are independent, source-specific observations, not a single blended market price. The UK benchmark is the LEGO UK official price/RRP in GBP. Hong Kong and Taiwan offers, when recorded, remain in HKD and TWD. Hong Kong listing asks are kept distinct from official RRP and sold-price evidence; user-provided snapshots are labelled as such and are not independently live-verified. Savings are shown only when the offer and benchmark share a currency and market.

Catalogue prices are currently maintained as checked product records; this repository does **not** yet run an automatic weekly retailer-price refresh or automatic new-release discovery. A displayed check date describes the source record, not a live feed. Missing or unverified offers are labelled as such. Historical charts remain empty until dated observations have actually been collected. Retailer asking prices are not sold-price evidence.

The retirement directory contains a selected sample of entries observed on LEGO UK’s official “Last Chance to Buy” category on 7 October 2026. It does not reproduce the category’s full 329 products; category-page prices are not represented as separately rechecked current offers. Three additional entries from Brick Fanatics’ 3 August 2026 forecast remain in a separate, explicitly third-party section. The homepage featured carousel is a manually curated rotation, currently led by Dragon Ball: Shenron & Goku (11390); its six-second rotation is not an automated popularity ranking.

## Development

Requirements: Node.js 22.13 or newer.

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

The project includes a Hostinger compatibility step because Hostinger's static hosting needs stable, root-relative asset references. The post-build scripts preserve Vinext's generated `index.html` and `index.rsc` when present, restore the bundled fallback only if the HTML output is missing, and retarget hashed assets. Confirm deployment completion on the live site after each push.

## Disclaimer

BrickScout is an independent research prototype and is not affiliated with the LEGO Group or any retailer.
