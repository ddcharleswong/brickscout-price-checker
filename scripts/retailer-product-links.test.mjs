import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadCatalogueData } from './catalogue-assets.mjs';
import verified from '../data/verified-product-links.json' with { type: 'json' };
import checks from '../data/price-checks.json' with { type: 'json' };
import observations from '../data/prices.json' with { type: 'json' };

const { retailerPriceUrl, retailerLinkGuide, retailerPriceRows } = await loadCatalogueData('lib/retailer-price-url.ts');
const generic = 'https://www.argos.co.uk/browse/toys/lego/c:30379/';
const batch = verified.Argos;
const set = batch.links['76320'] ? '76320' : Object.keys(batch.links)[0];
const direct = batch.links[set].url;
const row = { setNumber: set, marketId: 'UK', seller: 'Argos', sellerUrl: generic, amount: batch.links[set].amount,
  currency: 'GBP', checkedDate: batch.checkedDate, source: 'Hermes UK price CSV', sourceType: 'hermes-uk' };
const shiftedDate = (days) => new Date(Date.parse(batch.checkedDate) + days * 86_400_000).toISOString().slice(0, 10);

test('verified Argos links have exact set titles, same recorded full prices and actual category evidence', () => {
  const batch = verified.Argos;
  assert.equal(batch.marketId, 'UK');
  assert.equal(batch.currency, 'GBP');
  assert.match(batch.checkedDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Object.keys(batch.links).length > 0);
  if (batch.checkedDate === '2026-12-27') assert.equal(Object.keys(batch.links).length, 756);
  const urls = new Set();
  for (const [set, info] of Object.entries(batch.links)) {
    assert.match(info.url, /^https:\/\/www\.argos\.co\.uk\/product\/\d+$/);
    assert.match(info.sourceUrl, /^https:\/\/www\.argos\.co\.uk\/browse\/toys\/lego\/c:30379\/(?:opt\/page:\d+\/)?$/);
    assert.match(info.title.trim(), new RegExp('(?<!\\d)' + set + '$'));
    // A later price file may no longer contain the original unchanged check.
    const check = checks.Argos[set];
    if (check?.[1] === batch.checkedDate) assert.equal(info.amount, check[0]);
    else assert.ok(observations.some((row) => row.setNumber === set && row.seller === 'Argos' &&
      row.checkedDate <= batch.checkedDate && row.amount === info.amount), set);
    assert.ok(!urls.has(info.url), `Duplicate product identity ${info.url}`);
    urls.add(info.url);
  }
});

test('the destination changes only for the matched seller, date, currency, amount and generic link', () => {
  assert.equal(retailerPriceUrl(row), direct);
  assert.deepEqual(retailerPriceRows([row]), [{ ...row, sellerUrl: direct }]);
  assert.equal(retailerPriceUrl({ ...row, checkedDate: shiftedDate(-1) }), generic);
  assert.equal(retailerPriceUrl({ ...row, checkedDate: shiftedDate(31) }), generic);
  assert.equal(retailerPriceUrl({ ...row, amount: row.amount + 0.01 }), generic);
  assert.equal(retailerPriceUrl({ ...row, currency: 'HKD' }), generic);
  assert.equal(retailerPriceUrl({ ...row, marketId: 'HK' }), generic);
  assert.equal(retailerPriceUrl({ ...row, endedOn: batch.checkedDate }), generic);
  const recorded = 'https://www.argos.co.uk/product/1000000';
  assert.equal(retailerPriceUrl({ ...row, sellerUrl: recorded }), recorded);
  const profile = 'https://www.carousell.com.hk/u/brickdeal_ins145_ins146/';
  assert.equal(retailerPriceUrl({ ...row, seller: 'BrickDeal (Carousell)', sellerUrl: profile }), profile);
  assert.equal(retailerLinkGuide('BrickDeal (Carousell)', profile, '76320'), 'Seller profile · Search for LEGO 76320');
  assert.equal(retailerLinkGuide('BrickDeal (Carousell)', 'https://www.carousell.com.hk/p/listing-123/', '76320'), undefined);
  assert.equal(retailerLinkGuide('Argos', generic, '76320'), 'Shop catalogue · Search for LEGO 76320');
  assert.equal(retailerLinkGuide('Argos', direct, '76320'), undefined);
  assert.equal(retailerLinkGuide('Smyths Toys', 'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/c/SM060107', '76320'), 'Shop catalogue · Search for LEGO 76320');
});

test('current catalogue still shows 76320 at £18 Argos, now linked directly; generic seller links receive a cue', async () => {
  if (batch.checkedDate !== '2026-12-27') return;
  const { products, serializeProduct } = await loadCatalogueData();
  const { productPrices } = await loadCatalogueData('lib/catalogue-price-observations.ts');
  const { ProductCard } = await loadCatalogueData('components/product-card.tsx');
  const product = serializeProduct(products.find(({ set }) => set === '76320'));
  // Each daily file moves the check date on; the link must follow it.
  const asOf = checks.Argos['76320'][1];
  const prices = productPrices(product, asOf);
  const argos = prices.find(({ seller }) => seller === 'Argos');
  assert.equal(argos.amount, 18);
  assert.equal(argos.currency, 'GBP');
  assert.equal(argos.sellerUrl, direct);
  assert.equal(argos.source, 'Hermes UK price CSV');
  const card = renderToStaticMarkup(createElement(ProductCard, { p: product, image: {}, asOf }));
  assert.ok(card.includes(`href="${direct}"`));
  assert.ok(card.includes('£18.00'));
  assert.doesNotMatch(card, /Shop catalogue · Search for LEGO 76320[^>]*>[^<]*Argos/);
  const fallbackProduct = serializeProduct(products.find(({ set }) => set === '75457'));
  const fallbackCard = renderToStaticMarkup(createElement(ProductCard, { p: fallbackProduct, image: {}, asOf }));
  assert.match(fallbackCard, /title="Seller profile · Search for LEGO 75457"/);
  assert.match(readFileSync('scripts/build-static-pages.mjs', 'utf8'), /class="price-link-guide"/);
});
