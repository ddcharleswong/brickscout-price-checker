import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { assertRealNodeModules } from './hostinger-node-modules-guard.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'hostinger-node-modules-guard-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

const refreshError = {
  message: /clean checkout with a real node_modules created by `npm ci`\. See scripts\/hostinger-fallback\/README\.md/,
};

test('accepts a real node_modules directory', (t) => {
  const dir = fixture(t);
  mkdirSync(join(dir, 'node_modules'));
  assert.doesNotThrow(() => assertRealNodeModules(dir));
});

test('rejects a symlinked node_modules even when its target is inside the checkout', (t) => {
  const dir = fixture(t);
  const target = join(dir, 'dependencies');
  mkdirSync(target);
  symlinkSync(target, join(dir, 'node_modules'), 'junction');
  assert.throws(() => assertRealNodeModules(dir), refreshError);
});

test('explains how to install a missing node_modules', (t) => {
  assert.throws(() => assertRealNodeModules(fixture(t)), refreshError);
});
