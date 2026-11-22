import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { buildStaticPages } from './build-static-pages.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { analyticsSnippet, measurementId } from '../lib/analytics-snippet.mjs';
import { matchesCategoryQuery } from '../lib/category-search.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';

const outDir = mkdtempSync(join(tmpdir(), 'zoebrick-pages-'));
const snapshot = (name) => gunzipSync(readFileSync('scripts/hostinger-fallback/' + name + '.gz')).toString('utf8');
const [{ catalogueBootstrap, fullCatalogue }, { categoryHref, categoryLabel, categorySlug, matchesCategory }, { productPrices }] =
  await Promise.all([
    'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts',
  ].map(loadCatalogueData));
const { products } = fullCatalogue();
const { themes, categoryCounts, novemberProducts } = catalogueBootstrap();
const site = getSiteUrl();
const compareText = (a, b) => a.localeCompare(b);
const pageFile = (path) => join(outDir, path, 'index.html');
const document = (path) => readFileSync(pageFile(path), 'utf8');
const listedSets = (html) => [...html.matchAll(/class="card-details-link" href="\/set\/(\d+)\//g)].map(([, set]) => set);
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

test('home snapshot links the popular category tiles in order and links to the full directory', () => {
  const home = snapshot('index.html');
  const tiles = home.match(/<div class="category-grid category-grid-default" id="home-category-results">([\s\S]*?)<\/div>/)[1];
  const links = [...tiles.matchAll(/<a href="([^"]+)"/g)].map(([, href]) => href);
  assert.equal(new Set(themes.map(categorySlug)).size, themes.length);
  const popular = ['All themes', ...themes.filter((theme) => theme !== 'All themes')
    .sort((a, b) => categoryCounts[b] - categoryCounts[a] ||
      categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB'))
    .slice(0, 6)];
  assert.deepEqual([...tiles.matchAll(/<span>([^<]+)<\/span>/g)].map(([, label]) => label), popular.map(categoryLabel));
  assert.deepEqual(links, popular.map(categoryHref));
  assert.deepEqual([...tiles.matchAll(/<b>(\d+)<\/b>/g)].map(([, count]) => Number(count)),
    popular.map((theme) => categoryCounts[theme]));
  assert.match(home, /<a class="all-categories-link" href="\/categories\/">All categories \((?:<!-- -->)?[0-9]+(?:<!-- -->)?\)<\/a>/);
  assert.ok(home.replaceAll('<!-- -->', '').includes(`All categories (${themes.length})</a>`));
  assert.match(home, /<label for="home-category-query">Search categories<\/label>/);
  assert.match(home, /<input[^>]+type="search"[^>]+id="home-category-query"|<input[^>]+id="home-category-query"[^>]+type="search"/);
  for (const href of links) {
    if (href === '/#catalogue') assert.match(home, /id="catalogue"/);
    else assert.ok(existsSync(pageFile(href)), href);
  }
});

test('the static category directory lists exact links and counts, All sets first and then A–Z', () => {
  const html = document('/categories/');
  const entries = [...html.matchAll(/<li data-category-terms="([^"]+)"><a href="([^"]+)"><span>([^<]+)<\/span><b>(\d+)<\/b><\/a><\/li>/g)];
  const ordered = ['All themes', ...themes.filter((theme) => theme !== 'All themes')
    .sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB'))];
  assert.deepEqual(entries.map(([, , href, , count]) => [href, Number(count)]),
    ordered.map((theme) => [categoryHref(theme), categoryCounts[theme]]));
  assert.equal(entries[0][3], 'All sets');
  assert.match(html, /<label for="directory-category-query">Search categories<\/label>/);
  for (const [query, label] of [['lego star wars', 'Star Wars'], ['formula 1', 'F1']]) {
    assert.equal(entries.find(([, terms]) => matchesCategoryQuery(terms.split(' '), query))?.[3], label);
  }
  assert.ok(existsSync(join(outDir, 'category-search.js')));
});

function productCards(html) {
  return [...html.matchAll(/<article class="product-card">[\s\S]*?<\/article>/g)].map(([card]) => card);
}

function assertSharedCard(card) {
  for (const name of ['product-media', 'product-art', 'quality', 'product-content', 'set-meta',
    'card-title', 'specs', 'price-block', 'card-actions']) {
    assert.match(card, new RegExp(`class="${name}(?: |")`), name);
  }
  assert.doesNotMatch(card, /class="(?:card-status|offer-detail)"/);
  const prices = card.replaceAll('<!-- -->', '').split('class="price-block"')[1].split('class="card-actions"')[0];
  assert.doesNotMatch(prices.replace(/<[^>]+>/g, ' '), /Checked \d|check date not recorded|Coming Soon|Pre-order|Sold out|Add to Bag|Asking price|not a completed sale|(?:below|above) LEGO|Official price reference|Retailer price recorded|Condition:|Launch \d/i);
  for (const [, row] of prices.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    assert.match(row, /^(?:<strong>[^<]+<\/strong><small>[^<]+<\/small>|<span>[^<]+<\/span><strong>[^<]+<\/strong>)$/);
  }
}

test('static category and related sets use the same product cards with detail links', () => {
  for (const html of [document(categoryHref('F1')), document('/set/42228/')]) {
    const cards = productCards(html);
    assert.ok(cards.length > 0);
    assert.ok(cards.some((card) => /class="price-benchmark">.*<strong>/.test(card)));
    for (const card of cards) {
      assertSharedCard(card);
      assert.match(card, /<a class="card-details-link" href="\/set\/\d+\/">Details<\/a>/);
    }
  }
});

test('home snapshot uses full product cards in New releases and the main catalogue', () => {
  const home = snapshot('index.html');
  const releases = home.match(/<section class="new-releases shell"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(releases);
  assert.match(releases, /NOVEMBER 2026/);
  assert.match(releases, /<h2[^>]*>New releases<\/h2>/);
  assert.match(releases, /<div class="product-grid">/);
  const releaseCards = productCards(releases);
  assert.equal(releaseCards.length, novemberProducts.length);
  assert.ok(releaseCards.length > 0);
  const catalogue = home.split('id="catalogue"')[1];
  const catalogueCards = productCards(catalogue);
  assert.ok(catalogueCards.length > 0);
  for (const card of [...releaseCards, ...catalogueCards]) assertSharedCard(card);
  assert.doesNotMatch(home, /october-mini/);
});

test('home snapshot describes general LEGO price comparison', () => {
  const home = snapshot('index.html').replaceAll('<!-- -->', '');
  assert.match(home, /<title>ZoeBrick — LEGO Price Comparison<\/title>/);
  assert.match(home, /<h1>Compare LEGO set prices,<br\/?><em>with the evidence attached\.<\/em><\/h1>/);
  assert.match(home, /Compare prices across \d+ tracked LEGO sets\./);
  assert.match(home, /<nav id="header-nav"[^>]*><button[^>]*>All sets<\/button>/);
  assert.match(home, /<h2>All LEGO sets<\/h2>/);
  assert.match(jsonLd(home)[0].description, /^Compare prices for LEGO sets on ZoeBrick/);
  assert.doesNotMatch(home, /New LEGO Product Intelligence|>New products<|261 researched sets/);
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
  const categoryRoutes = themes.flatMap((theme) => {
    const path = categoryHref(theme);
    if (path === '/#catalogue') return [];
    const count = products.filter((product) => matchesCategory(product, theme)).length;
    const pages = Math.max(1, Math.ceil(count / 48));
    return Array.from({ length: pages }, (_, index) =>
      index === 0 ? path : path + 'page/' + (index + 1) + '/',
    );
  });
  const generatedRoutes = ['/privacy/', '/categories/', ...categoryRoutes, ...products.map(({ set }) => '/set/' + set + '/')];
  const urls = [...readFileSync(join(outDir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => url);
  const expected = ['/', '/changelog/', ...generatedRoutes].map((path) => new URL(path, site).href);
  assert.deepEqual(urls.sort(compareText), expected.sort(compareText));
  for (const path of generatedRoutes) {
    assert.ok(document(path).includes('<link rel="canonical" href="' + new URL(path, site).href + '">'), path);
  }
  assert.match(readFileSync(join(outDir, '/404.html'), 'utf8'), /name="robots" content="noindex"/);
});

test('category and set JSON-LD parses and set offers match dated source rows', () => {
  const [category] = jsonLd(document(categoryHref('F1')));
  assert.equal(category['@type'], 'BreadcrumbList');
  assert.equal(category.itemListElement.at(-1).item, new URL(categoryHref('F1'), site).href);
  for (const set of ['11390', '10214', '21375', '10280', '77059', '43103']) {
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

test('static set price rows keep their recorded offer details', () => {
  const fixtures = [
    ['10371', 'LEGO UK', ['Official RRP', 'Coming Soon']],
    ['10371', 'BrickDeal (Carousell)', ['Marketplace asking price', 'Asking price · not a completed sale', 'Condition: Brand new']],
    ['21067', 'LEGO Authorized Store Taiwan (LCSTW)', ['Official store', 'Sold out on the exact product page']],
    ['77239', 'Smyths Toys', ['Retailer asking price', 'In-store shelf label only', 'below LEGO']],
    ['21375', 'LEGO UK', ['Official RRP', 'Launch 27 November 2026']],
  ];
  for (const [set, seller, details] of fixtures) {
    const price = productPrices(products.find((entry) => entry.set === set)).find((offer) => offer.seller === seller);
    assert.ok(price, seller);
    const prices = document('/set/' + set + '/').split('<h2>Prices by market</h2>')[1].split('</section>')[0];
    const row = [...prices.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, content]) => content)
      .find((content) => content.includes(`>${seller}</a>`));
    assert.ok(row, seller);
    assert.ok(row.includes(`Checked <time datetime="${price.checkedDate}">${price.checkedDate}</time>`));
    for (const detail of details) assert.ok(row.includes(detail), `${seller} · ${detail}`);
    if (price.condition) assert.ok(row.includes(`Condition: ${price.condition}`));
  }
  const gift = document('/set/40888/');
  assert.match(gift, /Gift with purchase/);
  assert.match(gift, /purchase of 21375 Godzilla during the Black Friday 2026 shopping event/);
});

function assertConsentSnippet(html, file) {
  assert.equal(html.split(analyticsSnippet).length - 1, 1, file);
  assert.equal(measurementId, 'G-078VN7XRL3');
  assert.equal(html.split(measurementId).length - 1, 1, file);
  const configIndex = html.search(/gtag\(['"]config['"]/);
  assert.ok(configIndex > 0, file);
  const beforeConfig = html.slice(0, configIndex);
  assert.match(beforeConfig, /gtag\('consent', 'default', \{\s*analytics_storage: 'denied',\s*ad_storage: 'denied',\s*ad_user_data: 'denied',\s*ad_personalization: 'denied'\s*\}\)/, file);
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer, file);
  assert.match(footer, /href="\/privacy\/">Privacy<\/a>/, file);
  assert.match(footer, /<button[^>]*data-cookie-settings[^>]*>Cookie settings<\/button>/, file);
}

test('generated HTML uses only the shared consent script, JSON-LD and the directory search enhancement', () => {
  const files = readdirSync(outDir, { recursive: true }).filter((file) => file.endsWith('.html'));
  for (const file of files) {
    const html = readFileSync(join(outDir, file), 'utf8');
    assert.doesNotMatch(html, /prototype/i, file);
    assertConsentSnippet(html, file);
    let remaining = html.replace(analyticsSnippet, '');
    if (file === 'categories/index.html') {
      const enhancement = /<script type="module">\nimport \{ initializeCategorySearch \} from '\/category-search\.js\?v=[a-z0-9]+';\ninitializeCategorySearch\(document\.getElementById\('directory-category-search'\)\);\n<\/script>/;
      assert.match(remaining, enhancement);
      remaining = remaining.replace(enhancement, '');
    }
    assert.doesNotMatch(remaining, /<script(?! type="application\/ld\+json")/i, file);
  }
});

test('homepage and changelog snapshots include v2.2.0 and the shared consent controls', () => {
  for (const name of ['index.html', 'changelog.html']) {
    const html = snapshot(name);
    assertConsentSnippet(html, name);
    assert.match(html, /class="site-version">v(?:<!-- -->)?2\.2\.0<\/small>/, name);
    assert.doesNotMatch(html, /prototype|261(?:<!-- -->)? researched sets/i, name);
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
