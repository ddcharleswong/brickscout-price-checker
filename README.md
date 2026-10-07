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

Tower Bridge (21067) currently has a HobbyDigi Hong Kong offer recorded at HK$1,769 (regular price HK$2,299), checked 7 October 2026; the retailer page showed the item in stock and new. The supplied Carousell URL is a seller profile/storefront, not a set-specific Tower Bridge listing, so it is not shown as a priced offer until an exact listing and asking price can be verified.

## Features

- Search by set number, product name, or theme
- Browse LEGO categories and October 2026 releases
- Retirement directory separates a dated, selected sample of LEGO UK “Last Chance to Buy” listings from third-party retirement forecasts
- Home-page featured carousel for curated product picks, with Dragon Ball: Shenron & Goku first in the rotation
- Switch between UK, Hong Kong, and Taiwan prices
- Sort by price, discount, piece count, and data confidence
- Product detail views with source links and price evidence
- Product cards use the LEGO UK official price as the prominent benchmark and list separately verified retailer offers with their market, currency, source link, and check date; no cross-currency savings are inferred
- Price history is shown only when dated, source-backed observations exist; otherwise the product page displays an explicit empty state
- Browser-local watchlist and demo price alerts
- Responsive desktop and mobile layouts

## Price data and refresh status

Retailer offers are independent, source-specific observations, not a single blended market price. The UK benchmark is the LEGO UK official price/RRP in GBP. Hong Kong and Taiwan offers, when verified, remain in HKD and TWD. Savings are shown only when the offer and benchmark share a currency and market. User-provided example prices are not treated as observed offers.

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
