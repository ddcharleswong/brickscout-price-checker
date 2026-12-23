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
    { store: 'Costco UK', source_url: '' },
    { store: 'Costco UK', source_url: 'http://www.costco.co.uk/' },
    { store: 'Costco UK', source_url: 'https://user:password@www.costco.co.uk/' },
    { checked_at: '' }, { checked_at: '2026-02-30T12:00:00Z' },
    { checked_at: '2026-12-08T24:00:00Z' },
    { store: 'Unmapped retailer' },
    { store: 'Costco UK', source_url: 'https://costco.co.uk.example.com/21034' },
  );
  assert.equal(next, original);
  assert.deepEqual(counts, {
    rows: 16, amazon: 1, unknownSet: 2, wrongCurrency: 1, invalidPrice: 4,
    invalidUrl: 3, invalidCheckedAt: 3, unknownStore: 1, wrongHost: 1,
    notFound: 0, noProductUrl: 0, entertainerSkipped: 0,
    legoCsvProductUrl: 0, legoFallbackProductUrl: 0,
    superseded: 0, olderChecks: 0, unchanged: 0, appended: 0,
  });
});

test('normalises aliases and drops every stock value and tracking parameter', () => {
  const { next } = run('[]',
    { store: ' LEGO ', in_stock: 'true' },
    { store: 'smyths', in_stock: 'false', source_url: 'https://www.smythstoys.com/uk/en-gb/p/8009431?utm_source=partner#stock' },
    { store: 'Costco UK', source_url: 'https://www.costco.co.uk/p/123456' },
  );
  const rows = JSON.parse(next);
  assert.deepEqual(rows.map(({ seller }) => seller), ['LEGO UK', 'Smyths Toys', 'Costco UK']);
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

test('skips the shops Charles removed', () => {
  const { next, counts } = run('[]',
    { store: 'BuyMyBricks', source_url: 'https://www.buymybricks.com/products/21034' },
    { store: 'Coolshop', source_url: 'https://www.coolshop.co.uk/product/lego' },
  );
  assert.deepEqual(JSON.parse(next), []);
  assert.equal(counts.unknownStore, 2);
});

test('counts not-found and Entertainer rows without changing observations', () => {
  const original = run('[]', {}).next;
  const { next, counts, stores } = run(original,
    { price: '未查到', source_url: '' },
    { store: 'The Entertainer', source_url: 'https://www.awin1.com/cread.php?awinmid=1736' },
  );
  assert.equal(next, original);
  assert.equal(counts.invalidPrice, 0);
  assert.equal(counts.wrongHost, 0);
  assert.equal(counts.notFound, 1);
  assert.equal(counts.entertainerSkipped, 1);
  assert.deepEqual(stores['LEGO UK'], { rows: 1, imported: 0, unchanged: 0, skipped: { notFound: 1 } });
});

test('prefers a valid CSV LEGO product URL and strips its query and fragment', () => {
  const prior = run('[]', {}).next;
  const href = 'https://www.lego.com/en-gb/product/london-skyline-21034';
  const { next, counts, stores } = run(prior, { source_url: href + '?tracking=1#details' });
  assert.equal(JSON.parse(next).at(-1).sellerUrl, href);
  assert.equal(counts.legoCsvProductUrl, 1);
  assert.equal(counts.legoFallbackProductUrl, 0);
  assert.equal(stores['LEGO UK'].legoCsvProductUrl, 1);
});

test('invalid CSV LEGO product URLs need an exact local fallback', () => {
  const prior = run('[]', {}).next;
  for (const source_url of [
    'https://www.lego.com/en-gb/product/London-21034',
    'https://lego.com/en-gb/product/london-21034',
    'https://www.lego.com/en-gb/product/london-21034/',
    'https://www.lego.com/en-gb/product/london-210340',
    'https://www.lego.com/en-gb/product/other/../london-21034',
    'https://www.lego.com/en-gb/search?q=21034',
    '',
  ]) {
    const fallback = run(prior, { source_url, price: '35.99' });
    assert.equal(JSON.parse(fallback.next).at(-1).sellerUrl, defaultRow.source_url, source_url);
    assert.equal(fallback.counts.legoCsvProductUrl, 0, source_url);
    assert.equal(fallback.stores['LEGO UK'].legoFallbackProductUrl, 1, source_url);
    assert.equal(run('[]', { source_url }).counts.noProductUrl, 1, source_url);
  }
  const approved = 'https://www.lego.com/en-gb/product/London-21034';
  const fallback = importHermesPrices('[]', csv({ source_url: approved }), catalogue, [`url: '${approved}'`]);
  assert.equal(JSON.parse(fallback.next)[0].sellerUrl, approved);
  assert.equal(fallback.counts.legoFallbackProductUrl, 1);
});

test('resolves LEGO listing links using the latest valid observation then local source order', () => {
  const url = (slug, set = '21034') => `https://www.lego.com/en-gb/product/${slug}-${set}`;
  const category = 'https://www.lego.com/en-gb/categories/all-sets?page=5';
  const [prior] = JSON.parse(run('[]', {}).next);
  const history = JSON.stringify([
    { ...prior, checkedDate: '2026-12-01', sellerUrl: url('old') },
    { ...prior, checkedDate: '2026-12-06', sellerUrl: category },
    { ...prior, checkedDate: '2026-12-04', sellerUrl: url('latest') },
    { ...prior, checkedDate: '2026-12-07', sellerUrl: url('wrong', '210340') },
  ]);
  const sources = [
    `url: '${url('official')}', url: '${url('official', '21058')}'`,
    `url: '${url('snapshot', '21058')}'`,
    `source: '${url('catalogue', '21058')}'`,
    `source: '${url('legacy', '21058')}'`,
  ];
  const rows = [
    { source_url: category },
    { set_number: '21058', source_url: category },
  ];
  const result = importHermesPrices(history, csv(...rows), catalogue, sources);
  assert.deepEqual(JSON.parse(result.next).slice(-2).map((row) => row.sellerUrl), [
    url('latest'), url('official', '21058'),
  ]);
  const fallback = importHermesPrices('[]', csv(rows[1]), catalogue, sources.slice(1));
  assert.equal(JSON.parse(fallback.next)[0].sellerUrl, url('snapshot', '21058'));
  const unresolved = run('[]', rows[0], { set_number: '21058', source_url: url('wrong-set') });
  assert.equal(unresolved.next, '[]');
  assert.equal(unresolved.counts.noProductUrl, 2);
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
    source_url: 'https://www.lego.com/en-gb/product/new-london-21034',
    checked_at: '2026-06-10T23:30:00Z',
  }).next)[0];
  assert.equal(londonCheck.checkedDate, '2026-06-11');
  assert.equal(run(dayTwo.next, {
    ...changes[0], source_url: londonCheck.sellerUrl,
  }).counts.appended, 1);
});

test('appends the pre-sale price when a later sale followed an identical Hermes check', () => {
  const original = run('[]', {}).next;
  const [prior] = JSON.parse(original);
  const sale = { ...prior, amount: 29.99, listAmount: prior.amount, sourceType: 'official-store',
    checkedDate: '2026-12-09', offerEnds: '2026-12-09' };
  const history = JSON.stringify([prior, sale]);
  const recheck = { checked_at: '2026-12-10T22:00:00Z' };
  const result = run(history, recheck);
  const [old, retainedSale, latest] = JSON.parse(result.next);
  assert.deepEqual([old, retainedSale], [prior, sale]);
  assert.equal(latest.amount, sale.listAmount);
  assert.equal(latest.offerEnds, undefined);
  assert.equal(result.counts.appended, 1);
  assert.equal(run(result.next, recheck).counts.appended, 0);
});

test('latest Hermes prices replace old stock claims and remain eligible when a timed sale expires', async () => {
  const [{ productPrices, historicalProductPrices }, { currentPriceRows }, { comparableOfferGbp }] = await Promise.all([
    'lib/catalogue-price-observations.ts', 'lib/display-date.ts', 'lib/cheapest-offer.ts',
  ].map(loadCatalogueData));
  const [lego, smyths] = JSON.parse(run('[]', {},
    { store: 'Smyths', in_stock: 'false', source_url: 'https://www.smythstoys.com/uk/en-gb/p/8009431' }).next);
  const oldSmyths = { ...smyths, checkedDate: '2026-12-05', availability: 'Out of stock', sourceType: 'retailer-ask' };
  const sale = { ...lego, amount: 29.99, listAmount: lego.amount, checkedDate: '2026-12-06', offerEnds: '2026-12-08', sourceType: 'official-store' };
  const product = {
    set: '21034', rrp: 34.99, official: true, officialRrpSource: lego.sellerUrl,
    officialRrpChecked: '2026-12-01', officialAvailability: 'In stock',
    observations: [oldSmyths, sale, lego, smyths],
  };
  const prices = productPrices(product);
  assert.ok(currentPriceRows(productPrices({ ...product, observations: [sale] }), '2026-12-08').includes(sale));
  assert.ok(historicalProductPrices(product).includes(sale));
  assert.ok(historicalProductPrices(product).includes(lego));
  assert.deepEqual(currentPriceRows(prices, '2026-12-09').filter((row) => row.seller === 'LEGO UK'), [lego]);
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
    { store: 'Disney Store', source_url: 'https://www.disneystore.co.uk/lego' },
    { store: 'Hamleys', in_stock: 'false', source_url: 'https://hamleys.com/lego' });
  const records = JSON.parse(next);
  const products = [...catalogue].map((set) => ({
    set, price: null, rrp: null, observations: records.filter((row) => row.setNumber === set),
  }));
  const [{ market, shops }] = deriveShopGroups([...products, products[0]]);
  assert.equal(market.id, 'UK');
  const hermesShops = shops.filter(({ name }) => name !== 'Amazon UK');
  assert.deepEqual(hermesShops.map(({ name, count }) => [name, count]), [
    ['John Lewis', 2], ['Disney Store', 1], ['Hamleys', 1],
  ]);
  assert.deepEqual(products.filter((product) => matchesShopFilter(product, [hermesShops.find(({ name }) => name === 'Hamleys').id])), [products[0]]);
});
