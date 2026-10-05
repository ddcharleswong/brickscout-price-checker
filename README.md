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

## Features

- Search by set number, product name, or theme
- Browse LEGO categories and October 2026 releases
- Switch between UK, Hong Kong, and Taiwan prices
- Sort by price, discount, piece count, and data confidence
- Product detail views with source links and price evidence
- Browser-local watchlist and demo price alerts
- Responsive desktop and mobile layouts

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

The static website is written to `dist/client`.

## Hostinger deployment

Hostinger is connected to the `main` branch of this repository and automatically deploys new commits with these settings:

- Framework preset: Vite
- Node.js: 22.x
- Build command: `npm run build`
- Output directory: `dist/client`

The project includes a small Hostinger compatibility step because Hostinger blocks the localhost request Vinext normally uses while prerendering. The fallback is generated from a verified static build and restores `index.html` and `index.rsc` after the framework build without changing the user-facing site.

## Disclaimer

BrickScout is an independent research prototype and is not affiliated with the LEGO Group or any retailer.
