import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { defaultSite, getSiteUrl } from '../lib/site-url.mjs';
import { assertRealNodeModules } from './hostinger-node-modules-guard.mjs';

// Refresh explicitly from a verified build:
// node scripts/hostinger-static.mjs --refresh
// The standalone preparation command can restore missing route output.
const refresh = process.argv.includes('--refresh');
if (refresh) assertRealNodeModules(process.cwd());
const stagingSite = 'https://yellow-fox-979107.hostingersite.com';
const site = getSiteUrl();
const storedOrigins = [defaultSite, stagingSite].map((origin) => origin.replaceAll('.', '\\.')).join('|');
const storedOrigin = new RegExp(`(?:${storedOrigins})(?![\\w.-])`, 'g');
mkdirSync('dist/client', { recursive: true });
const names = ['index.html', 'index.rsc', 'changelog.html', 'changelog.rsc'];
const fallback = new URL('./hostinger-fallback/', import.meta.url);
if (refresh) {
  // Read all prerender files before replacing any of the committed artifacts.
  const contents = names.map((name) => readFileSync(`dist/client/${name}`));
  if (contents[0].includes('261 researched sets') ||
      contents[0].includes('261<!-- --> researched sets')) {
    throw new Error('Refusing to refresh from stale HTML');
  }
  mkdirSync(fallback, { recursive: true });
  for (const [index, name] of names.entries()) {
    writeFileSync(new URL(`${name}.gz`, fallback), gzipSync(contents[index]));
  }
} else {
  const needsHomepageFallback = !existsSync('dist/client/index.html');
  for (const name of names) {
    const output = `dist/client/${name}`;
    if (existsSync(output) && !(needsHomepageFallback && name === 'index.rsc')) continue;

    const artifact = new URL(`${name}.gz`, fallback);
    const content = gunzipSync(readFileSync(artifact)).toString('utf8');
    writeFileSync(output, content.replace(storedOrigin, site.origin));
  }
}

const changelogHtml = 'dist/client/changelog.html';
if (existsSync(changelogHtml)) {
  mkdirSync('dist/client/changelog', { recursive: true });
  writeFileSync(
    'dist/client/changelog/index.html',
    readFileSync(changelogHtml),
  );
}
copyFileSync('public/.htaccess', 'dist/client/.htaccess');
const robots = readFileSync('public/robots.txt', 'utf8');
writeFileSync('dist/client/robots.txt', robots.replace(defaultSite, site.origin));

// Prune source JPEGs from the deploy bundle when a generated WebP already exists.
const distImagesDir = 'dist/client/product-images';
if (!refresh && existsSync(distImagesDir)) {
  const catalogueFile = 'dist/client/catalogue.json';
  const catalogueText = existsSync(catalogueFile) ? readFileSync(catalogueFile, 'utf8') : '';
  const jpgConversions = JSON.parse(readFileSync('data/product-image-jpg-conversions.json', 'utf8'));
  const localSources = JSON.parse(readFileSync('data/product-image-local-sources.json', 'utf8'));
  const manifest = JSON.parse(readFileSync('data/product-image-manifest.json', 'utf8'));
  const hasWebp = new Set([
    ...Object.entries(jpgConversions)
      .filter(([, webp]) => existsSync(join('dist/client', webp.replace(/^\//, ''))))
      .map(([jpg]) => jpg),
    ...[...localSources, ...manifest]
      .filter((row) => row.localPath && existsSync(join('dist/client', row.localPath.replace(/^\//, ''))))
      .map((row) => `/product-images/${row.setNumber}.jpg`),
  ]);
  // Set pages open these JPEGs when a shopper enlarges the photo.
  const largePhotos = new Set(JSON.parse(readFileSync('data/set-large-photos.json', 'utf8')).map((set) => `/product-images/${set}.jpg`));
  let pruned = 0;
  for (const file of readdirSync(distImagesDir)) {
    if (!file.endsWith('.jpg')) continue;
    const relPath = `/product-images/${file}`;
    if (hasWebp.has(relPath) && !largePhotos.has(relPath) && !catalogueText.includes(`"${relPath}"`)) {
      rmSync(join(distImagesDir, file));
      pruned += 1;
    }
  }
  if (pruned > 0) console.log(`Pruned ${pruned} superseded JPEGs from ${distImagesDir}.`);
}

console.log(refresh ? 'Hostinger fallback refreshed from local prerender.' : 'Hostinger static output prepared.');
