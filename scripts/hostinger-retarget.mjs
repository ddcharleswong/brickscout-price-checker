import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(
  readFileSync('dist/client/.vite/manifest.json', 'utf8'),
);

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const replacements = [];

for (const entry of Object.values(manifest)) {
  if (!entry.name || !entry.file?.endsWith('.js')) continue;

  const pattern = new RegExp(
    `_next/static/chunks/${escapeRegExp(entry.name)}-[A-Za-z0-9_-]+\\.js`,
    'g',
  );
  replacements.push([pattern, entry.file]);
}

const cssFile = readdirSync('dist/client/_next/static/css').find((file) =>
  file.endsWith('.css'),
);

if (cssFile) {
  replacements.push([
    /_next\/static\/css\/index\.[A-Za-z0-9_-]+\.css/g,
    `_next/static/css/${cssFile}`,
  ]);
}

const changelogFiles = ['changelog.html', 'changelog.rsc', 'changelog/index.html'];
const files = ['index.html', 'index.rsc', ...changelogFiles.filter((name) =>
  existsSync(`dist/client/${name}`),
)];

for (const name of files) {
  const output = `dist/client/${name}`;
  let content = readFileSync(output, 'utf8');
  for (const [pattern, replacement] of replacements) {
    content = content.replace(pattern, replacement);
  }
  writeFileSync(output, content);
}

console.log('Hostinger static asset references retargeted.');
