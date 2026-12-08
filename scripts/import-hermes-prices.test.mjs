import assert from 'node:assert/strict';
import test from 'node:test';
import { hermesSourceType } from '../lib/hermes-prices.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { importHermesPrices } from './import-hermes-prices.mjs';

const catalogue = new Set(['21034', '21058']);
const header = 'set_number,store,price,currency,in_stock,source_url,checked_at';
const defaultRow = {
  set_number: '21034', store: 'LEGO UK', price: '34.99', currency: 'GBP',
  in_stock: 'true', source_url: 'https://www.lego.com/en-gb/product/london-21034',
  checked_at: '2026-12-08T22:33:39+00:00',
};
const csv = (...rows) => [header, ...rows.map((changes) =>
  Object.values({ ...defaultRow, ...changes }).join(','))].join('\n');
const run = (original, ...rows) => importHermesPrices(original, csv(...rows), catalogue);

test('counts rejected Hermes rows by reason', () => {
  const original = '[]\n';
  const { next, counts } = run(original,
    { store: 'AMAZON Marketplace' },
    { set_number: '021034' },
    { set_number: '210340' },
    { currency: 'EUR' },
    { price: '0' }, { price: '-10' }, { price: 'NaN' }, { price: 'Infinity' },
    { source_url: '' }, { source_url: 'http://www.lego.com/' },
    { source_url: 'https://user:password@www.lego.com/' },
    { checked_at: '' }, { checked_at: '2026-02-30T12:00:00Z' },
    { checked_at: '2026-12-08T24:00:00Z' },
    { store: 'Unmapped retailer' },
    { source_url: 'https://lego.com.example.com/21034' },
  );
  assert.equal(next, original);
  assert.deepEqual(counts, {
    rows: 16, amazon: 1, unknownSet: 2, wrongCurrency: 1, invalidPrice: 4,
    invalidUrl: 3, invalidCheckedAt: 3, unknownStore: 1, wrongHost: 1,
    superseded: 0, olderChecks: 0, unchanged: 0, appended: 0,
  });
});

test('normalises aliases and drops every stock value and tracking parameter', () => {
  const { next } = run('[]',
    { store: ' LEGO ', in_stock: 'true' },
    { store: 'smyths', in_stock: 'false', source_url: 'https://www.smythstoys.com/uk/en-gb/p/8009431?utm_source=partner#stock' },
    { store: 'The Entertainer', in_stock: 'unknown', source_url: 'https://www.thetoyshop.com/p/21034' },
  );
  const rows = JSON.parse(next);
  assert.deepEqual(rows.map(({ seller }) => seller), ['LEGO UK', 'Smyths Toys', 'The Entertainer']);
  assert.equal(rows[1].sellerUrl, 'https://www.smythstoys.com/uk/en-gb/p/8009431');
  for (const row of rows) {
    assert.equal(row.sourceType, hermesSourceType);
    assert.equal(row.marketId, 'UK');
    assert.equal(row.currency, 'GBP');
    for (const field of ['availability', 'in_stock', 'offerEnds', 'listAmount']) {
      assert.ok(!Object.hasOwn(row, field), field);
    }
  }
});

test('uses the latest CSV timestamp, preserves history and appends only price or link changes', () => {
  const dayOne = run('[]', {}).next;
  const changes = [
    { store: 'LEGO UK', price: '30.99', checked_at: '2026-12-09T22:00:00Z' },
    { store: 'LEGO', price: '31.99', checked_at: '2026-12-09T21:00:00Z' },
  ];
  const dayTwo = run(dayOne, ...changes);
  assert.equal(dayTwo.counts.appended, 1);
  assert.equal(dayTwo.counts.superseded, 1);
  const rows = JSON.parse(dayTwo.next);
  assert.deepEqual(rows.slice(0, 1), JSON.parse(dayOne));
  assert.equal(rows[1].amount, 30.99);
  assert.equal(run(dayTwo.next, ...changes).next, dayTwo.next);
  assert.equal(run(dayTwo.next, {}).counts.olderChecks, 1);
  assert.equal(run(dayTwo.next, { ...changes[0], checked_at: '2026-12-10T22:00:00Z' }).counts.unchanged, 1);
  const changedLink = run(dayTwo.next, {
    ...changes[0], source_url: 'https://lego.com/en-gb/product/london-21034',
    checked_at: '2026-06-10T23:30:00Z',
  });
  assert.equal(changedLink.counts.olderChecks, 1);
  const londonCheck = JSON.parse(run('[]', {
    source_url: 'https://lego.com/en-gb/product/london-21034',
    checked_at: '2026-06-10T23:30:00Z',
  }).next)[0];
  assert.equal(londonCheck.checkedDate, '2026-06-11');
  assert.equal(run(dayTwo.next, {
    ...changes[0], source_url: londonCheck.sellerUrl,
  }).counts.appended, 1);
});

test('latest Hermes prices replace old stock claims and remain eligible when a timed sale expires', async () => {
  const [{ productPrices }, { currentPriceRows }, { comparableOfferGbp }] = await Promise.all([
    'lib/catalogue-price-observations.ts', 'lib/display-date.ts', 'lib/cheapest-offer.ts',
  ].map(loadCatalogueData));
  const [lego, smyths] = JSON.parse(run('[]', {},
    { store: 'Smyths', in_stock: 'false', source_url: 'https://www.smythstoys.com/uk/en-gb/p/8009431' }).next);
  const oldSmyths = { ...smyths, checkedDate: '2026-12-05', availability: 'Out of stock', sourceType: 'retailer-ask' };
  const sale = { ...lego, amount: 29.99, checkedDate: '2026-12-06', offerEnds: '2026-12-08', sourceType: 'official-store' };
  const product = {
    set: '21034', rrp: 34.99, official: true, officialRrpSource: lego.sellerUrl,
    officialRrpChecked: '2026-12-01', officialAvailability: 'In stock',
    observations: [oldSmyths, sale, lego, smyths],
  };
  const prices = productPrices(product);
  assert.ok(currentPriceRows(prices, '2026-12-08').includes(sale));
  assert.ok(!currentPriceRows(prices, '2026-12-09').includes(sale));
  const hermes = currentPriceRows(prices, '2026-12-09').filter((row) => row.sourceType === hermesSourceType);
  assert.deepEqual(hermes, [lego, smyths]);
  for (const row of hermes) {
    assert.equal(row.availability, undefined);
    assert.equal(comparableOfferGbp(row, { GBP: 1 }, '2026-12-09'), row.amount);
  }
});

test('Shop filter includes Hermes sellers and counts distinct catalogue sets', async () => {
  const { deriveShopGroups, matchesShopFilter } = await loadCatalogueData('lib/shop-filter.ts');
  const johnLewis = { store: 'John Lewis', source_url: 'https://www.johnlewis.com/p/lego' };
  const { next } = run('[]', johnLewis, { ...johnLewis, set_number: '21058' },
    { store: 'Coolshop', source_url: 'https://www.coolshop.co.uk/product/lego' },
    { store: 'Hamleys', in_stock: 'false', source_url: 'https://hamleys.com/lego' });
  const records = JSON.parse(next);
  const products = [...catalogue].map((set) => ({
    set, price: null, rrp: null, observations: records.filter((row) => row.setNumber === set),
  }));
  const [{ market, shops }] = deriveShopGroups([...products, products[0]]);
  assert.equal(market.id, 'UK');
  const hermesShops = shops.filter(({ name }) => name !== 'Amazon UK');
  assert.deepEqual(hermesShops.map(({ name, count }) => [name, count]), [
    ['John Lewis', 2], ['Coolshop', 1], ['Hamleys', 1],
  ]);
  assert.deepEqual(products.filter((product) => matchesShopFilter(product, [hermesShops.find(({ name }) => name === 'Hamleys').id])), [products[0]]);
});
