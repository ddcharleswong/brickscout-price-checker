import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { catalogueQueryMatcher } from '../lib/catalogue-search.mjs';

const [
  bootstrap, card, filters, offers, dates, deals, shop,
] = await Promise.all([
  'app/catalogue-bootstrap.ts', 'components/product-card.tsx', 'lib/shop-filter.ts',
  'lib/catalogue-price-observations.ts', 'lib/display-date.ts', 'lib/best-deals.ts', 'lib/shop-best-buys.ts',
].map(loadCatalogueData));
const legacy = bootstrap.fullCatalogue();
const full = legacy.products;
const compact = JSON.parse(JSON.stringify(bootstrap.catalogueIndex())).products;
const day = dates.displayBuildDate;
const ids = (products) => products.map(({ set }) => set);
const normalizedRows = (product) => dates.currentPriceRows(offers.productPrices(product, day), day)
  .map(({ seller, sellerUrl, marketId, currency, amount, checkedDate, availability, condition, sourceType,
    announcedLaunch, listAmount, offerEnds, endedOn }) => ({
    seller, sellerUrl, marketId, currency, amount, checkedDate, availability, condition, sourceType,
    announcedLaunch, listAmount, offerEnds, endedOn,
  }));

test('the compact index preserves every exact set and searchable field', () => {
  assert.equal(full.length, 1806);
  assert.deepEqual(ids(compact), ids(full));
  for (const [index, product] of full.entries()) {
    const p = compact[index];
    assert.deepEqual([p.set, p.name, p.theme, p.image, p.release, p.month, p.pieces, p.status, p.quality, p.official],
      [product.set, product.name, product.theme, product.image, product.release, product.month, product.pieces,
        product.status, product.quality, product.official], product.set);
    assert.ok(catalogueQueryMatcher(product.set)(p));
    assert.ok(!('observations' in p) && !('officialHistory' in p));
  }
  for (const query of ['10214', 'lego tower bridge', 'mona lisa', 'Star Wars', 'Pokemon', '11390', 'not a set', '']) {
    const matcher = catalogueQueryMatcher(query);
    assert.deepEqual(ids(compact.filter(matcher)), ids(full.filter(matcher)), query);
  }
  const old = JSON.stringify(legacy);
  const next = JSON.stringify({ products: compact });
  assert.ok(Buffer.byteLength(next) < Buffer.byteLength(old) * 0.45, 'substantially smaller raw payload');
  assert.ok(gzipSync(next).length < gzipSync(old).length * 0.6, 'substantially smaller compressed payload');
});

test('all listing cards, current offers, ranking values and discount values match the full source', () => {
  for (const [index, product] of full.entries()) {
    const p = compact[index];
    const key = product.set;
    assert.deepEqual(normalizedRows(p), normalizedRows(product), key + ' current offers');
    assert.equal(card.cardPriceSortValue(p), card.cardPriceSortValue(product), key + ' price rank');
    assert.equal(card.cardDiscount(p), card.cardDiscount(product), key + ' card discount');
    assert.equal(deals.ukDiscount(p, day), deals.ukDiscount(product, day), key + ' UK discount');
    assert.deepEqual(card.cardShopPrices(p), card.cardShopPrices(product), key + ' shop rows');
    const render = (candidate) => renderToStaticMarkup(React.createElement(card.ProductCard, {
      p: candidate, watched: false, onWatch() {},
    }));
    assert.equal(render(p), render(product), key + ' full listing/Watchlist card');
  }
});

test('price and shop filters, shop counts and best buys agree for all products and shops', () => {
  const groups = filters.deriveShopGroups(full);
  assert.deepEqual(filters.deriveShopGroups(compact), groups);
  const rangeLabels = filters.priceRanges.map(({ label }) => label);
  for (const { shops } of groups) for (const { id } of shops) {
    for (const range of [[], ...rangeLabels.map((label) => [label])]) {
      const matching = (products) => ids(products.filter((p) => filters.matchesShopFilter(p, [id], range)));
      assert.deepEqual(matching(compact), matching(full), id + ' ' + range.join());
    }
    const bestBuys = (products, today) => shop.shopBestBuys(products, id, day, today)
      .map(({ product, ...buy }) => [product.set, buy]);
    assert.deepEqual(bestBuys(compact, day), bestBuys(full, day), id + ' best buys');
    const later = new Date(Date.parse(day) + 7 * 86_400_000).toISOString().slice(0, 10);
    assert.deepEqual(bestBuys(compact, later), bestBuys(full, later), id + ' expiry');
  }
  assert.deepEqual(filters.countPriceRanges(compact), filters.countPriceRanges(full));
});

test('the retirement index retains the original dates, counts and exact membership without duplicate product records', () => {
  const index = bootstrap.retirementIndex();
  for (const key of ['uniqueSetCount', 'sourceUrl', 'fetchedAt']) assert.deepEqual(index[key], legacy.bricksetRetiring[key]);
  for (const group of ['retiringSoon', 'alreadyRetired']) {
    assert.deepEqual(index[group], legacy.bricksetRetiring[group].map(({ product, ...data }) => ({ set: product.set, ...data })));
    assert.ok(index[group].every(({ set }) => compact.some((p) => p.set === set)));
  }
  assert.ok(compact.some(({ set }) => set === '10214'));
  assert.ok(index.alreadyRetired.some(({ set }) => set === '10214'));
  assert.ok(!index.retiringSoon.some(({ set }) => set === '10214'));
  assert.ok(gzipSync(JSON.stringify(index)).length < 25_000);
});

test('homepage preview is bounded, with smaller phone card limits; the complete listings stay intact', () => {
  const initial = bootstrap.catalogueBootstrap(day);
  assert.deepEqual(ids(initial.products), ids(compact.slice(0, 24)));
  assert.equal(initial.total, compact.length);
  assert.equal(initial.releaseCount, bootstrap.homepageReleases(day).length);
  assert.deepEqual(ids(initial.releases), ids(bootstrap.homepageReleases(day).slice(0, 12)));
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /@media \(max-width: 760px\) \{\s*#new-release-cards > \.product-card:nth-child\(n \+ 7\),\s*\.catalogue-preview > \.product-card:nth-child\(n \+ 13\) \{ display: none; \}/);
  const source = readFileSync('app/catalogue.tsx', 'utf8');
  assert.match(source, /needsFull \? 60 : cataloguePreviewSize/);
  assert.match(source, /See all new releases/);
  assert.match(source, /Show all \{visibleCount \?\? visible.length\} results/);
});
