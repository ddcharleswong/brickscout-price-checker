import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';

// Refresh explicitly after a successful local prerender whenever app/data changes:
// node scripts/hostinger-static.mjs --refresh
// Hostinger blocks localhost prerender; ordinary builds only read this snapshot.
const refresh = process.argv.includes('--refresh');
const defaultSite = 'https://yellow-fox-979107.hostingersite.com';
const site = new URL(process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || defaultSite);
if (!['https:', 'http:'].includes(site.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)) {
  throw new Error('SITE_URL must be an absolute public HTTP(S) URL');
}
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
    writeFileSync(output, content.replaceAll(defaultSite, site.href.replace(/\/$/, '')));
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
console.log(refresh ? 'Hostinger fallback refreshed from local prerender.' : 'Hostinger static output prepared.');
