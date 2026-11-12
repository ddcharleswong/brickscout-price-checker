# Hostinger fallback

The gzip files replace the embedded 7 Oct snapshot with the current app/data
prerender: 1,626 products and an empty initial watchlist. The existing retarget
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

## Verification, 12 Nov 2026 (Europe/London)

Refreshed from the verified successful clean `8b2eb67` production build and
`--refresh` artifacts. The HTML unpacks to 4,798,983 characters. This checkout's
production build generated the client asset manifest, but prerendering was
blocked by `listen EPERM` on localhost, so it could not regenerate the snapshot.

Passed checks:

- Both supplied gzip SHA-256 hashes match the verified build artifacts.
- Decompressed HTML shows "Explore 1626 researched sets", "1626 products tracked"
  and NT$4,320, with no old 1,205 catalogue headings.
- Deleting `dist/client/index.html` and `index.rsc`, then running
  `node scripts/hostinger-static.mjs` and `node scripts/hostinger-retarget.mjs`,
  restores both outputs and preserves the same typography and price checks.
