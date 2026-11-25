# Hostinger fallback

Hostinger blocks the localhost listener Vinext uses to prerender. Ordinary
builds restore missing output from these committed gzip artifacts:

| Route | HTML | RSC |
| --- | --- | --- |
| `/` | `index.html.gz` | `index.rsc.gz` |
| `/changelog` | `changelog.html.gz` | `changelog.rsc.gz` |

The static script also copies `changelog.html` to `changelog/index.html` so
Hostinger can serve the extensionless route. The retarget script updates asset
hashes for both routes to match the current build.

Refresh snapshots in a clean checkout with a real `node_modules` directory
created by `npm ci`. A symlinked `node_modules` changes client-reference IDs.
The deployment build verifies that the snapshot client-reference IDs appear in
the built JavaScript chunks.

After app, data, or UI changes, run `npx --no-install vinext build` on a machine that permits
localhost listeners. The deployment build (`npm run build`) skips Vinext's
listener and restores these snapshots. Confirm Vinext successfully prerendered both routes and
that the output reflects the current catalogue before refreshing. Use the
default public site base for the build. Once verified, run:

```sh
node scripts/hostinger-static.mjs --refresh
```

Commit all four gzip files with the source changes. Deployment can set
`SITE_URL` or `NEXT_PUBLIC_SITE_URL` to replace the stored public base when
restoring the fallback.
