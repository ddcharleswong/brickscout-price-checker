# Verified retailer destinations (27 December 2026)

Price observations remain the append-only evidence in `prices.json`. The
separate `verified-product-links.json` gives Argos product-page destinations for
756 of the 846 current full-price checks. All 16 public LEGO category pages
were read (944 displayed products). Candidates had an exact trailing LEGO set
number and brand in the retailer product title, the same title on the rendered
`/product/` anchor, no variants/third-party merchant, and a displayed or
regular ("was") price matching the existing Argos observation. Ambiguous
product identities were omitted. For example, 76320 £18 resolves to
https://www.argos.co.uk/product/7791075, found on published category page 13.
This verifies the destination, not local stock or delivery.

The resolver only fills generic destinations for the same seller/market,
currency, matching price and dated check up to 30 days after verification.
Existing direct product links always win; historical and ended observations
are not changed. A changed price or older mapping falls back to the retailer's
recorded listing page. Generic shop and marketplace profile destinations state
the exact LEGO set number to look for. No retailer prices or availability were
changed.

After the daily Argos price check, refresh the link map with:

```sh
python3 scripts/refresh-argos-product-links.py           # report only
python3 scripts/refresh-argos-product-links.py --write   # review map diff
```

The script follows the retailer's actual next-page link, caps at twenty pages,
waits before each request, stops on a blocked/malformed response and only
writes after successful traversal. It does not log in, retry blocks or guess
product IDs. Other retailers can adopt this method when the supplier provides
clear exact-set card links and matching prices. The Carousell profile returned
403 on the public check, so no new direct marketplace links are inferred;
existing recorded seller-profile links remain available, with a set-number
lookup cue.
