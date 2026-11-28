import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { pointsInRange, rangeStart } from '../public/price-history.js';
import { marketPriceHistory, recordedPriceGroups } from './price-history.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { trendChartForSet } from '../lib/price-trend.ts';
import { isSellerPriceUrl } from '../lib/source-url.ts';

const { amountInGbp } = await loadCatalogueData('lib/cheapest-offer.ts');

test('calendar windows use the latest set check and include the cutoff day', () => {
  const points = ['2026-10-08', '2026-10-21', '2026-11-21'].map((date) => ({ date }));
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

test('market lows use linked verified checks, with official prices and marketplace asks eligible', () => {
  const row = {
    setNumber: '12345', seller: 'Retailer', currency: 'TWD', marketId: 'TW',
    sourceType: 'retailer-ask', source: 'Fixture',
  };
  const check = (checkedDate, amount, path, overrides) => ({
    ...row, checkedDate, amount, sellerUrl: 'https://example.org/' + path, ...overrides,
  });
  const records = [
    check('2026-10-08', 2400, 'initial', { seller: 'Official', sourceType: 'official-store' }),
    check('2026-11-11', 500, 'tied-ask', { seller: 'Marketplace', sourceType: 'marketplace-ask' }),
    check('2026-11-11', 500, 'duplicate'),
    check('2026-11-11', 500, 'latest-copy'),
    check('2026-11-11', 500, 'tied-retailer', { seller: 'Other retailer' }),
    check('2026-11-21', 2000, 'retail'),
    check('2026-11-21', 450, 'winning-ask', { seller: 'Marketplace', sourceType: 'marketplace-ask' }),
    check('2026-11-21', 20, 'cross-currency', { currency: 'GBP' }),
    check('2026-11-22', 1, '', { sellerUrl: 'http://example.org/insecure' }),
    check('2026-11-22', 2, '', { sellerUrl: 'https://' }),
    check('2026-11-22', 9000, 'undated', { dateUnverified: true }),
    check('2026-11-23', 100, 'no-rate', { marketId: 'HK', currency: 'HKD' }),
    check('2026-11-24', 50, 'rrp', { marketId: 'UK', currency: 'GBP', sourceType: 'official-rrp' }),
  ];
  const { series } = trendChartForSet(records, row.setNumber, {});
  const observations = [...recordedPriceGroups(series, isSellerPriceUrl).values()].flat(2).flatMap(({ points }) => points);
  assert.equal(observations.length, 9);
  assert.ok(observations.some(({ sellerUrl }) => sellerUrl.endsWith('/retail')));
  const history = marketPriceHistory(observations, ['UK', 'HK', 'TW'], { GBP: 1, TWD: 40 }, amountInGbp);
  assert.deepEqual(history.map(({ marketId, points }) => [
    marketId,
    points.map(({ checkedDate, amount, gbp, sellerUrl }) => [checkedDate, amount, gbp, new URL(sellerUrl).pathname]),
  ]), [
    ['UK', [['2026-11-24', 50, 50, '/rrp']]],
    ['TW', [
      ['2026-10-08', 2400, 60, '/initial'],
      ['2026-11-11', 500, 12.5, '/latest-copy'],
      ['2026-11-21', 450, 11.25, '/winning-ask'],
    ]],
  ]);
  const tie = observations.filter(({ checkedDate }) => checkedDate === '2026-11-11').reverse();
  assert.equal(marketPriceHistory(tie, ['TW'], { TWD: 40 }, amountInGbp)[0].points[0].seller, 'Other retailer');
  const askFirst = tie.sort((a, b) => Number(b.marketplace) - Number(a.marketplace));
  assert.equal(marketPriceHistory(askFirst, ['TW'], { TWD: 40 }, amountInGbp)[0].points[0].seller, 'Other retailer');
});

test('the SVG renders a lone market as a focusable marker and connects actual checks only', () => {
  class Element extends EventTarget {
    attributes = new Map();
    children = [];
    style = {};
    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    toggleAttribute(name, force) { if (force) this.attributes.set(name, ''); else this.attributes.delete(name); }
    append(...nodes) { this.children.push(...nodes); }
    prepend(...nodes) { this.children.unshift(...nodes); }
    replaceChildren() { this.children = []; }
    constructor(name) { super(); this.name = name; }
  }
  const point = (date, seller, nativePrice, gbp) => ({ date, seller, nativePrice, gbp });
  const series = [
    { marketId: 'UK', label: 'UK', flag: '🇬🇧', points: [point('2026-10-08', 'LEGO UK', '£69.99 GBP', 69.99)] },
    { marketId: 'TW', label: 'Taiwan', flag: '🇹🇼', points: [
      point('2026-11-11', 'BidBuy4U', 'NT$2,400 TWD', 55.38),
      point('2026-11-21', 'BidBuy4U', 'NT$1,799 TWD', 41.52),
    ] },
  ];
  const chart = new Element('div');
  chart.dataset = { latest: '2026-11-21' };
  chart.querySelector = () => ({ textContent: JSON.stringify(series) });
  chart.clientWidth = 318;
  let resize;
  const document = {
    createElement: (name) => new Element(name),
    createElementNS: (_, name) => new Element(name),
    querySelectorAll: () => [chart],
  };
  const source = readFileSync(new URL('../public/price-history.js', import.meta.url), 'utf8');
  runInNewContext(source.replaceAll('export function ', 'function '), {
    document, ResizeObserver: class { constructor(draw) { resize = draw; } observe() {} },
  });
  const [ranges, legend, svg, detail] = chart.children;
  assert.equal(svg.attributes.get('viewBox'), '0 0 318 178');
  const lines = svg.children.filter(({ name }) => name === 'polyline');
  assert.equal(lines.length, 1);
  assert.equal(lines[0].attributes.get('points').split(' ').length, 2);
  const markers = svg.children.filter(({ name }) => name === 'g');
  assert.equal(markers.length, 3);
  assert.equal(markers[0].attributes.get('tabindex'), '0');
  markers[1].dispatchEvent(new Event('focus'));
  assert.equal(detail.textContent, '2026-11-11 · Taiwan · BidBuy4U · NT$2,400 TWD · £55.38 GBP equivalent');
  assert.equal(legend.children[1].textContent, 'Taiwan');
  assert.equal(legend.children[1].children[1].textContent.trim(), '🇹🇼');
  assert.equal(legend.children[1].children[1].attributes.get('aria-hidden'), 'true');
  chart.clientWidth = 1140;
  resize();
  assert.equal(svg.attributes.get('viewBox'), '0 0 1140 178');
  ranges.children[0].dispatchEvent(new Event('click'));
  assert.equal(svg.children.filter(({ name }) => name === 'g').length, 2);
});
