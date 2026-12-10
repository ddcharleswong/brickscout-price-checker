import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { appendEntertainerPrices, readEntertainerFeed } from './import-the-entertainer-feed.mjs';

const catalogueSets = new Set(['72155', '75421']);
const feedDate = '2026-12-08';
const url = 'https://www.thetoyshop.com//construction-toys/building-blocks/Example/p/123';
const tracking = 'https://www.awin1.com/pclick.php?p=123&a=3170632&m=1736';
const image = 'https://www.thetoyshop.com//medias/Example?context=media';
const columns = [
  'product_name', 'brand_name', 'model_number', 'mpn', 'search_price', 'currency',
  'in_stock', 'merchant_deep_link', 'merchant_image_url', 'large_image', 'ean',
  'aw_deep_link', 'rrp_price', 'stock_status',
];
const listing = (name, model, {
  brand = 'LEGO', mpn = '', price = '14.40', stock = '1', href = url, currency = 'GBP', awin = tracking, status = '',
} = {}) => [name, brand, model, mpn, price, currency, stock, href, image, '', '0012345678901',
  awin, '99.99', status];
const csv = (rows) => Buffer.from('\uFEFF' + [columns, ...rows].map((row) =>
  row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n') + '\r\n');
const valid = listing('LEGO Sample, "Quoted"\nSet', '72155', { brand: '' });

test('imports exact in-stock LEGO set numbers from plain and gzipped quoted CSV', () => {
  const bytes = csv([
    valid,
    listing('Second set', '', { brand: 'LEGO Star Wars', mpn: '75421' }),
    listing('Sample storage drawer', ''),
    listing('Generic bricks', '65432', { brand: '' }),
    listing('LEGO Roses Puzzle', '51320'),
    listing('LEGO Purple Flowers Puzzle', '51320'),
    listing('Sold out', '72156', { stock: '0' }),
    listing('Different set numbers', '72157', { mpn: '72158' }),
    listing('Tracking link', '72159', { href: url + '?affiliate=tracking' }),
    listing('Third-party link', '72160', { href: 'https://thetoyshop.com.example/p/123' }),
    listing('Wrong currency', '72161', { currency: 'USD' }),
    listing('Unverified price', '72162', { price: '14–20' }),
  ]);
  const feed = readEntertainerFeed(bytes, feedDate);
  const { products, counts } = feed;
  assert.deepEqual(readEntertainerFeed(gzipSync(bytes), feedDate), feed);
  assert.deepEqual(counts, {
    feedRows: 12, legoRows: 11, setRows: 10, nonLego: 1, nonSet: 1, ambiguous: 3,
    outOfStock: 1, invalid: 4, invalidTracking: 0,
  });
  assert.deepEqual(products[0], {
    setNumber: '72155', name: 'Sample, "Quoted"\nSet', price: 14.4, url: tracking, image,
    ean: '0012345678901', inStock: true, feedDate,
  });
  assert.equal(products[1].setNumber, '75421');
  assert.throws(() => readEntertainerFeed(Buffer.from('wrong,column\nfoo,bar'), feedDate), /columns/);
});

test('skips and counts malformed or unapproved Awin links', () => {
  const invalid = [
    '', tracking.replace('https:', 'http:'), tracking.replace('www.awin1.com', 'www.awin1.com.example'),
    tracking.replace('www.awin1.com', 'user@www.awin1.com'), tracking.replace('pclick.php', 'cread.php'),
    tracking.replace('3170632', '1'), tracking.replace('m=1736', 'm=1'),
    tracking.replace('p=123', 'p='), tracking + '&p=456', tracking + '&extra=1', tracking + '#fragment',
  ];
  const reordered = 'https://www.awin1.com/pclick.php?m=1736&a=3170632&p=456';
  const { products, counts } = readEntertainerFeed(csv([
    ...invalid.map((awin, index) => listing('Sample set', String(72160 + index), { awin })),
    listing('Sample set', '72155', { awin: reordered }),
  ]), feedDate);
  assert.equal(counts.invalidTracking, invalid.length);
  assert.deepEqual(products.map(({ url }) => url), [reordered]);
});

test('preserves history and appends dated checks and corrections without duplicating a rerun', () => {
  const original = '[{"setNumber":"72155","seller":"LEGO UK","amount":20}]\n';
  const feed = readEntertainerFeed(csv([valid]), feedDate);
  const first = appendEntertainerPrices(original, feed, catalogueSets);
  assert.equal(first.appended, 1);
  assert.deepEqual(JSON.parse(first.next), [...JSON.parse(original), {
    setNumber: '72155', marketId: 'UK', seller: 'The Entertainer', sellerUrl: tracking,
    amount: 14.4, currency: 'GBP', checkedDate: feedDate,
    source: 'The Entertainer Awin product feed, 8 Dec 2026',
    sourceType: 'retailer-ask', availability: 'In stock',
  }]);
  assert.equal(appendEntertainerPrices(first.next, feed, catalogueSets).appended, 0);

  const corrected = { ...feed, products: [{ ...feed.products[0], price: 13 }] };
  const second = appendEntertainerPrices(first.next, corrected, catalogueSets);
  assert.equal(second.appended, 1);
  assert.equal(appendEntertainerPrices(second.next, corrected, catalogueSets).appended, 0);

  const updatedLink = { ...corrected, products: [{ ...corrected.products[0], url: tracking.replace('p=123', 'p=456') }] };
  const third = appendEntertainerPrices(second.next, updatedLink, catalogueSets);
  assert.equal(third.appended, 1);
  assert.equal(JSON.parse(third.next).at(-1).sellerUrl, updatedLink.products[0].url);
  assert.equal(appendEntertainerPrices(third.next, updatedLink, catalogueSets).appended, 0);
  const nextDay = appendEntertainerPrices(third.next, { ...updatedLink, feedDate: '2026-12-09' }, catalogueSets);
  assert.equal(nextDay.next, third.next);
  assert.equal(nextDay.unchanged, 1);
});

test('retains the last price and link on dropout or explicit stockout and restores a reappearing offer', () => {
  const sample = listing('Second set', '75421');
  const first = appendEntertainerPrices('[]', readEntertainerFeed(csv([valid, sample]), feedDate), catalogueSets);
  for (const unavailable of [
    [sample],
    [sample, listing('Sample set', '72155', { stock: 'false', price: '1' })],
    [sample, listing('Sample set', '72155', { status: 'out_of_stock', awin: '' })],
  ]) {
    const feed = readEntertainerFeed(csv(unavailable), feedDate);
    const second = appendEntertainerPrices(first.next, feed, catalogueSets);
    assert.equal(second.markedOutOfStock, 1);
    assert.equal(second.appended, 1);
    assert.equal(second.unchanged, 1);
    const before = JSON.parse(first.next);
    assert.deepEqual(JSON.parse(second.next), [...before, { ...before[0], availability: 'Out of stock' }]);
    assert.equal(appendEntertainerPrices(second.next, feed, catalogueSets).appended, 0);

    const reappeared = readEntertainerFeed(csv([valid, sample]), '2026-12-09');
    const restored = appendEntertainerPrices(second.next, reappeared, catalogueSets);
    assert.equal(restored.restoredInStock, 1);
    assert.equal(restored.appended, 1);
    assert.equal(JSON.parse(restored.next).at(-1).availability, 'In stock');
    assert.equal(appendEntertainerPrices(restored.next, reappeared, catalogueSets).appended, 0);
  }
});

test('skips new and carried-forward offers for sets outside the catalogue', () => {
  const priorFeed = readEntertainerFeed(csv([listing('Removed set', '21264')]), feedDate);
  const prior = appendEntertainerPrices('[]', priorFeed, new Set(['21264'])).next;
  const feed = readEntertainerFeed(csv([
    valid,
    listing('Unknown set', '21265'),
    listing('Removed set', '21264', { stock: '0' }),
  ]), '2026-12-10');
  const result = appendEntertainerPrices(prior, feed, catalogueSets);
  assert.equal(result.appended, 1);
  assert.equal(result.markedOutOfStock, 0);
  const rows = JSON.parse(result.next);
  assert.deepEqual(rows.slice(0, -1), JSON.parse(prior));
  assert.equal(rows.at(-1).setNumber, '72155');
});
