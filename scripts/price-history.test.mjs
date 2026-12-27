import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { againstFull, axisTicks, rangeStart, stepAt, stepsInRange, spreadLabels } from '../public/price-history.js';
import { legoFullPrice, marketLowHistory } from './price-history.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';

const { isSoldOut } = await loadCatalogueData('lib/cheapest-offer.ts');

const currencies = { UK: 'GBP', HK: 'HKD', TW: 'TWD' };
const check = (checkedDate, seller, amount, extra) => ({
  checkedDate, seller, amount, marketId: 'UK', currency: 'GBP', sourceType: 'retailer-ask', ...extra,
});
const steps = (rows, asOf = '2026-12-24', isRetired = false) =>
  marketLowHistory(rows, currencies, asOf, { isSoldOut, isRetired })
    .map(({ marketId, steps }) => [marketId, steps.map(({ date, amount, seller }) => [date, amount, seller])]);

test('date ranges open with the price already in effect', () => {
  for (const [months, start] of [
    [1, '2026-10-21'], [3, '2026-08-21'], [6, '2026-05-21'], [12, '2025-11-21'], [0, ''],
  ]) assert.equal(rangeStart('2026-11-21', months), start);
  assert.equal(rangeStart('2024-03-31', 1), '2024-02-29');
  const history = [{ date: '2026-10-08', amount: 5 }, { date: '2026-11-01', amount: 4 }, { date: '2026-11-20', amount: 3 }];
  assert.deepEqual(stepsInRange(history, ''), history);
  assert.deepEqual(stepsInRange(history, '2026-11-10'), [{ date: '2026-11-10', amount: 4 }, history[2]]);
  assert.equal(stepAt(history, '2026-11-19').amount, 4);
});

test('axis values are round, cover the prices and keep a tiny change small', () => {
  assert.deepEqual(axisTicks(190, 229.99), [180, 200, 220, 240]);
  for (const [low, high] of [[190, 229.99], [44.99, 45], [2.5, 3], [7040, 10999], [100, 100]]) {
    const ticks = axisTicks(low, high);
    assert.ok(ticks[0] <= low && ticks.at(-1) >= high, `${low} to ${high}`);
    assert.ok(ticks.length >= 2 && ticks.length <= 5, `${low} to ${high}: ${ticks.join(', ')}`);
    assert.ok(ticks.at(-1) - ticks[0] >= high * 0.1, `${low} to ${high}`);
  }
});

test('checking a dearer shop on another day is not a price change', () => {
  assert.deepEqual(steps([
    check('2026-12-01', 'Smyths Toys', 220), check('2026-12-08', 'LEGO UK', 270),
    check('2026-12-16', 'The Entertainer', 190), check('2026-12-22', 'LEGO UK', 270),
  ]), [['UK', [['2026-12-01', 220, 'Smyths Toys'], ['2026-12-16', 190, 'The Entertainer']]]]);
});

test('a sold-out price ends and the next cheapest shop takes over', () => {
  assert.deepEqual(steps([
    check('2026-12-01', 'Costco UK', 70), check('2026-12-10', 'The Entertainer', 65),
    check('2026-12-20', 'The Entertainer', 65, { availability: 'Out of stock' }),
  ]), [['UK', [['2026-12-01', 70, 'Costco UK'], ['2026-12-10', 65, 'The Entertainer'], ['2026-12-20', 70, 'Costco UK']]]]);
  assert.deepEqual(steps([
    check('2026-12-01', 'Costco UK', 70), check('2026-12-10', 'Costco UK', 70, { availability: 'Sold out' }),
  ]), [['UK', [['2026-12-01', 70, 'Costco UK'], ['2026-12-10', null, undefined]]]]);
});

test('a price older than 30 days gives way to a newer one but is kept when it is all there is', () => {
  const old = check('2026-10-08', 'LEGO UK', 50);
  assert.deepEqual(steps([old]), [['UK', [['2026-10-08', 50, 'LEGO UK']]]]);
  assert.equal(marketLowHistory([old], currencies, '2026-12-24', { isSoldOut })[0].lastChecked, '2026-10-08');
  assert.deepEqual(steps([old, check('2026-12-01', 'Argos', 55)])[0][1].at(-1), ['2026-12-01', 55, 'Argos']);
  // LEGO's own RRP stands until the set retires.
  const rrp = { ...old, sourceType: 'official-rrp' };
  assert.deepEqual(steps([rrp, check('2026-12-01', 'Argos', 55)]), [['UK', [['2026-10-08', 50, 'LEGO UK']]]]);
  assert.deepEqual(steps([rrp, check('2026-12-01', 'Argos', 55)], '2026-12-24', true)[0][1].at(-1), ['2026-12-01', 55, 'Argos']);
});

test('ended offers, old sales, announced prices and other currencies do not linger', () => {
  assert.deepEqual(steps([
    check('2026-11-01', 'LEGO UK', 55, { sourceType: 'official-rrp' }),
    check('2026-11-28', 'LEGO UK', 44, { offerEnds: '2026-11-30' }),
  ]), [['UK', [['2026-11-01', 55, 'LEGO UK'], ['2026-11-28', 44, 'LEGO UK'], ['2026-12-01', 55, 'LEGO UK']]]]);
  assert.deepEqual(steps([check('2026-11-01', 'Shop', 40, { listAmount: 50 })])[0][1].at(-1), ['2026-12-02', null, undefined]);
  assert.deepEqual(steps([check('2026-12-01', 'LEGO UK', 9, { announcedLaunch: '2027-01-01' })]), []);
  assert.deepEqual(steps([
    check('2026-12-01', 'Shop', 900, { marketId: 'TW', currency: 'TWD' }), check('2026-12-02', 'Shop', 20, { marketId: 'TW' }),
    check('2026-12-25', 'Later', 1),
  ]), [['TW', [['2026-12-01', 900, 'Shop']]]]);
});

test('the LEGO price is the full price, and is left out when it could be a sale price', () => {
  const full = (rows, market = 'UK') => legoFullPrice(rows, market, currencies[market], '2026-12-24');
  const rrp = check('2026-10-08', 'LEGO UK', 50, { sourceType: 'official-rrp' });
  const daily = check('2026-12-24', 'LEGO UK', 35, { sourceType: 'hermes-uk' });
  assert.equal(full([rrp, daily]), 50);
  assert.equal(full([daily]), undefined, 'the daily file does not mark sales');
  assert.equal(full([{ ...daily, listAmount: 50 }]), 50);
  assert.equal(full([check('2026-12-01', 'Argos', 45, { listAmount: 60 })]), undefined);
  assert.equal(full([{ ...rrp, checkedDate: '2026-12-25' }]), undefined);
  const taiwan = (seller, amount, extra) => check('2026-12-24', seller, amount, { marketId: 'TW', currency: 'TWD', ...extra });
  const store = taiwan('LEGO Authorized Store Taiwan (LCSTW)', 1049, { sourceType: 'official-store' });
  assert.equal(full([store, taiwan('BidBuy4U', 900, { listAmount: 1050 })], 'TW'), 1049);
  assert.equal(full([store, taiwan('BidBuy4U', 900, { listAmount: 1399 })], 'TW'), undefined);
  const kidsland = check('2026-12-24', 'LEGO Certified Store HK (Kidsland)', 170, { marketId: 'HK', currency: 'HKD', sourceType: 'official-store' });
  assert.equal(full([kidsland], 'HK'), undefined, 'the daily Hong Kong file has the price after 5% off');
  assert.equal(full([{ ...kidsland, checkedDate: '2026-11-14', listAmount: 179 }, kidsland], 'HK'), 179);
  assert.equal(againstFull(190, 229.99), '17% below LEGO’s full price');
  assert.equal(againstFull(60, 50), '20% above LEGO’s full price');
  assert.equal(againstFull(50, 49.99), 'the same as LEGO’s full price');
});

class Element extends EventTarget {
  attributes = new Map();
  childNodes = [];
  style = {};
  offsetWidth = 100;
  clientWidth = 640;
  constructor(name) { super(); this.name = name; }
  get children() { return this.childNodes; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  append(...nodes) { this.childNodes.push(...nodes); }
  after(...nodes) { this.added = nodes; }
  replaceChildren(...nodes) { this.childNodes = nodes; }
  getBoundingClientRect() { return { left: 0 }; }
}

function openChart(series) {
  const list = new Element('div');
  list.append(...series.map(() => new Element('div')));
  const data = new Element('script');
  data.textContent = JSON.stringify(series);
  const chart = new Element('div');
  chart.dataset = { asOf: '2026-12-24', ratesDate: '2026-11-20' };
  chart.querySelector = (selector) => selector === 'script' ? data : list;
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
  const [ranges, plot, summary] = data.added;
  const [svg, tip] = plot.children;
  return {
    ranges, plot, summary, svg, tip, list, resize: () => resize(),
    nodes: (className) => svg.children.filter(({ attributes }) => attributes.get('class') === className),
  };
}

const press = (node, key) => node.dispatchEvent(Object.assign(new Event('keydown'), { key }));

test('the chart shows one market at a time, follows the pointer and arrow keys, and skips flat prices', () => {
  const step = (date, amount, seller) => ({ date, amount, seller });
  const series = [
    { marketId: 'UK', label: 'UK', currency: 'GBP', rate: 1, fullPrice: 249.99, steps: [
      step('2026-10-08', 229.99, 'Smyths Toys'), step('2026-11-01', null), step('2026-12-16', 190, 'The Entertainer'),
    ] },
    { marketId: 'HK', label: 'Hong Kong', currency: 'HKD', rate: 10, steps: [step('2026-11-28', 1700, 'HobbyDigi')] },
  ];
  const { ranges, plot, summary, svg, tip, list, resize, nodes } = openChart(series);
  const [all, uk, hk] = list.children;
  assert.equal(all.attributes.get('aria-pressed'), 'true');
  uk.dispatchEvent(new Event('click'));

  assert.equal(uk.attributes.get('aria-pressed'), 'true');
  assert.deepEqual(ranges.children.map(({ textContent }) => textContent), ['1 month', 'All']);
  assert.equal(nodes('trend-line')[0].attributes.get('d').match(/M/g).length, 2, 'no solid line across the gap');
  assert.match(nodes('trend-gap')[0].attributes.get('d'), /^M\S+ \S+H\S+V\S+$/);
  assert.equal(nodes('trend-dot').length, 1);
  assert.equal(nodes('trend-value')[0].textContent, '£190.00');
  assert.match(summary.textContent, /^Lowest: £190\.00 from 16 Dec at The Entertainer\. Highest: £229\.99 from 8 Oct.* LEGO’s full price is £249\.99; the latest price is 24% below that\.$/);
  assert.equal(nodes('trend-full').length, 1);
  assert.equal(nodes('trend-full-label')[0].textContent, 'LEGO full price £249.99');

  assert.equal(tip.hidden, true);
  press(svg, 'ArrowLeft');
  assert.deepEqual(tip.children.map(({ textContent }) => textContent), ['16 Dec 2026', '£190.00', 'The Entertainer', '24% below LEGO’s full price']);
  press(svg, 'ArrowLeft');
  assert.equal(tip.children[1].textContent, 'No price recorded');
  svg.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 0 }));
  assert.equal(tip.children[1].textContent, '£229.99');
  svg.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 9999 }));
  assert.equal(tip.children[0].textContent, '24 Dec 2026');
  svg.dispatchEvent(new Event('pointerleave'));
  assert.equal(tip.hidden, true);

  plot.clientWidth = 300;
  resize();
  assert.equal(svg.attributes.get('viewBox'), '0 0 300 220');
  hk.dispatchEvent(new Event('click'));
  assert.equal(uk.attributes.get('aria-pressed'), 'false');
  assert.equal(plot.hidden, true);
  assert.equal(ranges.hidden, true);
  assert.equal(summary.textContent, 'No change recorded since 28 Nov 2026. Lowest price: HK$1,700 at HobbyDigi.');
});

test('the all-markets view compares every market in pounds', () => {
  const step = (date, amount, seller) => ({ date, amount, seller });
  const { ranges, plot, summary, svg, tip, list, resize, nodes } = openChart([
    { marketId: 'UK', label: 'UK', currency: 'GBP', rate: 1, steps: [step('2026-10-08', 200, 'LEGO UK')] },
    { marketId: 'HK', label: 'Hong Kong', currency: 'HKD', rate: 10, steps: [step('2026-11-14', 1900, 'HobbyDigi'), step('2026-12-22', 1600, 'Kidsland')] },
    { marketId: 'TW', label: 'Taiwan', currency: 'TWD', rate: 40, steps: [step('2026-11-21', 6000, 'BidBuy4U'), step('2026-12-24', null)] },
  ]);
  assert.deepEqual(list.children[0].children.map(({ textContent }) => textContent), ['All markets', 'Compare price history']);
  assert.equal(plot.hidden, false, 'a flat price still counts next to another market');
  for (const market of ['UK', 'HK', 'TW']) assert.equal(nodes(`trend-line trend-${market}`).length, 1);
  assert.deepEqual(nodes('trend-value').map(({ textContent }) => textContent), ['UK £200.00', 'Hong Kong £160.00']);
  assert.deepEqual(nodes('trend-none').map(({ textContent }) => textContent), ['Taiwan no price']);
  assert.equal(nodes('trend-full').length, 0);
  assert.equal(summary.textContent, 'Compare recorded price history across markets. Prices are converted to pounds at the rates of 20 Nov 2026, without shipping or import tax. Exchange rates are more than 7 days old; GBP estimates and cross-market rankings may have changed.');
  assert.deepEqual(ranges.children.map(({ textContent }) => textContent), ['1 month', 'All']);
  svg.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 0 }));
  const rows = () => tip.children.slice(1).map((row) => row.children[1].textContent);
  assert.deepEqual(rows(), ['UK £200.00', 'Hong Kong no price', 'Taiwan no price']);
  press(svg, 'ArrowLeft');
  assert.deepEqual(rows(), ['UK £200.00', 'Hong Kong £160.00 (HK$1,600)', 'Taiwan no price']);
  plot.clientWidth = 300;
  resize();
  assert.deepEqual(nodes('trend-value').map(({ textContent }) => textContent), ['UK £200.00', 'HK £160.00']);
  assert.doesNotMatch(svg.attributes.get('aria-label'), /Lowest now|% higher/);
});

test('All markets keeps old observations as history without a headline price or current ranking', () => {
  const { summary, list, nodes, svg, tip } = openChart([
    { marketId: 'UK', label: 'UK', currency: 'GBP', rate: 1, steps: [
      { date: '2026-12-22', amount: 18, seller: 'Argos' },
    ] },
    { marketId: 'HK', label: 'Hong Kong', currency: 'HKD', rate: 10, steps: [
      { date: '2026-11-15', amount: 140, seller: 'BrickDeal (Carousell)' },
    ] },
    { marketId: 'TW', label: 'Taiwan', currency: 'TWD', rate: 40, steps: [
      { date: '2026-11-15', amount: 600, seller: 'BidBuy4U' },
      { date: '2026-12-23', amount: null },
    ] },
  ]);
  assert.deepEqual(list.children[0].children.map(({ textContent }) => textContent), ['All markets', 'Compare price history']);
  assert.doesNotMatch(summary.textContent, /Lowest now|£14|% higher/);
  for (const market of ['UK', 'HK', 'TW']) assert.equal(nodes(`trend-line trend-${market}`).length, 1);
  press(svg, 'ArrowLeft');
  assert.ok(tip.children.slice(1).some((row) => row.children[1].textContent === 'Hong Kong £14.00 (HK$140)'));
});

test('end labels never overlap or leave the plot', () => {
  assert.deepEqual(spreadLabels([100, 40, 101], 17, 26, 190), [100, 40, 117]);
  assert.deepEqual(spreadLabels([190, 189, 26], 17, 26, 190), [190, 173, 26]);
});
