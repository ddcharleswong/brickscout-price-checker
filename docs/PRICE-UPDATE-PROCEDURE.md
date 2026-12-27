# Price-update procedure

Every price change must update **both the product card and the set detail page**. A detail-only or card-only update is incomplete. Check listing cards and related-set cards wherever the affected set appears.

## Update the recorded data

- For an Amazon UK price supplied by the site owner, use the exact catalogue set number as the key in `data/amazon-uk-owner-prices.json`. Record the supplied `amount`, `currency` as `GBP`, and `checkedDate` as `YYYY-MM-DD`. This single file drives both cards and the set detail UK row through `lib/amazon-uk-offer.mjs`.
- Use `data/amazon-uk-asins.json` for approved ASIN overrides. The link uses the direct UK product page when the exact set has an approved ASIN and the Amazon UK search for that exact LEGO set number otherwise. Both links use the approved Associates tag `zoebrick-21`. Never invent an ASIN or price.
- Append other retailer and marketplace observations to `data/prices.json` and follow the [catalogue observation and refresh instructions](../README.md#price-data-and-refresh-status). Preserve previous observations and keep recorded seller and observation URLs plain, without affiliate parameters, except for The Entertainer’s approved per-product Awin links. Skip uncertain matches or observations.
- If the owner or a verified source confirms a specific dated offer was withdrawn, record the exact set, market, seller, original check date, confirmed end date and evidence in `data/confirmed-offer-endings.json`. Do not invent a new price observation or remove the original RRP. The withdrawn offer is retained in history but removed from current offers as of the end date.
- Record `offerEnds` on or after `checkedDate` for every sale with a known end date. LEGO UK official-store sales require this field. A sale observation without an end date stays current through 30 calendar days after its check and drops from current prices on day 31. Dated sales drop on the first London-date build after their end date. Both remain in price history. Re-run the append-only recrawl at least monthly to refresh current prices.
- Retailer-labelled links must use the retailer’s own market domain, with the approved Awin feed links for The Entertainer UK as the exception. Use a verified exact product URL where available, or the retailer’s homepage. Keep third-party articles and Brickset references as observation evidence.

Owner-supplied Amazon UK prices can win the shared comparison used by the featured card benchmark, lowest-current-price sorting and the detail page’s Cheapest row. Eligibility uses the Europe/London build date. A check from the build date through 14 calendar days earlier qualifies, including day 14. Stale amounts still appear at the end of the list and cannot win. The flat layout uses the existing display-cheapest winner rules. Keep owner-supplied Amazon amounts out of schema.org offers, Sources, price history and Lowest recorded price metadata.

## Prepare the release

For Argos link coverage, after the daily checks have been recorded, run the bounded, read-only `python3 scripts/refresh-argos-product-links.py` to review the result, then `--write` when the complete traversal succeeds. Include the verified link-map diff in the next price-data PR. This never changes the recorded price or stock. See [verified retailer destinations](verified-product-links.md).

Before each daily price-data release, run `node scripts/update-exchange-rates.mjs` and include the validated `data/exchange-rates.json` snapshot if it changed. The normal production build also refreshes the snapshot before rendering, with a previously published fallback. Do not change native price observations to reflect exchange-rate moves.

1. Bump `package.json` and both the lockfile root version and `packages[""]` version. Add a top entry to `CHANGELOG.md` with what changed, why, who made the change, the date in Europe/London, and the PR URL. Use `PR_URL_TBD` until a PR exists.
2. Bump the public asset `?v=` query in `app/catalogue-config.ts` (`assetVersion`) and all hardcoded references in tests and layouts.
3. When the homepage or changelog UI or the asset version changes, refresh the [Hostinger fallback snapshots](../scripts/hostinger-fallback/README.md). With a real `node_modules` directory, run `npm run build`, verify that both routes rendered, then run `node scripts/hostinger-static.mjs --refresh`. Include all four gzip files in the release commit.

## Verify affected sets

- At desktop and mobile widths, open the product card in the catalogue and the set detail page. Verify that the same set, amount, currency, seller label and expected seller link appear on both. Check related-set cards where present.
- For owner-supplied Amazon prices, confirm that `UK · Amazon UK` and the GBP amount are visible with “More prices” closed. Check the Associates destination and link attributes (`target="_blank"`, `rel="sponsored nofollow noopener"`).
- Check the detail page markup for schema.org offers and the visible Sources and price history sections. Confirm the owner-supplied Amazon price is absent from all three and verify that the listing card and the framed Cheapest row agree on the seller, market, amount and currency. Prices by market uses one list with the winner first, remaining prices ordered by GBP equivalent, and stale Amazon and unpriced rows last. Check for the market flag and text label on each row and a single FX note below the list. The list replaces the regional headings and separate Best price now block.
- Check that price history shows one GBP chart with the lowest linked recorded price per market and date. Official prices and marketplace asks qualify. Confirm the plotted data table identifies the seller and shows the original currency and GBP equivalent. Owner-supplied Amazon UK prices stay out of the chart, data table and Observations.
- Check that the LEGO UK official RRP row includes normalised availability when recorded. Other retailer rows use the same availability labels. The offer rows replace the LEGO UK H1 chips and the HK/TW availability facts.
- Run `node --test scripts/*.test.mjs`, including the [card and detail consistency test](../scripts/build-static-pages.test.mjs). Run `npm run build` after refreshing snapshots.
