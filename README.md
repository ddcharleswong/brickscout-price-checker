# BrickScout Price Checker

BrickScout is a LEGO price-comparison and market-intelligence website focused on new and upcoming sets. It brings together UK, Hong Kong, and Taiwan pricing, product photography, release information, category browsing, source confidence, and a local watchlist in one responsive catalogue.

## Live sites

- Hostinger: https://yellow-fox-979107.hostingersite.com/
- Original Sites deployment: https://brickscout-price-checker.ukddcharleswong.chatgpt.site/

## Data sources

- UK catalogue and official product information: LEGO UK and selected UK retailers
- Hong Kong price reference: [HobbyDigi](https://www.hobbydigi.com/en_us/brands/lego)
- Taiwan prices, categories, and selected product photography: [BidBuy4U](https://www.bidbuy4u.com.tw/pages/sets-category)
- Upcoming 2026 releases: [Jay's Brick Blog](https://jaysbrickblog.com/complete-list-of-upcoming-2026-lego-sets/)

Prices and availability can change. Retailer records are matched by LEGO set number and retain their local currencies: GBP, HKD, and TWD.

Tower Bridge (21067) has two separately recorded Hong Kong asking prices checked 7 October 2026: HobbyDigi at HK$1,769 (regular HK$2,299; page showed in stock and new), and toysdotcom on Carousell at HK$1,700. The Carousell search result matches set 21067 and describes it as new, but Carousell's direct listing page was blocked by Cloudflare during verification, so current availability is unconfirmed. [Exact Carousell listing](https://www.carousell.com.hk/p/%F0%9F%92%AF%E6%95%B8%E5%8D%83%E5%A5%BD%E8%A9%95-%E4%BF%A1%E5%BF%83%E4%BF%9D%E8%AD%89-lego-21067-tower-bridge-%E5%85%A8%E6%96%B0%E6%9C%AA%E9%96%8B-%E6%AD%A3%E7%89%88%E6%AD%A3%E8%B2%A8-%E6%AD%A3%E5%83%B9-2299-1453894421/).

Additional Hong Kong Carousell asking-price observations checked 7 October 2026 are recorded separately by seller and set number: @nobrickdeal — 11382 Hubble Space Telescope HK$740, 21372 La Catrina HK$720, and 72537 Derpy Tiger and Sussie Bird HK$370; @toysdotcom — 40924 Megatron Robot & Vehicle HK$180. The first three direct listing pages show Brand new and fixed prices; the 40924 price and condition are from Carousell's indexed listing snippet because its direct page could not be fully retrieved. These are asking prices, not completed-sale evidence; confirm current stock and price with each seller. Each card links to the seller offer and uses an official LEGO product image. The sample is not a complete seller inventory.

## Features

- Search by set number, product name, or theme
- Browse LEGO categories and October 2026 releases
- Retirement directory separates a dated, selected sample of LEGO UK “Last Chance to Buy” listings from third-party retirement forecasts
- Home-page featured carousel for curated product picks, with Dragon Ball: Shenron & Goku first in the rotation
- Switch between UK, Hong Kong, and Taiwan prices
- Sort by price, discount, piece count, and data confidence
- Product detail views with source links and price evidence
- Product cards use the LEGO UK official price as the prominent benchmark and list separately sourced retailer and Carousell asking prices with their market, currency, source link, seller, and check date; no cross-currency savings are inferred
- Price history is shown only when dated, source-backed observations exist; otherwise the product page displays an explicit empty state
- Browser-local watchlist and demo price alerts
- Responsive desktop and mobile layouts

## Price data and refresh status

Retailer offers are independent, source-specific observations, not a single blended market price. The UK benchmark is the LEGO UK official price/RRP in GBP. Hong Kong and Taiwan offers, when verified, remain in HKD and TWD. Carousell seller asking prices are kept distinct from official RRP and sold-price evidence. Savings are shown only when the offer and benchmark share a currency and market. User-provided example prices are not treated as observed offers unless independently verified against their source.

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

The project includes a small Hostinger compatibility step because Hostinger blocks the localhost request Vinext normally uses while prerendering. The fallback is generated from a verified static build and restores `index.html` and `index.rsc` after the framework build without changing the user-facing site. This configuration is documented in the repository; confirm deployment completion on the live site after each push.

## Disclaimer

BrickScout is an independent research prototype and is not affiliated with the LEGO Group or any retailer.
