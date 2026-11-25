import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pointsInRange, rangeStart } from '../public/price-history.js';
import { recordedPriceGroups, recordedStats } from './price-history.mjs';
import { trendChartForSet } from '../lib/price-trend.ts';
import { isSellerPriceUrl } from '../lib/source-url.ts';

test('calendar windows use the latest set check and include the cutoff day', () => {
  const points = [['2026-10-08', 70], ['2026-10-21', 65], ['2026-11-21', 60]];
  const latest = '2026-11-21';
  for (const [months, start] of [
    [1, '2026-10-21'], [3, '2026-08-21'], [6, '2026-05-21'], [12, '2025-11-21'], [0, ''],
  ]) {
    assert.equal(rangeStart(latest, months), start);
    assert.deepEqual(pointsInRange(points, start), months === 1 ? points.slice(1) : points);
  }
  assert.equal(rangeStart('2024-03-31', 1), '2024-02-29');
  assert.deepEqual(pointsInRange(points.slice(0, 1), rangeStart(latest, 1)), []);
});

test('statistics use verified HTTPS checks, deduplicate dated amounts and respect append order', () => {
  const row = {
    setNumber: '12345', seller: 'Retailer', currency: 'TWD', marketId: 'TW',
    sourceType: 'retailer-ask', source: 'Fixture',
  };
  const check = (checkedDate, amount, path) => ({ ...row, checkedDate, amount, sellerUrl: 'https://example.org/' + path });
  const records = [
    check('2026-10-08', 2400, 'initial'),
    check('2026-11-11', 2400, 'same'),
    check('2026-11-21', 1799, 'lower-copy'),
    check('2026-11-21', 2000, 'same-day'),
    check('2026-11-21', 1799, 'lower'),
    { ...check('2026-11-22', 1, ''), sellerUrl: 'http://example.org/insecure' },
    { ...check('2026-11-22', 2, ''), sellerUrl: 'https://' },
    { ...check('2026-11-22', 9000, 'undated'), dateUnverified: true },
    { ...check('2026-11-11', 500, 'single'), seller: 'Other retailer' },
    { ...check('2026-11-21', 450, 'ask'), sourceType: 'marketplace-ask' },
  ];
  const { series } = trendChartForSet(records, row.setNumber, {});
  const [[retailer, single], [marketplace]] = recordedPriceGroups(series, isSellerPriceUrl).get('TWD');
  assert.equal(retailer.points.length, 4);
  const { first, lowest, highest, current, average } = recordedStats(retailer.points);
  assert.equal(first.checkedDate, '2026-10-08');
  assert.deepEqual([lowest.amount, lowest.checkedDate, lowest.sellerUrl], [1799, '2026-11-21', 'https://example.org/lower']);
  assert.deepEqual([highest.amount, highest.checkedDate, highest.sellerUrl], [2400, '2026-10-08', 'https://example.org/initial']);
  assert.equal(current, lowest);
  assert.equal(average, 2149.75);
  assert.deepEqual(recordedStats(single.points), { first: single.points[0], current: single.points[0] });
  assert.equal(marketplace.points.length, 1);
  assert.equal(marketplace.points[0].amount, 450);
});
