# Hostinger static render and fallback

`npm run build` calls the built Vinext request handler directly in Node to
generate `index.html`, `index.rsc`, `changelog.html`, and `changelog.rsc`. The
build opens no localhost listener. The homepage and static set pages share the
London calendar date captured at the start of the build.

To verify a date-sensitive release, run the build and check the shipped files
before building for the next date:

```sh
ZOEBRICK_BUILD_DATE=2026-11-30 npm run build
ZOEBRICK_BUILD_DATE=2026-11-30 node --test scripts/verify-hostinger-build.mjs
ZOEBRICK_BUILD_DATE=2026-12-01 npm run build
ZOEBRICK_BUILD_DATE=2026-12-01 node --test scripts/verify-hostinger-build.mjs
```

The committed gzip files remain available to the standalone static preparation
script. To refresh them, use a clean checkout with a real `node_modules`
directory created by `npm ci`. Run `npm run build` with the default public site
base, inspect both rendered routes at the intended release date, and run
`node scripts/hostinger-static.mjs --refresh`. The refresh command rejects
symlinked dependencies because they change Vinext client-reference IDs.
