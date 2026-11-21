import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { defaultSite, getSiteUrl } from '../lib/site-url.mjs';

// Refresh explicitly after a successful local prerender whenever app/data changes:
// node scripts/hostinger-static.mjs --refresh
// Hostinger blocks localhost prerender; ordinary builds only read this snapshot.
const refresh = process.argv.includes('--refresh');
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

const routes = ['/', '/changelog/'].filter((route) =>
  existsSync(`dist/client${route}index.html`),
);
const urls = routes.map((route) =>
  `  <url><loc>${new URL(route, site).href}</loc></url>`,
);
writeFileSync('dist/client/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n'));

console.log(refresh ? 'Hostinger fallback refreshed from local prerender.' : 'Hostinger static output prepared.');
