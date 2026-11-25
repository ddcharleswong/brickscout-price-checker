import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const snapshots = ['index.html', 'index.rsc', 'changelog.html', 'changelog.rsc'];
const clientReference = /I\[\\?"([a-f0-9]{12})\\?",\[[^\]\r\n]*\],\\?"/gi;

export function checkHostingerFallback(clientDir = 'dist/client') {
  const missing = new Set();

  for (const snapshot of snapshots) {
    let contents;
    try {
      contents = readFileSync(join(clientDir, snapshot), 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }

    for (const [, id] of contents.matchAll(clientReference)) missing.add(id);
  }

  if (missing.size === 0) return;

  for (const chunk of globSync('_next/static/chunks/*.js', { cwd: clientDir })) {
    const contents = readFileSync(join(clientDir, chunk), 'utf8');
    for (const id of missing) {
      if (contents.includes(id)) missing.delete(id);
    }
    if (missing.size === 0) return;
  }

  if (missing.size > 0) {
    throw new Error(
      `Hostinger snapshots reference client IDs missing from the built JavaScript chunks: ${[...missing].sort((a, b) => a.localeCompare(b)).join(', ')}. ` +
      'See scripts/hostinger-fallback/README.md for snapshot refresh instructions.',
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    checkHostingerFallback();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
