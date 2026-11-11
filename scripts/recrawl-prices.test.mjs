import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  appendObservation,
  parsePrice,
  parseObservation,
  isChallenge,
} from './recrawl-prices.mjs';

const target = { setNumber: '10214', currency: 'GBP' };
const product = (overrides = {}) => ({
  '@type': 'Product',
  sku: '10214',
  offers: { '@type': 'Offer', priceCurrency: 'GBP', price: '219.99' },
  ...overrides,
});
const html = (value) =>
  `<script type="application/ld+json">${JSON.stringify(value)}</script>`;

test('exact product price, including graph structure', () => {
  assert.equal(parsePrice(html({ '@graph': [product()] }), target), 219.99);
});
test('search recommendations cannot supply another set’s price', () => {
  assert.equal(parsePrice(html(product({ sku: '21067' })), target), null);
});
test('currency mismatches, price ranges and malformed prices are skipped', () => {
  for (const offers of [
    { priceCurrency: 'HKD', price: 219.99 },
    { priceCurrency: 'GBP', lowPrice: 219.99, highPrice: 250 },
    { priceCurrency: 'GBP', price: '219.99 extra' },
  ])
    assert.equal(parsePrice(html(product({ offers })), target), null);
});
test('conflicting exact-set prices are uncertain', () => {
  assert.equal(
    parsePrice(
      html([
        product(),
        product({ offers: { priceCurrency: 'GBP', price: 200 } }),
      ]),
      target,
    ),
    null,
  );
});
test('malformed JSON and unstructured page-wide money are skipped', () => {
  assert.equal(
    parsePrice(
      '<script type="application/ld+json">{broken</script>£219.99',
      target,
    ),
    null,
  );
});
test('fresh observations append even at the same amount; existing rows stay identical', async () => {
  const original = await readFile(
    new URL('../data/prices.json', import.meta.url),
    'utf8',
  );
  const rows = JSON.parse(original);
  const record = { ...rows[0], checkedDate: '2026-11-11' };
  const next = appendObservation(original, record);
  assert.deepEqual(JSON.parse(next), [...rows, record]);
  assert.ok(next.startsWith(original.slice(0, original.lastIndexOf(']'))));
  assert.deepEqual(JSON.parse(appendObservation('[]\n', record)), [record]);
});

const twTarget = {
  seller: 'BidBuy4U',
  setNumber: '77059',
  currency: 'TWD',
  sellerUrl: 'https://www.bidbuy4u.com.tw/products/77059',
};
const twPage = `<link rel="canonical" href="${twTarget.sellerUrl}"><h1 class="Product-title">LEGO 77059 Timmy</h1>
<div class="price-regular price-crossed">NT$2,299</div><div class="price-sale">NT$1,840</div>
<div class="product-review-summary-container"></div>`;
const hkTarget = {
  seller: 'HobbyDigi',
  setNumber: '10214',
  currency: 'HKD',
  sellerUrl:
    'https://www.hobbydigi.com/en_us/catalogsearch/result/index/q/10214',
};
const hkItem = (
  set,
  amount = 2099,
) => `<li data-ga-product-id="3808"><a class="product-item-link">LEGO® ${set} Creator Expert</a>
<span data-price-amount="2900" data-price-type="oldPrice"><span>HK$ 2,900</span></span>
<span data-price-amount="${amount}" data-price-type="finalPrice"><span>HK$ ${amount.toLocaleString('en-GB')}</span></span>
<div class="inventory_status">Backorder : 1-2 weeks</div></li>`;
const hkPage = (items) => `<ol data-infinite="products">${items}</ol>`;
test('BidBuy4U main sale and labelled regular price are distinct', () => {
  const row = parseObservation(twPage, twTarget);
  assert.equal(row.amount, 1840);
  assert.equal(row.listAmount, 2299);
  assert.equal(
    parseObservation(twPage.replace('LEGO 77059', 'LEGO 77060'), twTarget),
    null,
  );
  assert.equal(
    parseObservation(
      twPage.replace('/products/77059', '/products/77060'),
      twTarget,
    ),
    null,
  );
  assert.equal(
    parseObservation(
      twPage.replace('LEGO 77059', 'LEGO 77059 + 77060'),
      twTarget,
    ),
    null,
  );
});
test('BidBuy4U recommendation prices stay outside the main price scope', () => {
  assert.equal(
    parseObservation(twPage + '<div class="price-sale">NT$99</div>', twTarget)
      .amount,
    1840,
  );
  assert.equal(
    parseObservation(twPage.replace('NT$1,840', 'TBC'), twTarget),
    null,
  );
});
test('HobbyDigi uses one exact title in the results, never another product price', () => {
  const row = parseObservation(
    hkPage(hkItem('10214') + hkItem('21067', 1769)),
    hkTarget,
  );
  assert.equal(row.amount, 2099);
  assert.equal(row.listAmount, 2900);
  assert.equal(row.availability, 'Backorder : 1-2 weeks');
  assert.equal(parseObservation(hkPage(hkItem('21067')), hkTarget), null);
  assert.equal(
    parseObservation(hkPage(hkItem('10214') + hkItem('10214', 2000)), hkTarget),
    null,
  );
  assert.equal(
    parseObservation(hkPage(hkItem('21067')) + hkItem('10214'), hkTarget),
    null,
  );
  assert.equal(
    parseObservation(
      hkPage(hkItem('10214').replace('HK$', 'US$').replace('HK$', 'US$')),
      hkTarget,
    ),
    null,
  );
});
test('challenge detection does not confuse ordinary reCAPTCHA libraries with an interstitial', () => {
  assert.equal(isChallenge('<title>Just a moment...</title>'), true);
  assert.equal(
    isChallenge('<script src="recaptcha.js"></script>' + twPage),
    false,
  );
});
