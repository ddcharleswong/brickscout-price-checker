# Hostinger fallback

The gzip files replace the embedded 7 Oct snapshot with the current app/data
prerender: 1,205 products and an empty initial watchlist. The existing retarget
script updates asset hashes. Existing prerendered output is preserved.

After app/data/UI changes, on a machine permitting localhost listeners:

```sh
npm run build
node scripts/hostinger-static.mjs --refresh
```

Confirm Vinext actually prerendered before refreshing; do not refresh from fallback
output. Use the default public site base when refreshing and commit both gzip
files with source changes. Deployment can set `SITE_URL` or `NEXT_PUBLIC_SITE_URL`;
the fallback script replaces the stored public base. No env files are committed.

## Verification, 11 Nov 2026

The committed gzip files were refreshed from a successful `npm run build`
(Vinext prerender) of this branch, then confirmed by deleting
`dist/client/index.html` / `index.rsc` and running the ordinary Hostinger
scripts. Restore + retarget matched the prerender byte for byte.

Passed checks:

- `npm run build` exit 0; "Explore 1205 researched sets"; no localhost metadata.
- `og:image` is `https://yellow-fox-979107.hostingersite.com/og.png`.
- 528 HobbyDigi hrefs: 527 search URLs and the preserved 21067 product URL.
- Custom `SITE_URL` restoration emits the custom OG URL.
- Product data equals HEAD after reversing only the URL substitutions.
- Lint: 133 errors (baseline 134); TypeScript: 98 errors (baseline 98); no new diagnostic messages.
- Local static server: homepage and hashed assets HTTP 200.
- 21/21 HobbyDigi curl samples HTTP 200 (20 search URLs + 21067 product URL).
