import assert from 'node:assert/strict';
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import {
  appendObservation,
  parsePrice,
  parseObservation,
  isChallenge,
  discoverTargets,
  runRecrawl,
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
test('HobbyDigi records pre-order dates in English', () => {
  for (const [source, expected] of [
    ['Pre-order: 2027年2月 1-28日', 'Pre-order: 1-28 Feb 2027'],
    ['Pre-order: 2026年12月 1-8日', 'Pre-order: 1-8 Dec 2026'],
  ]) {
    const page = hkPage(hkItem('10214').replace('Backorder : 1-2 weeks', source));
    const row = parseObservation(page, hkTarget);
    assert.equal(row.availability, expected);
    assert.equal(row.amount, 2099);
  }
});
test('challenge detection does not confuse ordinary reCAPTCHA libraries with an interstitial', () => {
  assert.equal(isChallenge('<title>Just a moment...</title>'), true);
  assert.equal(
    isChallenge('<script src="recaptcha.js"></script>' + twPage),
    false,
  );
});

test('append rejects observations without a valid HTTPS seller link', () => {
  for (const sellerUrl of [
    undefined,
    '',
    'http://www.lego.com',
    'https://',
    'https://user:pass@www.lego.com',
  ]) {
    assert.throws(
      () => appendObservation('[]', { ...target, sellerUrl }),
      /HTTPS sellerUrl/,
    );
  }
});

test('discovers recorded regional targets with their own currencies', async () => {
  const targets = await discoverTargets();
  const set = targets.filter((entry) => entry.setNumber === '10371');
  for (const [sellerUrl, currency] of [
    [
      'https://www.hobbydigi.com/zh_hant_hk/lego/new-set/legor-10371-botanicals-cozy-plants',
      'HKD',
    ],
    ['https://lego.kidslandgroup.com/products/cozy-plants', 'HKD'],
    ['https://www.lcstw.com.tw/products/10371', 'TWD'],
  ]) {
    assert.equal(
      set.find((entry) => entry.sellerUrl === sellerUrl)?.currency,
      currency,
    );
  }
  assert.ok(
    targets.some(
      (entry) =>
        entry.sellerUrl ===
          'https://www.lego.com/zh-hk/product/wallace-gromit-21371' &&
        entry.currency === 'HKD',
    ),
  );
});

async function withRecrawlFixture(t, rows) {
  const path = await mkdtemp(join(tmpdir(), 'brickscout-recrawl-'));
  t.after(() => rm(path, { recursive: true, force: true }));
  const directory = pathToFileURL(path + '/');
  await Promise.all(
    ['app', 'data', 'docs'].map((folder) => mkdir(new URL(folder, directory))),
  );
  const original = JSON.stringify(rows);
  await Promise.all([
    writeFile(new URL('data/prices.json', directory), original),
    ...[
      'catalogue-data.ts',
      'lego-uk-official-prices.ts',
      'lego-uk-new-store-snapshot.ts',
      'taiwan-products.ts',
    ].map((file) => writeFile(new URL('app/' + file, directory), '')),
  ]);
  return { directory, original };
}

test('dry-run parses a price move while preserving prices and leaving reports on stdout', async (t) => {
  const { directory, original } = await withRecrawlFixture(t, [
    {
      ...twTarget,
      marketId: 'TW',
      checkedDate: '2026-11-11',
      amount: 2299,
    },
  ]);
  const messages = [];
  const report = await runRecrawl({
    args: ['--dry-run'],
    directory,
    log: (message) => messages.push(message),
    fetchPage: async (_url, options) => {
      assert.equal(options.redirect, 'manual');
      return new Response(twPage);
    },
  });
  assert.equal(report.succeeded, 1);
  assert.equal(report.dryRun, true);
  assert.match(messages.join('\n'), /BidBuy4U · 77059: TWD 2299 → TWD 1840/);
  assert.equal(
    await readFile(new URL('data/prices.json', directory), 'utf8'),
    original,
  );
  assert.deepEqual(await readdir(new URL('docs/', directory)), []);
});

test('a challenge stops all remaining targets on that host and uncertain storefront HTML cannot append', async (t) => {
  const kidsland = 'https://lego.kidslandgroup.com/products/cozy-plants';
  const { directory, original } = await withRecrawlFixture(t, [
    twTarget,
    {
      ...twTarget,
      setNumber: '10371',
      sellerUrl: 'https://www.bidbuy4u.com.tw/products/10371',
    },
    { setNumber: '10371', sellerUrl: kidsland },
  ]);
  const requested = [];
  const report = await runRecrawl({
    args: [],
    directory,
    log() {},
    fetchPage: async (url) => {
      requested.push(url);
      return url === kidsland
        ? new Response('<p>HK$170</p>')
        : new Response('<title>Just a moment...</title>', { status: 403 });
    },
  });
  assert.deepEqual(requested, [twTarget.sellerUrl, kidsland]);
  assert.equal(report.unattempted, 1);
  assert.equal(report.blocked, 1);
  assert.equal(report.skipped, 1);
  assert.match(report.outcomes[1].reason, /parser unverified/);
  assert.match(report.stoppedHosts['www.bidbuy4u.com.tw'], /challenge/);
  assert.equal(
    await readFile(new URL('data/prices.json', directory), 'utf8'),
    original,
  );
  const markdown = await readFile(
    new URL(`docs/recrawl-${report.date}.md`, directory),
    'utf8',
  );
  assert.match(markdown, /Blocked: 1/);
  assert.match(markdown, /www\.bidbuy4u\.com\.tw: HTTP 403/);
});

test('a successful weekly run appends and writes both reports', async (t) => {
  const { directory } = await withRecrawlFixture(t, [
    {
      ...twTarget,
      marketId: 'TW',
      checkedDate: '2026-11-11',
      amount: 2299,
    },
  ]);
  const report = await runRecrawl({
    args: [],
    directory,
    log() {},
    fetchPage: async () => new Response(twPage),
  });
  const updated = JSON.parse(
    await readFile(new URL('data/prices.json', directory), 'utf8'),
  );
  assert.deepEqual(
    updated.map((row) => row.amount),
    [2299, 1840],
  );
  assert.match(updated[1].checkedDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(updated[1].sellerUrl, twTarget.sellerUrl);
  assert.equal(
    JSON.parse(
      await readFile(new URL(`docs/recrawl-${report.date}.json`, directory)),
    ).succeeded,
    1,
  );
  assert.match(
    await readFile(
      new URL(`docs/recrawl-${report.date}.md`, directory),
      'utf8',
    ),
    /TWD 2299 → TWD 1840/,
  );
});

test('HobbyDigi Hong Kong product parsing requires a canonical exact-set offer', () => {
  const regional = {
    ...hkTarget,
    setNumber: '10371',
    sellerUrl:
      'https://www.hobbydigi.com/zh_hant_hk/lego/new-set/legor-10371-botanicals-cozy-plants',
  };
  const canonical = `<link rel="canonical" href="${regional.sellerUrl}">`;
  const listing = product({
    sku: '10371',
    offers: { '@type': 'Offer', priceCurrency: 'HKD', price: '125' },
  });
  assert.equal(
    parseObservation(canonical + html(listing), regional).amount,
    125,
  );
  assert.equal(parseObservation(html(listing), regional), null);
  assert.equal(
    parseObservation(canonical + html([listing, product()]), regional),
    null,
  );
  const category = {
    ...regional,
    sellerUrl: 'https://www.hobbydigi.com/zh_hant_hk/lego',
  };
  assert.equal(
    parseObservation(
      canonical.replace(regional.sellerUrl, category.sellerUrl) + html(listing),
      category,
    ),
    null,
  );
});
