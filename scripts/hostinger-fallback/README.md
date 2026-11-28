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
created by `npm ci`. The refresh command rejects a symlinked `node_modules`.
In v2.4.17, a symlinked `node_modules` changed the committed snapshots' client-reference IDs and caused the Hostinger build to fail.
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

### Verify before committing

After `--refresh`, use `git clone` to create a clean verification checkout and
copy the candidate source changes and all four refreshed gzip files into it.
On Node 22 (22.13.0 or later), run these commands before committing the refreshed
snapshots and opening the PR:

```sh
npm ci
npm run build
node scripts/hostinger-fallback-check.mjs
```

Commit all four gzip files with the source changes once verification passes. Deployment can set
`SITE_URL` or `NEXT_PUBLIC_SITE_URL` to replace the stored public base when
restoring the fallback.
