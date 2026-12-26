import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCatalogueData } from './catalogue-assets.mjs';

const { shopBestBuys, shopBestBuysHash } = await loadCatalogueData('lib/shop-best-buys.ts');
const asOf = '2026-12-26';
const smyths = JSON.stringify(['UK', 'smyths toys']);

function row(seller, amount, extra = {}) {
  return {
    seller, amount, marketId: 'UK', currency: 'GBP', checkedDate: asOf, sourceType: 'retailer-ask',
    sellerUrl: 'https://example.com/products/lego-set', source: 'https://example.com/products/lego-set', ...extra,
  };
}

function product(set, rows) {
  return {
    set, status: 'Available', rrp: null, price: null,
    observations: [row('LEGO UK', 100, { sourceType: 'official-rrp' }), ...rows].map((offer) => ({ ...offer, setNumber: set })),
  };
}

const sets = (products, today) => shopBestBuys(products, smyths, asOf, today).map((buy) => buy.product.set);

test('best buys are the shop’s lowest prices in its market, biggest discount first', () => {
  const list = shopBestBuys([
    product('90200', [row('Smyths Toys', 80), row('Argos', 90)]),
    product('90201', [row('Smyths Toys', 60), row('Argos', 60)]),
    product('90202', [row('Smyths Toys', 70), row('Argos', 65)]),
    product('90203', [row('Smyths Toys', 100)]),
    product('90204', [row('Argos', 50)]),
  ], smyths, asOf);
  assert.deepEqual(list.map(({ product: { set }, discount, next }) => [set, discount, next.seller, next.amount]),
    [['90201', 40, 'Argos', 60], ['90200', 20, 'Argos', 90]]);
});

test('sold-out, member-only, marketplace and foreign prices do not beat the shop', () => {
  assert.deepEqual(sets([product('90210', [
    row('Smyths Toys', 80),
    row('John Lewis', 50, { availability: 'Out of stock' }),
    row('Costco UK', 50),
    row('Hamleys', 50, { sourceType: 'marketplace-ask' }),
    row('HobbyDigi', 300, { marketId: 'HK', currency: 'HKD' }),
  ])]), ['90210']);
});

test('a shop price that is sold out or over seven days old is left out', () => {
  const old = product('90220', [row('Smyths Toys', 80, { checkedDate: '2026-12-20' })]);
  assert.deepEqual(sets([old]), ['90220']);
  assert.deepEqual(sets([old], '2026-12-28'), []);
  assert.deepEqual(sets([product('90221', [row('Smyths Toys', 80, { availability: 'Sold out' })])]), []);
});

test('each shop has a readable address', () => {
  assert.equal(shopBestBuysHash('Smyths Toys'), '#best-at-smyths-toys');
});
