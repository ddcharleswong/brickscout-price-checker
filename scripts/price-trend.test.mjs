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

// Keep historical ranking and conversion expectations independent of daily FX refreshes.
const rates = { GBP: 1, HKD: 10.36600308, TWD: 43.427844 };

test('10371 ranks the latest original prices with zero-based bars and availability badges', () => {
  const chart = trendChartForSet(
    [...rows].reverse().concat(officialUkPricesForSet('10371')),
    '10371',
    rates,
  );
  assert.deepEqual(
    chart.comparison.map((point) => [
      point.seller,
      point.marketId,
      formatPrice(point.amount, point.currency),
      point.checkedDate,
      point.marketplace,
      point.soldOut,
      point.comingSoon,
    ]),
    [
      [
        'BrickDeal (Carousell)',
        'HK',
        'HK$120',
        '2026-11-16',
        true,
        false,
        false,
      ],
      ['HobbyDigi', 'HK', 'HK$125', '2026-11-14', false, false, false],
      ['BidBuy4U', 'TW', 'NT$600', '2026-11-11', false, true, false],
      [
        'LEGO Certified Store HK (Kidsland)',
        'HK',
        'HK$170',
        '2026-11-14',
        false,
        false,
        false,
      ],
      [
        'LEGO Authorized Store Taiwan (LCSTW)',
        'TW',
        'NT$749',
        '2026-11-14',
        false,
        true,
        false,
      ],
      ['LEGO UK', 'UK', '£17.99', '2026-10-08', false, false, true],
    ],
  );

  const [brickDeal, , , , lcstw, official] = chart.comparison;
  assert.equal(official.sourceType, 'official-rrp');
  assert.equal(
    official.sellerUrl,
    'https://www.lego.com/en-gb/product/cozy-plants-10371',
  );
  assert.equal(brickDeal.amountGbp, 120 / 10.36600308);
  assert.equal(lcstw.amountGbp, 749 / 43.427844);
  assert.equal(official.amountGbp, 17.99);
  assert.ok(lcstw.amountGbp < official.amountGbp);
  assert.equal(chart.maxAmountGbp, official.amountGbp);
  for (const point of chart.comparison) {
    assert.equal(point.amountGbp, point.amount / rates[point.currency]);
    assert.equal(point.barRatio, point.amountGbp / chart.maxAmountGbp);
  }
  assert.ok(brickDeal.barRatio < official.barRatio);
  assert.equal(
    brickDeal.barRatio / official.barRatio,
    120 / 10.36600308 / 17.99,
  );

  assert.deepEqual(
    chart.sparklines.map(({ seller, marketId, currency, points }) => [
      seller,
      marketId,
      currency,
      points.map(({ checkedDate, amount }) => [checkedDate, amount]),
    ]),
    [
      [
        'BrickDeal (Carousell)',
        'HK',
        'HKD',
        [
          ['2026-11-15', 120],
          ['2026-11-16', 120],
        ],
      ],
    ],
  );
  assert.equal(chart.points.length, 7);
});

test('10371 renders one ranked comparison and original-currency sparklines', () => {
  const html = renderToStaticMarkup(
    createElement(PriceHistoryChart, { setNumber: '10371', records: [...require('../data/prices.json'), ...officialUkPricesForSet('10371')] }),
  );
  assert.equal(html.match(/<h3[^>]*>Price comparison<\/h3>/g)?.length, 1);
  const comparison = html.slice(html.indexOf('<ol'), html.indexOf('</ol>'));
  for (const price of ['£17.99', 'HK$120', 'NT$749']) {
    assert.ok(comparison.includes(price));
  }
  assert.doesNotMatch(html.replaceAll('£17.99', ''), /£|about £/i);
  assert.equal(html.match(/<svg\b/g)?.length, 2);
  assert.match(
    html,
    /aria-label="Price history for BrickDeal \(Carousell\) · HK in HKD"/,
  );
  assert.match(html, /<details[^>]*><summary[^>]*>Observations \(8\)/);
  assert.match(html, /<title>2026-11-15 · HK\$120<\/title>/);
});

test('official records require valid dates and HTTPS links and are deduplicated', () => {
  const [official] = officialUkPricesForSet('10371');
  const duplicate = { ...official, checkedDate: '2026-10-08' };
  const rejected = [
    { ...official, checkedDate: '' },
    { ...official, checkedDate: '08/10/2026' },
    { ...official, checkedDate: '2026-02-30' },
    { ...official, sellerUrl: 'http://www.lego.com', source: 'Catalogue' },
  ];
  assert.equal(trendChartForSet(rejected, '10371', rates), null);
  const chart = trendChartForSet(
    [official, duplicate, ...rejected],
    '10371',
    rates,
  );
  assert.equal(chart.comparison.length, 1);
  assert.equal(chart.points.length, 1);
  assert.equal(chart.sparklines.length, 0);
});

test('one valid exact-set observation supports comparison and same-day rows do not qualify for history', () => {
  const [first, second] = rows;
  const rejected = [
    { ...second, checkedDate: '' },
    { ...second, checkedDate: 'invalid' },
    { ...second, setNumber: '103710' },
  ];
  const chart = trendChartForSet([first, ...rejected], '10371', rates);
  assert.equal(chart.comparison.length, 1);
  assert.equal(chart.points.length, 1);

  const sameDate = trendChartForSet(
    [first, { ...first, amount: first.amount + 1 }],
    '10371',
    rates,
  );
  assert.equal(sameDate.points.length, 2);
  assert.equal(sameDate.comparison.length, 1);
  assert.equal(sameDate.sparklines.length, 0);
});

test('market and currency are both part of the grouping key', () => {
  const [row] = rows;
  const chart = trendChartForSet(
    [
      { ...row, availability: 'SOLD OUT ON THE EXACT PRODUCT PAGE' },
      { ...row, marketId: 'HK', availability: 'cOmInG sOoN' },
      { ...row, currency: 'GBP', availability: 'Stock unverified' },
    ],
    '10371',
    rates,
  );
  assert.deepEqual(
    chart.series.map(({ marketId, currency, points: [point] }) => [
      marketId,
      currency,
      point.soldOut,
      point.comingSoon,
    ]),
    [
      ['TW', 'TWD', true, false],
      ['HK', 'TWD', false, true],
      ['TW', 'GBP', false, false],
    ],
  );
});

test('unusable rates place offers last without bars and leave original-currency history intact', () => {
  const dated = rows.find((row) => row.currency === 'HKD');
  const unranked = { ...dated, amount: 10000, currency: 'TWD' };
  const earlier = { ...unranked, checkedDate: '2026-01-01' };

  for (const rate of [undefined, NaN, Infinity, 0, -1]) {
    const suppliedRates =
      rate === undefined ? { HKD: rates.HKD } : { HKD: rates.HKD, TWD: rate };
    const chart = trendChartForSet(
      [unranked, earlier, dated],
      '10371',
      suppliedRates,
    );
    const [first, last] = chart.comparison;
    assert.equal(first.currency, 'HKD');
    assert.equal(first.barRatio, 1);
    assert.equal(last.currency, 'TWD');
    assert.equal(last.amount, unranked.amount);
    assert.equal(last.checkedDate, unranked.checkedDate);
    assert.equal(last.amountGbp, undefined);
    assert.equal(last.barRatio, undefined);
    assert.equal(chart.maxAmountGbp, dated.amount / rates.HKD);
    assert.equal(chart.sparklines[0].currency, 'TWD');
    assert.equal(chart.points.length, 3);
  }

  const chart = trendChartForSet([unranked], '10371', {});
  assert.equal(chart.comparison.length, 1);
  assert.equal(chart.comparison[0].barRatio, undefined);
});
