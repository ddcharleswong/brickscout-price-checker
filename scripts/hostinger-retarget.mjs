import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(
  readFileSync('dist/client/.vite/manifest.json', 'utf8'),
);

let html = readFileSync('dist/client/index.html', 'utf8');
let rsc = readFileSync('dist/client/index.rsc', 'utf8');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const entry of Object.values(manifest)) {
  if (!entry.name || !entry.file?.endsWith('.js')) continue;

  const pattern = new RegExp(
    `_next/static/chunks/${escapeRegExp(entry.name)}-[A-Za-z0-9_-]+\\.js`,
    'g',
  );

  html = html.replace(pattern, entry.file);
  rsc = rsc.replace(pattern, entry.file);
}

const cssFile = readdirSync('dist/client/_next/static/css').find((file) =>
  file.endsWith('.css'),
);

if (cssFile) {
  const cssPattern = /_next\/static\/css\/index\.[A-Za-z0-9_-]+\.css/g;
  html = html.replace(cssPattern, `_next/static/css/${cssFile}`);
  rsc = rsc.replace(cssPattern, `_next/static/css/${cssFile}`);
}

writeFileSync('dist/client/index.html', html);
writeFileSync('dist/client/index.rsc', rsc);

console.log('Hostinger static asset references retargeted.');
