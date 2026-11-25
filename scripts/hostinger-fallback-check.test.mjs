import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkHostingerFallback } from './hostinger-fallback-check.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'hostinger-fallback-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '_next/static/chunks'), { recursive: true });
  return dir;
}

test('passes when all snapshot client IDs appear across built chunks', (t) => {
  const dir = fixture(t);
  const homeRows = '1:I["abcdef123456",["chunk.js"],"Home"]\n';
  const changelogRows = '2:I["fedcba654321",[],"Changelog",1]\n';
  writeFileSync(join(dir, 'index.rsc'), homeRows);
  writeFileSync(join(dir, 'index.html'), `<script>self.__next_f.push([1,${JSON.stringify(homeRows)}])</script>`);
  writeFileSync(join(dir, 'changelog.rsc'), changelogRows);
  writeFileSync(join(dir, 'changelog.html'), `<script>self.__next_f.push([1,${JSON.stringify(changelogRows)}])</script>`);
  writeFileSync(join(dir, '_next/static/chunks/home.js'), 'bundle("abcdef123456")');
  writeFileSync(join(dir, '_next/static/chunks/changelog.js'), 'bundle("fedcba654321")');

  assert.doesNotThrow(() => checkHostingerFallback(dir));
});

for (const escaped of [false, true]) {
  test(`names the missing ID in ${escaped ? 'escaped HTML' : 'raw RSC'}`, (t) => {
    const dir = fixture(t);
    const rows = '1:I["abcdef123456",[],"Home"]\n2:I["fedcba654321",[],"Other"]\n';
    writeFileSync(join(dir, escaped ? 'index.html' : 'index.rsc'), escaped ? JSON.stringify(rows) : rows);
    writeFileSync(join(dir, '_next/static/chunks/home.js'), 'bundle("abcdef123456")');

    assert.throws(() => checkHostingerFallback(dir), {
      message: /missing from the built JavaScript chunks: fedcba654321\. See scripts\/hostinger-fallback\/README\.md/,
    });
  });
}

test('ignores missing snapshots', (t) => {
  const dir = fixture(t);
  assert.doesNotThrow(() => checkHostingerFallback(dir));

  writeFileSync(join(dir, 'changelog.rsc'), '1:I["abcdef123456",[],"Changelog"]\n');
  writeFileSync(join(dir, '_next/static/chunks/changelog.js'), 'bundle("abcdef123456")');

  assert.doesNotThrow(() => checkHostingerFallback(dir));
});
