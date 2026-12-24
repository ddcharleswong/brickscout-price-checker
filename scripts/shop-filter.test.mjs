import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCatalogueData } from './catalogue-assets.mjs';

const { countPriceRanges, deriveShopGroups, facetedShopGroups, matchesShopFilter } = await loadCatalogueData('lib/shop-filter.ts');
const { displayBuildDate } = await loadCatalogueData('lib/display-date.ts');

function row(seller, marketId = 'UK', extra = {}) {
  return {
    seller, marketId, currency: marketId === 'UK' ? 'GBP' : 'HKD',
    amount: 50, checkedDate: displayBuildDate, sourceType: 'retailer-ask',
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

test('faceted shop groups recompute counts on filtered subsets and retain empty base shops', () => {
  const base = deriveShopGroups(products);
  const filtered = facetedShopGroups(base, [second]);
  assert.deepEqual(filtered.map(({ market, shops }) => [
    market.id, shops.map(({ name, count }) => [name, count]),
  ]), [
    ['UK', [['BrickDeal', 1], ['The Entertainer', 1]]],
    ['HK', [['BrickDeal', 0], ['BrickDeal (Carousell)', 0]]],
  ]);

  const extra = product('90104', [row('Hamleys', 'UK')]);
  const withNewShop = facetedShopGroups(base, [second, extra]);
  assert.deepEqual(withNewShop[0].shops.map(({ name, count }) => [name, count]), [
    ['BrickDeal', 1],
    ['Hamleys', 1],
    ['The Entertainer', 1],
  ]);
});

test('price ranges use the selected shops\' own prices and counts match the filtered results', () => {
  const cheapElsewhere = product('90105', [row('Argos', 'UK', { amount: 70 }), row('Smyths Toys', 'UK', { amount: 48 })]);
  const cheapAtArgos = product('90106', [row('Argos', 'UK', { amount: 20 })]);
  const boundary = product('90107', [row('Argos', 'UK', { amount: 50 })]);
  const list = [cheapElsewhere, cheapAtArgos, boundary, unconfirmed];
  const [{ shops }] = deriveShopGroups(list);
  const argos = shops.find(({ name }) => name === 'Argos').id;
  const matching = (selected, ranges) => list.filter((item) => matchesShopFilter(item, selected, ranges));

  assert.deepEqual(matching([], ['Under £50']), [cheapElsewhere, cheapAtArgos]);
  assert.deepEqual(matching([argos], ['Under £50']), [cheapAtArgos]);
  assert.deepEqual(matching([argos], ['£50–£149']), [cheapElsewhere, boundary]);
  assert.deepEqual(matching([argos], ['Under £50', '£50–£149']), [cheapElsewhere, cheapAtArgos, boundary]);

  for (const selected of [[], [argos]]) {
    for (const { label, count } of countPriceRanges(list, selected)) {
      assert.equal(count, matching(selected, [label]).length, label);
    }
  }
  for (const ranges of [[], ['Under £50'], ['£50–£149']]) {
    for (const { id, count } of facetedShopGroups(deriveShopGroups(list), list, ranges)[0].shops) {
      assert.equal(count, matching([id], ranges).length, id);
    }
  }
});
