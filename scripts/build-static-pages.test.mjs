import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { buildStaticPages } from './build-static-pages.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';

const outDir = mkdtempSync(join(tmpdir(), 'zoebrick-pages-'));
const snapshot = (name) => gunzipSync(readFileSync('scripts/hostinger-fallback/' + name + '.gz')).toString('utf8');
const [{ catalogueBootstrap, fullCatalogue }, { categoryHref, categorySlug, matchesCategory }, { productPrices }] =
  await Promise.all([
    'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts',
  ].map(loadCatalogueData));
const { products } = fullCatalogue();
const { themes } = catalogueBootstrap();
const site = getSiteUrl();
const compareText = (a, b) => a.localeCompare(b);
const pageFile = (path) => join(outDir, path, 'index.html');
const document = (path) => readFileSync(pageFile(path), 'utf8');
const listedSets = (html) => [...html.matchAll(/class="static-card-link" href="\/set\/(\d+)\//g)].map(([, set]) => set);
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));

before(async () => {
  const css = join(outDir, '_next/static/css');
  mkdirSync(css, { recursive: true });
  writeFileSync(join(css, 'index.fixture.css'), '');
  symlinkSync(resolve('public/product-images'), join(outDir, 'product-images'), 'dir');
  await buildStaticPages(outDir);
});

after(() => rmSync(outDir, { recursive: true, force: true }));

test('home snapshot links all unique tiles to live category paths or the catalogue anchor', () => {
  const home = snapshot('index.html');
  const tiles = home.match(/<div class="category-grid">([\s\S]*?)<\/div>/)[1];
  const links = [...tiles.matchAll(/<a href="([^"]+)"/g)].map(([, href]) => href);
  assert.equal(new Set(themes.map(categorySlug)).size, themes.length);
  assert.deepEqual(links, themes.map(categoryHref));
  for (const href of links) {
    if (href === '/#catalogue') assert.match(home, /id="catalogue"/);
    else assert.ok(existsSync(pageFile(href)), href);
  }
});

test('category pages contain exactly the expected sets across 48-card pages, including F1', () => {
  for (const theme of themes.filter((entry) => categoryHref(entry) !== '/#catalogue')) {
    const path = categoryHref(theme);
    const expected = products.filter((product) => matchesCategory(product, theme)).map(({ set }) => set);
    const displayed = [];
    const pages = Math.max(1, Math.ceil(expected.length / 48));
    for (let number = 1; number <= pages; number++) {
      const html = document(number === 1 ? path : path + 'page/' + number + '/');
      const cards = listedSets(html);
      assert.ok(cards.length <= 48, theme);
      displayed.push(...cards);
    }
    assert.deepEqual(displayed, expected, theme);
  }
});

test('each exact set number has one generated page', () => {
  const numbers = products.map(({ set }) => set);
  assert.equal(new Set(numbers).size, numbers.length);
  assert.deepEqual(readdirSync(join(outDir, 'set')).sort(compareText), numbers.sort(compareText));
  for (const set of numbers) {
    assert.deepEqual(readdirSync(join(outDir, 'set', set)), ['index.html']);
  }
});

test('sitemap lists exactly the indexable routes, with trailing-slash canonicals', () => {
  const htmlFiles = ['set', 'category'].flatMap((dir) =>
    readdirSync(join(outDir, dir), { recursive: true })
      .filter((file) => file.endsWith('index.html'))
      .map((file) => '/' + dir + '/' + file.replace(/index\.html$/, '')),
  );
  const urls = [...readFileSync(join(outDir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => url);
  const expected = ['/', '/changelog/', ...htmlFiles].map((path) => new URL(path, site).href);
  assert.deepEqual(urls.sort(compareText), expected.sort(compareText));
  for (const path of htmlFiles) {
    assert.ok(document(path).includes('<link rel="canonical" href="' + new URL(path, site).href + '">'), path);
  }
  assert.match(readFileSync(join(outDir, '/404.html'), 'utf8'), /name="robots" content="noindex"/);
});

test('category and set JSON-LD parses and set offers match dated source rows', () => {
  const [category] = jsonLd(document(categoryHref('F1')));
  assert.equal(category['@type'], 'BreadcrumbList');
  assert.equal(category.itemListElement.at(-1).item, new URL(categoryHref('F1'), site).href);
  for (const set of ['11390', '10214', '21375']) {
    const product = products.find((entry) => entry.set === set);
    const html = document('/set/' + set + '/');
    const [breadcrumbs, structured] = jsonLd(html);
    assert.equal(breadcrumbs.itemListElement[1].item, new URL(categoryHref(product.theme), site).href);
    assert.equal(structured['@type'], 'Product');
    assert.equal(structured.sku, set);
    assert.equal(structured.mpn, set);
    assert.equal(structured.name, product.name);
    const offers = productPrices(product);
    assert.deepEqual(structured.offers ?? [], offers.map(({ amount, currency, sellerUrl }) => ({
      '@type': 'Offer', price: amount, priceCurrency: currency, url: sellerUrl,
    })));
    assert.deepEqual(
      [...html.matchAll(/Checked <time datetime="([^"]+)"/g)].map(([, date]) => date).sort(compareText),
      offers.map(({ checkedDate }) => checkedDate).sort(compareText),
    );
  }
});

test('HTML avoids prototype wording and generated pages require no executable scripts', () => {
  const files = readdirSync(outDir, { recursive: true }).filter((file) => file.endsWith('.html'));
  for (const file of files) {
    const html = readFileSync(join(outDir, file), 'utf8');
    assert.doesNotMatch(html, /prototype/i, file);
    assert.doesNotMatch(html, /<script(?! type="application\/ld\+json")/i, file);
  }
  for (const name of ['index.html', 'changelog.html']) {
    assert.doesNotMatch(snapshot(name), /prototype/i, name);
  }
});

test('set detail charts keep unchanged prices and label the dated endpoints', () => {
  const html = document('/set/42228/');
  const bidBuyChart = html.match(/<figcaption>BidBuy4U · TW<\/figcaption>([\s\S]*?)<\/figure>/)?.[1];
  assert.ok(bidBuyChart);
  assert.match(bidBuyChart, /No change/);
  assert.match(bidBuyChart, /<polyline /);
  assert.deepEqual(
    [...bidBuyChart.matchAll(/<time datetime="([^"]+)"/g)].map(([, date]) => date),
    ['2026-11-11', '2026-11-21'],
  );
});
