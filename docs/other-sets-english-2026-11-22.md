# English catalogue names and themes, 22 November 2026

v2.2.0 applies 738 verified overrides after the catalogue combines its source records and price overlays. The release converts 721 Chinese or mixed-language names to verified English. No live product names contain Han or kana characters. The applied names use the catalogue format `Lego {set} {official English name}`.

## Method and sources

- Match exact set numbers in the Rebrickable public set and theme downloads from 22 November 2026. Prefer the `-1` set-number suffix and join the matched set's theme ID to the theme data. Rebrickable supplied 725 names. [Rebrickable downloads](https://rebrickable.com/downloads/)
- Prefer the official English listing name when the exact set appears in the [checked-in LEGO UK store snapshot](../app/lego-uk-new-store-snapshot.ts). The snapshot supplied 13 names.
- Use Brickset public listings to spot-check names and to confirm set 40504 as Promotional. Rebrickable lists that set as LEGO Exclusive. For 10280 Flower Bouquet and 10281 Bonsai Tree, use Rebrickable's Botanicals classification and the site's existing Botanicals slug. Brickset puts both under Icons. [Brickset's 40504 listing](https://brickset.com/sets/40504-1)
- The prepared research used the downloads and available listings. LEGO.com product pages and Rebrickable set pages returned Cloudflare challenges. The research skipped those pages and used no URL-slug titles or machine-translated names.

The [override data](../data/catalogue-english-overrides.json) records the original values, new values, and sources for each set. The Taiwan BidBuy source records retain their source names and price data.

## Category counts

Counts use the live catalogue's category keys and aliases. F1 is a name-based overlay and is excluded from the theme rows.

| Category | Before | After | Change |
| --- | ---: | ---: | ---: |
| All sets | 1577 | 1577 | 0 |
| Star Wars | 86 | 116 | +30 |
| City | 81 | 106 | +25 |
| Marvel | 61 | 93 | +32 |
| Seasonal | 53 | 77 | +24 |
| Disney | 63 | 76 | +13 |
| Technic | 61 | 73 | +12 |
| Friends | 70 | 71 | +1 |
| BrickHeadz | 47 | 70 | +23 |
| Speed Champions | 67 | 70 | +3 |
| Icons | 63 | 68 | +5 |
| Ninjago | 54 | 67 | +13 |
| Harry Potter | 49 | 61 | +12 |
| DUPLO | 55 | 60 | +5 |
| Ideas | 48 | 58 | +10 |
| Creator | 41 | 47 | +6 |
| Botanicals | 29 | 42 | +13 |
| DREAMZzz | 2 | 36 | +34 |
| Minecraft | 36 | 36 | 0 |
| Creator 3-in-1 | 13 | 27 | +14 |
| Super Mario | 24 | 25 | +1 |
| Editions | 21 | 22 | +1 |
| Architecture | 16 | 19 | +3 |
| DC | 16 | 19 | +3 |
| Jurassic World | 10 | 18 | +8 |
| Promotional | 13 | 18 | +5 |
| Animal Crossing | 8 | 15 | +7 |
| Chinese Traditional Festivals | 13 | 15 | +2 |
| Classic | 8 | 15 | +7 |
| Sonic | 9 | 15 | +6 |
| Modular Buildings | 13 | 13 | 0 |
| Pokémon | 13 | 13 | 0 |
| Fortnite | 12 | 12 | 0 |
| Monkie Kid | 5 | 12 | +7 |
| One Piece | 12 | 12 | 0 |
| Art | 12 | 11 | -1 |
| Wicked | 6 | 10 | +4 |
| Gabby's Dollhouse | 8 | 8 | 0 |
| Other LEGO Sets | 296 | 7 | -289 |
| Wednesday | 8 | 7 | -1 |
| Bluey | 6 | 6 | 0 |
| BrickLink | 5 | 6 | +1 |
| Nike | 4 | 4 | 0 |
| Collectible Minifigures | 3 | 3 | 0 |
| VIDIYO | 0 | 3 | +3 |
| Despicable Me 4 | 1 | 2 | +1 |
| Gaming | 2 | 2 | 0 |
| Minifigures | 2 | 2 | 0 |
| The Legend of Zelda | 1 | 2 | +1 |
| Animals | 1 | 1 | 0 |
| Games | 1 | 1 | 0 |
| KPop Demon Hunters | 1 | 1 | 0 |
| LEGO Brand Store | 1 | 1 | 0 |
| Monster Fighters | 1 | 1 | 0 |
| Shrek | 1 | 1 | 0 |
| Teenage Mutant Ninja Turtles | 1 | 1 | 0 |
| Editions Sports | 1 | 0 | -1 |
| Iconic | 24 | 0 | -24 |
| Marvel & DC | 18 | 0 | -18 |
| Minions | 1 | 0 | -1 |

358 sets changed category keys. Other LEGO Sets shrank by 289 overall. Of its original 296 sets, 294 moved to other categories, and five moved in from Iconic with the Rebrickable theme Other. VIDIYO's three sets moved into a new category, with a typographic tile because none has a checked-in set photo. Set 910054 The Art Factory moved from Art to BrickLink as part of the BrickLink Designer Program. Set 40750 Wednesday & Enid moved from Wednesday to BrickHeadz. Set 43018 Lionel Messi – Celebration moved from Editions Sports to Editions. Set 75583 moved from Minions to Despicable Me 4. Sets from Iconic moved to verified themes including Seasonal and Icons, and sets from Marvel & DC moved to Marvel or DC. The four empty categories drop out of the generated directory.

## Theme assignments for review

| Set | English name | Rebrickable theme | Catalogue category |
| --- | --- | --- | --- |
| 77015 | Temple of the Golden Idol | Indiana Jones | Other LEGO Sets |
| 77037 | Aloy & Varl vs. Shell-Walker & Sawtooth | Horizon Adventures | Other LEGO Sets |

Each theme has one set and no existing category. Both products carry a `Catalogue theme needs review` note. The [review CSV](other-sets-english-review.csv) records the two assignments and their source details. The five sets classified as Other by Rebrickable need no review flag.
