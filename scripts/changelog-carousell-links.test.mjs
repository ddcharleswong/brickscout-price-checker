import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const prices = JSON.parse(
  readFileSync(new URL('../data/prices.json', import.meta.url), 'utf8'),
);
const changelog = readFileSync(
  new URL('../app/changelog/page.tsx', import.meta.url),
  'utf8',
);
const listingPath = /https?:\/\/(?:www\.)?carousell\.com\.hk\/p\/(\d+)(?=[/?#\s"'<>]|$)/i;

test('changelog Carousell links do not use LEGO set numbers as listing IDs', () => {
  const knownSets = new Set(prices.map(({ setNumber }) => String(setNumber)));
  for (const [, href, label] of changelog.matchAll(/<a\s+href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi)) {
    const listingId = href.match(listingPath)?.[1];
    if (!listingId) continue;
    const labelSet = label.trim().match(/^(?:Set\s+)?(\d+)\b/i)?.[1];
    assert.ok(
      !knownSets.has(listingId) && listingId !== labelSet,
      `Set number used as a listing ID: ${href}`,
    );
  }
});

test('recorded Carousell seller and source URLs do not use their set number as a listing ID', () => {
  for (const { setNumber, sellerUrl, source } of prices) {
    for (const value of [sellerUrl, source]) {
      const listingId = value?.match(listingPath)?.[1];
      assert.notEqual(listingId, String(setNumber), `Set ${setNumber}: ${value}`);
    }
  }
});
