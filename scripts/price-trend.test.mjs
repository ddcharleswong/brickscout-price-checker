import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { trendChartForSet } from '../lib/price-trend.ts';

const rows = JSON.parse(
  await readFile(new URL('../data/prices.json', import.meta.url)),
).filter((row) => row.setNumber === '10371' && row.checkedDate <= '2026-11-16');

test('10371 preserves exact dated prices in separate original-currency seller panels', () => {
  const chart = trendChartForSet([...rows].reverse(), '10371');
  assert.equal(chart.start.checkedDate, '2026-11-11');
  assert.equal(chart.end.checkedDate, '2026-11-16');
  assert.deepEqual(
    chart.series.map(({ seller, marketId, currency, points }) => [
      seller,
      marketId,
      currency,
      points.map(({ amount, checkedDate, soldOut, marketplace }) => [
        amount,
        checkedDate,
        soldOut,
        marketplace,
      ]),
    ]),
    [
      ['BidBuy4U', 'TW', 'TWD', [[600, '2026-11-11', true, false]]],
      ['HobbyDigi', 'HK', 'HKD', [[125, '2026-11-14', false, false]]],
      [
        'LEGO Authorized Store Taiwan (LCSTW)',
        'TW',
        'TWD',
        [[749, '2026-11-14', true, false]],
      ],
      [
        'LEGO Certified Store HK (Kidsland)',
        'HK',
        'HKD',
        [[170, '2026-11-14', false, false]],
      ],
      [
        'BrickDeal (Carousell)',
        'HK',
        'HKD',
        [
          [120, '2026-11-15', false, true],
          [120, '2026-11-16', false, true],
        ],
      ],
    ],
  );
  for (const series of chart.series)
    assert.ok(
      series.points.every((point) => point.currency === series.currency),
    );
});

test('requires two dated exact-set observations and excludes undated rows', () => {
  const [first, second] = rows;
  const undated = { ...second, checkedDate: '' };
  const otherSet = { ...second, setNumber: '103710' };
  assert.equal(trendChartForSet([first, undated, otherSet], '10371'), null);
  const chart = trendChartForSet([first, second, undated, otherSet], '10371');
  assert.equal(chart.series.flatMap((series) => series.points).length, 2);
});

test('market and currency are both part of the grouping key', () => {
  const [row] = rows;
  const chart = trendChartForSet(
    [
      { ...row, availability: 'SOLD OUT ON THE EXACT PRODUCT PAGE' },
      { ...row, marketId: 'HK', availability: 'Listed' },
      { ...row, currency: 'GBP', availability: 'Stock unverified' },
    ],
    '10371',
  );
  assert.deepEqual(
    chart.series.map(({ marketId, currency, points }) => [
      marketId,
      currency,
      points[0].soldOut,
    ]),
    [
      ['TW', 'TWD', true],
      ['HK', 'TWD', false],
      ['TW', 'GBP', false],
    ],
  );
});
