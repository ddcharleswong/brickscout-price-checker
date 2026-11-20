import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { formatPrice } from '../lib/format-price.ts';
import { trendChartForSet } from '../lib/price-trend.ts';

const require = createRequire(import.meta.url);
const {
  outputFiles: [bundle],
} = await build({
  stdin: {
    contents: `
      export { PriceHistoryChart } from './components/price-history-chart';
      export { officialUkPricesForSet } from './lib/official-trend-prices';
    `,
    resolveDir: new URL('../', import.meta.url).pathname,
  },
  bundle: true,
  platform: 'node',
  jsx: 'automatic',
  external: ['react', 'react/*'],
  write: false,
});
const chartModule = { exports: {} };
new Function('require', 'module', bundle.text)(require, chartModule);
const { PriceHistoryChart, officialUkPricesForSet } = chartModule.exports;

const rows = JSON.parse(
  await readFile(new URL('../data/prices.json', import.meta.url)),
).filter((row) => row.setNumber === '10371' && row.checkedDate <= '2026-11-16');

const { rates } = JSON.parse(
  await readFile(new URL('../data/exchange-rates.json', import.meta.url)),
);

test('10371 consolidates all six series and preserves exact dated source prices', () => {
  const chart = trendChartForSet(
    [...rows].reverse().concat(officialUkPricesForSet('10371')),
    '10371',
    rates,
  );
  assert.equal(chart.start.checkedDate, '2026-10-08');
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
      ['LEGO UK', 'UK', 'GBP', [[17.99, '2026-10-08', false, false]]],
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
  const official = chart.series[0].points[0];
  assert.equal(official.sourceType, 'official-rrp');
  assert.equal(
    official.sellerUrl,
    'https://www.lego.com/en-gb/product/cozy-plants-10371',
  );
  assert.equal(official.amountGbp, 17.99);
  assert.equal(formatPrice(official.amount, official.currency), '£17.99');
  for (const series of chart.series)
    assert.ok(
      series.points.every((point) => point.currency === series.currency),
    );
});

test('10371 renders one SVG and lists the official amount in its original currency', () => {
  const html = renderToStaticMarkup(
    createElement(PriceHistoryChart, { setNumber: '10371' }),
  );
  assert.equal(html.match(/<svg\b/g)?.length, 1);
  assert.match(html, /<title>LEGO UK · UK · 2026-10-08 · £17\.99<\/title>/);
  assert.match(
    html,
    /<strong>LEGO UK · UK<\/strong><div>Latest £17\.99 · 2026-10-08<\/div>/,
  );
});

test('omits undated and unlinked official records and counts duplicate dates once', () => {
  const [official] = officialUkPricesForSet('10371');
  const duplicate = { ...official, checkedDate: '2026-10-08' };
  const rejected = [
    { ...official, checkedDate: '' },
    { ...official, checkedDate: '08/10/2026' },
    { ...official, checkedDate: '2026-02-30' },
    { ...official, sellerUrl: 'http://www.lego.com', source: 'Catalogue' },
  ];
  assert.equal(
    trendChartForSet([official, duplicate, ...rejected], '10371', rates),
    null,
  );
  const chart = trendChartForSet(
    [official, duplicate, ...rejected, rows[0]],
    '10371',
    rates,
  );
  assert.equal(chart.series.length, 2);
  assert.equal(chart.series[0].points.length, 1);
});

test('requires two dated exact-set observations and excludes undated rows', () => {
  const [first, second] = rows;
  const undated = { ...second, checkedDate: '' };
  const invalidDate = { ...second, checkedDate: 'invalid' };
  const otherSet = { ...second, setNumber: '103710' };
  assert.equal(
    trendChartForSet([first, undated, invalidDate, otherSet], '10371', rates),
    null,
  );
  const chart = trendChartForSet(
    [first, second, undated, invalidDate, otherSet],
    '10371',
    rates,
  );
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
    rates,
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

test('one shared layout uses GBP equivalents while retaining original amounts', () => {
  const chart = trendChartForSet(rows, '10371', rates);
  const [bidBuy, kidsland, lcs, hobbyDigi, brickDeal] = chart.series.map(
    ({ points }) => points[0],
  );
  assert.equal(brickDeal.amount, 120);
  assert.equal(brickDeal.amountGbp, 120 / 10.36600308);
  assert.equal(bidBuy.amountGbp, 600 / 43.427844);
  assert.ok(brickDeal.amountGbp < hobbyDigi.amountGbp);
  assert.ok(hobbyDigi.amountGbp < bidBuy.amountGbp);
  assert.ok(bidBuy.amountGbp < kidsland.amountGbp);
  assert.ok(kidsland.amountGbp < lcs.amountGbp);

  const gbp = { ...rows[0], currency: 'GBP' };
  const gbpChart = trendChartForSet([gbp, gbp], '10371', rates);
  assert.equal(gbpChart.series[0].points[0].amountGbp, gbp.amount);
});

test('omits unusable-rate series before counting points or setting the date range', () => {
  const dated = rows.find((row) => row.currency === 'HKD');
  const later = { ...dated, checkedDate: '2026-11-16' };
  const rejected = { ...dated, currency: 'TWD', checkedDate: '2026-01-01' };

  for (const rate of [undefined, NaN, Infinity, 0, -1]) {
    const suppliedRates =
      rate === undefined ? { HKD: rates.HKD } : { HKD: rates.HKD, TWD: rate };
    assert.equal(
      trendChartForSet([dated, rejected], '10371', suppliedRates),
      null,
    );
    const chart = trendChartForSet(
      [dated, rejected, later],
      '10371',
      suppliedRates,
    );
    assert.equal(chart.start.checkedDate, dated.checkedDate);
    assert.deepEqual(
      chart.series.map(({ currency }) => currency),
      ['HKD'],
    );
    assert.equal(chart.series[0].points.length, 2);
  }
});
