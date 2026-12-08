import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCatalogueData } from './catalogue-assets.mjs';

const { deriveShopGroups, matchesShopFilter } = await loadCatalogueData('lib/shop-filter.ts');

function row(seller, marketId = 'UK', extra = {}) {
  return {
    seller, marketId, currency: marketId === 'UK' ? 'GBP' : 'HKD',
    amount: 50, checkedDate: '2020-01-01', sourceType: 'retailer-ask',
    sellerUrl: 'https://example.com/products/lego-set',
    source: 'https://example.com/products/lego-set',
    ...extra,
  };
}

function product(set, rows, status = 'Available') {
  return {
    set, status, rrp: null, price: null,
    observations: rows.map((offer) => ({ ...offer, setNumber: set })),
  };
}

const first = product('90100', [
  row('The Entertainer', 'UK', { availability: 'Out of stock' }),
  row('LEGO UK', 'UK', { sourceType: 'official-rrp' }),
  row('BrickDeal', 'HK'),
  row('BrickDeal (Carousell)', 'HK'),
  row('Argos', 'UK', { checkedDate: '2000-01-01', offerEnds: '2000-01-02' }),
]);
const second = product('90101', [row('The Entertainer'), row('BrickDeal')]);
const third = product('90102', [row('BrickDeal', 'HK')]);
const unconfirmed = product('90103', [row('Smyths Toys')], 'Unconfirmed');
const products = [first, second, third, first, unconfirmed];

test('shop groups count distinct sets with card prices and sort by market, count and name', () => {
  assert.deepEqual(deriveShopGroups(products).map(({ market, shops }) => [
    market.id, shops.map(({ name, count }) => [name, count]),
  ]), [
    ['UK', [['The Entertainer', 2], ['BrickDeal', 1]]],
    ['HK', [['BrickDeal', 2], ['BrickDeal (Carousell)', 1]]],
  ]);
});

test('shop matching uses OR across markets and keeps sellers in different markets separate', () => {
  const [uk, hk] = deriveShopGroups(products);
  const ukBrickDeal = uk.shops.find(({ name }) => name === 'BrickDeal').id;
  const hkBrickDeal = hk.shops.find(({ name }) => name === 'BrickDeal').id;

  assert.deepEqual(products.filter((item) => matchesShopFilter(item, [ukBrickDeal])), [second]);
  assert.deepEqual(products.filter((item) => matchesShopFilter(item, [hkBrickDeal])), [first, third, first]);
  assert.deepEqual(products.filter((item) => matchesShopFilter(item, [ukBrickDeal, hkBrickDeal])),
    [first, second, third, first]);
  assert.ok(matchesShopFilter(unconfirmed, []));
});
