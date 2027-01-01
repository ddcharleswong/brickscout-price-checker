import assert from 'node:assert/strict';
import { compileFunction } from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { addPriceChecks, confirmedInStock, lastPriceChange } from '../lib/price-checks.mjs';
import priceChecks from '../data/price-checks.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const root = process.cwd();
const modules = new Map();

// Load the actual catalogue and display selectors without starting Vinext.
function load(relativePath, expose = '') {
  const filename = path.resolve(root, relativePath);
  if (filename.endsWith('.json') || filename.endsWith('.mjs')) return require(filename);
  if (modules.has(filename)) return modules.get(filename);
  const exports = {};
  modules.set(filename, exports);
  const { outputText } = ts.transpileModule(
    readFileSync(filename, 'utf8') + expose,
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    },
  );
  const resolveImport = (name) => {
    if (name === 'next/link') return 'a';
    if (!name.startsWith('.') && !name.startsWith('@/')) return require(name);
    const base = name.startsWith('@/')
      ? path.resolve(root, name.slice(2))
      : path.resolve(path.dirname(filename), name);
    const match = [base, `${base}.ts`, `${base}.tsx`].find(existsSync);
    return load(match);
  };
  compileFunction(outputText, ['require', 'exports'], { filename })(resolveImport, exports);
  return exports;
}

const { default: Catalogue, RetiringTab } = load('app/catalogue.tsx', '\nexport { RetiringTab };');
const { ProductCard, RelatedSetCard, cardPriceSortValue, productOffers } = load('components/product-card.tsx');
const { productPrices } = load('lib/catalogue-price-observations.ts');
const data = load('app/catalogue-data.ts');
const { applyDatedPrices, serializeProduct } = data;
const products = data.products.map(serializeProduct);
const retiringProducts = data.retiringProducts.map(serializeProduct);
const { setPath } = load('app/set-path.ts');
const { catalogueBootstrap, fullCatalogue } = load('app/catalogue-bootstrap.ts');
const { bestDeals, ukDeals, ukDiscount } = load('lib/best-deals.ts');
const { isSellerPriceUrl, isSourceUrl } = load('lib/source-url.ts');
const { latestLinkedPricesForSet } = load('lib/price-data.ts');
const { isCurrentOffer, currentPriceRows } = load('lib/display-date.ts');

test('every displayed price has a recorded HTTPS seller or time-limited article source', () => {
  const ids = new Set(products.map((p) => p.set));
  const observations = require('../data/prices.json');
  for (const row of observations) {
    if (row.seller === 'Costco UK') continue; // Source observations can precede catalogue coverage.
    assert.ok(ids.has(row.setNumber), `Missing product page for ${row.setNumber}`);
  }
  for (const p of [...products, ...retiringProducts]) {
    for (const row of productPrices(p)) {
      assert.ok(isSellerPriceUrl(row.sellerUrl) || (row.offerEndIsDisplayOnly && isSourceUrl(row.source)), `${p.set} ${row.seller}: ${row.sellerUrl}`);
    }
    for (const offer of productOffers(p)) {
      assert.ok(isSellerPriceUrl(offer.url), `${p.set} ${offer.retailer}: ${offer.url}`);
    }
  }
});

test('seller source validation accepts recorded HTTPS category URLs', () => {
  const url = 'https://www.lego.com/en-gb/categories/last-chance-to-buy';
  assert.ok(isSourceUrl(url));
  assert.ok(isSellerPriceUrl(url));
  for (const value of ['', 'None', 'LEGO UK official product page']) {
    assert.equal(isSellerPriceUrl(value), false);
  }
});

test('the display selector can use a recorded source and skips invalid fallbacks', () => {
  const record = {
    setNumber: '30729',
    seller: 'BrickDeal (Carousell)',
    marketId: 'HK',
    currency: 'HKD',
    amount: 79,
    checkedDate: '2026-11-21',
    sellerUrl: '',
    source: 'https://www.carousell.com.hk/u/brickdeal_ins145_ins146/',
  };
  const rows = latestLinkedPricesForSet(record.setNumber, [
    record,
    { ...record, seller: 'HobbyDigi', sellerUrl: 'None', source: 'None' },
  ]);
  assert.deepEqual(rows, [{ ...record, sellerUrl: record.source }]);
});

// Keep the 14 November sale fixtures within their 30-day display window.
const fixtureDate = '2026-12-14';
const fixtureOffers = (product) =>
  productOffers(product, currentPriceRows(productPrices(product, fixtureDate), fixtureDate));

test('the HK reference merge displays only dated offers', () => {
  for (const set of ['30729', '42698', '43026', '43298', '76332', '76340']) {
    const p = products.find((entry) => entry.set === set);
    assert.ok(!fixtureOffers(p).some((row) => row.retailer === 'HobbyDigi'), set);
  }
  for (const [set, amount] of [['10371', 125], ['76347', 429]]) {
    const p = products.find((entry) => entry.set === set);
    const offer = fixtureOffers(p).find((row) => row.retailer === 'HobbyDigi');
    const recorded = require('../data/prices.json').find(
      (row) => row.setNumber === set && row.seller === 'HobbyDigi' && row.amount === amount && row.checkedDate,
    );
    assert.ok(recorded, set);
    assert.equal(offer.price, amount, set);
    assert.equal(offer.url, recorded.sellerUrl, set);
  }
  for (const set of ['21371', '60510', '75456']) {
    const p = products.find((entry) => entry.set === set);
    const offers = fixtureOffers(p);
    assert.ok(offers.some((row) => row.retailer === 'LEGO Certified Store HK (Kidsland)'), set);
    assert.ok(!offers.some((row) => row.retailer === 'HobbyDigi'), set);
    if (set === '21371') assert.ok(offers.some((row) => row.retailer === 'BrickDeal (Carousell)'));
  }
});

test('offer cards render recorded seller links', () => {
  const observations = require('../data/prices.json');
  for (const [set, seller, url] of [
    ['10214', 'HobbyDigi', 'https://www.hobbydigi.com/en_us/catalogsearch/result/index/q/10214'],
    ['60510', 'BidBuy4U', 'https://www.bidbuy4u.com.tw/products/60510'],
  ]) {
    const sale = observations.find(
      (row) => row.setNumber === set && row.seller === seller && row.checkedDate === '2026-11-11',
    );
    assert.ok(sale, `Missing recorded ${set} ${seller} sale`);
    assert.equal(sale.sellerUrl, url);
    const product = products.find((entry) => entry.set === set);
    const card = renderToStaticMarkup(React.createElement(ProductCard, { p: product }));
    assert.equal(card.includes(`href="${sale.sellerUrl}"`), isCurrentOffer(productPrices(product).find((row) => row.seller === seller)),
      `The ${set} ${seller} link should appear while the latest check is current`);
  }

  for (const [set, seller, url] of [
    ['21067', 'toysdotcom (Carousell)'],
    ['72168', 'BrickDeal (Carousell)'],
    ['30707', 'BrickDeal (Carousell)'],
  ]) {
    const p = products.find((product) => product.set === set);
    const row = productPrices(p).find((entry) => entry.seller === seller);
    assert.ok(row, `${set} ${seller}`);
    if (url) assert.equal(row.sellerUrl, url);
    const link = `href="${row.sellerUrl.replaceAll('&', '&amp;')}"`;
    const card = renderToStaticMarkup(React.createElement(ProductCard, { p }));
    assert.equal(card.includes(link), currentPriceRows([row]).length === 1, set);
    if (set === '72168') assert.ok(new URL(row.sellerUrl).pathname.startsWith('/p/'));
  }
});

test('catalogue cards use one set link with a label appropriate to the product', () => {
  const renderCard = (p, props) => renderToStaticMarkup(React.createElement(ProductCard, { p, ...props }));
  const watch = { watched: false, onWatch() {} };
  for (const [set, label] of [['11390', 'Compare prices'], ['40888', 'Details']]) {
    const p = products.find((product) => product.set === set);
    for (const props of [watch, { image: {} }]) {
      const markup = renderCard(p, props);
      assert.deepEqual([...markup.matchAll(/class="card-details-link" href="([^"]+)">([^<]+)<\/a>/g)]
        .map(([, href, text]) => [href, text]), [[setPath(p), label]]);
      assert.ok(markup.includes(`<span class="photo-set">#${set}</span>`));
      assert.doesNotMatch(markup, /class="quality(?: |")/);
      assert.doesNotMatch(markup, /<button[^>]*>(?:Details|Compare prices)/);
    }
  }
});

test('Brickset retirement status uses exact set numbers and gives upcoming exits precedence', () => {
  const { createRetirementStatusLookup } = load('lib/retirement-status.ts');
  const status = createRetirementStatusLookup({
    retiringSoon: [{ set: '21323', ukLastAvailable: '2026-07-07' }],
    alreadyRetired: [{ set: '21323' }, { set: '40893' }],
  });
  assert.equal(status('21323'), 'Retiring soon');
  assert.equal(status('40893'), 'Retired');
  assert.equal(status('11390'), undefined);
  assert.equal(status('21323-1'), undefined);
});

test('a set moves to the retired list once its Brickset exit date has passed', () => {
  const { datedRetirementLists } = load('lib/retirement-status.ts');
  const lists = {
    retiringSoon: [{ set: '1', exitDate: '2026-11-29' }, { set: '2', exitDate: '2026-12-31' }],
    alreadyRetired: [{ set: '3', exitDate: '2026-07-31' }],
  };
  const sets = (asOf) => Object.values(datedRetirementLists(lists, asOf)).map((rows) => rows.map(({ set }) => set));
  assert.deepEqual(sets('2026-11-29'), [['1', '2'], ['3']]);
  assert.deepEqual(sets('2026-12-31'), [['2'], ['1', '3']]);
  assert.deepEqual(sets('2027-01-01'), [[], ['2', '1', '3']]);
});

test('an unchanged daily price counts as checked, without hiding a later price change', () => {
  const row = { setNumber: '1', seller: 'LEGO UK', amount: 50, checkedDate: '2026-12-08', sourceType: 'hermes-uk' };
  const checks = { 'LEGO UK': { 1: [50, '2026-12-25'] } };
  assert.deepEqual(addPriceChecks([row], '1', checks), [row, { ...row, checkedDate: '2026-12-25' }]);
  for (const rows of [
    [{ ...row, amount: 40 }],
    [row, { ...row, amount: 40, checkedDate: '2026-12-20' }],
    [{ ...row, checkedDate: '2026-12-25' }],
    [{ ...row, seller: 'Argos' }],
    [{ ...row, offerEnds: '2026-12-26' }],
  ]) assert.equal(addPriceChecks(rows, '1', checks), rows);
  assert.deepEqual(addPriceChecks([row], '2', checks), [row]);
});

test('stock from the daily file counts for a week at the checked price', () => {
  const checks = { 'LEGO UK': { 1: [50, '2026-12-25', 'In stock'], 2: [50, '2026-12-25'] } };
  const offer = { seller: 'LEGO UK', amount: 50 };
  assert.equal(confirmedInStock(offer, '1', '2027-01-01', checks), true);
  assert.equal(confirmedInStock(offer, '1', '2027-01-02', checks), false);
  assert.equal(confirmedInStock(offer, '1', '2026-12-24', checks), false);
  assert.equal(confirmedInStock({ ...offer, amount: 45 }, '1', '2026-12-25', checks), false);
  assert.equal(confirmedInStock({ ...offer, seller: 'Argos' }, '1', '2026-12-25', checks), false);
  assert.equal(confirmedInStock(offer, '2', '2026-12-25', checks), false);
});

test('a repeat check of the same price does not count as a page update', () => {
  const row = (checkedDate, amount, extra) => ({ seller: 'LEGO UK', checkedDate, amount, ...extra });
  assert.equal(lastPriceChange([row('2026-12-01', 50), row('2026-12-25', 50)], '2026-12-25'), '2026-12-01');
  assert.equal(lastPriceChange([row('2026-12-01', 50), row('2026-12-10', 40), row('2026-12-20', 50)], '2026-12-25'), '2026-12-20');
  assert.equal(lastPriceChange([row('2026-12-01', 50), row('2026-12-10', 50, { availability: 'Sold out' })], '2026-12-25'), '2026-12-10');
  assert.equal(lastPriceChange([row('2026-12-01', 50), row('2026-12-30', 40)], '2026-12-25'), '2026-12-01');
  assert.equal(lastPriceChange([], '2026-12-25'), undefined);
});

test('listing and related cards show only the Brickset retirement badge for each set', () => {
  for (const [set, expected] of [
    ['21323', [ratedDate <= '2026-12-31' ? 'Retiring soon' : 'Retired']],
    ['40893', ['Retired']],
    ['11390', []],
  ]) {
    const p = {
      ...products.find((product) => product.set === set),
      status: 'Officially retiring soon',
      quality: 'Price verified',
    };
    for (const Card of [ProductCard, RelatedSetCard]) {
      const markup = renderToStaticMarkup(React.createElement(Card, { p, image: {} }));
      const badges = [...markup.matchAll(/<span class="quality [^"]+">([^<]+)<\/span>/g)];
      assert.deepEqual(badges.map(([, label]) => label), expected, `${Card.name} ${String(set)}`);
      assert.ok(markup.includes(`<span class="photo-set">#${String(set)}</span>`));
    }
  }
});

test('listing and related cards display only recorded pieces', () => {
  const product = { ...products.find(({ set }) => set === '11390'), age: '18+', minifigs: 2 };
  for (const Card of [ProductCard, RelatedSetCard]) {
    for (const [pieces, release, expected] of [
      [1234, '27 Nov 2026', '<span>1,234<small>pieces</small></span>'],
      [null, '2022', undefined],
      [42, 'Oct 2026', '<span>42<small>pieces</small></span>'],
      [42, 'Retiring soon', '<span>42<small>pieces</small></span>'],
      [null, 'Ships by 5 Nov 2026', undefined],
    ]) {
      const p = { ...product, pieces, release, month: 'November 2026', status: 'Coming soon' };
      const markup = renderToStaticMarkup(React.createElement(Card, { p, image: {} }));
      assert.equal(markup.match(/<div class="specs">([\s\S]*?)<\/div>/)?.[1], expected);
    }
  }
});

test('the Retirement Tracker tab uses only Brickset sections and counts unique sets', () => {
  const payload = fullCatalogue();
  const { bricksetRetiring } = payload;
  for (const key of ['officialRetiring', 'marvelRetiring', 'retiringProducts']) {
    assert.ok(!Object.hasOwn(payload, key), key);
  }
  const { retiringSoon, alreadyRetired } = bricksetRetiring;
  const sets = new Set([...retiringSoon, ...alreadyRetired].map(({ product }) => product.set));
  const initial = catalogueBootstrap();
  assert.equal(bricksetRetiring.uniqueSetCount, sets.size);
  assert.ok(!sets.has('31378'));
  assert.ok(!sets.has('10326'));
  const home = renderToStaticMarkup(React.createElement(Catalogue, { initial }));
  const nav = home.match(/<nav id="header-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav, />All sets<\/button><a href="\/categories\/">Categories<\/a><a href="\/seasonal\/">Seasonal<\/a>.*>Retirement Tracker<\/button>.*>Watchlist <em>/);

  const onWatch = () => {};
  const markup = renderToStaticMarkup(React.createElement(RetiringTab, {
    data: bricksetRetiring, watch: [], onWatch,
  }));
  assert.match(markup, /Brickset exit dates as of \d{1,2} \w+ \d{4}/);
  assert.ok(markup.includes(`<h1>Retirement Tracker</h1><p>${sets.size.toLocaleString('en-GB')} unique sets across upcoming and past retirements</p>`));
  assert.equal([...markup.matchAll(/<article class="product-card">/g)].length,
    Math.min(24, retiringSoon.length) + Math.min(24, alreadyRetired.length));
  assert.match(markup, /aria-controls="brickset-retiring-cards">Show more/);
  assert.match(markup, /aria-controls="brickset-retired-cards">Show more/);
  assert.doesNotMatch(markup, /Official category membership verified|Last Chance to Buy|Marvel sets retiring soon|Third-party forecast|Brick Fanatics/);

  const priceBlock = (card) => card.split('<div class="price-block">')[1]?.split('<div class="card-actions">')[0];
  for (const [label, group, dateLabel] of [
    ['Retiring soon', retiringSoon, 'Retiring'],
    ['Already retired', alreadyRetired, 'Retired'],
  ]) {
    assert.ok(markup.includes(`<b>${label} (${group.length})</b>`));
    for (const { product } of group.slice(0, 24)) {
      const card = markup.split('<article class="product-card">').find((article) =>
        article.includes(`<b>#${product.set}</b>`));
      assert.ok(card, product.set);
      assert.ok(card.includes(`>${dateLabel}: `), product.set);
      const catalogueCard = renderToStaticMarkup(React.createElement(ProductCard, {
        p: products.find(({ set }) => set === product.set), watched: false, onWatch,
      }));
      assert.ok(priceBlock(card), product.set);
      assert.equal(priceBlock(card), priceBlock(catalogueCard), product.set);
    }
  }
});

test('page snow uses the Christmas build-date gate', () => {
  for (const [date, state] of [
    ['2026-11-30', 'off'], ['2026-12-01', 'on'],
    ['2027-01-06', 'on'], ['2027-01-07', 'off'],
  ]) {
    const home = renderToStaticMarkup(React.createElement(Catalogue, { initial: catalogueBootstrap(date) }));
    assert.ok(home.includes(`class="christmas-page-snow" aria-hidden="true" data-seasonal-surface="christmas" data-seasonal-default="${state}"`), date);
  }
});

test('dated pay-today amounts and availability flow into offer records', () => {
  const observations = require('../data/prices.json');
  for (const [set, amount, list] of [
    ['11386', 6400, 7999], ['11390', 4320, 4799],
  ]) {
    const p = applyDatedPrices({ set, twPrice: list });
    const offer = productOffers(serializeProduct(p)).find((row) => row.retailer === 'BidBuy4U');
    assert.equal(p.twPrice, amount);
    assert.equal(p.twListPrice, undefined);
    assert.ok(observations.some((row) => row.setNumber === set && row.seller === 'BidBuy4U' && row.listAmount === list));
    assert.equal(offer.price, amount);
    // Hermes UK checks do not set the product-level checked date.
    const setObservations = addPriceChecks(observations.filter((row) => row.setNumber === set), set, priceChecks)
      .filter((row) => row.sourceType !== 'hermes-uk');
    const latestDate = (rows) => rows.map((row) => row.checkedDate).sort().at(-1);
    assert.equal(p.checked, latestDate(setObservations));
    assert.equal(offer.checked, latestDate(setObservations.filter((row) => row.seller === 'BidBuy4U')));
  }
  const search = applyDatedPrices({ set: '10214' });
  assert.equal(search.hkPrice, 2900);
  assert.match(search.hkSource, /\/catalogsearch\//);
  const hk = applyDatedPrices({ set: '10371', hkPrice: 125, hkSource: 'None' });
  assert.equal(hk.hkPrice, 159);
  assert.ok(isSellerPriceUrl(hk.hkSource));
  const regional = fixtureOffers(serializeProduct({ set: '21067' })).filter((row) => row.retailer.includes('Store'));
  assert.deepEqual(regional.map((row) => [row.retailer, row.price, row.checked, row.availability]), [
    ['LEGO Authorized Store Taiwan (LCSTW)', 7999, '2026-11-14', 'Sold out on the exact product page'],
    ['LEGO Certified Store HK (Kidsland)', 2184, '2026-11-14', 'Sold out on the exact product page'],
  ]);
  const fallback = productOffers({
    set: 'not-in-history',
    hkPrice: 100,
    hkListPrice: 200,
    hkSource: 'https://example.com',
    twPrice: 300,
    twListPrice: 400,
    twSource: 'https://example.com',
  });
  assert.deepEqual(fallback, []);
});

const { canBeCheapest, cheapestOffer, sortOffersByPrice } = load('lib/cheapest-offer.ts');
const { displayCheapest } = load('lib/display-cheapest.ts');
const { retirementStatus } = load('lib/retirement-status.ts');
const { displayBuildDate: ratedDate } = load('lib/display-date.ts');
const testRates = { GBP: 1, HKD: 10, TWD: 40 };

function offer(marketId, currency, amount, overrides = {}) {
  return {
    marketId, currency, amount, seller: marketId,
    sellerUrl: 'https://example.com/',
    sourceType: 'retailer-ask', availability: 'In stock', checkedDate: ratedDate,
    ...overrides,
  };
}

test('price ranking compares GBP, HKD and TWD and keeps the original offer', () => {
  const hk = offer('HK', 'HKD', 800);
  const tw = offer('TW', 'TWD', 3240);
  const uk = offer('UK', 'GBP', 90);
  assert.deepEqual(cheapestOffer([uk, tw, hk], testRates), { offer: hk, amountGbp: 80, current: true });
  assert.equal(cheapestOffer([uk, hk, { ...tw, amount: 3100 }], testRates).offer.currency, 'TWD');
});

test('ties use current retail, then UK/HK/TW market order, then seller order', () => {
  const uk = offer('UK', 'GBP', 80);
  const hk = offer('HK', 'HKD', 800);
  const tw = offer('TW', 'TWD', 3200);
  const secondUk = { ...uk, seller: 'Second UK seller' };
  assert.equal(cheapestOffer([tw, hk, uk, secondUk], testRates).offer, uk);
  assert.equal(cheapestOffer([tw, hk, secondUk, uk], testRates).offer, secondUk);
  assert.equal(cheapestOffer([tw, hk, { ...uk, availability: 'Sold out' }], testRates).offer, hk);
});

test('unlinked prices and missing rates are skipped, and an announced RRP wins only below another price', () => {
  const hk = offer('HK', 'HKD', 1);
  const uk = offer('UK', 'GBP', 90);
  const announced = offer('UK', 'GBP', 40, { sourceType: 'official-rrp', announcedLaunch: '27 November 2026' });
  const unlinked = { ...uk, amount: 1, sellerUrl: 'http://example.com/' };
  assert.equal(cheapestOffer([announced, unlinked, hk, uk], { GBP: 1 }).offer, announced);
  assert.equal(cheapestOffer([{ ...announced, amount: 90 }, unlinked, hk, uk], { GBP: 1 }).offer, uk);
  assert.equal(cheapestOffer([announced, unlinked, hk], { GBP: 1 }), undefined);
});

test('a retired set no longer lists its old official RRP as a current price', () => {
  const asOf = '2026-12-27';
  const rrp = offer('UK', 'GBP', 20, {
    setNumber: '40893', sourceType: 'official-rrp', checkedDate: '2026-11-26',
  });
  assert.equal(retirementStatus(rrp.setNumber), 'Retired');
  const shop = offer('UK', 'GBP', 30, { setNumber: '40893', checkedDate: asOf });
  assert.deepEqual(currentPriceRows([rrp, shop], asOf), [shop]);
  assert.equal(canBeCheapest(rrp, asOf), false);
  const onSale = { ...rrp, setNumber: '10311' };
  assert.notEqual(retirementStatus(onSale.setNumber), 'Retired');
  assert.deepEqual(currentPriceRows([onSale], asOf), [onSale]);
  // The history keeps the amount.
  const train = products.find(({ set }) => set === '10254');
  assert.ok(!currentPriceRows(productPrices(train), asOf).some(({ marketId }) => marketId === 'UK'));
  assert.ok(productPrices(train).some(({ seller, amount }) => seller === 'LEGO UK' && amount === 74.99));
});

test('a current UK official RRP of £19.99 beats a linked £45.99 retailer ask', () => {
  const rrp = offer('UK', 'GBP', 19.99, { sourceType: 'official-rrp', availability: undefined });
  const resale = offer('UK', 'GBP', 45.99);
  assert.deepEqual(cheapestOffer([resale, rrp], testRates), { offer: rrp, amountGbp: 19.99, current: true });
});

test('current retail wins within 1% of the minimum and cheaper asks can win', () => {
  const uk = offer('UK', 'GBP', 80.75);
  const ask = offer('HK', 'HKD', 800, { sourceType: 'marketplace-ask' });
  assert.equal(cheapestOffer([ask, uk], testRates).offer, uk);
  assert.equal(cheapestOffer([ask, uk], testRates, undefined, 0).offer, ask);
  assert.equal(cheapestOffer([ask, { ...uk, amount: 81 }], testRates).offer, ask);
});

test('sold-out, undated and month-old prices win only without a current price, and never as the cheapest', () => {
  const asOf = '2026-12-24';
  const uk = offer('UK', 'GBP', 90, { checkedDate: '2026-11-24' });
  const cheaper = (overrides) => offer('HK', 'HKD', 100, { checkedDate: asOf, ...overrides });
  assert.equal(cheapestOffer([cheaper(), uk], testRates, asOf).offer.marketId, 'HK');
  for (const overrides of [
    { availability: 'Sold out' }, { availability: 'Sold out (store listing)' }, { availability: 'Out of stock' },
    { checkedDate: '2026-11-23' }, { checkedDate: '' },
  ]) {
    assert.equal(cheapestOffer([cheaper(overrides), uk], testRates, asOf).offer, uk);
    assert.equal(cheapestOffer([cheaper(overrides), uk], testRates, asOf).current, true);
    assert.equal(cheapestOffer([cheaper(overrides)], testRates, asOf).current, false);
  }
});

test('offer lists put unusable rates last and preserve their input order', () => {
  const missingFirst = offer('TW', 'TWD', 100);
  const invalid = offer('HK', 'HKD', 1);
  const missingLast = offer('TW', 'TWD', 10);
  const uk = offer('UK', 'GBP', 80);
  assert.deepEqual(
    sortOffersByPrice([missingFirst, invalid, uk, missingLast], { GBP: 1, HKD: 0 }),
    [uk, missingFirst, invalid, missingLast],
  );
});

test('offer lists apply retail, market and seller tie-breaks only at equal GBP prices', () => {
  const uk = offer('UK', 'GBP', 80);
  const otherUk = { ...uk, seller: 'Another UK seller' };
  const hk = offer('HK', 'HKD', 800);
  const tw = offer('TW', 'TWD', 3200);
  const soldOut = { ...uk, availability: 'Sold out' };
  const ask = { ...hk, sourceType: 'marketplace-ask' };
  const cheaperAsk = { ...ask, amount: 799 };
  assert.deepEqual(
    sortOffersByPrice([ask, tw, hk, otherUk, soldOut, uk, cheaperAsk], testRates),
    [cheaperAsk, otherUk, uk, hk, tw, soldOut, ask],
  );
});

const remaining10371Offers = [
  ['HobbyDigi', 'HK$125'],
  ['BidBuy4U', 'NT$600.00'],
  ['LEGO Certified Store HK (Kidsland)', 'HK$170'],
  ['LEGO Authorized Store Taiwan (LCSTW)', 'NT$749.00'],
  ['LEGO UK', '£17.99'],
];

test('product card shows the three cheapest prices and keeps the rest in a closed disclosure', () => {
  const p = products.find(({ set }) => set === '10371');
  const markup = renderToStaticMarkup(React.createElement(ProductCard, { p, asOf: fixtureDate }));
  const priceBlock = markup.slice(markup.indexOf('class="price-block"'), markup.indexOf('class="card-actions"'));
  assert.doesNotMatch(priceBlock, /price-sort-heading|Cheapest first|Sorted: cheapest|cheapest to most expensive/i);
  assert.match(priceBlock, /class="price-scale"><span>LOW<\/span>[^]*?<span>HIGH<\/span>/);
  assert.doesNotMatch(priceBlock, /price-rank|ranked-prices|<span[^>]*>\d+<\/span>/);
  assert.match(priceBlock, /<ol class="price-offers scaled-prices" role="list"><li style="--price-step:0%"><div class="price-benchmark">/);
  const listStart = priceBlock.indexOf('<li style="--price-step:20%">');
  assert.ok(listStart > 0);
  const prominent = priceBlock.slice(0, listStart);
  const listed = priceBlock.slice(listStart);
  assert.match(prominent, /<strong>HK\$120<\/strong><small>HK · BrickDeal \(Carousell\)<\/small>/);
  assert.doesNotMatch(prominent, /£/);
  assert.match(prominent, /class="cheapest-badge">Cheapest<\/span>/);
  assert.doesNotMatch(priceBlock, /about\s*£|converted/i);
  const { rates } = load('data/exchange-rates.json');
  const { offer: winner, amountGbp } = cheapestOffer(productPrices(p, fixtureDate), rates, fixtureDate);
  assert.equal(cardPriceSortValue(p, fixtureDate), amountGbp);
  const winnerLink = `href="${winner.sellerUrl.replaceAll('&', '&amp;')}"`;
  assert.ok(prominent.includes(winnerLink));
  assert.ok(!listed.includes(winnerLink));
  assert.doesNotMatch(listed, /BrickDeal \(Carousell\)/);
  const disclosure = listed.match(/<details class="more-prices"><summary>[\s\S]*?More prices \(3\)<\/summary>([\s\S]*?)<\/details>/);
  assert.ok(disclosure);
  assert.match(disclosure[1], /<ol class="price-offers scaled-prices" role="list" start="4">/);
  assert.deepEqual([...priceBlock.matchAll(/--price-step:(\d+)%/g)].map(([, step]) => Number(step)),
    [0, 20, 40, 60, 80, 100]);
  const offerRows = (html) => [...html.matchAll(
    /<a[^>]* class="price-offer"[^>]*><span>(?:UK|HK|TW) · ([^<]+)<\/span><strong>([^<]+)<\/strong><\/a>/g,
  )].map(([, seller, amount]) => [seller, amount]);
  assert.deepEqual(offerRows(listed.replace(disclosure[0], '')), remaining10371Offers.slice(0, 2));
  assert.deepEqual(offerRows(disclosure[1]), remaining10371Offers.slice(2));
  assert.match(disclosure[1], /href="https:\/\/www\.lego\.com\/en-gb\/product\/cozy-plants-10371"[^>]*><span>UK · LEGO UK<\/span><strong>£17\.99<\/strong>/);
  assert.doesNotMatch(markup, /card-status|checked \d|Coming Soon|Asking price|below LEGO|above LEGO|Official price reference|Retailer price recorded/i);
});

test('a card with only an announced RRP has no sort banner, scale or border step', () => {
  const p = products.find(({ set }) => set === '71054');
  const markup = renderToStaticMarkup(React.createElement(ProductCard, { p, asOf: '2026-12-07' }));
  assert.match(markup, /<small>UK · LEGO UK<\/small><\/a>/);
  assert.doesNotMatch(markup, /price-sort-heading|price-scale|--price-step|price-rank/);
});

test('cards omit the low-to-high scale when a reference RRP undercuts the winner', () => {
  let scaled = 0;
  for (const p of [...products, ...retiringProducts]) {
    if (p.status === 'Unconfirmed') continue;
    for (const Card of [ProductCard, RelatedSetCard]) {
      const card = renderToStaticMarkup(React.createElement(Card, { p, image: {} }));
      if ((card.match(/class="price-(?:offer|benchmark)"/g) ?? []).length < 2) continue;
      const prices = currentPriceRows(productPrices(p));
      const winner = displayCheapest(p.set, prices);
      const lowerReference = prices.some((row) => row.sourceType === 'official-rrp' &&
        row.currency === 'GBP' && !canBeCheapest(row) && row.amount < winner?.amountGbp &&
        card.includes(`href="${row.sellerUrl.replaceAll('&', '&amp;')}"`));
      assert.equal(card.includes('class="price-scale"'), !lowerReference, p.set);
      if (!lowerReference) scaled++;
    }
  }
  assert.ok(scaled > 1000);
});

test('every price row on every card shows only the shop and price', () => {
  let rows = 0;
  for (const p of [...products, ...retiringProducts]) {
    if (p.status === 'Unconfirmed') continue;
    for (const Card of [ProductCard, RelatedSetCard]) {
      const card = renderToStaticMarkup(React.createElement(Card, { p, image: {} }));
      const block = card.split('class="price-block"')[1]?.split('class="card-actions"')[0] ?? '';
      for (const [, row] of block.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
        rows++;
        assert.match(row, /^(?:<strong>[^<]+<\/strong><small>[^<]+<\/small>(?:<span class="cheapest-badge">Cheapest<\/span>)?|<span>[^<]+<\/span><strong>[^<]+<\/strong>)$/, p.set);
      }
    }
  }
  assert.ok(rows > 1000);
});

test('all cards show their current linked LEGO UK official price', () => {
  let eligible = 0;
  for (const p of [...products, ...retiringProducts]) {
    const prices = productPrices(p);
    if (prices.some((row) => row.offerEnds && row.seller === 'LEGO UK')) continue;
    const official = prices.find(
      (row) => row.marketId === 'UK' && row.sourceType === 'official-rrp',
    );
    if (!official) continue;
    const markup = renderToStaticMarkup(React.createElement(ProductCard, { p }));
    const priceBlock = markup.slice(markup.indexOf('class="price-block"'), markup.indexOf('class="card-actions"'));
    const link = `href="${official.sellerUrl.replaceAll('&', '&amp;')}"`;
    const current = currentPriceRows([official]).length;
    eligible += current;
    assert.equal(priceBlock.split(link).length - 1, current, p.set);
  }
  assert.ok(eligible > 0);
});

test('40875 shows the UK sale through its end date and then its linked RRP', () => {
  const p = products.find(({ set }) => set === '40875');
  for (const Card of [ProductCard, RelatedSetCard]) {
    for (const asOf of ['2026-11-30', '2026-12-01', '2026-12-02']) {
      const card = renderToStaticMarkup(React.createElement(Card, { p, image: {}, asOf }));
      if (asOf === '2026-11-30') {
        assert.match(card, /UK · LEGO UK<\/span><strong>£43\.99<\/strong>/);
      } else {
        assert.match(card, /UK · LEGO UK<\/span><strong>£54\.99<\/strong><\/a>/);
        assert.doesNotMatch(card, /£43\.99/);
      }
      if (Card === RelatedSetCard) {
        assert.doesNotMatch(card, /price-sort-heading|Cheapest first|Sorted: cheapest|cheapest to most expensive/i);
        assert.match(card, /class="price-scale"><span>LOW<\/span>[^]*?<span>HIGH<\/span>/);
        assert.match(card, /<ol class="price-offers scaled-prices" role="list"><li style="--price-step:0%">[^]*?class="cheapest-badge">Cheapest<\/span>/);
        assert.doesNotMatch(card, /price-rank|<span[^>]*>\d+<\/span>/);
      }
      assert.doesNotMatch(card, /Checked |Was £|% off|Sale ends|Past deal|Later observation/);
    }
  }
});

test('a sole linked official price is prominent once and unlinked RRP is omitted', () => {
  const original = products.find(({ set }) => set === '10371');
  const p = {
    ...original,
    set: 'official-price-fixture',
    observations: [],
    price: null,
    hkPrice: undefined,
    twPrice: undefined,
    offers: [],
    official: false,
  };
  const render = (product) => renderToStaticMarkup(React.createElement(ProductCard, { p: product }));
  const linked = render(p);
  assert.match(linked, /<strong>£17\.99<\/strong><small>UK · LEGO UK<\/small>/);
  assert.match(linked, /class="cheapest-badge">Cheapest/);
  assert.doesNotMatch(linked, /Lowest to highest/);
  assert.doesNotMatch(linked, /Coming Soon|checked \d|class="price-offer"|card-status|More prices/i);
  for (const officialRrpSource of [undefined, p.officialRrpSource.replace('https:', 'http:')]) {
    const unlinked = render({ ...p, officialRrpSource });
    assert.match(unlinked, /<strong>Price unavailable<\/strong>/);
    assert.doesNotMatch(unlinked, /£17\.99|class="price-offer"|More prices/);
  }
});

test('long and short Carousell URLs for listing 1472242148 produce one BrickDeal row', () => {
  const original = products.find(({ set }) => set === '10371');
  const records = require('../data/prices.json').filter(
    (row) => row.setNumber === original.set && row.sellerUrl?.endsWith('1472242148/'),
  );
  assert.equal(records.length, 2);
  const [long, short] = records;
  const listingOffer = (row, retailer = row.seller) => ({
    retailer, country: row.marketId, currency: row.currency, price: row.amount,
    url: row.sellerUrl, checked: row.checkedDate, availability: row.availability,
  });
  const fixture = {
    ...original, set: 'carousell-listing-fixture',
    observations: [], price: null, rrp: null,
    hkPrice: undefined, twPrice: undefined,
  };
  const render = (offers) => renderToStaticMarkup(React.createElement(ProductCard, { p: { ...fixture, offers }, asOf: fixtureDate }));
  // Both spellings already collapse when the seller key matches. A different
  // seller label exercises listing-ID matching after seller selection.
  for (const seller of [long.seller, 'BrickDeal']) {
    const older = listingOffer(long, seller);
    const newer = listingOffer(short);
    const markup = render([newer, older]);
    assert.equal(markup.split('1472242148/').length - 1, 1);
    assert.match(markup, /<small>HK · BrickDeal \(Carousell\)<\/small>/);
    assert.ok(markup.includes(`href="${short.sellerUrl}"`));

    const hobbyDigi = fixtureOffers(original).find((row) => row.retailer === 'HobbyDigi');
    const withRetailWinner = render([newer, { ...hobbyDigi, price: short.amount - 1 }, older]);
    assert.match(withRetailWinner, /<small>HK · HobbyDigi<\/small>/);
    assert.equal(withRetailWinner.split('1472242148/').length - 1, 1);
    assert.match(withRetailWinner, /class="price-offer"[^>]*><span>HK · BrickDeal \(Carousell\)<\/span>/);
    assert.ok(withRetailWinner.includes(`href="${short.sellerUrl}"`));
  }
});

test('the rendered homepage has the navigation controls and sections', () => {
  const markup = renderToStaticMarkup(React.createElement(Catalogue, { initial: catalogueBootstrap() }));
  const header = markup.match(/<header\b[\s\S]*?<\/header>/)?.[0];
  assert.ok(header);
  assert.doesNotMatch(header, /country-toggle|<button\b[^>]*>\s*(?:UK|HK|TW)\s*<\/button>/);
  assert.match(header, /aria-label="Watchlist alerts"/);
  assert.match(header, /aria-label="Toggle navigation"/);
  assert.match(header, /Retirement Tracker/);
  assert.match(header, /Watchlist/);
  assert.match(markup, /<h1>Compare LEGO set prices<\/h1><p>Search by set number or name to compare prices from different sellers\.<\/p>/);
  assert.match(markup, /aria-label="Search catalogue"/);
  assert.ok(markup.indexOf('aria-label="Search catalogue"') < markup.indexOf('class="best-deals"'));
  assert.match(markup, /<h2>Browse categories<\/h2>/);
  assert.match(markup, /<h2 id="new-releases-heading">New releases<\/h2>/);
  assert.match(markup, /<h2>All LEGO sets<\/h2>/);
  assert.match(markup, /aria-label="Sort products"/);
  assert.doesNotMatch(markup, /MARKET INTELLIGENCE|with the evidence attached|catalogue-stats|DATA UPDATE SUMMARY|What this catalogue contains|Taiwan category directory|2026 release source|How we verify data|Asking prices,|Confirmed on LEGO UK|data-source-link|featured-subtitle|SHOP BY LEGO SERIES|>CATALOGUE</);
});

test('the homepage deals are current UK prices well below LEGO’s full price', () => {
  const asOf = '2026-12-24';
  const { deals } = catalogueBootstrap(asOf);
  assert.equal(deals.length, 4);
  assert.equal(new Set(deals.map(({ product }) => product.theme)).size, 4);
  const cleanPhotos = require('../data/clean-photos.json');
  assert.ok(cleanPhotos.includes(deals[0].product.image));
  for (const { product, amount, fullPrice, seller, checked, until } of deals) {
    assert.ok(amount <= fullPrice * 0.8, product.set);
    assert.ok(checked >= '2026-12-17' && checked <= asOf && until >= asOf, product.set);
    assert.ok(productPrices(products.find(({ set }) => set === product.set), asOf).some((row) =>
      row.marketId === 'UK' && row.seller === seller && row.amount === amount), product.set);
  }
});

test('homepage deals include low-priced sets and exclude stale, sold-out, member-only, unpriced and under-20% offers', () => {
  const asOf = '2026-12-24';
  const row = (set, seller, amount, extra = {}) => ({
    setNumber: set, marketId: 'UK', seller, sellerUrl: `https://www.${seller === 'LEGO UK' ? 'lego.com' : 'johnlewis.com'}/${set}`,
    amount, currency: 'GBP', checkedDate: '2026-12-23', sourceType: 'retailer-ask', source: 'Test', ...extra,
  });
  const deal = (set, theme, amount, extra, full = 100) => ({
    set, name: `Lego ${set} Test`, theme, color: '#000', image: null, rrp: null, price: null, offers: [],
    observations: [
      ...(full ? [row(set, 'LEGO UK', full, { sourceType: 'official-rrp', checkedDate: '2026-12-20' })] : []),
      row(set, 'John Lewis', amount, extra),
    ],
  });
  const pick = (list, clean = () => false) => bestDeals(list, asOf, clean).map(({ product }) => product.set);
  const good = deal('900001', 'A', 60);
  const cheap = deal('900005', 'E', 5.49, {}, 10.99);
  assert.deepEqual(pick([
    good,
    deal('900002', 'B', 50, { checkedDate: '2026-12-16' }),
    deal('900003', 'C', 50, { availability: 'Sold out' }),
    deal('900004', 'D', 50, { seller: 'Costco UK' }),
    cheap,
    deal('900006', 'F', 50, {}, 0),
    deal('900007', 'G', 81),
    { ...deal('900008', 'H', 50), status: 'Unconfirmed' },
  ]), ['900005', '900001']);
  const better = deal('900009', 'A', 40);
  const other = deal('900010', 'B', 55);
  assert.deepEqual(pick([good, better, other]), ['900009', '900010']);
  assert.deepEqual(pick([good, better, other], ({ set }) => set === '900010'), ['900010', '900009']);
  assert.deepEqual(bestDeals([good], '2026-12-30', () => false).length, 1);
  // The deals page also lists small sets, but no saving under 20%.
  assert.deepEqual(ukDeals([cheap, good, better, deal('900007', 'G', 81)], asOf)
    .map(({ product }) => product.set), ['900009', '900005', '900001']);
  // The Highest discount order counts every UK shop, and savings too small for the homepage.
  assert.deepEqual([good, better, deal('900007', 'G', 81), deal('900012', 'I', 100), deal('900013', 'J', 50, {}, 0)]
    .map((product) => ukDiscount(product, asOf)), [40, 60, 19, 0, 0]);
  assert.deepEqual(bestDeals([good], '2026-12-31', () => false).length, 0);
  const [timed] = bestDeals([deal('900011', 'A', 60, { offerEnds: '2026-12-26' })], asOf, () => false);
  assert.equal(timed.until, '2026-12-26');
});

test('deals disappear when none are current', () => {
  const markup = renderToStaticMarkup(React.createElement(Catalogue, { initial: { ...catalogueBootstrap(), deals: [] } }));
  assert.doesNotMatch(markup, /best-deals/);
});

test('the Eiffel Tower product card links its recorded LEGO UK RRP', () => {
  const p = products.find(({ set }) => set === '10307');
  assert.ok(p);
  const markup = renderToStaticMarkup(React.createElement(ProductCard, { p }));
  const source = 'https://www.lego.com/en-gb/product/eiffel-tower-10307';
  const priceLink = markup.match(/<a\b[^>]*href="https:\/\/www\.lego\.com\/en-gb\/product\/eiffel-tower-10307"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(priceLink?.includes(source));
  assert.match(priceLink, /£554\.99/);
  assert.match(priceLink, /LEGO UK/);
  assert.match(markup, /<img\b[^>]*loading="lazy"/);
});

test('a different seller at the winning amount stays in the list', () => {
  const original = products.find(({ set }) => set === '10371');
  const offers = fixtureOffers(original);
  const brickDeal = offers.find(({ retailer }) => retailer === 'BrickDeal (Carousell)');
  const hobbyDigi = offers.find(({ retailer }) => retailer === 'HobbyDigi');
  const p = {
    ...original,
    set: 'tied-price-fixture',
    observations: [],
    price: null,
    hkPrice: undefined,
    twPrice: undefined,
    offers: [hobbyDigi, { ...brickDeal, price: hobbyDigi.price }],
  };
  const markup = renderToStaticMarkup(React.createElement(ProductCard, { p, asOf: fixtureDate }));
  assert.match(markup, /<small>HK · HobbyDigi<\/small>/);
  assert.match(markup, /class="price-offer"[^>]*><span>HK · BrickDeal \(Carousell\)<\/span>/);
  assert.doesNotMatch(markup, /class="price-offer"[^>]*><span>HK · HobbyDigi<\/span>/);
  assert.equal([...markup.matchAll(/class="price-offer"/g)].length, 2);
  assert.doesNotMatch(markup, /More prices/);
});

test('a sole sold-out offer keeps its prominent card price and recorded availability', () => {
  const original = products.find(({ set }) => set === '21067');
  const { amount, seller, sellerUrl, availability, checkedDate } = original.observations.find(
    ({ seller, checkedDate }) => seller === 'LEGO Authorized Store Taiwan (LCSTW)' && checkedDate === '2026-11-14',
  );
  assert.match(availability, /^Sold out/);
  const p = {
    ...original,
    set: 'sold-out-fixture',
    observations: [],
    price: null,
    rrp: null,
    hkPrice: undefined,
    twPrice: undefined,
    offers: [{ retailer: seller, country: 'TW', currency: 'TWD', price: amount, url: sellerUrl, availability, checked: checkedDate }],
  };
  const markup = renderToStaticMarkup(React.createElement(ProductCard, { p, asOf: checkedDate }));
  assert.match(markup, /<strong>NT\$7,999<\/strong><small>TW · LEGO Authorized Store Taiwan \(LCSTW\)<\/small>/);
  assert.doesNotMatch(markup, /Sold out|checked \d|class="price-offer"|card-status/i);
});

test('Costco member price flows through linked catalogue and cards', () => {
  let p = { ...products.find(({ set }) => set === '10371') };
  const costco = offer('UK', 'GBP', 5, {
    setNumber: p.set,
    seller: 'Costco UK',
    sellerUrl: 'https://www.costco.co.uk/p/test-fixture',
    source: 'Test fixture',
    availability: 'Member price',
  });
  const records = require('../data/prices.json');
  records.push(costco);
  try {
    p = serializeProduct(p);
    const prices = productPrices(p);
    assert.equal(prices.find(({ seller }) => seller === 'Costco UK'), costco);
    assert.equal(cheapestOffer(prices, testRates).offer, costco);
    const render = (component) => renderToStaticMarkup(React.createElement(component, { p }));
    const card = render(ProductCard);
    assert.match(card, /<strong>£5\.00<\/strong><small>UK · Costco UK<\/small>/);
    assert.doesNotMatch(card, /Member price|<time/);
    assert.ok(card.includes(`href="${costco.sellerUrl}"`));
  } finally {
    records.pop();
  }
});

test('a current Amazon UK price is visible once on listing and related cards', () => {
  const p = products.find((product) => product.set === '40815');
  for (const Card of [ProductCard, RelatedSetCard]) {
    const card = renderToStaticMarkup(React.createElement(Card, { p, asOf: '2026-12-24' }));
    const visible = card.split('<details')[0];
    assert.equal(card.match(/UK · Amazon UK/g)?.length, 1);
    assert.ok(visible.includes('UK · Amazon UK'));
    assert.ok(visible.includes('<strong>£10.00</strong>'));
    assert.ok(visible.includes('https://www.amazon.co.uk/dp/B0FHKYPTQB?tag=zoebrick-21'));
  }
});

test('sets whose Amazon UK main price is gone show no Amazon offer, even with a product code', () => {
  for (const set of ['21034', '72037', '75453']) {
    const p = products.find((product) => product.set === set);
    for (const Card of [ProductCard, RelatedSetCard]) {
      const card = renderToStaticMarkup(React.createElement(Card, { p, asOf: '2026-12-24' }));
      assert.doesNotMatch(card, /UK · Amazon UK/, set);
    }
  }
});

test('announced RRPs are linked references outside the cheapest-offer ranking', () => {
  const asOf = '2026-12-07';
  for (const [set, amount, launch, checked = '2026-11-21'] of [
    ['21375', 349.99, '27 November 2026'],
    ['40976', 26.99, '2027-01-01', '2026-12-20'],
    ['71888', 249.99, '2027-01-01', '2026-12-20'],
    ['11227', 17.99, 'January 2027'],
    ['11391', 219.99, '2027-01-01', '2026-12-20'],
    ['71054', 3.49, '1 January 2027', '2026-12-02'],
  ]) {
    const matches = products.filter((p) => p.set === set);
    assert.equal(matches.length, 1, set);
    const [p] = matches;
    const prices = productPrices(p, asOf);
    const official = prices.find((row) => row.sourceType === 'official-rrp');
    assert.equal(official.amount, amount);
    assert.equal(official.currency, 'GBP');
    assert.equal(official.marketId, 'UK');
    assert.equal(official.seller, 'LEGO UK');
    assert.equal(official.checkedDate, checked);
    assert.equal(official.announcedLaunch, launch);
    assert.equal(official.sellerUrl, 'https://www.lego.com/en-gb/');
    const winner = cheapestOffer(prices, testRates, asOf)?.offer;
    assert.equal(winner?.seller, set === '21375' ? 'HobbyDigi' : undefined);
    const card = renderToStaticMarkup(React.createElement(ProductCard, { p, asOf }));
    assert.ok(card.includes(`href="${official.sellerUrl}"`));
    assert.match(card, new RegExp(`<strong>£${amount}</strong>`));
    assert.doesNotMatch(card, /Launch |Checked 2026-11-21/);
    assert.doesNotMatch(card, /Official RRP/, set);
    if (set === '11391') assert.deepEqual(prices, [official]);
    if (set === '71054') {
      assert.deepEqual(prices, [official]);
      assert.equal(p.theme, 'Collectible Minifigures');
      assert.equal(p.status, 'Announced');
      assert.equal(p.pieces, null);
      assert.equal(p.image, '/product-images/71054-series-30.webp');
      assert.match(card, /<img[^>]+src="\/product-images\/71054-series-30\.webp\?v=20270101a"/);
      assert.match(card, /href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*><strong>£3\.49<\/strong><small>UK · LEGO UK<\/small><\/a>/);
      assert.doesNotMatch(card, /price-offer|\p{Script=Han}|\b9\s*(?:<[^>]*>\s*)*(?:pieces|minifigures|figures)/iu);
    }
  }
});

test('gift-with-purchase cards show conditions without recorded prices', () => {
  for (const [set, conditions] of [
    ['40888', 'purchase of 21375 Godzilla during the Black Friday 2026 shopping event'],
    ['40914', '£225, $250 or €250'],
    ['40918', '£155, $170 or €170'],
  ]) {
    const matches = products.filter((p) => p.set === set);
    assert.equal(matches.length, 1, set);
    const [p] = matches;
    assert.deepEqual(productPrices(p), []);
    assert.deepEqual(p.observations, []);
    for (const Card of [ProductCard, RelatedSetCard]) {
      const card = renderToStaticMarkup(React.createElement(Card, { p, image: {}, asOf: '2026-12-22' }));
      assert.doesNotMatch(card, /price-benchmark|price-offer|cheapest-badge|HK\$|Price unavailable/);
    }
    assert.ok(p.notes.includes(conditions));
  }
});

test('Current Smyths website prices appear in product comparisons and use the recorded category link', () => {
  for (const set of ['77261', '77255', '77239', '76934', '77260', '77262', '77256', '77263']) {
    const product = products.find((p) => p.set === set);
    assert.ok(product, set);
    assert.ok(productPrices(product).some(({ seller }) => seller === 'Smyths Toys'), set);
  }

  const p = products.find(({ set }) => set === '77239');
  const prices = productPrices(p);
  const smyths = prices.find(({ seller }) => seller === 'Smyths Toys');
  assert.equal(smyths.amount, 19.99);
  assert.equal(smyths.listAmount, undefined);
  assert.ok(smyths.checkedDate >= '2026-12-23');
  assert.equal(smyths.sellerUrl, 'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/c/SM060107');
  const ukRetailPrices = prices.filter(({ marketId, sourceType }) => marketId === 'UK' && sourceType === 'retailer-ask');
  assert.equal(cheapestOffer(ukRetailPrices, testRates, smyths.checkedDate)?.offer, smyths);

});

test('Smyths shelf checks without a readable RRP expire after day 30', () => {
  const rows = require('../data/prices.json').filter((row) =>
    row.seller === 'Smyths Toys' && row.checkedDate === '2026-11-21' && row.listAmount === undefined);
  assert.deepEqual(rows.map((row) => row.setNumber).sort(), ['42175', '43019', '76917']);
  for (const row of rows) {
    assert.equal(isCurrentOffer(row, '2026-12-21'), true);
    assert.equal(isCurrentOffer(row, '2026-12-22'), false);
  }
});

test('the second Smyths shelf-price batch records the exact amounts and readable label references', () => {
  const observations = require('../data/prices.json');
  for (const [set, amount, listAmount] of [
    ['77251', 16.99, 22.99],
    ['77258', 16.99, 22.99],
    ['77243', 14.99, 22.99],
    ['77245', 17.99, 22.99],
    ['77250', 14.99, 22.99],
    ['76924', 29.99, 44.99],
    ['77264', 33.99, 44.99],
    ['76917', 18.99],
    ['42238', 35.99, 44.99],
    ['42228', 143.99, 199.99],
    ['42240', 132.99, 199.99],
    ['42175', 139.99],
    ['21061', 139.99, 199.99],
    ['21067', 219.99, 269.99],
    ['21066', 97.99, 129.99],
    ['21064', 48.99, 69.99],
    ['43024', 63.99, 79.99],
    ['43023', 67.99, 79.99],
    ['43017', 61.99, 79.99],
    ['11507', 29.99, 39.99],
    ['43028', 19.99, 24.99],
    ['43019', 69.99],
  ]) {
    const matches = observations.filter(
      (row) => row.setNumber === set && row.marketId === 'UK'
        && row.seller === 'Smyths Toys' && row.checkedDate === '2026-11-21',
    );
    assert.equal(matches.length, 1, set);
    const [row] = matches;
    assert.equal(row.amount, amount, set);
    assert.equal(Object.hasOwn(row, 'listAmount'), listAmount !== undefined, set);
    assert.equal(row.listAmount, listAmount, set);
  }
});


test('the undated 10214 HobbyDigi row is retained but excluded from current offers and history', () => {
  const records = require('../data/prices.json').filter((row) => row.setNumber === '10214');
  const undated = records.find((row) => row.seller === 'HobbyDigi' && row.checkedDate === '');
  assert.equal(undated.dateUnverified, true);
  const { pricesForSet, latestPricesForSet } = load('lib/price-data.ts');
  const { trendChartForSet } = load('lib/price-trend.ts');
  const invalid = { ...undated, dateUnverified: false, checkedDate: '2026-11-31' };
  const flagged = { ...undated, checkedDate: '2026-11-22' };
  const product = products.find((row) => row.set === '10214');
  const hobbyDigiDates = (rows) => rows.filter((row) => row.seller === 'HobbyDigi').map((row) => row.checkedDate);
  const expected = hobbyDigiDates(records.filter((row) => row !== undated));
  assert.ok(expected.includes('2026-11-11'));

  // A later daily check that finds the same price adds its own date.
  const [, confirmed] = require('../data/price-checks.json').HobbyDigi['10214'];
  const withCheck = [...new Set([...expected, confirmed])];
  assert.deepEqual(hobbyDigiDates(pricesForSet('10214')), withCheck);
  assert.deepEqual(hobbyDigiDates(latestPricesForSet('10214', [invalid, flagged])), withCheck.slice(-1));
  assert.deepEqual(hobbyDigiDates(productPrices({ ...product, observations: [...records, invalid, flagged] })), expected.slice(-1));
  const trend = trendChartForSet([...records, invalid, flagged], '10214', testRates);
  assert.deepEqual(hobbyDigiDates(trend.points), expected);
});

test('the React homepage and changelog use a ZoeBrick home logo link', () => {
  const { default: Changelog } = load('app/changelog/page.tsx');
  const { version } = require('../package.json');
  for (const page of [
    React.createElement(Catalogue, { initial: catalogueBootstrap(), version }),
    React.createElement(Changelog),
  ]) {
    const markup = renderToStaticMarkup(page);
    assert.match(markup, /<header\b[^>]*><a class="cat-brand" href="\/" aria-label="ZoeBrick home"><img src="\/zoebrick-logo\.png\?v=[a-z0-9]+"[^>]*alt="ZoeBrick"[^>]*\/><\/a>/);
  }
});

test('homepage and changelog render the simplified footer with the cookie settings control', () => {
  const { default: Changelog } = load('app/changelog/page.tsx');
  const { version } = require('../package.json');
  const pages = [
    React.createElement(Catalogue, { initial: catalogueBootstrap(), version }),
    React.createElement(Changelog),
  ];
  for (const page of pages) {
    const footer = renderToStaticMarkup(page).match(/<footer\b[^]*?<\/footer>/)?.[0];
    assert.equal(footer, [
      `<footer data-site-version="${version}"><div class="shell footer-layout">`,
      '<b class="footer-brand">ZoeBrick</b><div class="footer-links">',
      '<a class="cookie-footer-link" href="/deals/">UK deals</a>',
      '<a class="cookie-footer-link" href="/new-releases/">New releases</a>',
      '<a class="cookie-footer-link" href="/retiring-soon/">Retiring soon</a>',
      '<a class="cookie-footer-link" href="/compare-prices/">UK, HK and Taiwan prices</a>',
      '<a class="cookie-footer-link" href="/about/">About us</a>',
      '<a class="cookie-footer-link" href="/privacy/">Privacy</a>',
      '<a class="cookie-footer-link" href="/contact/">Contact</a>',
      '<a class="cookie-footer-link" href="/affiliate-disclosure/">Affiliate disclosure</a>',
      '<button class="cookie-footer-link" type="button" data-cookie-settings="" aria-controls="cookie-banner">Cookie settings</button>',
      '</div><p class="footer-copy">Prices on ZoeBrick are a guide and can change at any time. The price the shop charges when you buy is the final price. Not affiliated with the LEGO Group. As an Amazon Associate I earn from qualifying purchases. ZoeBrick may also earn a commission from qualifying purchases through The Entertainer’s Awin links at the same price.</p></div></footer>',
    ].join(''));
  }
});

test('Carousell card and related price links use the recorded listing or approved profile', () => {
  const base = products.find(({ set }) => set === '10371');
  const brickDeal = 'BrickDeal (Carousell)';
  const toysdotcom = 'toysdotcom (Carousell)';
  const profile = 'https://www.carousell.com.hk/u/brickdeal_ins145_ins146/';
  const toysProfile = 'https://www.carousell.com.hk/u/toysdotcom/';
  const listing = productPrices(base).find(({ seller }) => seller === brickDeal).sellerUrl;
  for (const [seller, sellerUrl, source, expected] of [
    [brickDeal, listing, profile, listing],
    [brickDeal, '', listing, listing],
    [brickDeal, 'not a link', 'Price from screenshot', profile],
    [brickDeal, '', toysProfile, profile],
    [toysdotcom, toysProfile, toysProfile, toysProfile],
    ['Brick Empire (Carousell)', '', 'Hermes HK price CSV', 'https://www.carousell.com.hk/u/brick-empire/'],
  ]) {
    const p = {
      ...base, set: 'carousell-link-fixture', rrp: null, price: null, offers: [],
      observations: [{
        setNumber: 'carousell-link-fixture', seller, sellerUrl, source, marketId: 'HK', currency: 'HKD',
        checkedDate: ratedDate, sourceType: 'marketplace-ask', amount: 120,
      }],
    };
    for (const Card of [ProductCard, RelatedSetCard]) {
      const markup = renderToStaticMarkup(React.createElement(Card, { p, image: {} }));
      assert.ok(markup.match(/<a\b[^>]*>[^]*?<\/a>/g)?.some((link) =>
        link.includes(`href="${expected}"`) && link.includes('target="_blank" rel="nofollow noopener"') &&
        link.includes(`<small>HK · ${seller}</small>`)), seller);
    }
  }
});
