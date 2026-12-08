# BrickScout contributor rules

These rules apply to everyone who changes the repository or site, including humans and AI tools.

- Base work on `main`, the default branch. Hostinger automatically deploys new commits on `main`, so treat a merge to `main` as a deployment. Merge only with the owner's explicit approval.
- For every pull request and any change that will land on `main`, bump the version in `package.json` and the lockfile root, then add a bullet at the top of [CHANGELOG.md](CHANGELOG.md) under a `## vX.Y.Z — YYYY-MM-DD` heading dated in `Europe/London`. Track releases in the changelog without Git tags. Record what changed, why, who made the change (person or AI/tool name), and the pull request URL. Use `PR_URL_TBD` until the pull request exists, then replace it with a link to the PR.
- Use `CHANGELOG.md` for engineering and project changes to the repository or site. Update the public `/changelog` page ([app/changelog/page.tsx](app/changelog/page.tsx)) only for user-facing price-data updates.
- Use exact set-number matching. Never invent prices, product titles, slugs, or other facts. Skip uncertain matches or observations. Append new observations to `data/prices.json` and preserve all prior observations during a refresh. Keep recorded seller and observation URLs plain without affiliate parameters except for approved affiliate links. For The Entertainer UK, Charles approved on 8 Dec 2026 recording the per-product `aw_deep_link` from the Awin feed for the exact set number, with publisher `3170632` and merchant `1736`. Set pages may include one Amazon UK Associates link: a search using only the exact catalogue set number and the approved tag `zoebrick-21`, or a direct `/dp/{ASIN}?tag=zoebrick-21` link for that exact set number from the approved map in `data/amazon-uk-asins.json`. Never invent ASINs. Avoid logins and block bypasses.
- Follow the [price-update procedure](docs/PRICE-UPDATE-PROCEDURE.md) for every price change. Verify both the product card and set detail page before release.
- Never commit secrets, API keys, tokens, or credentials.

See the [README](README.md) for product, data-source, and Hostinger details, including [price data](README.md#price-data-and-refresh-status), [multi-market price observations](README.md#multi-market-price-observations), and the [append-only price recrawl](README.md#append-only-price-recrawl).
