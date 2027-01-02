import { isReleased, recordedRelease, releaseMonthHeading } from '../lib/monthly-releases.mjs';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { buildStaticPages } from './build-static-pages.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { analyticsSnippet, measurementId } from '../lib/analytics-snippet.mjs';
import { catalogueQueryMatcher } from '../lib/catalogue-search.mjs';
import { setVideos } from '../lib/set-videos.mjs';
import legoVideos from '../data/lego-videos.json' with { type: 'json' };
import categoryImages from '../data/category-images.json' with { type: 'json' };
import { matchesCategoryQuery } from '../lib/category-search.mjs';
import { seasonalClockScript, seasonalCollections, seasonalPath } from '../lib/seasonal.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';
import amazonUkOwnerPrices from '../data/amazon-uk-owner-prices.json' with { type: 'json' };
import amazonUkAsins from '../data/amazon-uk-asins.json' with { type: 'json' };
import exchangeRates from '../data/exchange-rates.json' with { type: 'json' };
import setFacts from '../data/set-facts.json' with { type: 'json' };
import r2Photos from '../data/set-r2-photos.json' with { type: 'json' };
import bricksetMonthly from '../data/brickset-monthly-releases.json' with { type: 'json' };
import retirementData from '../data/retiring-soon.json' with { type: 'json' };
import series30Figures from '../data/71054-figures.json' with { type: 'json' };
import richSetContent from '../data/rich-set-content.json' with { type: 'json' };
const removedPriceDetails = /Retailer asking price|Marketplace asking price|Stock is unverified\.|Condition: |<small>(?:In stock|Available now|Available to order|Pre-order|Backorder|Coming soon|Sold out|Launch [^<]+)<\/small>|Checked |% off/i;
const shopAndPriceOnly = /^(?:<strong>[^<]+<\/strong><small>(?:UK|HK|TW) · [^<]+<\/small>(?:<span class="cheapest-badge">Cheapest<\/span>)?|<span>(?:(?:UK|HK|TW) · )?[^<]+<\/span><strong>[^<]+<\/strong>)$/;
const asOf = '2026-11-29';

const outDir = mkdtempSync(join(tmpdir(), 'zoebrick-pages-'));
const snapshot = (name) => gunzipSync(readFileSync('scripts/hostinger-fallback/' + name + '.gz')).toString('utf8');
const [{ catalogueBootstrap, fullCatalogue, homepageReleases }, { categoryHref, categoryLabel, categorySlug, matchesCategory }, { productPrices: pricesAsOf }, { setPath, setRoute, setName }, { displayCheapest }, { formatPrice }, { retirementLists: bricksetRetiring, datedRetirementLists }, { ukDeals }, { marketComparisons }] =
  await Promise.all([
    'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts', 'app/set-path.ts',
    'lib/display-cheapest.ts', 'lib/format-price.ts', 'lib/retirement-status.ts', 'lib/best-deals.ts', 'lib/market-prices.ts',
  ].map(loadCatalogueData));
const { currentPriceRows } = await loadCatalogueData('lib/display-date.ts');
const productPrices = (product) => currentPriceRows(pricesAsOf(product, asOf), asOf);
const { isRetailerPriceUrl, retailerPriceUrl } = await loadCatalogueData('lib/retailer-price-url.ts');
const { products } = fullCatalogue();
const { themes, categoryCounts } = catalogueBootstrap('2026-12-02');
const site = getSiteUrl();
const compareText = (a, b) => a.localeCompare(b);
const pageFile = (path) => join(outDir, path, 'index.html');
const document = (path) => readFileSync(pageFile(path), 'utf8');
const changelogLink = /<a\b[^>]*\bhref=["'](?:https:\/\/zoebrick\.com)?\/changelog\/?(?=["'?#])/i;
const associateStatement = 'As an Amazon Associate I earn from qualifying purchases.';
const observations = JSON.parse(readFileSync('data/prices.json', 'utf8'));
const blackFridayNote = 'Owner supplied from the LEGO UK Black Friday sale page, 28 Nov 2026.';
const blackFridayRows = observations.filter(({ note }) => note === blackFridayNote);
const blackFridaySales = new Map(blackFridayRows.map((row) => [row.setNumber, row]));
const toysdotcomSeller = 'toysdotcom (Carousell)';
const toysdotcomProfile = 'https://www.carousell.com.hk/u/toysdotcom/';
const toysdotcomRows = observations.filter(({ seller, checkedDate }) =>
  seller === toysdotcomSeller && checkedDate === '2026-11-28');
const toysdotcomAsks = new Map(toysdotcomRows.map((row) => [row.setNumber, row]));
const entertainerOffers = new Map();
for (const row of observations) {
  if (row.seller !== 'The Entertainer' || row.marketId !== 'UK') continue;
  const prior = entertainerOffers.get(row.setNumber);
  if (!prior || row.checkedDate >= prior.checkedDate) entertainerOffers.set(row.setNumber, row);
}
const { theEntertainerProducts } = await loadCatalogueData('app/the-entertainer-products.ts');
const entertainerNewSets = new Set(theEntertainerProducts.map(({ set }) => set));
const productsBySet = new Map(products.map((product) => [product.set, product]));
const setDocument = (set) => document(setPath(productsBySet.get(set)));
const cardPaths = (html) => [...html.matchAll(/class="card-details-link" href="([^"]+)"/g)].map(([, path]) => path);
const setByPath = new Map(products.map((product) => [setPath(product), product.set]));
const listedSets = (html) => cardPaths(html).map((path) => setByPath.get(path));
const decode = (value) => value.replace(/&(amp|quot|lt|gt|#39|#x27);/g, (_, entity) =>
  ({ amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'", '#x27': "'" })[entity],
);
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
  .map(([, json]) => JSON.parse(json));

function productJsonLd(html) {
  return jsonLd(html).find((entry) => entry['@type'] === 'Product');
}

async function buildFixture(dir, date) {
  const css = join(dir, '_next/static/css');
  mkdirSync(css, { recursive: true });
  writeFileSync(join(css, 'index.fixture.css'), '');
  symlinkSync(resolve('public/product-images'), join(dir, 'product-images'), 'dir');
  await buildStaticPages(dir, { asOf: date });
}

before(() => buildFixture(outDir, asOf));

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
  assert.ok(home.replaceAll('<!-- -->', '').includes(`All categories (${themes.length - 1})</a>`));
  assert.match(home, /<label for="home-category-query">Search categories<\/label>/);
  assert.match(home, /<input[^>]+type="search"[^>]+id="home-category-query"|<input[^>]+id="home-category-query"[^>]+type="search"/);
  for (const href of links) {
    if (href === '/#catalogue') assert.match(home, /id="catalogue"/);
    else assert.ok(existsSync(pageFile(href)), href);
  }
});

test('home snapshot prioritizes the large deal image and category tile without webfonts', () => {
  const home = snapshot('index.html');
  const featured = home.match(/<section class="best-deals"[\s\S]*?<li>[\s\S]*?<img\b[^>]*>/)?.[0];
  assert.ok(featured);
  assert.match(featured, /loading="eager"/);
  assert.match(featured, /fetchpriority="high"/i);
  assert.doesNotMatch(featured, /loading="lazy"/);

  const tiles = home.match(/id="home-category-results">([\s\S]*?)<\/div>/)?.[1];
  assert.ok(tiles);
  const [first, ...rest] = tiles.match(/<img\b[^>]*>/g);
  assert.match(first, /loading="eager"/);
  assert.match(first, /fetchpriority="high"/i);
  for (const tile of rest) {
    assert.match(tile, /loading="lazy"/);
    assert.doesNotMatch(tile, /fetchpriority="high"/i);
  }
  assert.doesNotMatch(home, /fonts\.googleapis\.com|fonts\.gstatic\.com|geist/i);
});

test('the active homepage nav tab uses darker, heavier text without a tab underline', () => {
  const home = snapshot('index.html');
  const nav = home.match(/<nav id="header-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav, /<button class="active">All sets<\/button>/);
  assert.doesNotMatch(nav, /October 2026 \(archive\)/);

  const css = readFileSync('app/globals.css', 'utf8');
  const tabs = [...css.matchAll(/\.catalogue-header nav(?:\.menu-open)? button(?:\.active)?\s*\{([^}]+)\}/g)];
  assert.ok(tabs.length >= 3);
  for (const [, declarations] of tabs) {
    assert.doesNotMatch(declarations, /border-bottom|border-color|text-decoration/);
  }
  const base = css.match(/\.catalogue-header nav button\s*\{([^}]+)\}/)[1];
  const active = css.match(/\.catalogue-header nav button\.active\s*\{([^}]+)\}/)[1];
  assert.match(base, /color:\s*var\(--muted\)/);
  assert.match(active, /color:\s*var\(--ink\)/);
  assert.ok(Number(active.match(/font-weight:\s*(\d+)/)[1]) > Number(base.match(/font-weight:\s*(\d+)/)[1]));
});

test('every page has the same menu in the same order', () => {
  const labels = (html) => [...html.match(/<nav [^>]*>([\s\S]*?)<\/nav>/)[1].matchAll(/<(?:a|button)[^>]*>([A-Za-z ]+)/g)]
    .map(([, label]) => label.trim());
  const expected = ['All sets', 'Categories', 'Seasonal', 'Retirement Tracker', 'UK vs HK vs Taiwan', 'Watchlist'];
  for (const html of [snapshot('index.html').replaceAll('<!-- -->', ''), document('/categories/'), document('/seasonal/'), setDocument('42228')]) {
    assert.deepEqual(labels(html), expected);
    assert.match(html, /<a href="\/categories\/">Categories<\/a>/);
    assert.match(html, /<a href="\/compare-prices\/">UK vs HK vs Taiwan<\/a>/);
  }
});

test('every generated page has the homepage menu button on phones', () => {
  const pages = ['/categories/', '/category/city/', '/seasonal/', '/seasonal/christmas/', '/privacy/', setPath(productsBySet.get('42228'))].map(document);
  for (const html of [...pages, readFileSync(join(outDir, '404.html'), 'utf8')]) {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    const button = header.match(/<button\b[^>]*class="mobile-menu"[^>]*>/)?.[0];
    assert.ok(button);
    assert.match(button, /aria-label="Toggle navigation" aria-expanded="false" aria-controls="header-nav"/);
    assert.match(header, /<nav id="header-nav"/);

    const nav = new Set();
    const attributes = {};
    const handler = button.match(/onclick="([^"]+)"/)[1];
    const element = { setAttribute: (name, value) => { attributes[name] = String(value); } };
    const page = { getElementById: (id) => id === 'header-nav' && { classList: {
      toggle: (name) => (nav.has(name) ? (nav.delete(name), false) : (nav.add(name), true)),
    } } };
    const click = () => runInNewContext(`(function () { ${handler} }).call(element)`, { document: page, element });
    click();
    assert.ok(nav.has('menu-open'));
    assert.equal(attributes['aria-expanded'], 'true');
    click();
    assert.equal(nav.size, 0);
    assert.equal(attributes['aria-expanded'], 'false');
  }
  // On phones the shared header styles must hide the links until the button opens them.
  const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(min-width: 761px\) \{\s*\.catalogue-header\.static-header nav \{/);
  assert.equal(css.match(/\.catalogue-header\.static-header nav/g).length, 1);
});

test('generated headers link to the Retirement Tracker tab on the homepage', () => {
  for (const html of [document('/categories/'), setDocument('42228')]) {
    const nav = html.match(/<nav id="header-nav" aria-label="Main navigation">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav);
    assert.match(nav, /<a href="\/#retirement-tracker">Retirement Tracker<\/a>/);
  }
});

test('generated page headers use a ZoeBrick home logo link', () => {
  const pages = [
    '/categories/', '/category/art/', '/category/city/page/2/', setPath(productsBySet.get('42228')),
    '/privacy/', '/about/', '/contact/', '/affiliate-disclosure/', '/404.html', '/set/42228/',
  ];
  for (const path of pages) {
    const html = path.endsWith('/') ? document(path) : readFileSync(join(outDir, path), 'utf8');
    assert.match(html, /<header\b[^>]*><a class="cat-brand" href="\/" aria-label="ZoeBrick home"><img src="\/zoebrick-logo\.png\?v=[a-z0-9]+"[^>]*alt="ZoeBrick"><\/a>/, path);
  }
});

test('the static category directory lists every category with a photo and a count, A–Z', () => {
  const html = document('/categories/');
  const entries = [...html.matchAll(/<li data-category-terms="([^"]+)"><a href="([^"]+)"><img src="([^"]+)"[^>]*><span>([^<]+)<\/span><b>(\d+)<\/b><\/a><\/li>/g)];
  const ordered = [...themes.filter((theme) => theme !== 'All themes')
    .sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB'))];
  assert.deepEqual(entries.map(([, , href, src, , count]) => [href, src, Number(count)]),
    ordered.map((theme) => [categoryHref(theme), `${categoryImages[theme].path}?v=20270102c`, categoryCounts[theme]]));
  assert.doesNotMatch(html, /<span>All sets<\/span>/);
  assert.match(html, /<label for="directory-category-query">Search categories<\/label>/);
  for (const [query, label] of [['lego star wars', 'Star Wars'], ['formula 1', 'F1'], ['街景', 'Modular Buildings']]) {
    assert.equal(entries.find(([, terms]) => matchesCategoryQuery(terms.split(' '), query))?.[4], label);
  }
  assert.ok(existsSync(join(outDir, 'category-search.js')));
});

test('the LEGO Art category appears in the directory and sitemap at the existing route', () => {
  const path = '/category/art/';
  assert.match(document('/categories/'), /<a href="\/category\/art\/"><img [^>]+><span>LEGO Art<\/span><b>13<\/b><\/a>/);
  const html = document(path);
  assert.match(html, /<h1>LEGO Art<\/h1><p class="static-muted">13 sets<\/p>/);
  assert.deepEqual(listedSets(html).sort(compareText),
    ['31208', '31212', '31213', '31214', '31215', '31216', '31217', '31218', '31220', '31221', '31222', '40902', '67012']);
  assert.ok(readFileSync(join(outDir, 'sitemap.xml'), 'utf8').includes(`<loc>${new URL(path, site).href}</loc>`));
});

function productCards(html) {
  return [...html.matchAll(/<article class="product-card">[\s\S]*?<\/article>/g)].map(([card]) => card);
}

function assertSharedCard(card) {
  for (const name of ['product-media', 'product-art', 'product-content', 'set-meta',
    'card-title', 'price-block', 'card-actions']) {
    assert.match(card, new RegExp(`class="${name}(?: |")`), name);
  }
  assert.doesNotMatch(card, /class="(?:card-status|offer-detail)"/);
  const [, path, label, image] = card.match(/<a class="card-image-link" href="([^"]+)" aria-label="([^"]+)">([\s\S]*?)<\/a>/) ?? [];
  assert.ok(setByPath.has(path), path);
  assert.equal(path, cardPaths(card)[0]);
  assert.equal(decode(label), `View ${productsBySet.get(setByPath.get(path)).name}`);
  assert.match(image, /<img\b|Image unavailable/);
  assert.ok(image.replaceAll('<!-- -->', '').includes(`<span class="photo-set">#${setByPath.get(path)}</span>`));
  const prices = card.replaceAll('<!-- -->', '').split('class="price-block"')[1].split('class="card-actions"')[0];
  assert.doesNotMatch(prices.replace(/<[^>]+>/g, ' '), /Checked \d|check date not recorded|Coming Soon|Pre-order|Sold out|Add to Bag|Asking price|not a completed sale|(?:below|above) LEGO|Official price reference|Retailer price recorded|Condition:|Launch \d/i);
  for (const [, markup] of prices.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    if (markup === 'Source') continue;
    assert.match(markup, shopAndPriceOnly);
  }
}

test('static category cards retain full offers and link their images to their detail pages', () => {
  const cards = productCards(document(categoryHref('F1')));
  assert.ok(cards.length > 0);
  assert.ok(cards.some((card) => /class="price-benchmark">.*<strong>/.test(card)));
  for (const card of cards) {
    assertSharedCard(card);
    assert.doesNotMatch(card, /<small>(?:age|minifigs)<\/small>/);
  }
});

function assertScaledPrices(markup, listClass, set) {
  assert.doesNotMatch(markup, /price-sort-heading|Cheapest first|Sorted: cheapest|cheapest to most expensive/i, set);
  assert.match(markup, /class="price-scale"><span>LOW<\/span>[^]*?<span>HIGH<\/span>/, set);
  assert.doesNotMatch(markup, /price-rank|ranked-prices|<span[^>]*>\d+<\/span>/, set);
  const list = markup.match(new RegExp(`<ol class="${listClass} scaled-prices" role="list">([\\s\\S]*?)</ol>`))?.[1];
  assert.ok(list, set);
  const rows = [...list.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)];
  assert.ok(rows.length > 1, set);
  assert.match(rows[0][0], /--price-step:0%/, set);
  for (const [, row] of rows) assert.doesNotMatch(row, removedPriceDetails, set);
  return rows.map(([row]) => row);
}

test('Christmas card price boxes stretch and their prices follow ascending GBP order', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.product-card :is\(\.price-block, \.price-benchmark, \.price-benchmark > a, \.price-offers, \.price-offer, \.more-prices\)\s*\{\s*width: 100%;/);
  assert.match(css, /\.product-card :is\(\.price-block, \.price-offers\)\s*\{[^}]*justify-content: stretch/);
  const cards = productCards(document('/seasonal/christmas/'));
  for (const set of ['41843', '40809', '40875']) {
    const card = cards.find((markup) => markup.includes(`#${set}</b>`));
    const block = card?.match(/class="price-block">([^]*?)<div class="card-actions">/)?.[1];
    assert.match(block, /class="price-benchmark"><a[^>]+>[^]*?class="cheapest-badge">Cheapest<\/span><\/a>/, set);
    assertScaledPrices(block, 'price-offers', set);
    const amountsInGbp = (markup) => [...markup.matchAll(/<strong>(?:<a[^>]*>)?(£|HK\$|NT\$)([\d,.]+)/g)]
      .map(([, symbol, price]) => Number(price.replaceAll(',', '')) /
        exchangeRates.rates[{ '£': 'GBP', 'HK$': 'HKD', 'NT$': 'TWD' }[symbol]]);
    const amounts = amountsInGbp(block);
    assert.ok(amounts.length > 1, set);
    assert.deepEqual(amounts, [...amounts].sort((a, b) => a - b), set);
    if (set === '40809') {
      const detailRows = assertScaledPrices(priceSection(setDocument(set)), 'static-prices', set);
      assert.deepEqual(amountsInGbp(detailRows.join('')), amounts, set);
      const cardRow = [...block.matchAll(/<li\b[^>]*>[^]*?<\/li>/g)]
        .map(([row]) => row).find((row) => row.includes('UK · The Entertainer'));
      const detailRow = detailRows.find((row) => row.includes('>The Entertainer</a>'));
      const outOfStock = entertainerOffers.get(set).availability === 'Out of stock';
      for (const row of [cardRow, detailRow]) {
        assert.ok(row, set);
        assert.equal(row.includes('<small>Out of stock</small>'), row === detailRow && outOfStock, set);
        if (outOfStock) assert.doesNotMatch(row, /cheapest-badge/, set);
      }
    }
  }
  assert.doesNotMatch(priceSection(setDocument('71054')), /price-sort-heading|price-scale|--price-step|price-rank/);
});

test('related sets share links evenly across each category', () => {
  const incoming = new Map(products.map(({ set }) => [set, 0]));
  for (const { set, theme } of products) {
    const links = [...setDocument(set).matchAll(/class="related-set-link" href="([^"]+)"/g)].map(([, href]) => setByPath.get(href));
    const others = products.filter((other) => matchesCategory(other, theme) && other.set !== set).length;
    assert.equal(links.length, Math.min(6, others), set);
    assert.equal(new Set(links).size, links.length, set);
    assert.ok(!links.includes(set), set);
    for (const link of links) incoming.set(link, incoming.get(link) + 1);
  }
  for (const { set, theme } of products) {
    const others = products.filter((other) => other.theme === theme && other.set !== set).length;
    assert.ok(incoming.get(set) >= Math.min(6, others), `${set} has ${incoming.get(set)} links`);
  }
});

test('related sets link to the set page and show only the featured price', () => {
  const related = setDocument('42228').split('<h2>Related sets</h2>')[1].split('</section>')[0];
  const cards = [...related.matchAll(/<article class="product-card related-set-card">([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length > 0);
  let priced = 0;
  for (const [, card] of cards) {
    assert.doesNotMatch(card, /More prices|Compare prices|card-details-link|>Details<|price-offer/);
    const [, href, content] = card.match(/<a class="related-set-link" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const product = productsBySet.get(setByPath.get(href));
    assert.ok(product, href);
    assert.ok(existsSync(pageFile(href)), href);
    assert.match(content, /<img\b/);
    assert.match(content, /class="card-title"/);
    assert.match(content, /class="specs"/);
    assert.doesNotMatch(content, /<small>(?:age|minifigs)<\/small>/);
    const prices = productPrices(product);
    const expected = displayCheapest(product.set, prices, asOf, 0)?.offer ??
      prices.find((price) => price.sourceType === 'official-rrp' && price.announcedLaunch);
    const amounts = [...card.matchAll(/<(?:div|a)\b[^>]*class="price-benchmark"[^>]*><a[^>]*><strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g)]
      .map(([, amount, shop]) => [decode(amount), decode(shop)]);
    assert.deepEqual(amounts, expected
      ? [[formatPrice(expected.amount, expected.currency), `${expected.marketId} · ${expected.seller}`]]
      : [], href);
    if (expected) priced++;
  }
  assert.ok(priced > 0);
});

test('home snapshot uses full product cards in New releases and the main catalogue', () => {
  const home = snapshot('index.html');
  const releases = home.match(/<section class="new-releases shell"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(releases);
  assert.match(releases, /<h2[^>]*>New releases<\/h2>/);
  assert.match(releases, /<div id="new-release-cards" class="product-grid">/);
  const releaseCards = productCards(releases);
  assert.equal(listedSets(releases).length, 12);
  const snapshotDate = snapshot('index.rsc').match(/"asOf":"(\d{4}-\d{2}-\d{2})"/)?.[1];
  assert.ok(snapshotDate);
  assert.deepEqual(listedSets(releases), homepageReleases(snapshotDate).slice(0, 12).map(({ set }) => set));
  for (const card of releaseCards) {
    const product = productsBySet.get(listedSets(card)[0]);
    const { month, day } = recordedRelease(product);
    const label = isReleased(product, snapshotDate) ? 'Released' : 'Coming';
    const date = [day, releaseMonthHeading(month)].filter(Boolean).join(' ');
    assert.ok(card.replaceAll('<!-- -->', '').includes(`class="release-date">${label} ${date}</p>`), product.set);
  }
  assert.doesNotMatch(releases, /new-releases-show-more/);
  assert.match(releases, /href="\/new-releases\/">See all new releases/);
  const catalogue = home.split('id="catalogue"')[1];
  const catalogueCards = productCards(catalogue);
  assert.equal(catalogueCards.length, 24);
  for (const card of [...releaseCards, ...catalogueCards]) {
    const [set] = listedSets(card);
    if (productsBySet.get(set)?.status === 'Unconfirmed') {
      assert.match(card, /Unconfirmed/);
      assert.match(card, /class="card-details-link"[^>]*>Details<\/a>/);
      assert.doesNotMatch(card, /class="price-block/);
    } else {
      assertSharedCard(card);
    }
  }
  assert.doesNotMatch(home, /october-mini|October 2026 \(archive\)|October 2026 releases/);
  const octoberPaths = products.filter((product) => product.month === 'October 2026').map(setPath);
  assert.ok(octoberPaths.length > 0);
  assert.ok(cardPaths(catalogue).some((path) => octoberPaths.includes(path)));
  for (const path of octoberPaths) assert.ok(existsSync(pageFile(path)), path);
});

test('home snapshot describes general LEGO price comparison', () => {
  const home = snapshot('index.html').replaceAll('<!-- -->', '');
  assert.match(home, /<title>ZoeBrick — LEGO Price Comparison<\/title>/);
  assert.match(home, /<nav id="header-nav"[^>]*><button[^>]*>All sets<\/button>/);
  assert.match(home, /<h2>All LEGO sets<\/h2>/);
  const description = 'Compare LEGO set prices across countries and retailers. Find the cheapest seller, track price history and see which sets are retiring soon.';
  assert.equal(home.match(/<meta name="description" content="([^"]+)"/)?.[1], description);
  assert.equal(home.match(/<meta property="og:description" content="([^"]+)"/)?.[1], description);
  assert.equal(home.match(/<meta name="twitter:description" content="([^"]+)"/)?.[1], description);
  const [schema] = jsonLd(home);
  assert.equal(schema['@graph'].find((entry) => entry['@type'] === 'WebSite')?.description, description);
  assert.doesNotMatch(home, /New LEGO Product Intelligence|>New products<|261 researched sets/);
});

test('home snapshot identifies ZoeBrick and points to the homepage', () => {
  const home = snapshot('index.html');
  const [schema] = jsonLd(home);
  assert.equal(schema['@context'], 'https://schema.org');
  const website = schema['@graph'].find((entry) => entry['@type'] === 'WebSite');
  const organization = schema['@graph'].find((entry) => entry['@type'] === 'Organization');
  assert.equal(website.name, 'ZoeBrick');
  assert.equal(website.url, site.href);
  assert.equal(organization.name, 'ZoeBrick');
  assert.equal(organization.url, site.href);
  assert.equal(organization.logo, new URL('/zoebrick-icon-512.png', site).href);
  assert.equal(website.publisher['@id'], organization['@id']);
  assert.equal(home.match(/<meta property="og:site_name" content="([^"]+)"/)?.[1], 'ZoeBrick');
  assert.equal(home.match(/<link rel="canonical" href="([^"]+)"/)?.[1], site.href);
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

test('generated hosting config retains the canonical redirects and cache policies', () => {
  const htaccess = readFileSync(join(outDir, '.htaccess'), 'utf8');
  const firstRewrite = htaccess.match(/^  Rewrite(?:Cond|Rule) .*$/m);
  assert.equal(firstRewrite?.[0], String.raw`  RewriteCond %{HTTP_HOST} ^www\.zoebrick\.com(:[0-9]+)?$ [NC]`);
  assert.match(htaccess, /www\\\.zoebrick[^\n]*\n  RewriteRule \^ https:\/\/zoebrick\.com%\{REQUEST_URI\} \[R=301,L,NE\]/);
  assert.match(htaccess, /^  RewriteCond %\{HTTPS\} !=on\n  RewriteCond %\{HTTP:X-Forwarded-Proto\} \^http\$ \[NC\]\n  RewriteRule \^ https:\/\/zoebrick\.com%\{REQUEST_URI\} \[R=301,L,NE\]/m);
  assert.match(htaccess, /^  RewriteCond %\{THE_REQUEST\} [^\n]+\n  RewriteRule \^index\\\.html\$ \/ \[R=301,L\]/m);
  assert.match(htaccess, /^  AddDefaultCharset UTF-8$/m);
  assert.match(htaccess, /<FilesMatch "\(\?i\)\\\.xml\$">\n  ForceType "application\/xml; charset=UTF-8"\n<\/FilesMatch>/);
  assert.match(htaccess, /<FilesMatch "\(\?i\)\\\.html\$">\n    Header always set Cache-Control "no-cache"/);
  assert.match(htaccess, /^  RewriteCond %\{QUERY_STRING\} \(\^\|&\)v=\[\^&\]\+\n  RewriteRule [^\n]+E=ZB_VERSIONED:1\]/m);
  assert.match(htaccess, /Header set Cache-Control "public, max-age=600"[\s\S]*?Header set Cache-Control "public, max-age=31536000, immutable" env=ZB_VERSIONED\n/);
  const headerModules = [...htaccess.matchAll(/^<IfModule mod_headers\.c>\n([\s\S]*?)^<\/IfModule>$/gm)];
  const xmlHeaders = headerModules.flatMap(([, directives]) => [
    ...directives.matchAll(/^  <FilesMatch "\(\?i\)\\\.xml\$">\n([\s\S]*?)^  <\/FilesMatch>$/gm),
  ]);
  assert.deepEqual(xmlHeaders.map(([, directives]) => directives.trim()), [
    'Header set Content-Type "application/xml; charset=UTF-8"',
  ]);
  const pngCache = htaccess.match(/<FilesMatch "\(\?i\)\\\.png\$">\n([\s\S]*?)\n  <\/FilesMatch>/)?.[1];
  assert.deepEqual(pngCache?.trim().split(/\n\s*/), [
    'Header set Cache-Control "public, max-age=604800"',
    'Header set Cache-Control "public, max-age=31536000, immutable" env=ZB_VERSIONED',
    'Header set Cache-Control "public, max-age=31536000, immutable" env=REDIRECT_ZB_VERSIONED',
    'Header set Cache-Control "public, max-age=31536000, immutable" env=REDIRECT_REDIRECT_ZB_VERSIONED',
  ]);
  assert.doesNotMatch(htaccess, /expr\s*=/i);
  assert.doesNotMatch(htaccess, /<If\s/i);
});

test('every exact set number has one canonical page and one fallback with matching CSV and Apache rule', () => {
  const numbers = products.map(({ set }) => set);
  assert.equal(new Set(numbers).size, numbers.length);
  assert.equal(setByPath.size, numbers.length);
  assert.deepEqual(readdirSync(join(outDir, 'set')).sort(compareText), [...numbers].sort(compareText));
  const rules = [...readFileSync(join(outDir, '.htaccess'), 'utf8').matchAll(
    /^  RewriteRule \^set\/(\d+)\/\?\$ (\S+) \[R=301,L\]$/gm,
  )];
  assert.equal(rules.length, numbers.length);
  const redirects = new Map(rules.map(([, set, path]) => [set, path]));
  // Set URL maps are versioned only when set URLs change.
  const latestUrlMap = readdirSync('data').filter((file) => /^set-url-map-v\d+\.\d+\.\d+\.csv$/.test(file))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop();
  const csv = readFileSync(join('data', latestUrlMap), 'utf8').trimEnd().split('\n');
  assert.equal(csv.shift(), 'set_number,old_url,new_url,category_slug,name_slug');
  assert.equal(csv.length, products.length);
  const csvRows = new Set(csv);
  assert.equal(setPath(productsBySet.get('10280')), '/botanicals/10280-flower-bouquet/');
  assert.equal(setPath(productsBySet.get('10243')), '/modularbuildings/10243-parisian-restaurant/');
  assert.equal(setPath(productsBySet.get('10230')), '/modularbuildings/10230-mini-modulars/');
  const reserved = ['category', 'categories', 'privacy', 'about', 'contact', 'affiliate-disclosure', 'changelog', 'set'];
  const reservedCategorySlugs = reserved.map(categorySlug);
  assert.ok(products.every(({ theme }) => !reservedCategorySlugs.includes(categorySlug(theme))));
  for (const theme of reserved) {
    assert.equal(setPath({ set: '12345', name: 'LEGO Set #12345 — Éléphant', theme }), `/lego-${theme}/12345-elephant/`);
  }
  assert.equal(setPath({ set: '12345', name: 'LEGO 12345 —', theme: 'Botanicals' }), '/botanicals/12345/');

  for (const product of products) {
    const { set } = product;
    const { path, category, name } = setRoute(product);
    const old = `/set/${set}/`;
    assert.ok(existsSync(pageFile(path)), path);
    assert.equal(redirects.get(set), path);
    assert.ok(csvRows.has([set, old, path, category, name].join(',')), path);
    assert.deepEqual(readdirSync(join(outDir, 'set', set)), ['index.html']);
    const fallback = document(old);
    const canonical = new URL(path, site).href;
    assert.ok(fallback.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(fallback.includes(`<meta http-equiv="refresh" content="0; url=${canonical}">`));
    assert.ok(fallback.includes(`location.replace("${path}"`));
    assert.ok(fallback.includes(`<a href="${path}">`));
  }
});

test('Eiffel Tower has a canonical set page, and LEGO UK price history', () => {
  const product = productsBySet.get('10307');
  assert.ok(product);
  assert.equal(product.name, 'Lego 10307 Eiffel Tower');
  assert.equal(product.theme, 'Icons');
  assert.equal(product.pieces, 10001);
  assert.equal(product.age, '18+');

  const path = '/icons/10307-eiffel-tower/';
  const source = 'https://www.lego.com/en-gb/product/eiffel-tower-10307';
  assert.equal(setPath(product), path);
  assert.equal(setRoute(product).path, path);
  assert.equal(product.rrp, 554.99);
  assert.equal(product.officialRrpSource, source);
  assert.deepEqual(product.officialHistory.map(({ currency, amount, sellerUrl, checkedDate, sourceType }) =>
    [currency, amount, sellerUrl, checkedDate, sourceType]),
  [['GBP', 554.99, source, '8 October 2026', 'official-rrp']]);

  const html = document(path);
  assert.match(html, /<h1>Lego 10307 Eiffel Tower<\/h1>/);
  assert.match(html, /<dt>Pieces<\/dt><dd>10,001<\/dd>/);
  assert.match(html, /<dt>Release<\/dt><dd>2022<\/dd>/);
  assert.match(html, /<dt>Age<\/dt><dd>18\+<\/dd>/);
  const legoRow = sellerRow(product.set, 'LEGO UK');
  assert.match(legoRow, /£554\.99 GBP/);
  assert.ok(legoRow.includes(`href="${source}"`));
  assert.ok(readFileSync(join(outDir, 'sitemap.xml'), 'utf8').includes(`<loc>${new URL(path, site).href}</loc>`));
});

test('The Marvel Skyline retains its LEGO UK pre-order history alongside the Brickset RRP', () => {
  const product = productsBySet.get('67006');
  assert.ok(product);
  const path = '/marvel/67006-the-marvel-skyline/';
  const source = 'https://www.lego.com/en-gb/product/the-marvel-skyline-67006';
  assert.equal(setPath(product), path);
  assert.equal(setRoute(product).path, path);
  assert.equal(product.rrp, 89.99);
  assert.equal(product.officialRrpSource, 'https://brickset.com/sets/67006-1');
  assert.equal(product.officialRrpChecked, '2026-12-20');
  assert.equal(product.officialAvailability, 'Pre-order');
  assert.deepEqual(product.officialHistory.map(({
    marketId, currency, amount, sellerUrl, checkedDate, sourceType, availability,
  }) => [marketId, currency, amount, sellerUrl, checkedDate, sourceType, availability]), [
    ['UK', 'GBP', 89.99, source, '8 October 2026', 'official-rrp', 'Pre-order'],
  ]);
  assert.deepEqual(product.observations.map(({ source }) => source), [
    'Brickset LEGOCom.UK.retailPrice', 'Hermes UK price CSV', 'Brickset LEGOCom.UK.retailPrice',
    'Hermes UK price CSV', 'Hermes HK price CSV', 'Hermes UK price CSV', 'Hermes HK price CSV',
    // Argos, John Lewis and other prices confirmed unchanged by a later daily check.
    ...product.observations.slice(7).map(({ source: label }) => label),
  ]);
  assert.ok(product.observations.slice(7).every(({ source: label }) => /^Hermes (?:UK|HK) price CSV$/.test(label)));

  const html = document(path);
  assert.match(html, /<h1>Lego 67006 The Marvel Skyline<\/h1>/);
  assert.match(html, /<dt>Pieces<\/dt><dd>1,261<\/dd>/);
  assert.match(html, /<dt>Age<\/dt><dd>18\+<\/dd>/);
  assert.match(sellerRow('67006', 'LEGO UK'), /Official RRP \(announced\)/);
  assert.match(html, /<span>Pre-order<\/span>/);
  assert.match(product.notes, /dispatch from 1 January 2027/);
  assert.match(html, /£89\.99/);
});

const retiringSets = datedRetirementLists(retirementData, asOf).retiringSoon.map(({ set }) => set).filter((set) => productsBySet.has(set));
const retiringRoutes = Array.from({ length: Math.ceil(retiringSets.length / 48) }, (_, index) =>
  index === 0 ? '/retiring-soon/' : `/retiring-soon/page/${index + 1}/`);

const deals = ukDeals(products, asOf);
const dealRoutes = Array.from({ length: Math.ceil(deals.length / 48) }, (_, index) =>
  index === 0 ? '/deals/' : `/deals/page/${index + 1}/`);

test('landing pages list the retiring sets, UK deals and new releases', () => {
  const sets = (path) => cardPaths(document(path)).map((href) => setByPath.get(href));
  assert.deepEqual(retiringRoutes.flatMap(sets), retiringSets);
  assert.match(document('/retiring-soon/'), /<h1>LEGO sets retiring soon<\/h1>[\s\S]*Brickset’s estimates as of/);
  assert.ok(deals.length > 0);
  assert.deepEqual(dealRoutes.flatMap(sets), deals.map(({ product }) => product.set));
  const [firstCard] = productCards(document('/deals/'));
  assert.ok(firstCard.includes(`at ${deals[0].seller} · LEGO’s full price £`));
  assert.deepEqual(sets('/new-releases/'), homepageReleases(asOf).map(({ set }) => set));
  assert.match(document('/new-releases/'), /<h2>Coming soon \(\d+\)<\/h2>/);
  const home = snapshot('index.html');
  for (const path of ['/deals/', '/new-releases/', '/retiring-soon/']) assert.ok(home.includes(`href="${path}"`), path);
});

const comparisons = marketComparisons(products, asOf);
const comparisonRoutes = Array.from({ length: Math.max(1, Math.ceil(comparisons.length / 48)) }, (_, index) =>
  index === 0 ? '/compare-prices/' : `/compare-prices/page/${index + 1}/`);

test('the comparison page shows the lowest current shop price in each market', () => {
  assert.ok(comparisons.length > 0);
  const rows = comparisonRoutes.flatMap((path) => [...document(path).matchAll(/<tr><th scope="row"><a href="([^"]+)">([\s\S]*?)<\/tr>/g)]);
  assert.deepEqual(rows.map(([, path]) => setByPath.get(path)), comparisons.map(({ product }) => product.set));
  for (const [index, { product, prices, cheapest, gap }] of comparisons.entries()) {
    const [, , row] = rows[index];
    const amounts = Object.values(prices).map(({ gbp }) => gbp);
    assert.equal(prices[cheapest].gbp, Math.min(...amounts), product.set);
    assert.ok(Math.abs(gap - (Math.max(...amounts) - Math.min(...amounts))) < 0.001, product.set);
    assert.equal(row.split('cheapest-badge').length, 2, product.set);
    const listed = productPrices(product);
    for (const [market, { amount, currency, seller, checked }] of Object.entries(prices)) {
      assert.ok(Date.parse(asOf) - Date.parse(checked) <= 30 * 86_400_000, product.set);
      assert.ok(decode(row).includes(formatPrice(amount, currency)) && decode(row).includes(seller), product.set);
      if (seller === 'Amazon UK') continue;
      assert.ok(listed.some((price) => price.marketId === market && price.seller === seller && price.amount === amount &&
        price.sourceType !== 'marketplace-ask'), product.set);
      assert.notEqual(seller, 'Costco UK');
    }
  }
  const intro = decode(document('/compare-prices/'));
  assert.match(intro, /Prices do not include delivery, import tax or customs charges/);
  for (const [market, name] of [['TW', 'Taiwan is cheapest'], ['UK', 'the UK'], ['HK', 'Hong Kong']]) {
    assert.ok(intro.includes(`${name} for ${comparisons.filter(({ cheapest }) => cheapest === market).length}`), market);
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
  const generatedRoutes = [...dealRoutes, ...comparisonRoutes, '/new-releases/', ...retiringRoutes, '/privacy/', '/about/', '/contact/', '/affiliate-disclosure/', '/categories/', '/seasonal/', ...seasonalCollections.map(seasonalPath), ...categoryRoutes, ...products.map(setPath)];
  const sitemap = readFileSync(join(outDir, 'sitemap.xml'), 'utf8');
  const datedUrls = new Map([...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)]
    .map(([, url, date]) => [url, date]));
  // Every page that shows sets has a date. The text-only pages do not.
  const undated = ['/privacy/', '/about/', '/contact/', '/affiliate-disclosure/', '/categories/', '/seasonal/'];
  assert.deepEqual([...datedUrls.keys()].sort(compareText),
    ['/', ...generatedRoutes].filter((path) => !undated.includes(path)).map((path) => new URL(path, site).href).sort(compareText));
  for (const date of datedUrls.values()) {
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
    assert.ok(date <= asOf, date);
  }
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  const expected = ['/', ...generatedRoutes].map((path) => new URL(path, site).href);
  assert.equal(urls.length, expected.length);
  assert.ok(urls.every((url) => !/^\/changelog\/?$/.test(new URL(url).pathname)));
  assert.deepEqual(urls.sort(compareText), expected.sort(compareText));
  for (const path of generatedRoutes) {
    const html = document(path);
    assertContactFooter(html, path);
    assert.doesNotMatch(html, changelogLink, path);
    const set = productsBySet.get(setByPath.get(path));
    const type = set && set.status !== 'Unconfirmed' ? 'product' : 'website';
    assert.ok(html.includes('<link rel="canonical" href="' + new URL(path, site).href + '">'), path);
    assert.ok(html.includes(`<meta property="og:type" content="${type}">`), path);
    assert.match(html, /<meta property="og:description" content="[^"]+">/, path);
    for (const field of ['card', 'title', 'description', 'image']) {
      assert.ok(html.includes(`<meta name="twitter:${field}" content="`), path);
    }
    const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
    const description = decode(html.match(/<meta name="description" content="([^"]+)">/)[1]);
    if (!richSetContent[set?.set]) {
      assert.ok(Array.from(title).length <= 60, path);
      assert.ok(Array.from(description).length <= 160, path);
    }
    assert.ok(!/Not recorded|>Taiwan catalogue<|<dd>(?:Unverified|Not verified)<\/dd>/.test(html), path);
    if (type === 'product') assert.ok(title.includes(setByPath.get(path)), path);
  }
  const notFound = readFileSync(join(outDir, '404.html'), 'utf8');
  assertContactFooter(notFound, '404.html');
  assert.doesNotMatch(notFound, changelogLink);
  assert.match(notFound, /name="robots" content="noindex"/);
});

const r2Origin = 'https://pub-65d467cdd2d949f789ca2a093096b2d1.r2.dev';
const r2Thumbnails = [
  '42728', '31222', '11394', '41706', '72155', '72156', '72157', '72159', '72161', '72162',
  '72163', '72165', '72166', '72167', '75421', '75423', '75424', '75425', '75427',
];

test('Batch 12 shows 916 pieces for the Ferris Wheel and omits unknown Minifigures counts', async () => {
  const { ProductCard } = await loadCatalogueData('components/product-card.tsx');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  assert.match(setDocument('31389'), /<dt>Pieces<\/dt><dd>916<\/dd>/);
  for (const set of ['71051', '71052']) {
    const p = productsBySet.get(set);
    const card = renderToStaticMarkup(createElement(ProductCard, { p, image: {}, asOf }));
    assert.doesNotMatch(card, />0<small>pieces/i);
    const html = setDocument(set);
    assert.match(html, /<dt>Pieces<\/dt><dd>—<\/dd>/);
    assert.doesNotMatch(html, /\b0[- ]pieces?\b|piece count is 0\b/i);
  }
});

test('only the 1,068 rich sets render buyer copy, gallery and community facades', () => {
  const pilot = ['10214', '11217', '11390', '40763', '40958', '43280', '43290', '60509', '75411', '76435'];
  const batch1 = [
    ...r2Thumbnails, '75192', '71043', '10316', '10305', '10300', '10255', '10243', '10297',
    '10312', '10281', '10280', '10311', '21318', '21322', '21330', '21325', '10265', '10220',
    '76911', '21028', '10264', '10326', '42115', '31136',
  ];
  const batch2ImageCounts = {
    10232: 6, 10218: 6, 10246: 6, 10270: 6, 75345: 6, 75137: 6, 75317: 6, 10266: 6,
    10251: 6, 10260: 6, 75277: 6, 75320: 6, 10211: 6, 10278: 6, 75312: 6, 21034: 4,
    75325: 6, 40220: 3, 75347: 6, 75391: 6, 10254: 6, 40499: 6, 76917: 6, 75372: 6,
    10197: 6, 75387: 6, 75078: 6, 10252: 6, 10267: 6, 75101: 3, 75892: 5, 10275: 6,
    75895: 5, 76895: 5, 75328: 6, 75316: 6, 75295: 6, 40410: 3, 10224: 6, 76388: 6,
    10309: 6, 21302: 6, 75125: 5,
  };
  const batch3ImageCounts = {
    76912: 6, 77256: 6, 75419: 6, 75457: 6, 21065: 6, 10294: 6, 11377: 6, 72153: 6,
    75367: 6, 10307: 6, 76210: 6, 11388: 6, 75397: 6, 76269: 6, 76405: 6, 10333: 6,
    42232: 6, 77255: 6, 75436: 6, 75437: 6, 75449: 6, 40917: 6, 30728: 4, 60500: 6,
    77253: 6, 77254: 6, 11371: 6, 77260: 6, 40913: 6, 40902: 6, 75440: 6, 77252: 6,
    40516: 6, 75890: 6, 10366: 6, 67021: 6, 76102: 6, 75362: 6, 42172: 6, 11391: 6,
    21320: 6, 10262: 6, 76476: 6, 75480: 6, 43217: 6, 60117: 6, 42143: 6, 40976: 6,
    10258: 6, 76901: 6, 76417: 6, 71888: 6, 40567: 5, 76897: 5, 42215: 6, 67006: 6,
    76125: 5, 40460: 4, 21375: 6, 11515: 6, 75356: 6, 75379: 6, 76457: 6, 11516: 6,
    60134: 6, 76907: 6, 10356: 6, 11519: 6, 75349: 6, 10313: 6, 21323: 6, 11522: 6,
    10247: 6, 40448: 3, 43222: 6, 11532: 6,
  };
  const batch4ImageCounts = {
    75467: 6, 42248: 6, 60536: 6, 67012: 6, 11392: 6, 71883: 6, 60528: 6, 42254: 6,
    43340: 6, 60535: 6, 67005: 6, 72060: 6, 75482: 6, 76483: 6, 76487: 6, 80123: 6,
    43057: 6, 71882: 6, 76482: 6, 77084: 6, 43324: 6, 75478: 6, 75495: 6, 71881: 6,
    71889: 6, 75466: 6, 80122: 6, 60527: 6, 60534: 6, 67008: 6, 72058: 6, 76481: 6,
    67022: 6, 67023: 6, 71879: 6, 31404: 6, 40994: 6, 40995: 6, 42717: 6, 71877: 6,
    72057: 6, 75470: 6, 60520: 6, 60521: 6, 31397: 6, 31401: 6, 31403: 6, 60517: 6,
    60541: 6, 67009: 6, 72056: 6, 72061: 6, 75476: 6, 42246: 6, 42247: 6, 77280: 6,
    11046: 6, 40992: 6, 40993: 6, 60539: 6, 75464: 6, 11518: 6, 31396: 6, 31400: 6,
    60519: 6, 60526: 6, 60533: 6, 71875: 6, 71876: 6, 72055: 6, 77088: 6, 60518: 6,
    11229: 6, 31395: 6, 31398: 6, 31411: 6, 67002: 6, 72054: 6, 75463: 6, 76479: 6,
  };
  const batch5ImageCounts = {
    40977: 6, 60530: 6, 31399: 6, 42244: 6, 60515: 6, 60516: 6, 60532: 6, 71873: 6,
    71880: 6, 72052: 6, 60513: 6, 60514: 6, 11533: 6, 11534: 6, 11535: 6, 11536: 6,
    11537: 6, 30739: 1, 30740: 3, 30741: 3, 30742: 3, 30744: 4, 30745: 3, 30747: 4,
    30748: 4, 30749: 4, 30751: 4, 30752: 4, 30753: 4, 30757: 3, 30758: 4, 30761: 3,
    40903: 6, 40904: 6, 42243: 1, 50028: 6, 6695501: 3, 75373: 6, 76354: 6, 43302: 6,
    75891: 5, 71799: 6, 71861: 6, 10302: 6, 21348: 6, 21373: 6, 76909: 6, 10256: 6,
    21067: 6, 10295: 6, 10365: 6, 31221: 6, 76896: 5, 21353: 6, 11370: 6, 76139: 6,
    76294: 6, 75442: 6, 76191: 6, 21356: 6, 76473: 6, 40524: 5, 76300: 6, 72154: 6,
    76385: 6, 21363: 6, 11378: 6, 21316: 6, 75640: 6, 42228: 6, 10329: 6, 41843: 6,
    42240: 6, 75375: 6, 75409: 6, 11374: 6, 75146: 2, 21344: 6, 11386: 6, 76389: 6,
  };
  const batch6ImageCounts = {
    21044: 6, 40450: 2, 75339: 6, 40566: 3, 10271: 6, 21317: 6, 21333: 6, 60283: 6,
    21324: 6, 75307: 6, 75340: 6, 75353: 6, 76200: 6, 76107: 6, 76903: 6, 75279: 6,
    40335: 5, 75400: 6, 76914: 6, 7958: 6, 9509: 6, 75184: 6, 30708: 5, 40573: 6,
    10369: 6, 40478: 6, 21343: 6, 76271: 6, 77092: 6, 21359: 6, 10272: 6, 21063: 6,
    43263: 6, 10354: 6, 71411: 6, 10323: 6, 10335: 6, 76454: 6, 76437: 6, 10341: 6,
    76968: 6, 71837: 6, 42177: 6, 71814: 6, 21327: 6, 42130: 6, 10350: 6, 10332: 6,
    21332: 6, 21341: 6, 21061: 6, 42207: 6, 10360: 6, 42206: 6, 76355: 6, 21369: 6,
    31220: 6, 72152: 6, 75453: 6, 77984: 6, 71872: 6, 77082: 6, 42239: 6, 72050: 6,
    43020: 5, 11385: 6, 43018: 6, 75455: 6, 72051: 6, 75646: 6, 75447: 6, 21367: 6,
    76466: 6, 75454: 6, 40955: 6, 75459: 6, 72306: 6, 43300: 6, 43301: 6, 42231: 6,
  };
  const batch7ImageCounts = {
    30407: 3, 75964: 6, 75097: 3, 75885: 4, 75363: 6, 10228: 6, 30653: 2, 75366: 5,
    40451: 6, 42096: 6, 21043: 6, 60287: 6, 40484: 1, 75213: 3, 21338: 6, 75378: 6,
    40601: 6, 10368: 6, 42030: 6, 76902: 6, 75376: 6, 76934: 6, 76918: 6, 76919: 6,
    10185: 6, 76924: 6, 75893: 5, 910053: 6, 910055: 6, 910058: 6, 10317: 6, 77078: 6,
    21360: 6, 910054: 6, 10320: 6, 43242: 6, 42171: 6, 42182: 6, 21354: 6, 910051: 6,
    75417: 6, 75371: 6, 10352: 6, 60470: 6, 71848: 6, 60508: 4, 60473: 6, 76161: 6,
    42141: 6, 71395: 6, 42125: 6, 10318: 6, 21351: 6, 31212: 6, 42704: 6, 11381: 6,
    42224: 6, 11384: 6, 71870: 6, 21066: 6, 71515: 6, 11376: 6, 76344: 6, 71860: 6,
    11382: 6, 75446: 6, 21370: 6, 11379: 6, 72168: 6, 42691: 6, 71869: 6, 76478: 6,
    72423: 6, 11380: 6, 21372: 6, 43031: 6, 11387: 6, 11389: 6, 11383: 6, 31218: 6,
  };
  const batch7bImageCounts = {
    75381: 6, 76920: 3, 75389: 6, 75981: 6, 75401: 6, 77242: 6, 31215: 6, 76444: 6,
    42157: 6, 42202: 6, 42175: 3, 77093: 6, 80121: 6, 11372: 6, 76342: 6, 60494: 1,
  };
  const batch8ImageCounts = {
    70911: 6, 10257: 6, 77015: 6, 10182: 6, 75886: 4, 30364: 1, 10244: 6, 75880: 6,
    10327: 6, 75245: 6, 75402: 6, 6860: 5, 75364: 6, 10269: 6, 10277: 6, 42107: 6,
    76123: 5, 75888: 4, 30342: 1, 75388: 6, 75394: 6, 21046: 5, 75909: 6, 75377: 6,
    75385: 6, 76038: 3, 75399: 6, 42639: 6, 71486: 6, 76286: 6, 10337: 6, 10358: 6,
    42214: 6, 75323: 6, 76419: 6, 75365: 6, 21358: 6, 72037: 6, 42160: 6, 42176: 3,
    42670: 6, 75435: 6, 21060: 6, 60337: 6, 75413: 6, 71847: 6, 10357: 6, 21062: 6,
    75685: 6, 76976: 6, 43245: 6, 10937: 6, 21350: 6, 10321: 6, 40888: 6, 40918: 6,
    40914: 6, 40898: 6, 10371: 6, 40889: 6, 76352: 6, 76348: 6, 76347: 6, 40880: 6,
    76788: 6, 76787: 6, 40899: 6, 40897: 6, 40875: 6, 40874: 6, 40868: 6, 40866: 6,
    40865: 6, 40862: 6, 21371: 6, 40900: 6, 76345: 6, 76340: 6, 75456: 5, 71053: 1,
  };
  const batch9ImageCounts = {
    10190: 6, 75899: 6, 10194: 6, 21006: 6, 10315: 6, 10219: 6, 60083: 6, 76395: 6,
    75023: 6, 10233: 6, 75056: 5, 76899: 6, 76910: 6, 40806: 6, 10314: 6, 10328: 6,
    60056: 6, 75398: 6, 72046: 6, 40725: 6, 40426: 3, 40658: 3, 60304: 6, 10343: 6,
    43230: 6, 31208: 6, 60404: 6, 76328: 6, 76453: 6, 60368: 6, 42210: 6, 43269: 6,
    71500: 6, 75374: 6, 76440: 6, 31141: 6, 80058: 6, 10428: 6, 21058: 6, 75428: 6,
    75639: 6, 76324: 6, 42673: 6, 76423: 6, 43247: 6, 71485: 6, 10241: 6, 10367: 6,
    10351: 6, 10361: 6, 31168: 6, 75430: 6, 76325: 6, 71846: 6, 11227: 6, 71054: 1,
    43026: 6, 43024: 6, 43298: 6, 60510: 4, 42698: 6, 40859: 6, 40919: 6, 40858: 6,
    40975: 6, 40901: 6, 72160: 6, 75645: 6, 77983: 6, 42236: 6, 43030: 6, 75644: 6,
    72164: 6, 42235: 6, 72150: 6, 72537: 6, 75643: 6, 75647: 6, 76339: 6, 77982: 6,
  };
  const batch10ImageCounts = {
    77243: 6, 30343: 2, 40619: 6, 40547: 6, 10344: 6, 40377: 3, 60205: 5, 40469: 3,
    30435: 2, 75412: 6, 30420: 1, 40776: 6, 75369: 5, 75407: 6, 10349: 6, 31147: 6,
    76424: 6, 40425: 3, 40746: 6, 21047: 3, 75380: 6, 10339: 6, 10696: 6, 75395: 4,
    30434: 2, 71426: 6, 10330: 6, 75691: 6, 43267: 6, 31216: 6, 21347: 6, 43019: 6,
    21366: 6, 31388: 6, 75416: 6, 75393: 6, 10345: 6, 10391: 5, 10355: 6, 75403: 6,
    21349: 6, 77073: 6, 76429: 6, 75889: 4, 10340: 6, 75392: 6, 10334: 6, 10359: 6,
    31213: 6, 76313: 6, 21352: 5, 71858: 6, 76304: 6, 75461: 6, 30729: 5, 77263: 6,
    40896: 6, 77264: 6, 30730: 5, 75451: 6, 11512: 6, 75641: 6, 42233: 1, 11513: 2,
    75642: 6, 42238: 6, 31394: 6, 11507: 6, 42234: 6, 21582: 6, 77059: 6, 77978: 6,
    77119: 6, 77977: 6, 43029: 6, 43028: 6, 31392: 6, 77120: 6, 77981: 6, 11212: 6,
  };
  const batch11ImageCounts = {
    40409: 5, 75872: 6, 21027: 5, 21045: 6, 75873: 6, 41620: 5, 30361: 4, 75432: 6,
    76186: 6, 30461: 2, 40649: 6, 75431: 6, 10698: 6, 30370: 1, 21035: 4, 60312: 6,
    71805: 6, 31134: 6, 42154: 6, 30525: 3, 75433: 6, 71866: 6, 76923: 6, 75404: 6,
    76253: 6, 80103: 6, 76255: 6, 21279: 6, 21361: 6, 21376: 6, 21597: 6, 31387: 6,
    42209: 6, 42703: 6, 42705: 6, 43008: 6, 43025: 6, 43244: 6, 43297: 6, 60367: 6,
    60419: 6, 60445: 6, 60501: 6, 60502: 6, 71834: 6, 71836: 6, 75583: 6, 76314: 6,
    76323: 6, 76346: 6, 76450: 6, 76463: 6, 76471: 6, 76474: 6, 11214: 6, 40912: 6,
    40894: 6, 76356: 6, 43017: 6, 43023: 6, 10462: 6, 10464: 6, 10469: 6, 10472: 6,
    10478: 6, 10479: 6, 10480: 6, 11045: 6, 11209: 6, 11211: 6, 11216: 6, 11221: 6,
    11505: 6, 11511: 6, 11514: 6, 21368: 6, 21592: 6, 21593: 6, 21594: 6, 21595: 6,
  };
  const batch12ImageCounts = {
    40712: 4, 21178: 6, 40615: 6, 60407: 6, 21342: 6, 60238: 4, 75418: 3, 30662: 4,
    40681: 5, 60155: 6, 76196: 6, 76274: 6, 60133: 6, 71819: 6, 76231: 6, 10331: 6,
    40422: 3, 60201: 4, 40371: 1, 31140: 6, 40417: 3, 40145: 2, 60383: 6, 42151: 6,
    75370: 4, 30665: 3, 40355: 6, 76973: 6, 77077: 6, 77985: 6, 80119: 6, 76786: 6,
    77081: 6, 76232: 6, 10338: 6, 31167: 6, 60423: 3, 11375: 6, 43268: 6, 71477: 6,
    76451: 6, 60511: 6, 71820: 6, 71868: 6, 71871: 6, 76781: 6, 76350: 6, 43022: 6,
    43014: 6, 11503: 6, 31389: 6, 21596: 6, 76281: 6, 75638: 6, 76334: 6, 76335: 6,
    75441: 6, 76332: 6, 11373: 6, 77257: 6, 76331: 6, 76459: 6, 30723: 3, 71052: 1,
    60488: 6, 71851: 6, 75444: 6, 60487: 6, 60498: 6, 30727: 3, 11509: 6, 11508: 6,
    60478: 6, 77262: 6, 71051: 1, 60485: 6, 75460: 6, 11506: 6, 72151: 6, 76333: 6,
  };
  const batch13ImageCounts = {
    75405: 6, 42138: 6, 71818: 6, 30341: 1, 40491: 3, 60233: 3, 30685: 3, 76390: 6,
    77244: 6, 77237: 6, 30663: 3, 71827: 6, 77251: 6, 76935: 6, 80104: 6, 40646: 5,
    40675: 5, 40411: 6, 75911: 6, 40348: 5, 71810: 6, 76095: 5, 77241: 6, 40761: 4,
    30650: 2, 10353: 6, 40623: 5, 21278: 6, 76785: 6, 10461: 6, 42179: 6, 21345: 6,
    75408: 6, 75429: 6, 31214: 6, 42170: 3, 76251: 6, 76447: 6, 10362: 6, 76330: 6,
    76295: 6, 21355: 6, 80117: 6, 60444: 6, 71867: 5, 21064: 6, 72036: 6, 80118: 6,
    43015: 6, 42664: 6, 42688: 6, 43016: 6, 71832: 6, 75445: 6, 40893: 6, 71854: 6,
    71863: 6, 77259: 6, 77261: 6, 31376: 6, 76460: 6, 60480: 6, 76343: 6, 75448: 6,
    77258: 6, 40921: 6, 31377: 6, 42221: 6, 76467: 6, 60486: 6, 60490: 6, 71859: 6,
    42218: 6, 40891: 6, 71862: 6, 71849: 6, 71850: 6, 40911: 3, 71855: 6, 60495: 6,
  };
  const batch14ImageCounts = {
    30683: 3, 60401: 6, 75390: 6, 76213: 6, 76428: 6, 76254: 6, 30570: 1, 30682: 2,
    75525: 2, 10230: 6, 10363: 6, 76316: 6, 76964: 6, 43279: 6, 60235: 3, 76194: 6,
    76925: 6, 40468: 3, 76404: 6, 10370: 6, 31145: 6, 60452: 6, 40647: 5, 40700: 5,
    40521: 6, 40527: 3, 40630: 5, 40719: 6, 76414: 6, 21357: 6, 43249: 3, 75406: 6,
    76433: 6, 71843: 6, 76285: 6, 10372: 6, 10375: 6, 60506: 6, 75458: 6, 43257: 6,
    42227: 6, 21273: 6, 43262: 6, 76329: 6, 42226: 6, 76458: 6, 42616: 6, 31386: 6,
    43010: 6, 21282: 6, 42652: 6, 43292: 6, 42229: 6, 43296: 6, 42223: 6, 76337: 6,
    11504: 6, 21583: 6, 60479: 6, 75452: 6, 40915: 6, 42681: 6, 21586: 6, 43011: 6,
    76336: 6, 76349: 6, 77117: 6, 11501: 6, 21365: 6, 31384: 6, 42225: 4, 43012: 6,
    31385: 6, 60483: 6, 60493: 4, 71856: 6, 11510: 6, 75439: 6, 21584: 6, 30736: 3,
  };
  const expected = [...pilot, ...batch1, ...Object.keys(batch2ImageCounts), ...Object.keys(batch3ImageCounts), ...Object.keys(batch4ImageCounts), ...Object.keys(batch5ImageCounts), ...Object.keys(batch6ImageCounts), ...Object.keys(batch7ImageCounts), ...Object.keys(batch7bImageCounts), ...Object.keys(batch8ImageCounts), ...Object.keys(batch9ImageCounts), ...Object.keys(batch10ImageCounts), ...Object.keys(batch11ImageCounts), ...Object.keys(batch12ImageCounts), ...Object.keys(batch13ImageCounts), ...Object.keys(batch14ImageCounts)];
  assert.deepEqual(Object.keys(richSetContent).sort(compareText), expected.sort(compareText));
  const imgSrc = readFileSync(join(outDir, '.htaccess'), 'utf8').match(/img-src ([^;]+)/)[1].split(' ');
  for (const source of ["'self'", 'data:', 'https://images.brickset.com', r2Origin]) assert.ok(imgSrc.includes(source));
  const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
  const assetVersion = '?v=20270102c';
  for (const [set, rich] of Object.entries(richSetContent)) {
    const html = setDocument(set);
    const identity = `LEGO ${set} ${setName(productsBySet.get(set))}`;
    const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
    assert.ok([`${identity} Price UK – Compare Deals | ZoeBrick`, `${identity} Price UK | ZoeBrick`].includes(title), title);
    const meta = decode(html.match(/<meta name="description" content="([^"]+)">/)[1]);
    assert.equal(meta, rich.metaDescription);
    assert.equal(productJsonLd(html).description, rich.overview);
    assert.deepEqual(productJsonLd(html).image, rich.images.map(({ src }) => new URL(src + assetVersion, site).href));
    const gallery = html.match(/<section class="set-gallery"[\s\S]*?<\/section>/)[0];
    const images = [...gallery.matchAll(/<img src="([^"]+)" width="(\d+)" height="(\d+)" alt="([^"]*)" loading="(eager|lazy)">/g)]
      .map(([, src, width, height, alt, loading]) => ({ src, width: Number(width), height: Number(height), alt: decode(alt), loading }));
    assert.deepEqual(images, [rich.images[0], ...rich.images].map(({ src, width, height, alt }, index) =>
      ({ src: src + assetVersion, width, height, alt, loading: index === 0 ? 'eager' : 'lazy' })));
    assert.equal([...gallery.matchAll(/<a href=/g)].length, rich.images.length);
    assert.deepEqual(Object.keys(rich), [
      'metaDescription', 'overview', 'buyerHighlights', 'faqs', 'images', 'youtubeVideos', 'instagramEmbeds', 'updated',
    ]);
    assert.ok(nonempty(rich.metaDescription) && nonempty(rich.overview));
    assert.equal(rich.buyerHighlights.length, 5);
    assert.ok(rich.buyerHighlights.every(nonempty));
    assert.equal(rich.faqs.length, 4);
    for (const faq of rich.faqs) {
      assert.deepEqual(Object.keys(faq), ['q', 'a']);
      assert.ok(nonempty(faq.q) && nonempty(faq.a));
    }
    assert.ok(Array.isArray(rich.youtubeVideos) && Array.isArray(rich.instagramEmbeds));
    assert.match(rich.updated, /^\d{4}-\d{2}-\d{2}$/);
    if (!pilot.includes(set)) {
      assert.equal(rich.updated, batch1.includes(set) ? '2026-12-18' : set in batch2ImageCounts ? '2026-12-19' : set in batch3ImageCounts ? '2026-12-20' : set in batch4ImageCounts ? '2026-12-21' : set in batch5ImageCounts ? '2026-12-22' : set in batch6ImageCounts ? '2026-12-23' : set in batch14ImageCounts ? '2027-01-02' : set in batch13ImageCounts ? '2027-01-01' : set in batch12ImageCounts ? '2026-12-31' : set in batch11ImageCounts ? '2026-12-30' : set in batch10ImageCounts ? '2026-12-29' : set in batch9ImageCounts ? '2026-12-28' : set in batch8ImageCounts ? '2026-12-27' : '2026-12-26');
      assert.deepEqual(rich.youtubeVideos, []);
      assert.deepEqual(rich.instagramEmbeds, []);
      assert.equal(rich.images.length, batch1.includes(set) ? 6 : batch2ImageCounts[set] ?? batch3ImageCounts[set] ?? batch4ImageCounts[set] ?? batch5ImageCounts[set] ?? batch6ImageCounts[set] ?? batch7ImageCounts[set] ?? batch7bImageCounts[set] ?? batch8ImageCounts[set] ?? batch9ImageCounts[set] ?? batch10ImageCounts[set] ?? batch11ImageCounts[set] ?? batch12ImageCounts[set] ?? batch13ImageCounts[set] ?? batch14ImageCounts[set]);
    }
    assert.ok(html.includes(`<meta property="og:image" content="${productJsonLd(html).image[0]}">`));
    const altName = set === '60509' ? 'LEGO 60509 Harbour Freight Train' : identity;
    for (const [index, image] of rich.images.entries()) {
      assert.deepEqual(Object.keys(image), ['src', 'width', 'height', 'alt', 'kind']);
      const { src, width, height, alt, kind } = image;
      assert.ok([width, height].every((value) => Number.isInteger(value) && value > 0));
      assert.equal(kind, index ? 'additional' : 'main');
      assert.equal(alt, altName + (index ? ` - official additional photo ${index}` : ' - main product photo'));
      const path = `/${set}/${set}-${index + 1}.webp`;
      if (pilot.includes(set)) {
        assert.equal(src, '/product-images' + path);
        assert.ok(existsSync(join('public', src)), src);
      } else assert.equal(src, r2Origin + '/sets' + path);
    }
    assert.ok(decode(html).includes(`<p>${rich.overview}</p>`));
    for (const item of rich.buyerHighlights) assert.ok(decode(html).includes(`<li>${item}</li>`));

    const schema = jsonLd(html);
    const faq = schema.find((entry) => entry['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity, rich.faqs.map(({ q, a }) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
    })));
    for (const { q, a } of rich.faqs) assert.ok(decode(html).includes(`<summary>${q}</summary><p>${a}</p>`));
    const legacyVideos = setVideos(productsBySet.get(set));
    const legacyYoutube = legacyVideos.filter(({ mediaType }) => mediaType === 'youtube')
      .map(({ title, youtubeId }) => ({ title, videoId: youtubeId }));
    const hasMedia = Boolean(legacyVideos.length + rich.youtubeVideos.length + rich.instagramEmbeds.length);
    assert.equal((html.match(/<h2>Videos &amp; Community Posts<\/h2>/g) ?? []).length, Number(hasMedia), set);
    assert.doesNotMatch(html, /<h2>Product videos<\/h2>/, set);
    assert.doesNotMatch(html, /<iframe[^>]+youtube-nocookie|<script[^>]+instagram\.com\/embed\.js/);
    assert.deepEqual(schema.filter((entry) => entry['@type'] === 'VideoObject'),
      legacyYoutube.concat(rich.youtubeVideos).map(({ title, videoId }) => ({
        '@context': 'https://schema.org', '@type': 'VideoObject', name: title,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      })));
    for (const { videoId, url, title, creator } of rich.youtubeVideos) {
      assert.ok(html.includes(`data-youtube-embed="https://www.youtube-nocookie.com/embed/${videoId}"`));
      assert.ok(decode(html).includes(`href="${url}" target="_blank" rel="noopener noreferrer">${title}</a><div>${creator}</div>`));
    }
    for (const { url } of rich.instagramEmbeds) {
      assert.ok(html.includes(`<template><blockquote class="instagram-media" data-instgrm-permalink="${url}"`));
      assert.ok(html.includes(`<figcaption><a href="${url}" target="_blank" rel="noopener noreferrer">`));
    }
  }
  for (const { set } of products) {
    if (!richSetContent[set]) assert.doesNotMatch(setDocument(set), /rich-set\.js|set-gallery-main|FAQPage|Videos &amp; Community Posts/, set);
  }
});

test('the set gallery switches images and YouTube inserts its player only on activation', () => {
  const galleryListeners = {};
  const videoListeners = {};
  const main = {};
  const currentThumbnail = { removeAttribute: (name) => assert.equal(name, 'aria-current') };
  const attributes = new Map();
  const image = { alt: 'A second view', width: 600, height: 400 };
  const thumbnail = {
    href: '/product-images/10214/second.webp',
    querySelector: () => image,
    setAttribute: (name, value) => attributes.set(name, value),
  };
  const gallery = {
    addEventListener: (type, listener) => { galleryListeners[type] = listener; },
    querySelector: (selector) => selector === '[aria-current]' ? currentThumbnail : selector === '.set-photo-zoom' ? zoom : main,
  };
  const zoom = {};
  const created = [];
  let inserted;
  const player = { focus() { this.focused = true; } };
  const button = {
    hidden: true,
    dataset: { title: 'Review', youtubeEmbed: 'https://www.youtube-nocookie.com/embed/JaYLdJBIOiE' },
    addEventListener: (type, listener) => { videoListeners[type] = listener; },
    closest: () => ({ replaceChildren: (element) => { inserted = element; } }),
  };
  runInNewContext(readFileSync('public/rich-set.js', 'utf8'), {
    document: {
      querySelector: () => gallery,
      querySelectorAll: (selector) => selector === '[data-youtube-embed]' ? [button] : [],
      createElement: (tag) => { created.push(tag); return player; },
    },
  });
  assert.deepEqual(created, []);
  assert.equal(button.hidden, false);
  let prevented = false;
  galleryListeners.click({
    target: { closest: () => thumbnail },
    preventDefault: () => { prevented = true; },
  });
  assert.equal(prevented, true);
  assert.deepEqual(main, { ...image, src: thumbnail.href });
  assert.equal(zoom.href, thumbnail.href);
  assert.equal(attributes.get('aria-current'), 'true');

  videoListeners.click();
  assert.deepEqual(created, ['iframe']);
  assert.equal(inserted.src, button.dataset.youtubeEmbed + '?autoplay=1');
  assert.equal(inserted.title, button.dataset.title);
  assert.equal(inserted.focused, true);
});

test('Instagram activates its template on click and shares the official script', () => {
  const scripts = [];
  const posts = [];
  const buttons = ['first post', 'second post'].map((post) => ({
    hidden: true,
    addEventListener(type, listener) { this.activate = listener; },
    after: (block) => posts.push(block),
    remove() {},
    parentElement: {
      querySelector: (selector) => selector === 'template'
        ? { content: { cloneNode: () => post } }
        : { focus() {} },
    },
  }));
  runInNewContext(readFileSync('public/rich-set.js', 'utf8'), {
    window: {},
    document: {
      querySelector: () => ({ addEventListener() {} }),
      querySelectorAll: (selector) => selector === '[data-instagram-load]' ? buttons : [],
      createElement: (tag) => ({ tag, addEventListener() {} }),
      head: { append: (script) => scripts.push(script) },
    },
  });
  assert.deepEqual(posts, []);
  assert.deepEqual(scripts, []);
  for (const button of buttons) {
    assert.equal(button.hidden, false);
    button.activate();
  }
  assert.deepEqual(posts, ['first post', 'second post']);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].tag, 'script');
  assert.equal(scripts[0].src, 'https://www.instagram.com/embed.js');
});

test('Contact Us provides only the ZoeBrick email and lists the enquiry types', () => {
  const html = document('/contact/');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>Contact Us \| ZoeBrick<\/title>/);
  assert.match(html, /<li><a href="\/">Home<\/a><\/li><li aria-current="page">Contact Us<\/li>/);
  assert.doesNotMatch(html, /<(?:form|address)\b|href=["']tel:/i);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main);
  assert.deepEqual(main.match(/<div class="static-privacy">([\s\S]*?)<\/div>/)?.[1].trim().split('\n'), [
    '<h1>Contact Us</h1>',
    '<p>Email <a href="mailto:hello@zoebrick.com">hello@zoebrick.com</a> for:</p>',
    '<ul>',
    '<li>General enquiries</li>',
    '<li>Corrections to recorded prices or catalogue data</li>',
    '<li>Partnership or affiliate enquiries</li>',
    '</ul>',
  ]);
  assert.match(document('/privacy/'), /For privacy questions, see the <a href="\/contact\/">Contact Us page<\/a>/);
});

test('About us explains the site and says the shop sets the final price', () => {
  const html = document('/about/');
  assert.match(html, /<title>About us \| ZoeBrick<\/title>/);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.match(main, /<h1>About us<\/h1>/);
  assert.match(main, /The price the shop charges when you buy is the final price\./);
  assert.match(main, /not affiliated with, sponsored by or endorsed by the LEGO Group/);
  for (const path of ['/deals/', '/compare-prices/', '/retiring-soon/', '/affiliate-disclosure/']) {
    assert.ok(main.includes(`href="${path}"`), path);
  }
});

test('the affiliate disclosure explains commissions, search and product links, and recorded prices', () => {
  const html = document('/affiliate-disclosure/');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<li><a href="\/">Home<\/a><\/li><li aria-current="page">Affiliate disclosure<\/li>/);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main.includes(`<p>${associateStatement}</p>`));
  assert.ok(main.includes('<p>Data sources: Set names, themes and piece counts come from the <a href="https://rebrickable.com/downloads">Rebrickable catalogue</a> (rebrickable.com).</p>'));
  assert.match(main, /earn a commission .* qualifying purchase on Amazon UK\. This does not change the price you pay\./);
  assert.match(main, /Most Amazon UK affiliate links open Amazon UK search results\./);
  assert.match(main, /The Entertainer links are Awin affiliate links/);
  assert.match(main, /qualifying purchases through these links without changing the price you pay/);
  assert.match(main, /links directly to an Amazon UK product only when a verified ASIN has been recorded in the override map\./);
  assert.match(main, /Affiliate links do not guarantee a product listing or a price\./);
  assert.match(main, /dated retailer and marketplace sources shown on each set page\. Amazon does not supply these recorded prices\./);
  assert.match(main, /<a href="\/contact\/">Contact Us page<\/a> \(hello@zoebrick\.com\)/);
  assert.doesNotMatch(main, /<(?:form|img)\b/);
});

const amazonRow = (html) => html.match(/<li\b(?=[^>]* class="static-amazon(?: cheapest-in-market)?")[^>]*>([\s\S]*?)<\/li>/)?.[1];

const marketHeading = '<h2>Prices by market<sup class="fx-ref"><a href="#fx-note" aria-label="Exchange rate note">*</a></sup></h2>';
const noPrices = /<p>No (?:dated prices recorded|current prices)<\/p>/;
const priceSection = (html) => html.split(/<h2>(?:Prices by market(?:<sup[^]*?)?|Announced price)<\/h2>/)[1].split('</section>')[0];
const priceRows = (html) => [...priceSection(html).matchAll(/<li(?: [^>]*)?>[\s\S]*?<\/li>/g)]
  .map(([row]) => row);
const sellerRow = (set, seller) => priceRows(setDocument(set)).find((row) => row.includes(`>${seller}</a>`));

test('the latest Brickset monthly RRPs appear on catalogue cards and in Prices by market', () => {
  const sitemap = readFileSync(join(outDir, 'sitemap.xml'), 'utf8');
  const monthlyPrices = observations.filter(({ source, checkedDate }) =>
    source === 'Brickset LEGOCom.UK.retailPrice' && checkedDate === '2026-12-20');
  assert.equal(monthlyPrices.length, 109);
  const expected = new Map(bricksetMonthly.releases.map((row) => [row.set, row]));
  assert.equal(new Set(monthlyPrices.map(({ setNumber }) => setNumber)).size, 109);
  for (const price of monthlyPrices) {
    const set = price.setNumber;
    assert.deepEqual([price.marketId, price.currency, price.seller, price.sourceType, price.amount, price.sellerUrl],
      ['UK', 'GBP', 'LEGO UK', 'official-rrp', expected.get(set)?.ukRrp, expected.get(set)?.bricksetUrl], set);
    const product = productsBySet.get(set);
    assert.ok(product, set);
    const path = setPath(product);
    assert.ok(sitemap.includes(`<loc>${new URL(path, site).href}</loc>`), set);
    const category = categoryHref(product.theme);
    const categoryPages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(([, url]) => new URL(url).pathname)
      .filter((route) => route === category || route.startsWith(category + 'page/'));
    const card = categoryPages.flatMap((route) => productCards(document(route)))
      .find((markup) => cardPaths(markup).includes(path));
    const amount = formatPrice(price.amount, 'GBP');
    assert.ok(card, set);
    assert.ok([...card.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].some(([link]) =>
      link.includes(retailerPriceUrl(price)) && link.includes(amount) && link.includes('UK · LEGO UK')), set);
    assert.ok(priceRows(document(path)).some((row) =>
      row.includes(amount + ' GBP') && row.includes(retailerPriceUrl(price)) && row.includes('LEGO UK')), set);
  }
  for (const set of bricksetMonthly.releases.filter(({ ukRrp }) => ukRrp === null).map(({ set }) => set)) {
    const product = productsBySet.get(set);
    const path = setPath(product);
    assert.ok(sitemap.includes(`<loc>${new URL(path, site).href}</loc>`), set);
    assert.deepEqual(productPrices(product), [], set);
    assert.match(priceSection(setDocument(set)), /No dated prices recorded/);
    assert.ok(!priceRows(setDocument(set)).some((row) => /£[0-9]/.test(row)), set);
  }
});

test('71054 has a static set page and sitemap entry with a linked UK announced RRP', () => {
  const product = productsBySet.get('71054');
  const path = setPath(product);
  const html = document(path);
  const sitemap = readFileSync(join(outDir, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes(`<loc>${new URL(path, site).href}</loc>`));
  const category = document(categoryHref(product.theme));
  const card = productCards(category).find((markup) => cardPaths(markup).includes(path));
  assert.match(card, /href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*><strong>£3\.49<\/strong><small>UK · LEGO UK<\/small><\/a>/);
  assert.match(html, /<h1>Lego 71054 Minifigures Series 30<\/h1>/);
  assert.match(html, /<dt>Theme<\/dt><dd>Collectible Minifigures<\/dd>/);
  assert.match(html, /<dt>Release<\/dt><dd>1 January 2027<\/dd>/);
  assert.match(html, /<dt>Age<\/dt><dd>5\+<\/dd>/);
  assert.match(html, /Each blind box contains one of 12 collectible minifigures/);
  assert.match(html, /\$4\.99 USD and €3\.99 EUR[^<]*<a href="https:\/\/brickset\.com\/sets\/71054-0">Product and price source<\/a>/);
  assert.doesNotMatch(html.split('<h2>Related sets</h2>')[0], /<dt>Pieces<\/dt><dd>\d|\p{Script=Han}|\b9\s+(?:minifigures|figures)/iu);
  const row = sellerRow('71054', 'LEGO UK');
  assert.match(row, /href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*>£3\.49 GBP/);
  assert.match(row, /> UK<\/span> · <a href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*>LEGO UK<\/a>/);
  assert.match(row, /Official RRP \(announced\)<\/small>/);
  assert.doesNotMatch(row, removedPriceDetails);
  assert.doesNotMatch(priceSection(html), /Cheapest|HK\$\d[^<]*HKD|NT\$\d[^<]*TWD/);
});

test('11391 has a single announced UK RRP on its Modular Buildings card and detail page', () => {
  const product = productsBySet.get('11391');
  const path = setPath(product);
  const card = productCards(document(categoryHref('Modular Buildings')))
    .find((markup) => cardPaths(markup).includes(path));
  assert.equal(product.image, '/product-images/11391-clock-tower.webp');
  assert.match(card, /<img[^>]*src="\/product-images\/11391-clock-tower\.webp\?v=20270102c"/);
  assert.match(card, /<span>Modular Buildings<\/span>/);
  assert.match(card, /3,264<small>pieces<\/small>/);
  assert.match(card, /1 January 2027 · Ages 18\+/);
  assert.match(card, /href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*><strong>£219\.99<\/strong><small>UK · LEGO UK<\/small><\/a>/);
  assert.doesNotMatch(card, /<em>|minifigures|price-offer/i);

  const html = document(path);
  const main = html.split('<h2>Related sets</h2>')[0];
  assert.match(main, /<h1>Lego 11391 Clock Tower<\/h1>/);
  assert.ok(main.includes(`<img src="${r2Origin}/sets/11391/11391-1.webp?v=20270102c"`));
  for (const [label, value] of [
    ['Theme', 'Modular Buildings'], ['Pieces', '3,264'], ['Age', '18+'], ['Release', '1 January 2027'],
  ]) {
    assert.ok(main.includes(`<dt>${label}</dt><dd>${value}</dd>`), label);
  }
  const [row] = priceRows(html);
  assert.equal(priceRows(html).length, 1);
  assert.equal(amazonRow(html), undefined);
  assert.match(row, /href="https:\/\/www\.lego\.com\/en-gb\/"[^>]*>£219\.99 GBP/);
  assert.match(row, /Official RRP \(announced\)/);
  assert.doesNotMatch(main, /Unconfirmed/);
  assert.match(main, /<dt>Minifigures<\/dt><dd>—<\/dd>/);
  assert.equal(productJsonLd(html).offers, undefined);
});

for (const { set, name, theme, path, pieces, amount, shopPrice, age, categoryPage = '' } of [
  {
    set: '42728', name: 'Heartlake City Art &amp; Design School', theme: 'Friends',
    path: '/friends/42728-heartlake-city-art-design-school/', pieces: '711', amount: '£64.99', shopPrice: 65, age: '8+', categoryPage: 'page/2/',
  },
  {
    set: '31222', name: 'Vincent van Gogh – Almond Blossom', theme: 'Art',
    path: '/art/31222-vincent-van-gogh-almond-blossom/', pieces: '2,903', amount: '£189.99',
  },
  {
    set: '11394', name: 'French Bulldog Puppy', theme: 'Icons',
    path: '/icons/11394-french-bulldog-puppy/', pieces: '1,417', amount: '£119.99', shopPrice: 120, age: '18+', categoryPage: 'page/2/',
  },
]) {
  test(`${set} shows its announced UK RRP and R2 image on the card and detail page`, () => {
    const product = productsBySet.get(set);
    assert.equal(products.filter((entry) => entry.set === set).length, 1);
    assert.equal(product.status, 'Announced');
    assert.equal(product.image, richSetContent[set].images[0].src);
    assert.equal(setPath(product), path);
    const card = productCards(document(categoryHref(theme) + categoryPage))
      .find((markup) => cardPaths(markup).includes(path));
    assert.ok(card);
    assert.ok(card.includes(`src="${product.image}"`));
    assert.ok(card.includes(`${pieces}<small>pieces</small>`));
    assert.ok(card.includes(`<p>1 January 2027${age ? ` · Ages ${age}` : ''}</p>`));
    const badge = shopPrice ? '<span class="cheapest-badge">Cheapest</span>' : '';
    assert.ok(card.includes(`<strong>${amount}</strong><small>UK · LEGO UK</small>${badge}</a>`));
    assert.doesNotMatch(card, /amazon\.co\.uk/i);
    if (shopPrice) {
      assert.ok(card.includes(`<span>UK · The Entertainer</span><strong>${formatPrice(shopPrice, 'GBP')}</strong>`));
      assert.equal(card.match(/Cheapest/g)?.length, 1);
    } else {
      assert.doesNotMatch(card, /Cheapest|price-offer/i);
    }

    const html = document(path);
    const main = html.split('<h2>Related sets</h2>')[0];
    assert.ok(main.includes(`<h1>Lego ${set} ${name}</h1>`));
    assert.ok(main.includes(`src="${product.image}?v=20270102c"`));
    assert.ok(main.includes(`<dt>Theme</dt><dd>${theme}</dd>`));
    assert.ok(main.includes(`<dt>Pieces</dt><dd>${pieces}</dd>`));
    assert.ok(main.includes('<dt>Release</dt><dd>1 January 2027</dd>'));
    assert.ok(main.includes(`<dt>Age</dt><dd>${age || setFacts[set]?.age || '—'}</dd>`));
    const rows = priceRows(html);
    assert.equal(rows.length, shopPrice ? 2 : 1);
    assert.ok(rows[0].includes(`>${amount} GBP<span`));
    assert.match(rows[0], /Official RRP \(announced\)/);
    assert.doesNotMatch(main, /See price on Amazon|amazon\.co\.uk/i);
    const { offers } = productJsonLd(html);
    if (shopPrice) {
      assert.ok(main.includes(marketHeading));
      assert.ok(rows[0].includes(badge));
      assert.match(rows[1], />The Entertainer<\/a>/);
      assert.ok(rows[1].includes(`>${formatPrice(shopPrice, 'GBP')} GBP<span`));
      assert.doesNotMatch(rows[1], /Cheapest/);
      assert.deepEqual(offers.map(({ seller, price, priceCurrency }) => [seller.name, price, priceCurrency]),
        [['The Entertainer', shopPrice, 'GBP']]);
    } else {
      assert.match(main, /<h2>Announced price<\/h2>/);
      assert.doesNotMatch(main, /Cheapest|Prices by market/);
      assert.equal(offers, undefined);
    }
    assert.ok(document(`/set/${set}/`).includes(`location.replace("${path}"`));
  });
}

test('reviews link to the correct publisher on both rich set pages', () => {
  for (const [set, url, publisher] of [
    ['75646', 'https://www.thebrickfan.com/lego-one-piece-garps-marine-battleship-75646-review/', 'The Brick Fan'],
    ['72054', 'https://bricksfanz.com/72054-racing-with-mario-set-review/', 'BricksFanz'],
  ]) {
    const html = setDocument(set);
    const reviews = html.match(/<section><h2>Reviews<\/h2>(.*?)<\/section>/)?.[1];
    assert.ok(reviews?.includes(`href="${url}" target="_blank" rel="noopener"`));
    assert.ok(reviews.includes(publisher));
    assert.match(html, /rich-set\.js/);
  }
});

test('42233 keeps the blind-box piece count unknown', () => {
  assert.equal(productsBySet.get('42233').pieces, null);
  const main = setDocument('42233').split('<h2>Related sets</h2>')[0];
  assert.match(main, /<dt>Pieces<\/dt><dd>—<\/dd>/);
  assert.doesNotMatch(main, /\b0[ -]pieces|Piece count is 0/i);
});

test('71054 shows all 12 locally hosted press renders with Brickset names', () => {
  const html = setDocument('71054');
  const gallery = html.match(/<section><h2>All 12 minifigures<\/h2>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(gallery);
  const figures = [...gallery.matchAll(/<figure class="detail-panel"><img src="(\/product-images\/71054-[a-z-]+\.webp)\?v=20270102c" width="(\d+)" height="(\d+)" alt="([^"]+)" loading="lazy"><figcaption>\4<\/figcaption><\/figure>/g)];
  assert.equal((gallery.match(/<img\b/g) ?? []).length, 12);
  assert.deepEqual(figures.map(([, , , , name]) => name), [
    'Game Show Host', 'Bear Costume Fan', 'Gondolier', 'Spa Customer', 'Florist', 'Cyber Samurai',
    'Squirrel Defender', 'Knight', 'Flower Elf', 'Crab Kaiju', 'Neo Drifter', 'Dog Trainer',
  ]);
  assert.equal(new Set(figures.map(([, image]) => image)).size, 12);
  assert.deepEqual(figures.map(([, image, width, height, name]) =>
    ({ image, width: Number(width), height: Number(height), name })),
  series30Figures.map(({ image, width, height, name }) => ({ image, width, height, name })));
  for (const [, image] of figures) assert.ok(existsSync(join(outDir, image)), image);
  assert.match(gallery, /Official press renders published with these figure names in the <a href="https:\/\/brickset\.com\/article\/136765\/lego-collectable-minifigures-series-30-revealed!">Brickset reveal<\/a> on <time datetime="2026-12-02">2 December 2026<\/time>/);
  assert.doesNotMatch(html, /instagram\.com|images\.brickset\.com|\b9[\s-]+(?:minifigures|figures?)\b/i);
  const facts = html.match(/<dl class="detail-panel static-facts">[\s\S]*?<\/dl>/)[0];
  assert.doesNotMatch(facts + gallery, /\b9[\s-]+pieces\b/i);
  const photo = richSetContent['71054'].images[0];
  assert.ok(html.includes(`<img src="${photo.src}?v=20270102c" width="490" height="690" alt="LEGO 71054 Minifigures Series 30 - main product photo" loading="eager">`));
});

test('sets use approved Amazon affiliate links and show the footer disclosure', () => {
  for (const { set, status } of products) {
    if (status === 'Unconfirmed') continue;
    const html = setDocument(set);
    const detail = html.split('<section><h2>Related sets</h2>')[0];
    const links = [...detail.matchAll(/<a\b[^>]*\bhref="(https:\/\/www\.amazon\.co\.uk\/[^"]*)"[^>]*>/g)];
    if (set === '11379') {
      assert.ok(links.length > 0);
      assert.ok(links.every(([, href]) => href === 'https://www.amazon.co.uk/'));
      assert.equal(amazonRow(priceSection(html)), undefined);
      assert.match(html, /As an Amazon Associate I earn from qualifying purchases/);
      continue;
    }
    if (!Object.hasOwn(amazonUkOwnerPrices, set)) {
      assert.equal(links.length, 0, set);
      continue;
    }
    assert.equal(links.length, 1, set);
    const [[anchor, href]] = links;
    const asin = amazonUkAsins[set];
    const direct = asin !== undefined;
    const expectedUrl = direct
      ? 'https://www.amazon.co.uk/dp/' + asin + '?tag=zoebrick-21'
      : 'https://www.amazon.co.uk/s?k=LEGO+' + set + '&tag=zoebrick-21';
    assert.equal(decode(href), expectedUrl, set);
    if (direct) assert.doesNotMatch(detail, /https:\/\/www\.amazon\.co\.uk\/s\?/, set);
    assert.match(anchor, / rel="sponsored nofollow noopener"/, set);
    assert.match(anchor, / target="_blank"/, set);
    assert.match(anchor, / class="static-amazon-button"/, set);

    const card = amazonRow(priceSection(html));
    assert.ok(card, set);
    assert.match(card, /🇬🇧<\/span> UK<\/span> · Amazon UK/, set);
    assert.doesNotMatch(card, /<img\b/, set);
    const label = direct ? 'Buy on Amazon' : 'View on Amazon.co.uk';
    assert.ok(card.includes(anchor + label + '</a>'), set);

    assert.doesNotMatch(html, /<section aria-label="Amazon UK (?:product|search)"/, set);
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer?.includes(associateStatement), set);
    assert.match(footer, /<a\b[^>]*href="\/affiliate-disclosure\/">Affiliate disclosure<\/a>/, set);
    assert.equal(html.split(associateStatement).length - 1, 1, set);

    for (const heading of ['Sources', 'Price history']) {
      const section = html.split('<section><h2>' + heading + '</h2>')[1]?.split('</section>')[0];
      assert.doesNotMatch(section ?? '', /amazon\.co\.uk|zoebrick-21/i, set);
    }
    const structured = jsonLd(html).find((entry) => entry['@type'] === 'Product');
    assert.doesNotMatch(JSON.stringify(structured.offers ?? []), /amazon\.co\.uk|zoebrick-21/i, set);
  }
});

test('the detail Amazon UK row displays only approved owner-supplied prices', () => {
  const approved = new Map([
    ['31215', ['/art/31215-vincent-van-gogh-sunflowers/', 'B0DHSF7W4X', '£114.99']],
    ['31218', ['/art/31218-japanese-cherry-blossom-landscape/', 'B0FPXFJKPN', '£94.99']],
    ['72537', ['/kpopdemonhunters/72537-derpy-tiger-and-sussie-bird/', 'B0GJDDY8FD', '£39.99']],
    ['11518', ['/botanicals/11518-lovely-plants/', 'B0HJ5MX8HD', '£17.99']],
    ['11501', ['/botanicals/11501-tulip-bouquet/', 'B01MZFEP7W', '£38.98']],
    ['11502', ['/botanicals/11502-sunflower-bouquet/', 'B0FPXGD4DQ', '£35.99']],
    ['31220', ['/art/31220-claude-monet-bridge-over-a-pond-of-water-lilies/', 'B0FPXG24C9', '£125.00']],
    ['76330', ['/dc/76330-batman-logo/', 'B0FPXD2Y9T', '£54.95']],
    ['67006', ['/marvel/67006-the-marvel-skyline/', 'B0HJ5SJBSK', '£82.99']],
    ['43018', ['/editions/43018-lionel-messi-celebration/', 'B0FTFTDTGR', '£68.95']],
    ['21067', ['/architecture/21067-tower-bridge/', 'B0GGPD67DQ', '£190.00']],
    ['67012', ['/art/67012-the-joker-wall-art-comic-cover/', 'B0HJ5VQB9C', '£140.99']],
    ['40824', ['/seasonal/40824-sweetheart-tweety-bird/', 'B0DSBG4T65', '£14.99']],
    ['72154', ['/pokemon/72154-iconic-trainer-moments-poke-ball/', 'B0GGSVDK17', '£149.98']],
    ['40815', ['/seasonal/40815-birthday-party-cake/', 'B0FHKYPTQB', '£10.00']],
    ['11383', ['/icons/11383-mayor-manor/', 'B01MZ9FW54', '£60.00']],
    ['77256', ['/speedchampions/77256-time-machine-from-back-to-the-future/', 'B0FPXDXXYR', '£15.99']],
    ['40808', ['/seasonal/40808-easter-bunny-and-chick-egg-hunt/', 'B0F7Y5JZST', '£5.49']],
  ]);
  for (const { set, status } of products) {
    if (status === 'Unconfirmed') continue;
    const html = setDocument(set);
    const card = amazonRow(html);
    if (!Object.hasOwn(amazonUkOwnerPrices, set)) {
      assert.equal(card, undefined, set);
      continue;
    }
    const price = amazonUkOwnerPrices[set];
    assert.equal(price.currency, 'GBP', set);
    assert.ok(card.startsWith('<strong>' + formatPrice(price.amount, price.currency) + ' GBP</strong>'), set);
    if (!approved.has(set)) continue;
    const [path, asin, amount] = approved.get(set);
    assert.equal(setPath(productsBySet.get(set)), path);
    assert.ok(card.includes('href="https://www.amazon.co.uk/dp/' + asin + '?tag=zoebrick-21"'), set);
    assert.ok(card.startsWith('<strong>' + amount + ' GBP</strong>'), set);
    assert.doesNotMatch(card, /Checked|Price supplied by site owner/, set);
    assert.doesNotMatch(html, /\b23\.49\b/, set);
  }
  for (const set of approved.keys()) assert.ok(Object.hasOwn(amazonUkOwnerPrices, set), set);
});

test('set pages list only shops with a recorded price', () => {
  for (const { set, status } of products) {
    if (status === 'Unconfirmed') continue;
    const html = setDocument(set);
    assert.doesNotMatch(priceSection(html), /See price on Amazon|Price unavailable|<ul[^>]*><\/ul>/, set);
    for (const row of priceRows(html)) assert.match(row, /<strong>[^]*?(?:£|HK\$|NT\$)[\d,.]+[^]*?<\/strong>/, set);
  }
  const piano = priceRows(setDocument('21323'));
  assert.ok(piano.length > 0);
  assert.ok(piano.every((row) => !row.includes('Amazon UK')));
});

test('observations from both owner-supplied Black Friday batches have valid prices and official UK sources', async () => {
  const sets = [
    '21330', '10356', '11370', '40820', '40806', '21369', '40865', '10352', '21356', '75397',
    '11383', '77259', '40795', '40879', '11504', '40802', '43284', '40814', '40824', '43010',
    '60482', '11376', '40674', '43029', '40807', '77053', '75416', '40808', '80118', '40884',
    '40819', '42234', '43030', '40957', '10294', '75639', '75406',
    '40863', '77075', '40803', '77058', '76339', '77037', '75400', '75451', '75445', '42199',
    '75645', '40816', '75642', '43291', '75446', '75428', '10461', '40924', '43033', '40743',
    '10444', '43262', '40801', '77076', '31391', '43268', '76470', '43018', '75414', '71512',
    '10450', '71492', '40955', '71514', '77059', '77077', '31171', '10451',
  ];
  assert.deepEqual(blackFridayRows.map(({ setNumber }) => setNumber), sets);
  const [{ legoUkOfficialPrices }, { legoUkNewStoreListings }] = await Promise.all(
    ['app/lego-uk-official-prices.ts', 'app/lego-uk-new-store-snapshot.ts'].map(loadCatalogueData),
  );
  for (const [set, row] of blackFridaySales) {
    const product = productsBySet.get(set);
    assert.ok(product, set);
    assert.ok(row.amount > 0 && row.listAmount > row.amount, set);
    if (product.rrp != null) assert.equal(row.listAmount, product.rrp, set);
    assert.deepEqual([row.currency, row.marketId, row.seller, row.sourceType, row.checkedDate],
      ['GBP', 'UK', 'LEGO UK', 'official-store', '2026-11-28'], set);
    assert.ok(!Object.hasOwn(row, 'availability'), set);
    assert.equal(row.offerEnds, '2026-11-30', set);
    const url = legoUkOfficialPrices[set]?.url ?? legoUkNewStoreListings[set]?.url ??
      'https://www.lego.com/en-gb/categories/sales-and-deals?page=6';
    assert.match(row.sellerUrl, /^https:\/\/www\.lego\.com\/en-gb\//, set);
    assert.equal(row.sellerUrl, url, set);
    assert.equal(row.source, url, set);
  }
});

test('the 91 toysdotcom checks record HK asking prices linked to the seller profile', () => {
  assert.equal(toysdotcomRows.length, 91);
  assert.equal(toysdotcomAsks.size, 91);
  for (const [set, row] of toysdotcomAsks) {
    assert.ok(productsBySet.has(set), set);
    assert.ok(Number.isInteger(row.amount) && row.amount > 0, set);
    assert.deepEqual(
      [row.marketId, row.currency, row.checkedDate, row.sourceType, row.condition],
      ['HK', 'HKD', '2026-11-28', 'marketplace-ask', 'Brand new'], set,
    );
    assert.equal(row.source, toysdotcomProfile, set);
    assert.equal(row.sellerUrl, toysdotcomProfile, set);
    assert.equal(row.note, 'User-supplied Carousell profile snapshot, 28 Nov 2026; asking price, not a completed sale; condition: Brand new; current stock not independently confirmed.', set);
    assert.ok(!Object.hasOwn(row, 'availability'), set);
  }
  for (const set of ['40873', '72306', '21375', '42232', '76339']) {
    assert.ok(!toysdotcomAsks.has(set), set);
  }
});

function assertCardRetailerLinks(markup, context) {
  const card = markup.replaceAll('<!-- -->', '');
  const sellerLabel = /<(?:span|small)>(?:UK|HK|TW) · ([^<]+)/g;
  const labels = [...card.matchAll(sellerLabel)];
  const checked = [...card.matchAll(/<a\b[^>]* href="([^"]+)"[^>]*>([^]*?)<\/a>/g)]
    .flatMap(([, href, text]) => [...text.matchAll(sellerLabel)].map(([, seller]) => {
      assert.ok(isRetailerPriceUrl(decode(seller), decode(href)), `${context}: ${seller} → ${href}`);
      return seller;
    }));
  assert.equal(checked.length, labels.length, context);
}

test('all recorded and rendered price links use the labelled retailer’s domain or approved tracking URL', () => {
  for (const row of observations) {
    const href = retailerPriceUrl(row);
    assert.ok(isRetailerPriceUrl(row.seller, href), `${row.setNumber}: ${row.seller} → ${href}`);
  }
  assert.throws(() => retailerPriceUrl({ ...observations[0], seller: 'Unmapped retailer' }), /Unknown price retailer/);
  const bookshop = observations.find((row) => row.setNumber === '11379' && row.seller === 'Amazon UK');
  assert.equal(retailerPriceUrl(bookshop), 'https://www.amazon.co.uk/');
  assert.equal(retailerPriceUrl({ ...bookshop, seller: 'LEGO UK' }), 'https://www.lego.com/en-gb/product/bookstore-book-nook-11379');
  assert.match(sellerRow('60510', 'Costco UK'), /href="https:\/\/www\.costco\.co\.uk\//);
  for (const { set, status } of products) {
    if (status === 'Unconfirmed') continue;
    const html = setDocument(set);
    for (const row of priceRows(html)) {
      const seller = row.match(/<\/span> · <a[^>]*>([^<]+)<\/a>/)?.[1] ??
        (row.includes('class="static-amazon') ? 'Amazon UK' : undefined);
      assert.ok(seller, `${set}: unlinked retailer row`);
      for (const [, href] of row.matchAll(/<a[^>]* href="([^"]+)"/g)) {
        assert.ok(isRetailerPriceUrl(decode(seller), decode(href)), `${set}: ${seller} → ${href}`);
      }
    }
    for (const [, href, seller] of (historySection(html) ?? '').matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)) {
      assert.ok(isRetailerPriceUrl(decode(seller), decode(href)), `${set}: ${seller} → ${href}`);
    }
  }
  for (const [card] of snapshot('index.html').matchAll(/<article class="product-card">[^]*?<\/article>/g)) {
    assertCardRetailerLinks(card, 'home snapshot');
  }
});

test('static listing and related-set cards show Brickset badges and match the detail price rows', () => {
  for (const availability of ['In stock', 'Out of stock']) {
    assert.ok([...entertainerOffers.values()].some((row) => row.availability === availability), availability);
  }
  assert.equal(productsBySet.get('72155').theme, 'Pokémon');
  assert.equal(productsBySet.get('72155').rrp, null);
  for (const set of ['77261', '72155']) {
    const url = new URL(entertainerOffers.get(set).sellerUrl);
    assert.equal(url.origin + url.pathname, 'https://www.awin1.com/pclick.php', set);
  }
  const detailOffers = new Map();
  for (const [set, price] of Object.entries(amazonUkOwnerPrices)) {
    const row = amazonRow(priceSection(setDocument(set)));
    const amount = formatPrice(price.amount, 'GBP');
    assert.ok(row?.startsWith(`<strong>${amount} GBP</strong>`), set);
    const label = 'UK · Amazon UK';
    const href = row.match(/href="([^"]+)"/)?.[1];
    assert.ok(href, set);
    detailOffers.set(set, { amount, label, href });
  }

  const cardWinners = new Map(products.map((product) =>
    [product.set, displayCheapest(product.set, productPrices(product), asOf, 0)]));
  const winners = new Map(products.map((product) => {
    const { set } = product;
    const expected = displayCheapest(set, productPrices(product), asOf);
    const html = setDocument(set);
    if (product.status === 'Unconfirmed') {
      assert.doesNotMatch(html, /(?:id|href)="#?fx-note"/, set);
      return [set, undefined];
    }
    const section = priceSection(html);
    assert.doesNotMatch(html, /Best price now|static-market-grid/, set);
    assert.doesNotMatch(section, /<h3\b/, set);
    const lists = [...section.matchAll(/<(ol|ul)\b[^>]*>([\s\S]*?)<\/\1>/g)];
    if (section.includes('class="price-scale"')) {
      assertScaledPrices(section, 'static-prices', set);
      assert.deepEqual(lists.map(([, tag]) => tag), lists.length === 1 ? ['ol'] : ['ol', 'ul'], set);
    } else {
      assert.deepEqual(lists.map(([, tag]) => tag), noPrices.test(section) ? [] : ['ul'], set);
      assert.doesNotMatch(section, /price-scale|--price-step|price-rank/, set);
    }
    assert.doesNotMatch(section, /class="fx-note\b/, set);
    if (html.includes('<h2>Announced price</h2>') || noPrices.test(section)) {
      assert.doesNotMatch(html, /(?:id|href)="#?fx-note"/, set);
    } else {
      assert.ok(html.includes(marketHeading), set);
      assert.equal((html.match(/id="fx-note"/g) ?? []).length, 1, set);
      assert.match(html, /<p class="fx-note fx-footnote" id="fx-note">\* Compared in GBP using Frankfurter v2[^<]+<\/p>\s*<\/main>/, set);
    }
    const rows = priceRows(html);
    for (const row of rows) {
      assert.doesNotMatch(row, removedPriceDetails, set);
      if (row.includes('<small>Out of stock</small>')) assert.doesNotMatch(row, /cheapest-badge/, set);
    }
    const sale = blackFridaySales.get(set);
    if (sale) {
      const row = rows.find((markup) => markup.includes('>LEGO UK</a>') && markup.includes('<small>Official store</small>'));
      assert.ok(row?.includes(`${formatPrice(sale.amount, 'GBP')} GBP`), set);
      assert.ok(row.includes(`href="${sale.sellerUrl}"`), set);
      assert.doesNotMatch(row, /<small>(?:In stock|Available now|Available to order|Backorder|Pre-order|Sold out)<\/small>/, set);
    }
    const ask = toysdotcomAsks.get(set);
    if (ask) {
      const row = rows.find((markup) => markup.includes(`>${toysdotcomSeller}</a>`));
      assert.ok(row?.includes(`${formatPrice(ask.amount, 'HKD')} HKD`), set);
      assert.ok(row.includes(`href="${toysdotcomProfile}"`), set);
      assert.doesNotMatch(row, removedPriceDetails, set);
    }
    const entertainer = entertainerOffers.get(set);
    if (entertainer) {
      const row = rows.find((markup) => markup.includes('>The Entertainer</a>'));
      assert.ok(row?.includes(`${formatPrice(entertainer.amount, 'GBP')} GBP`), set);
      const links = [...row.matchAll(/<a\b[^>]*>/g)];
      assert.equal(links.length, 2, set);
      for (const [link] of links) {
        assert.ok(decode(link).includes(`href="${entertainer.sellerUrl}"`), set);
        assert.match(link, /target="_blank" rel="sponsored nofollow noopener"/, set);
      }
      assert.match(row, /🇬🇧<\/span> UK<\/span> · <a /, set);
      const outOfStock = entertainer.availability === 'Out of stock';
      const stockLabel = '<small>Out of stock</small>';
      assert.equal(row.includes(stockLabel), outOfStock, set);
      if (outOfStock) {
        assert.doesNotMatch(row, /cheapest-badge/, set);
        const schemaOffer = productJsonLd(html).offers.find(({ seller }) => seller?.name === 'The Entertainer');
        assert.equal(schemaOffer.availability, 'https://schema.org/OutOfStock', set);
      }
      assert.doesNotMatch(row, removedPriceDetails, set);
    }
    const frames = rows.filter((row) => row.includes('cheapest-in-market'));
    assert.equal(frames.length, expected ? 1 : 0, set);
    if (expected) {
      const { offer } = expected;
      const market = { UK: 'UK', HK: 'Hong Kong', TW: 'Taiwan' }[offer.marketId];
      const price = formatPrice(offer.amount, offer.currency);
      assert.equal(frames[0], rows[0], set);
      assert.equal(rows[0].includes('<span class="cheapest-badge">Cheapest</span>'), expected.current, set);
      assert.ok(rows[0].includes(`> ${market}</span>`), set);
      for (const value of [price + ' ' + offer.currency, offer.seller, offer.sellerUrl ?? offer.source]) {
        assert.ok(decode(rows[0]).includes(value), set);
      }
    }
    return [set, expected];
  }));
  for (const [set, seller, amount, currency] of [
    ['21034', 'BrickDeal (Carousell)', 280, 'HKD'], ['31218', 'toysdotcom (Carousell)', 740, 'HKD'],
    ['31215', 'BrickDeal (Carousell)', 1100, 'HKD'],
  ]) {
    const winner = winners.get(set).offer;
    assert.deepEqual([winner.seller, winner.amount, winner.currency], [seller, amount, currency]);
  }

  const listed = new Set();
  const upcoming = new Set(bricksetRetiring.retiringSoon.map(({ set }) => set));
  const retired = new Set(bricksetRetiring.alreadyRetired.map(({ set }) => set));
  const relatedBadgeStates = new Set();
  for (const file of readdirSync(outDir, { recursive: true }).filter((file) => file.endsWith('.html'))) {
    for (const [card] of readFileSync(join(outDir, file), 'utf8').matchAll(
      /<article class="product-card(?: related-set-card)?">[\s\S]*?<\/article>/g,
    )) {
      const set = setByPath.get(card.match(/class="(?:card-details-link|related-set-link)" href="([^"]+)"/)?.[1]);
      assert.ok(set, file);
      assertCardRetailerLinks(card, set);
      assert.doesNotMatch(card, /HobbyDigi HK price/, set);
      const expectedBadge = upcoming.has(set) ? '<span class="quality retailer">Retiring soon</span>'
        : retired.has(set) ? '<span class="quality retired">Retired</span>' : undefined;
      const badges = [...card.matchAll(/<span class="quality(?: [^"]+)?"[^>]*>[\s\S]*?<\/span>/g)];
      assert.deepEqual(badges.map(([badge]) => badge), expectedBadge ? [expectedBadge] : [], set);
      const related = card.includes('class="related-set-link"');
      if (related) relatedBadgeStates.add(expectedBadge);
      else listed.add(set);
      const winner = cardWinners.get(set);
      const benchmark = card.match(/<(div|a)\b[^>]*class="(?:price-benchmark|related-set-price)"[^>]*>([\s\S]*?)<\/\1>/)?.[2];
      if (winner) {
        const { offer } = winner;
        assert.equal(/class="cheapest-badge">Cheapest<\/span>/.test(benchmark), winner.current, set);
        assert.deepEqual(benchmark?.match(/<strong>([^<]+)<\/strong><small>([^<]+)<\/small>/)?.slice(1).map(decode),
          [formatPrice(offer.amount, offer.currency), offer.marketId + ' · ' + offer.seller], set);
      }
      const sale = blackFridaySales.get(set);
      if (sale) {
        const amount = formatPrice(sale.amount, 'GBP');
        const offerRow = `<span>UK · LEGO UK</span><strong>${amount}</strong>`;
        const featuredRow = `<strong>${amount}</strong><small>UK · LEGO UK</small>`;
        const links = card.match(/<a\b[^>]*>[\s\S]*?<\/a>/g);
        assert.ok(card.includes(featuredRow) || links.some((link) =>
          link.includes(`href="${sale.sellerUrl}"`) && link.includes(offerRow)), set);
        // The deals page shows the saving at the cheapest shop, not only at LEGO UK.
        if (!related && !file.startsWith('deals/')) {
          const discount = Math.round(100 * (sale.listAmount - sale.amount) / sale.listAmount);
          assert.ok(card.includes(`<em>−${discount}%</em>`), set);
        }
      }
      const ask = toysdotcomAsks.get(set);
      if (ask && !related) {
        const amount = formatPrice(ask.amount, 'HKD');
        const label = `HK · ${toysdotcomSeller}`;
        const links = card.match(/<a\b[^>]*>[\s\S]*?<\/a>/g);
        assert.ok(links.some((link) => link.includes(`href="${toysdotcomProfile}"`) &&
          (link.includes(`<span>${label}</span><strong>${amount}</strong>`) ||
            link.includes(`<strong>${amount}</strong><small>${label}</small>`))), set);
      }
      const entertainer = entertainerOffers.get(set);
      if (entertainer && (!related || winner?.offer.seller === 'The Entertainer' ||
          entertainer.availability === 'Out of stock')) {
        const amount = formatPrice(entertainer.amount, 'GBP');
        const label = 'UK · The Entertainer';
        const links = card.match(/<a\b[^>]*>[\s\S]*?<\/a>/g);
        const entertainerLink = links.find((link) => decode(link).includes(`href="${entertainer.sellerUrl}"`) &&
          link.includes('target="_blank" rel="sponsored nofollow noopener"') &&
          (link.includes(`<span>${label}</span><strong>${amount}</strong>`) ||
            link.includes(`<strong>${amount}</strong><small>${label}</small>`)));
        const outOfStock = entertainer.availability === 'Out of stock';
        // Only a sold-out price that would look cheaper than the winner is left off.
        if (outOfStock && winner?.current && entertainer.amount < winner.amountGbp) {
          assert.equal(entertainerLink, undefined, set);
          continue;
        }
        assert.ok(entertainerLink, set);
        assert.doesNotMatch(entertainerLink, /Out of stock/, set);
        if (outOfStock) assert.doesNotMatch(entertainerLink, /cheapest-badge/, set);
      }
      const expected = detailOffers.get(set);
      if (winner?.amazon) {
        assert.equal(card.split(expected.amount).length - 1, 1, set);
        assert.ok((related ? card : benchmark).includes('href="' + expected.href + '"'), set);
        assert.match(related ? card : benchmark, /rel="sponsored nofollow noopener"/, set);
        continue;
      }
      if (!expected) {
        assert.doesNotMatch(card, /zoebrick-21/, set);
        if (set !== '11379') assert.doesNotMatch(card, /UK · Amazon UK/, set);
        continue;
      }

      const rows = [...card.matchAll(/<a class="price-offer" href="([^"]+)" target="_blank" rel="sponsored nofollow noopener"><span>(UK · Amazon UK)<\/span><strong>([^<]+)<\/strong><\/a>/g)];
      assert.equal(rows.length, 1, set);
      const [[row, href, label, amount]] = rows;
      assert.deepEqual({ href, label, amount }, expected, set);
      assert.ok(card.split('<details class="more-prices">')[0].includes(row), set);
      assert.doesNotMatch(benchmark ?? '', /Amazon|zoebrick-21/, set);
      if (related) {
        assert.ok(card.indexOf(row) > card.indexOf('</a>'), set);
      } else if (set === '31215') {
        const lego = '<span>UK · LEGO UK</span><strong>£169.99</strong>';
        assert.ok(card.indexOf(lego) > card.indexOf(row), set);

      }
    }
  }
  for (const set of [...detailOffers.keys(), ...blackFridaySales.keys(), ...toysdotcomAsks.keys(), '21375', '21323', '40893', '11390', '77261', '72155']) assert.ok(listed.has(set), set);
  assert.equal(relatedBadgeStates.size, 3);
});

test('Carousell price rows link the recorded listing or seller profile on generated pages', () => {
  for (const [set, seller, url] of [
    ['40820', toysdotcomSeller, toysdotcomProfile],
    ['10371', 'BrickDeal (Carousell)', productPrices(productsBySet.get('10371')).find(
      (row) => row.seller === 'BrickDeal (Carousell)').sellerUrl],
  ]) {
    const detail = sellerRow(set, seller);
    assert.ok(detail.includes(`<a class="static-price-link" href="${url}" target="_blank" rel="nofollow noopener">`), set);
    assert.ok(detail.includes(`<a href="${url}" target="_blank" rel="nofollow noopener">${seller}</a>`), set);
    const product = productsBySet.get(set);
    const cards = readdirSync(outDir, { recursive: true }).filter((file) => file.startsWith('category/') && file.endsWith('.html'));
    const card = cards.flatMap((file) => productCards(readFileSync(join(outDir, file), 'utf8')))
      .find((markup) => cardPaths(markup).includes(setPath(product)));
    const links = card?.match(/<a\b[^>]*>[^]*?<\/a>/g);
    assert.ok(links?.some((link) => link.includes(`href="${url}"`) &&
      link.includes('target="_blank" rel="nofollow noopener"') && link.includes(seller)), set);
  }
});

test('40875 shows the LEGO UK sale on cards and its detail page while retaining RRP history', async () => {
  const set = '40875';
  const product = productsBySet.get(set);
  const source = 'https://www.lego.com/en-gb/product/up-scaled-mrs-claus-minifigure-40875';
  const checkedDate = '2026-11-28';
  assert.equal(product.rrp, 54.99);
  const prices = productPrices(product);
  const lego = prices.find((row) => row.seller === 'LEGO UK' && row.offerEnds);
  assert.deepEqual([lego.amount, lego.listAmount, lego.currency, lego.checkedDate, lego.sellerUrl],
    [43.99, 54.99, 'GBP', checkedDate, source]);

  const detail = setDocument(set);
  const legoRow = priceRows(detail).find((row) => row.includes('<small>Official store</small>'));
  assert.ok(legoRow.includes(`href="${source}"`));
  assert.match(legoRow, /£43\.99 GBP/);
  assert.doesNotMatch(legoRow, removedPriceDetails);
  assert.match(detail, /<dt>Pieces<\/dt><dd>904<\/dd>/);
  assert.match(detail, /<dt>Age<\/dt><dd>10\+<\/dd>/);
  const structured = productJsonLd(detail);
  assert.deepEqual(structured.offers.filter(({ url, price }) => url === source && price === 43.99),
    [{ '@type': 'Offer', price: 43.99, priceCurrency: 'GBP', url: source, seller: { '@type': 'Organization', name: 'LEGO UK' },
      availability: 'https://schema.org/InStock' }]);
  assert.deepEqual(historySteps(detail, 'UK').map(({ date, amount }) => [date, amount]).slice(0, 2),
    [['2026-10-08', 54.99], [checkedDate, 43.99]]);
  assert.equal(historySteps(detail, 'UK').at(-1).amount, 43.99);

  const saleLink = `<span>UK · LEGO UK</span><strong>£43.99</strong></a>`;
  const assertSaleLink = (html) => {
    const links = html?.match(/<a\b[^>]*>[\s\S]*?<\/a>/g);
    assert.ok(links?.some((link) => link.includes(`href="${source}"`) && link.endsWith(saleLink)));
  };
  const card = productCards(document('/category/seasonal/')).find((html) => cardPaths(html).includes(setPath(product)));
  assertSaleLink(card);
  assert.doesNotMatch(card, removedPriceDetails);
  assert.match(card, /<em>−20%<\/em>/);

  const relatedLink = `class="related-set-link" href="${setPath(product)}"`;
  const related = products.filter(({ theme }) => theme === product.theme)
    .flatMap((other) => setDocument(other.set).match(/<article class="product-card related-set-card">[^]*?<\/article>/g) ?? [])
    .find((html) => html.includes(relatedLink));
  assertSaleLink(related);
  assert.doesNotMatch(related, removedPriceDetails);

  const [{ ProductCard, RelatedSetCard, cardDiscount, cardPriceSortValue }, { createElement }, { renderToStaticMarkup }] = await Promise.all([
    loadCatalogueData('components/product-card.tsx'), import('react'), import('react-dom/server'),
  ]);
  for (const Card of [ProductCard, RelatedSetCard]) {
    const html = renderToStaticMarkup(createElement(Card, { p: product, image: {}, asOf: checkedDate }));
    assertSaleLink(html);
    assert.match(html, /<strong>HK\$440<\/strong><small>HK · BrickDeal \(Carousell\)<\/small>/);
  }
  assert.equal(cardPriceSortValue(product, checkedDate), displayCheapest(set, prices, checkedDate).amountGbp);
  assert.equal(cardDiscount(product, asOf), 20);
  assert.equal(cardDiscount(product, '2026-12-01'), 0);
});

test('a retiring card shows the Brickset date and a separate LEGO UK note', async () => {
  const { ProductCard } = await loadCatalogueData('components/product-card.tsx');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const props = {
    p: productsBySet.get('21323'),
    retirementNote: 'Retiring: Dec 2026 (Brickset)',
  };
  const card = renderToStaticMarkup(createElement(ProductCard, {
    ...props,
    noLongerSoldByLegoUk: true,
  }));
  assert.match(card, />Retiring: Dec 2026 \(Brickset\)<\/p><p[^>]*>No longer sold by LEGO UK<\/p>/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(ProductCard, props)), /No longer sold by LEGO UK/);
});

test('Amazon can win on day 14 and stays visible on day 15', async () => {
  const { ProductCard, cardPriceSortValue } = await loadCatalogueData('components/product-card.tsx');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  // One dearer rival, checked the same day, so the result does not depend on live prices.
  const set = '31218';
  const { amount, checkedDate } = amazonUkOwnerPrices[set];
  const daysLater = (days) => new Date(Date.parse(checkedDate) + days * 86_400_000).toISOString().slice(0, 10);
  const rival = {
    setNumber: set, marketId: 'UK', seller: 'Smyths Toys', amount: amount + 10, currency: 'GBP', checkedDate,
    sellerUrl: 'https://www.smythstoys.com/uk/en-gb/p/31218', source: 'Test fixture', sourceType: 'retailer-ask',
  };
  assert.equal(displayCheapest(set, [rival], daysLater(14)).offer.seller, 'Amazon UK');
  assert.equal(displayCheapest(set, [rival], daysLater(15)).offer.seller, 'Smyths Toys');
  const product = { ...productsBySet.get(set), rrp: amount + 50, observations: [rival] };
  assert.equal(cardPriceSortValue(product, daysLater(14)), amount);
  assert.equal(cardPriceSortValue(product, daysLater(15)), rival.amount);
  const card = (days) => renderToStaticMarkup(createElement(ProductCard, { p: product, asOf: daysLater(days) }));
  assert.match(card(14), /class="price-benchmark">.*<small>UK · Amazon UK<\/small>/);
  assert.match(card(15), /class="price-benchmark">.*<small>UK · Smyths Toys<\/small>/);
  assert.ok(card(15).split('<details class="more-prices">')[0]
    .includes(`<span>UK · Amazon UK</span><strong>${formatPrice(amount, 'GBP')}</strong>`));
  assert.doesNotMatch(card(15), /class="price-scale"/);
  const cheaper = { ...rival, amount: amount - 10 };
  const dearest = { ...rival, seller: 'Argos', amount: amount + 20, sellerUrl: 'https://www.argos.co.uk/product/31218' };
  const ordered = renderToStaticMarkup(createElement(ProductCard, {
    p: { ...product, rrp: undefined, observations: [cheaper, dearest] }, asOf: daysLater(15),
  }));
  assert.match(ordered, /class="price-scale"/);
  assert.ok(ordered.indexOf('UK · Smyths Toys') < ordered.indexOf('UK · Amazon UK'));
  assert.ok(ordered.indexOf('UK · Amazon UK') < ordered.indexOf('UK · Argos'));

  const freshDate = '2026-12-11';
  const staleDate = '2026-12-12';
  const staleDir = mkdtempSync(join(tmpdir(), 'zoebrick-stale-pages-'));
  try {
    await buildFixture(staleDir, staleDate);
    const sunflowers = readFileSync(join(staleDir, setPath(productsBySet.get('31215')), 'index.html'), 'utf8');
    assert.ok(amazonRow(sunflowers).startsWith(`<strong>${formatPrice(amazonUkOwnerPrices['31215'].amount, 'GBP')} GBP</strong>`));
    assert.doesNotMatch(sunflowers, /class="static-amazon cheapest-in-market"/);
    const rows = priceRows(sunflowers);
    const position = rows.findIndex((row) => row.includes('class="static-amazon"'));
    assert.ok(position > 0 && position < rows.findIndex((row) => row.includes('£169.99')), 'an old Amazon price keeps its place by amount');
    assert.match(sunflowers, /class="price-scale"/);

    const staleSaleProduct = productsBySet.get('10214');
    const staleSalePrices = productPrices(staleSaleProduct);
    assert.equal(displayCheapest('10214', staleSalePrices, freshDate)?.offer.seller, 'HobbyDigi');
    // The set is retired, so LEGO's old official price does not stand in for the expired shop prices.
    assert.equal(displayCheapest('10214', currentPriceRows(staleSalePrices, staleDate), staleDate), undefined);
    const saleCard = (date) => renderToStaticMarkup(createElement(ProductCard, { p: staleSaleProduct, asOf: date }));
    assert.match(saleCard(freshDate), /<strong>HK\$2,099<\/strong><small>HK · HobbyDigi<\/small>/);
    assert.doesNotMatch(saleCard(staleDate), /HK\$2,099/);
    const staleSalePage = readFileSync(join(staleDir, setPath(staleSaleProduct), 'index.html'), 'utf8');
    assert.doesNotMatch(priceSection(staleSalePage), /HK\$2,099/);
    assert.ok(historySteps(staleSalePage, 'HK').some(({ seller, amount }) => seller === 'HobbyDigi' && amount === 2099));
    assert.notEqual(historySteps(staleSalePage, 'HK').at(-1).amount, 2099);
  } finally {
    rmSync(staleDir, { recursive: true, force: true });
  }
});

test('the Amazon text button has a touch target and a visible keyboard focus style', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.static-amazon-button\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.static-amazon-button:focus-visible\s*\{[^}]*outline:/);
});

test('catalogue images use local assets or recorded Brickset and R2 images and keep recovered social previews', () => {
  const monthlyImages = new Map(bricksetMonthly.releases.map(({ set, image }) => [set, image]));
  for (const { set, image, status } of products) {
    if (status === 'Unconfirmed') continue;
    if (r2Thumbnails.includes(set)) {
      assert.equal(image, `${r2Origin}/sets/${set}/${set}-1.webp`);
      assert.ok(setDocument(set).includes(`<img src="${image}?v=20270102c"`), set);
      continue;
    }
    if (entertainerNewSets.has(set)) {
      assert.equal(image, null);
      assert.match(setDocument(set), /Image unavailable/);
      continue;
    }
    if (monthlyImages.has(set) && image === monthlyImages.get(set)) {
      if (image) {
        assert.equal(new URL(image).origin, 'https://images.brickset.com', set);
        const detailImage = richSetContent[set] ? richSetContent[set].images[0].src + '?v=20270102c' : image;
        assert.ok(setDocument(set).includes(`<img src="${detailImage}"`), set);
      } else {
        assert.match(setDocument(set), /Image unavailable/, set);
      }
      continue;
    }
    assert.match(image, /^\/product-images\/.*\.webp$/, set);
    assert.ok(existsSync(join(outDir, image)), set);
  }
  for (const set of ['42179', '10182', '10307', '10781', '21375', '67006', '77056']) {
    const image = productsBySet.get(set).image;
    assert.ok(image.startsWith(`/product-images/${set}-`), set);
    const html = setDocument(set);
    const versionedImage = (richSetContent[set]?.images[0].src ?? image) + '?v=20270102c';
    assert.ok(html.includes(`<img src="${versionedImage}"`), set);
    assert.ok(html.includes(`<meta property="og:image" content="${new URL(versionedImage, site).href}">`), set);
  }
});

test('category and set JSON-LD parses and set offers match dated source rows', () => {
  const [category] = jsonLd(document(categoryHref('F1')));
  assert.equal(category['@type'], 'BreadcrumbList');
  assert.equal(category.itemListElement.at(-1).item, new URL(categoryHref('F1'), site).href);
  for (const set of ['11390', '10243', '40888', '10214', '21375', '10280', '77059', '43103']) {
    const product = products.find((entry) => entry.set === set);
    const html = setDocument(set);
    const [breadcrumbs, structured] = jsonLd(html);
    assert.equal(breadcrumbs['@type'], 'BreadcrumbList');
    assert.equal(breadcrumbs['@context'], 'https://schema.org');
    for (const [index, crumb] of breadcrumbs.itemListElement.entries()) {
      assert.equal(crumb['@type'], 'ListItem');
      assert.equal(crumb.position, index + 1);
      assert.ok(crumb.name);
      assert.equal(new URL(crumb.item).origin, new URL(site).origin);
    }
    assert.equal(breadcrumbs.itemListElement[1].item, new URL(categoryHref(product.theme), site).href);
    assert.equal(structured['@type'], 'Product');
    assert.equal(structured['@context'], 'https://schema.org');
    assert.equal(structured.sku, set);
    assert.equal(structured.url, new URL(setPath(product), site).href);
    assert.equal(breadcrumbs.itemListElement.at(-1).item, structured.url);
    assert.equal(structured.mpn, set);
    assert.equal(structured.name, product.name);
    if (!richSetContent[set]) assert.ok(structured.description.startsWith(`LEGO ${set} `));
    const offers = productPrices(product);
    assert.deepEqual((structured.offers ?? []).map(({ availability: _availability, ...offer }) => offer),
      offers.map(({ amount, currency, seller, sellerUrl }) => ({
        '@type': 'Offer', price: amount, priceCurrency: currency, url: sellerUrl,
        ...(seller && { seller: { '@type': 'Organization', name: seller } }),
      })));
    const section = priceSection(html);
    assert.doesNotMatch(section, /Checked |Past deal|Later observation|Was £|% off|Sale ends|Display window through|(?:below|above) LEGO|Same as LEGO RRP/);
  }
});

test('Product descriptions use catalogue facts and offer availability reflects recorded labels', () => {
  const mrsClaus = productJsonLd(setDocument('40875'));
  assert.equal(productJsonLd(setDocument('31217')).description,
    'LEGO 31217 Tiger. The theme is Art. Piece count is 744.');
  assert.equal(productJsonLd(setDocument('31214')).description, richSetContent['31214'].overview);
  assert.equal(mrsClaus.description, richSetContent['40875'].overview);
  assert.deepEqual(mrsClaus.offers.map(({ availability }) => availability),
    ['https://schema.org/InStock', undefined, undefined, undefined, 'https://schema.org/InStock']);

  const towerBridge = productJsonLd(setDocument('21067'));
  assert.deepEqual(towerBridge.offers.map(({ availability }) => availability), [
    undefined, undefined, 'https://schema.org/InStock', undefined,
    'https://schema.org/OutOfStock', 'https://schema.org/OutOfStock', undefined,
    'https://schema.org/OutOfStock',
  ]);
  for (const [set, recordedLabel, expected] of [
    ['11390', /^Pre-order:/, 'https://schema.org/PreOrder'],
    ['10214', /^Backorder /, 'https://schema.org/BackOrder'],
    ['21375', /^Available to order/, undefined],
    ['21034', /^User-supplied Carousell profile-text snapshot/, undefined],
  ]) {
    const prices = productPrices(productsBySet.get(set));
    const index = prices.findIndex(({ availability }) => recordedLabel.test(availability ?? ''));
    assert.notEqual(index, -1, set);
    const offer = productJsonLd(setDocument(set)).offers[index];
    assert.equal(offer.url, prices[index].sellerUrl);
    assert.equal(offer.availability, expected);
  }
});

test('set pages leave out the lowest-price sentence', () => {
  for (const { set } of products) assert.doesNotMatch(setDocument(set), /The lowest recorded (?:list )?price for|No recorded price is currently available for/, set);
  assert.equal(displayCheapest('21034', productPrices(productsBySet.get('21034')), asOf).offer.seller, 'BrickDeal (Carousell)');
  assert.deepEqual(productsBySet.get('10197').observations.map((row) => [row.seller, row.amount]), [
    ['HobbyDigi', 4299], ['toysdotcom (Carousell)', 3700], ['HobbyDigi', 4299], ['toysdotcom (Carousell)', 3700],
  ]);
  assert.deepEqual(productPrices(productsBySet.get('10197')), []);
  assert.ok(!Object.hasOwn(productJsonLd(setDocument('10197')), 'offers'));
});

test('the static build emits an English site brief at /llms.txt', () => {
  const brief = readFileSync(join(outDir, 'llms.txt'), 'utf8');
  assert.match(brief, /^# ZoeBrick\n/);
  assert.match(brief, /ZoeBrick is an independent LEGO price comparison site for the UK, Hong Kong and Taiwan/);
  assert.match(brief, /https:\/\/zoebrick\.com\/sitemap\.xml/);
  assert.match(brief, /A daily Rebrickable sync/);
  assert.match(brief, /does not run an automatic weekly retailer-price refresh/);
  assert.doesNotMatch(brief, /[^\x20-\x7e\n]|\b(?:Charles|Wong)\b|daily[^.\n]*(?:prices?|price refresh)|prices?[^.\n]*daily/i);
});

test('static set price rows show seller, price and official price labels', () => {
  const fixtures = [
    ['10371', 'LEGO UK', 'Official RRP'],
    ['10371', 'BrickDeal (Carousell)'],
    ['21067', 'LEGO Authorized Store Taiwan (LCSTW)', 'Official store'],
    ['77239', 'Smyths Toys'],
    ['21375', 'LEGO UK', 'Official RRP (announced)'],
  ];
  for (const [set, seller, officialLabel] of fixtures) {
    const price = productPrices(productsBySet.get(set)).find((offer) => offer.seller === seller);
    assert.ok(price, seller);
    const row = sellerRow(set, seller);
    assert.ok(row?.includes(`${formatPrice(price.amount, price.currency)} ${price.currency}`), seller);
    if (officialLabel) assert.ok(row.includes(`<small>${officialLabel}</small>`), seller);
    assert.doesNotMatch(row, removedPriceDetails, seller);
  }
  const gift = setDocument('40888');
  assert.match(gift, /Gift with purchase/);
  assert.match(gift, /purchase of 21375 Godzilla during the Black Friday 2026 shopping event/);
});

function assertContactFooter(html, file) {
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer, file);
  assert.match(footer, /<a class="cookie-footer-link" href="\/contact\/">Contact<\/a>/, file);
  assert.match(footer, /<a class="cookie-footer-link" href="\/affiliate-disclosure\/">Affiliate disclosure<\/a>/, file);
  assert.ok(footer.includes(associateStatement), file);
}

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

test('generated HTML only loads the expected scripts', () => {
  const files = readdirSync(outDir, { recursive: true }).filter((file) => file.endsWith('.html'));
  for (const file of files.filter((file) => !file.startsWith('set/'))) {
    const html = readFileSync(join(outDir, file), 'utf8');
    // Both Audi sets describe real racing prototypes.
    const checkedHtml = file === 'technic/42160-audi-rs-q-e-tron/index.html'
      ? html.replaceAll('real-world electric prototype', '').replaceAll('Dakar Rally RS Q e-tron prototype', '')
      : file === 'speedchampions/75872-audi-r18-e-tron-quattro/index.html'
        ? html.replaceAll('Le Mans Prototype', '')
        : html;
    assert.doesNotMatch(checkedHtml, /prototype/i, file);
    assertConsentSnippet(html, file);
    let remaining = html.replace(analyticsSnippet, '');
    if (file === 'categories/index.html') {
      const enhancement = /<script type="module">\nimport \{ initializeCategorySearch \} from '\/category-search\.js\?v=[a-z0-9]+';\ninitializeCategorySearch\(document\.getElementById\('directory-category-search'\)\);\n<\/script>/;
      assert.match(remaining, enhancement);
      remaining = remaining.replace(enhancement, '');
    }
    if (file.startsWith('deals/')) {
      const expiry = /<script>\(\(\) => \{\n  \/\/ Hide each deal once[\s\S]*?<\/script>/;
      assert.match(remaining, expiry);
      remaining = remaining.replace(expiry, '');
    }
    if (file === 'seasonal/christmas/index.html') {
      const clock = `<script>${seasonalClockScript([seasonalCollections[0]])}</script>`;
      assert.ok(remaining.includes(clock), file);
      remaining = remaining.replace(clock, '');
    }
    const set = setByPath.get('/' + file.replace(/index\.html$/, ''));
    if (set) {
      const watchlist = /<script src="\/set-watchlist\.js\?v=20270102c" defer><\/script>/;
      assert.match(remaining, watchlist);
      remaining = remaining.replace(watchlist, '');
      const richSet = /<script src="\/rich-set\.js\?v=20270102c" defer><\/script>/;
      assert.equal(richSet.test(remaining), Boolean(richSetContent[set]), file);
      remaining = remaining.replace(richSet, '');
      const photos = /<script src="\/set-photos\.js\?v=20270102c" defer><\/script>/;
      assert.equal(photos.test(remaining), remaining.includes('class="set-photo-zoom"'), file);
      remaining = remaining.replace(photos, '');
      const priceHistory = /<script src="\/price-history\.js\?v=20270102c" type="module" defer><\/script>/;
      assert.equal(priceHistory.test(remaining), remaining.includes('<h2>Price history</h2>'), file);
      remaining = remaining.replace(priceHistory, '').replace(/<script type="application\/json">[^<]*<\/script>/g, '');
    }
    assert.doesNotMatch(remaining, /<script(?! type="application\/ld\+json")/i, file);
  }
});

for (const name of ['index.html', 'changelog.html']) {
  test(`${name} snapshot includes the Contact link and Amazon disclosure in its footer`, () => {
    assertContactFooter(snapshot(name), name);
  });
}

test('homepage and changelog snapshots include shared consent controls', () => {
  for (const name of ['index.html', 'changelog.html']) {
    const html = snapshot(name);
    assertConsentSnippet(html, name);
    assert.match(html, /property="og:type" content="website"/, name);
    assert.ok(html.includes(`rel="canonical" href="${new URL(name === 'index.html' ? '/' : '/changelog/', site).href}"`), name);
    assert.equal(html.match(changelogLink)?.[0], undefined, name);
    assert.doesNotMatch(html, /prototype|261(?:<!-- -->)? researched sets/i, name);
  }
});

test('homepage and changelog snapshots use the current version and asset query', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const versions = ['index.html', 'changelog.html'].map((name) => {
    const html = snapshot(name);
    return [
      html.match(/<footer\b[^>]*data-site-version="([^"]+)"/)?.[1],
      html.match(/og-zoebrick\.png(\?v=[a-z0-9]+)/)?.[1],
    ];
  });
  assert.deepEqual(versions[0], versions[1]);
  assert.deepEqual(versions[0], [version, '?v=20270102c']);
});

test('the changelog snapshot retains its content and asks robots not to index it', () => {
  const html = snapshot('changelog.html');
  assert.match(html, /<h1\b[^>]*>Price changelog<\/h1>/);
  assert.match(html, /BidBuy4U Taiwan price refresh/);
  assert.match(html, /UK Black Friday deals and upcoming set watch/);
  const announcements = [...html.matchAll(/<article[^>]*>[\s\S]*?<\/article>/g)]
    .map(([article]) => article)
    .find((article) => article.includes('LEGO Almond Blossom and French Bulldog Puppy announced'));
  assert.ok(announcements);
  assert.match(announcements, /<time dateTime="2026-12-08">8 December 2026<\/time>/);
  assert.match(announcements, /Almond Blossom \(31222\)[^<]*£189\.99/);
  assert.match(announcements, /French Bulldog Puppy \(11394\)[^<]*£119\.99/);
  for (const url of [
    'https://x.com/tormentalous/status/2130226302020157920',
    'https://x.com/lgmbricks/status/2130283430864658579',
    'https://x.com/lgmbricks/status/2130280956804104657',
    'https://x.com/brickset/status/2130301669447454728',
  ]) {
    assert.ok(announcements.includes(`href="${url}"`), url);
  }
  const december7 = html.match(/<article[^>]*>[^<]*<p[^>]*><time dateTime="2026-12-07"[^]*?<\/article>/i)?.[0];
  assert.ok(december7);
  assert.match(december7, /Clock Tower \(11391\).*£219\.99/);
  assert.match(december7, /<h3>Unconfirmed reports<\/h3>/);
  for (const url of [
    '/marvel/67021-buildable-doctor-doom/',
    'https://brickset.com/sets/11391-1',
    'https://x.com/lgmbricks/status/2129996091139506530',
    'https://x.com/lgmbricks/status/2129994343222001883',
    'https://x.com/BrickTapNews/status/2129998740069228855',
    'https://x.com/BrickTapNews/status/2129998153151828379',
  ]) {
    assert.ok(december7.includes(`href="${url}"`), url);
  }
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1];
  assert.match(robots ?? '', /^noindex,\s*follow$/);
  assert.doesNotMatch(snapshot('index.html'), /<meta name="robots" content="[^"]*noindex/);
});

const historySection = (html) => html.split('<section><h2>Price history</h2>')[1]?.split('</section>')[0];
const historySeries = (html) => JSON.parse(historySection(html)
  .match(/data-price-history data-as-of="[^"]+" data-rates-date="[^"]+">[^]*?<script type="application\/json">([^<]+)<\/script>/)[1]);
const historySteps = (html, market) => historySeries(html).find(({ marketId }) => marketId === market)?.steps;

test('price history shows each market in its own currency with its lowest price and change', () => {
  const history = historySection(setDocument('21067'));
  const cards = history.split('<div class="trend-market">').slice(1).map((card) => decode(card.split('</div>')[0].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim());
  assert.equal(cards.length, 3);
  assert.match(cards[0], /UK £219\.99 Smyths Toys ▼ Down 4% since 7 Oct$/);
  assert.match(cards[1], /Hong Kong HK\$1,700 toysdotcom \(Carousell\) No change since 7 Oct$/);
  assert.match(cards[2], /Taiwan NT\$8,800 BidBuy4U No change since 11 Nov$/);
  assert.deepEqual(historySteps(setDocument('21067'), 'UK').map(({ date, amount, seller }) => [date, amount, seller]), [
    ['2026-10-07', 229.99, 'Smyths Toys'], ['2026-11-21', 219.99, 'Smyths Toys'],
  ]);
  assert.equal(historySeries(setDocument('21067')).find(({ marketId }) => marketId === 'UK').fullPrice, productsBySet.get('21067').rrp);
  assert.deepEqual(historySeries(setDocument('21067')).map(({ rate }) => rate), [1, exchangeRates.rates.HKD, exchangeRates.rates.TWD]);
  assert.match(history, /<script src="\/price-history\.js\?v=20270102c" type="module" defer><\/script>/);
  assert.equal(readFileSync(join(outDir, 'price-history.js'), 'utf8'), readFileSync('public/price-history.js', 'utf8'));
});

test('set pages have no chart data table or observation list', () => {
  for (const { set } of products) {
    assert.doesNotMatch(setDocument(set), /Chart data|Observations \(|price-observations|static-history/, set);
  }
});

test('owner-supplied Amazon amounts stay out of price history, and the page says so', () => {
  for (const set of ['31215', '31218']) {
    const history = historySection(setDocument(set));
    assert.ok(!historySeries(setDocument(set)).some(({ steps }) => steps.some(({ seller }) => seller === 'Amazon UK')), set);
    assert.doesNotMatch(history, /Amazon UK|zoebrick-21/i, set);
    assert.match(history, /Amazon prices aren’t included/, set);
  }
  assert.doesNotMatch(historySection(setDocument('10214')), /Amazon/);
});

test('price history sits between prices and related sets, and set sources follow related sets', () => {
  assert.doesNotMatch(setDocument('11390'), /<h2>Sources<\/h2>/);
  const ideas = setDocument('21375');
  assert.match(ideas, /<h2>Prices by market<sup[^]*?<h2>Price history<\/h2>[^]*?<h2>Related sets<\/h2>[^]*?<h2>Sources<\/h2>[^]*?<\/section>\s*<p class="fx-note fx-footnote" id="fx-note">[^<]*<\/p>\s*<\/main>\s*<footer/);
});

test('every set page lists the same facts and never leaves one out', () => {
  let unknownFigures = 0;
  for (const { set } of products) {
    const panel = setDocument(set).match(/<dl class="detail-panel static-facts">([\s\S]*?)<\/dl>/)[1];
    const facts = [...panel.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map(([, label, value]) => [label, value]);
    assert.deepEqual(facts.slice(0, 5).map(([label]) => label), ['Theme', 'Pieces', 'Age', 'Release', 'Minifigures'], set);
    const values = Object.fromEntries(facts);
    assert.match(values.Release, /^(?:(?:\d{1,2} )?[A-Z][a-z]+ )?(?:19|20)\d{2}$/, set);
    assert.match(values.Minifigures, /^(?:\d+|—)$/, set);
    if (values.Minifigures === '—') {
      unknownFigures++;
      assert.ok(values.Theme === 'DUPLO' || values.Release.endsWith('2027'), set);
    }
  }
  assert.ok(unknownFigures < products.length / 8, `${unknownFigures} unknown`);
  assert.match(setDocument('72154'), /<dt>Minifigures<\/dt><dd>3<\/dd>/);
  assert.match(setDocument('21065'), /<dt>Minifigures<\/dt><dd>0<\/dd>/);
  assert.doesNotMatch(setDocument('72154'), /detail-badges|Upcoming/);
});

test('every set photo links to its full-size file', () => {
  for (const { set } of products) {
    const html = setDocument(set);
    const link = html.match(/<a class="set-photo-zoom" href="([^"]+)"/)?.[1];
    if (!link) {
      assert.match(html, /Image unavailable/, set);
      continue;
    }
    assert.match(html, /<script src="\/set-photos\.js\?v=/, set);
    if (link.startsWith('/')) assert.ok(existsSync(join(outDir, link.split('?')[0])), set + link);
  }
  for (const set of r2Photos) {
    const photo = richSetContent[set]?.images[0].src ?? `${r2Origin}/large/${set}.webp`;
    assert.ok(setDocument(set).includes(`class="set-photo-zoom" href="${photo}?v=`), set);
  }
  assert.match(setDocument('1076'), /class="set-photo-zoom" href="\/product-images\/1076\.jpg\?v=/);
});

test('all set pages omit Notes', () => {
  for (const product of products) {
    const html = setDocument(product.set);
    assert.doesNotMatch(html, /<h2>Notes<\/h2>|HobbyDigi HK price|<dt>(?:HK|TW) availability<\/dt>|<span>LEGO UK(?: checked|:)/, product.set);
    assert.equal(html.includes('<h2>Purchase conditions</h2>'),
      product.status === 'Gift with purchase' && Boolean(product.notes?.trim()), product.set);
  }
});

test('official LEGO videos match their set and appear on its page', () => {
  assert.ok(Object.keys(legoVideos).length > 0);
  for (const [set, { page, video, checked }] of Object.entries(legoVideos)) {
    assert.ok(productsBySet.has(set), set);
    assert.ok(new RegExp(`^https://www\\.lego\\.com/en-gb/product/(?:[a-z0-9-]+-)?${set}$`).test(page), page);
    assert.ok(video.startsWith('https://www.lego.com/cdn/cs/set/assets/') &&
      new RegExp(`(?:^|-)${set}_[^/]+\\.mp4$`).test(video.split('/').at(-1)), video);
    assert.match(checked, /^\d{4}-\d{2}-\d{2}$/);
    const html = setDocument(set);
    assert.ok(html.includes(`<source src="${video}" type="video/mp4">`), set);
    assert.ok(html.includes(`href="${page}"`), set);
  }
});

test('11390 details show recorded facts, videos, linked prices', () => {
  const html = setDocument('11390');
  const product = productsBySet.get('11390');
  assert.match(html, /<dt>Minifigures<\/dt><dd>1<\/dd>/);
  assert.match(html, /<dt>Official exclusive<\/dt><dd>Yes<\/dd>/);
  assert.doesNotMatch(html, /detail-badges|Coming soon/);
  assert.match(sellerRow('11390', 'LEGO UK'), /Official RRP<\/small>/);
  for (const seller of ['LEGO UK', 'HobbyDigi', 'BidBuy4U']) {
    assert.doesNotMatch(sellerRow('11390', seller), removedPriceDetails, seller);
  }
  const media = html.match(/<section class="set-community"><h2>Videos &amp; Community Posts<\/h2>[\s\S]*?<\/section>/)[0];
  assert.match(media, /<video\b[^]*?nMrz2_qU4gg[^]*?Tiago Catarino[^]*?@geek_culture/);
  assert.match(html, /<video controls preload="none" poster="\/product-images\/11390\/[^"]+"/);
  assert.ok(html.includes(product.videos[0].mediaUrl));
  assert.ok(html.includes(`href="${product.videos[0].sourcePageUrl}" target="_blank" rel="noopener noreferrer">LEGO source</a>`));
  assert.ok(html.includes(product.videos[0].title));
  assert.ok(html.includes(product.videos[1].title.replaceAll('&', '&amp;')));
  assert.equal((html.match(/<(?:video|iframe)\b/g) ?? []).length, 1);
  assert.doesNotMatch(html, /\bautoplay\b/i);
  assert.match(html, /Official product video · <a[^>]+>LEGO source<\/a>/);
  assert.match(html, /data-youtube-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/nMrz2_qU4gg"/);
  assert.match(html, /Third-party designer interview · <a href="https:\/\/www\.youtube\.com\/watch\?v=nMrz2_qU4gg" target="_blank" rel="noopener noreferrer">Blocks magazine source/);
  assert.match(html, /data-watchlist-set="11390" aria-pressed="false" disabled>Add to watchlist/);
  const sources = html.match(/<h2>Sources<\/h2>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(!sources?.includes(product.source));
});

test('10243 leaves out HobbyDigi, which has no recorded price', () => {
  const html = setDocument('10243');
  const hobbyDigi = productsBySet.get('10243').hkSource;
  assert.ok(!priceSection(html).includes(hobbyDigi));
  assert.equal(sellerRow('10243', 'HobbyDigi'), undefined);
  assert.deepEqual(historySeries(html).map(({ marketId, steps }) => [marketId, steps]), [
    // Retired, so LEGO's official price stops counting 30 days after its last check.
    ['UK', [{ date: '2026-10-08', amount: 142.99, seller: 'LEGO UK' }, { date: '2026-11-08', amount: null }]],
  ]);
  assert.doesNotMatch(html, /HK\$2,599|2599|Official exclusive/);
});

test('40888 preserves gift facts and links without dated prices, and 21375 keeps both offers', () => {
  const gift = setDocument('40888');
  const product = productsBySet.get('40888');
  assert.match(gift, /class="detail-badges"><span>Gift with purchase<\/span>/);
  assert.match(gift, /<h2>Purchase conditions<\/h2><p>Available with purchase of 21375 Godzilla/);
  assert.ok(gift.includes(`href="${product.source}"`));
  assert.ok(gift.includes(`href="${product.announcementSource}"`));
  assert.match(gift, /No dated prices recorded/);
  assert.doesNotMatch(gift, /<h2>Price history|Official exclusive|<video|<iframe/);

  const godzilla = setDocument('21375');
  const prices = priceSection(godzilla);
  assert.match(prices, /£349\.99 GBP[\s\S]*?Official RRP \(announced\)/);
  assert.doesNotMatch(prices, removedPriceDetails);
  assert.match(prices, /HK\$2,949 HKD[\s\S]*?>HobbyDigi<\/a>/);
  for (const [market, amount, href] of [
    ['UK', '£349.99 GBP', 'https://www.lego.com/en-gb/'],
    ['Hong Kong', 'HK$2,949 HKD', 'https://www.hobbydigi.com/zh_hant_hk/lego/legor-21375-ideas-godzilla'],
  ]) {
    const card = priceRows(godzilla).find((row) => row.includes(`> ${market}</span>`));
    const [, attributes, linkedAmount] = card.match(/<strong><a class="static-price-link" ([^>]+)>([^<]+)/) ?? [];
    assert.equal(linkedAmount, amount, market);
    assert.ok(attributes.includes(`href="${href}"`), market);
    assert.match(attributes, /target="_blank"/);
    const rel = attributes.match(/rel="([^"]+)"/)[1].split(/\s+/);
    for (const token of ['nofollow', 'noopener', 'noreferrer']) assert.ok(rel.includes(token), market);
  }
  const sources = godzilla.split('<h2>Sources</h2>')[1].split('</section>')[0];
  for (const { sellerUrl } of productPrices(productsBySet.get('21375'))) {
    assert.ok(!sources.includes(sellerUrl));
  }
});

test('set pages omit the retired comparison controls and boilerplate', () => {
  for (const set of ['11390', '10243', '40888', '21375']) {
    assert.doesNotMatch(setDocument(set), /Create price alert|Demo alert|<select\b|Fair-market value|Confidence|Shipping unconfirmed|VAT included where stated|No source conflict observed\./i);
  }
  assert.equal(productsBySet.has('31378'), false);
  assert.equal(existsSync(pageFile('/set/31378/')), false);
});

test('static watchlist shares the SPA storage format and tolerates unavailable storage', () => {
  const script = readFileSync('public/set-watchlist.js', 'utf8');
  const attributes = new Map();
  let click;
  const button = {
    dataset: { watchlistSet: '11390' },
    disabled: true,
    setAttribute: (key, value) => attributes.set(key, value),
    addEventListener: (event, listener) => { if (event === 'click') click = listener; },
  };
  const document = { querySelector: (selector) => selector === '[data-watchlist-set]' ? button : null };
  let stored = '["10243"]';
  const localStorage = {
    getItem(key) {
      assert.equal(key, 'brickscout.watchlist');
      return stored;
    },
    setItem(key, value) {
      assert.equal(key, 'brickscout.watchlist');
      stored = value;
    },
  };
  runInNewContext(script, { document, localStorage });
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, 'Add to watchlist');
  click();
  assert.deepEqual(JSON.parse(stored), ['10243', '11390']);
  assert.equal(button.textContent, 'Saved to watchlist');
  assert.equal(attributes.get('aria-pressed'), 'true');
  click();
  assert.deepEqual(JSON.parse(stored), ['10243']);
  assert.equal(attributes.get('aria-pressed'), 'false');

  click = undefined;
  button.disabled = true;
  runInNewContext(script, { document, get localStorage() { throw new Error('Storage unavailable'); } });
  assert.equal(button.disabled, true);
  assert.equal(click, undefined);
});

let hermesDir;
before(async () => {
  hermesDir = mkdtempSync(join(tmpdir(), 'zoebrick-hermes-'));
  await buildFixture(hermesDir, '2026-12-09');
});
after(() => rmSync(hermesDir, { recursive: true, force: true }));
const hermesPage = (path) => readFileSync(join(hermesDir, path, 'index.html'), 'utf8');

test('London cards and Prices by market show the same four Hermes checks without stock labels', () => {
  const set = '21034';
  const path = setPath(productsBySet.get(set));
  const cards = productCards(hermesPage(categoryHref('Architecture')))
    .filter((card) => card.includes(`href="${path}"`));
  assert.ok(cards.length > 0, 'catalogue card');
  const rows = observations.filter((row) => row.setNumber === set && row.sourceType === 'hermes-uk' && row.seller !== 'Coolshop' && row.checkedDate <= '2026-12-09');
  assert.deepEqual(rows.map(({ seller, amount }) => [seller, amount]), [
    ['John Lewis', 34.99], ['LEGO UK', 34.99],
    ['Smyths Toys', 29.99], ['Hamleys', 34.99],
  ]);
  const stockLabel = /in stock|out of stock|available|sold out|official rrp/i;
  for (const { seller, amount, sellerUrl, checkedDate } of rows) {
    const detail = priceRows(hermesPage(path)).find((row) => row.includes(`>${seller}</a>`));
    assert.equal(checkedDate, '2026-12-08');
    assert.ok(detail?.includes(`href="${sellerUrl}"`), seller);
    assert.ok(detail.includes(`£${amount.toFixed(2)} GBP`), seller);
    assert.match(detail, /<time datetime="2026-12-08">8 Dec 2026<\/time>/);
    assert.doesNotMatch(detail, stockLabel);
    for (const card of cards) {
      const links = [...card.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([link]) => link);
      const offer = links.find((link) => link.includes(`href="${sellerUrl}"`) && link.includes(`UK · ${seller}<`));
      assert.ok(offer?.includes(`£${amount.toFixed(2)}`), seller);
      assert.doesNotMatch(offer, /<time/i);
      assert.doesNotMatch(offer, stockLabel);
    }
  }
});

test('removed shops keep their records but appear on no card or set page', () => {
  for (const [set, seller, listing] of [
    ['41131', 'BuyMyBricks', '/seasonal/christmas/'], ['21034', 'Coolshop', categoryHref('Architecture')],
  ]) {
    assert.ok(observations.some((row) => row.setNumber === set && row.seller === seller), seller);
    const product = productsBySet.get(set);
    assert.ok(product.observations.every((row) => row.seller !== seller), seller);
    for (const page of [setPath(product), listing]) {
      assert.doesNotMatch(hermesPage(page), new RegExp(seller, 'i'), page);
    }
  }
});

test('Latest LEGO UK and Costco UK prices agree on cards and detail pages', () => {
  for (const [set, seller, amount] of [
    ['10352', 'LEGO UK', 179.99], ['10345', 'LEGO UK', 66.49],
    ['72306', 'Costco UK', 119.98],
  ]) {
    const product = productsBySet.get(set);
    const path = setPath(product);
    const { sellerUrl, checkedDate } = product.observations.find((row) =>
      row.seller === seller && (set === '72306' ? row.checkedDate === '2026-12-19' : row.sourceType === 'hermes-uk'));
    const card = productCards(hermesPage(categoryHref(product.theme))).find((row) => cardPaths(row).includes(path));
    assert.ok(card, set);
    const links = [...card.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([link]) => link);
    const cardRows = links.filter((link) => link.includes(`UK · ${seller}<`));
    const detail = hermesPage(path);
    const detailRows = priceRows(detail).filter((row) => row.includes(`>${seller}</a>`));
    assert.equal(cardRows.length, 1, set);
    assert.equal(detailRows.length, 1, set);
    for (const row of [...cardRows, ...detailRows]) {
      assert.ok(row.includes(`href="${sellerUrl}"`), set);
      assert.ok(row.includes(formatPrice(amount, 'GBP')), set);
      assert.doesNotMatch(row, /£124\.99/);
      if (cardRows.includes(row)) assert.doesNotMatch(row, /<time/);
      else assert.match(row, new RegExp(`<time datetime="${checkedDate}"`, 'i'));
      assert.doesNotMatch(row, /in stock|out of stock|available|sold out|official rrp|official store/i);
    }
    if (set === '10352') {
      assert.doesNotMatch(card, /£143\.99/);
      assert.doesNotMatch(priceSection(detail), /£143\.99/);
      assert.ok(historySteps(detail, 'UK').some(({ amount: past }) => past === 143.99));
    }
  }
});

test('31215 and 21034 lead with the shared winner in the flat price list', () => {
  const rows = priceRows(setDocument('31215'));
  for (const [index, seller, price] of [
    [0, 'BrickDeal (Carousell)', 'HK$1,100'],
    [1, 'Amazon UK', '£114.99'],
    [2, 'BidBuy4U', 'NT$5,600'],
    [3, 'LEGO UK', '£169.99'],
  ]) {
    assert.ok(rows[index].includes(seller), seller);
    assert.ok(rows[index].includes(price), price);
  }
  assert.match(rows[0], /cheapest-in-market[\s\S]*🇭🇰<\/span> Hong Kong<\/span>[\s\S]*>Cheapest</);
  assert.doesNotMatch(rows[0], /User-supplied Carousell profile-text snapshot|not independently verified/);
  assert.match(priceRows(setDocument('21034'))[0], /cheapest-in-market[\s\S]*HK\$280[\s\S]*BrickDeal \(Carousell\)[\s\S]*>Cheapest</);
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.static-prices li\.cheapest-in-market\s*\{[^}]*border: 1px solid #91bbaa/);
});

test('public set status only exposes shopper-facing release and lifecycle labels', async () => {
  const { publicSetStatus } = await loadCatalogueData('lib/public-set-status.ts');
  for (const status of [
    'Announced', 'Coming soon', 'Upcoming', 'Pre-order', 'Recently released',
    'Reported retiring · 2026', 'Officially retiring soon', 'Gift with purchase',
  ]) assert.equal(publicSetStatus(status, '1 January 2027', '2026-12-24'), status);
  for (const status of [
    undefined, '', 'HobbyDigi HK price', 'Carousell listing', 'Marketplace snapshot',
    'More verification needed', 'Available', 'Current', 'Price unavailable', 'Back order',
  ]) assert.equal(publicSetStatus(status, '1 January 2027', '2026-12-24'), undefined, status);
  for (const status of ['Announced', 'Coming soon', 'Upcoming', 'Pre-order']) {
    for (const [release, asOf, shown] of [
      ['1 Oct 2026', '2026-09-30', true], ['1 Oct 2026', '2026-10-01', false],
      ['Ships by 5 Nov 2026', '2026-12-24', false],
      ['Oct 2026', '2026-10-31', true], ['Oct 2026', '2026-11-01', false],
      ['—', '2026-12-24', true],
    ]) assert.equal(publicSetStatus(status, release, asOf), shown ? status : undefined, `${status} ${release} ${asOf}`);
  }
  assert.equal(publicSetStatus('Recently released', '1 Sep 2026', '2026-12-24'), 'Recently released');
});

test('public availability normalises recorded stock and omits internal notes', async () => {
  const { publicOfferAvailability } = await loadCatalogueData('lib/format-price.ts');
  for (const [recorded, label] of [
    ['In stock · online', 'In stock'], ['Add to Bag', 'In stock'],
    ['Available', 'Available to order'], ['Available to order online', 'Available to order'],
    ['Pre-order: 1-28 Feb 2027', 'Pre-order'], ['Pre-order: 1-8 Dec 2026', 'Pre-order'],
    ['Back order', 'Backorder'],
    ['Backorder : 1-2 weeks', 'Backorder'], ['Coming Soon', 'Coming soon'],
    ['Sold out (store listing)', 'Sold out'], ['Sold out on the exact product page', 'Sold out'],
  ]) assert.equal(publicOfferAvailability(recorded), label);
  for (const recorded of [
    undefined, '', 'Unknown', 'Unverified', 'Not verified', 'Stock check required', 'Member price',
    'Listed; checkout availability not independently verified', 'In-store shelf label only',
    'User-supplied Carousell profile-text snapshot', 'Listing visible but stock not confirmed',
  ]) assert.equal(publicOfferAvailability(recorded), undefined, recorded);
});

test('generated pages use the simplified responsive footer', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const footer = document('/category/art/').match(/<footer\b[^]*?<\/footer>/)?.[0];
  assert.equal(footer, [
    `<footer class="static-footer" data-site-version="${version}"><div class="shell footer-layout">`,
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
    `</div><p class="footer-copy">Prices on ZoeBrick are a guide and can change at any time. The price the shop charges when you buy is the final price. Not affiliated with the LEGO Group. ${associateStatement} ZoeBrick may also earn a commission from qualifying purchases through The Entertainer’s Awin links at the same price.</p></div></footer>`,
  ].join(''));

  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.footer-brand\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.footer-links\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap/);
  assert.match(css, /\.footer-links\s*>\s*\*\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.footer-copy\s*\{[^}]*flex-basis:\s*100%/);
  assert.match(css, /@media \(max-width: 520px\)\s*\{\s*\.footer-layout\s*\{[^}]*flex-direction:\s*column/);
  assert.match(css, /\.static-footer\s*\{/);
});

test('generated category cards display only piece counts in their stats rows', () => {
  const html = document('/category/art/');
  const stats = [...html.matchAll(/<div class="specs">([^]*?)<\/div>/g)].map(([, row]) => row);
  assert.equal(stats.length, listedSets(html).filter((set) => productsBySet.get(set).pieces != null).length);
  assert.ok(stats.length > 0);
  for (const row of stats) assert.match(row, /^<span>[\d,]+<small>pieces<\/small><\/span>$/);
});

const waveThree = 'https://www.brickfanatics.com/lego-black-friday-wave-three-pokemon-minifigure';
const disneyReport = 'https://www.brickfanatics.com/disney-store-extra-20-off-free-gift-black-friday';
const amazonReport = 'https://www.brickfanatics.com/lego-bookshop-book-nook-finally-discounted-amazon';
const confirmedOfficialDeals = [
  ['10294', 501.49, 589.99],
  ['21330', 233.99, 259.99],
  ['10356', 279.99, 349.99],
  ['21369', 143.99, 179.99],
  ['40875', 43.99, 54.99],
  ['40806', 43.99, 54.99],
  ['40820', 43.99, 54.99],
  ['40865', 27.99, 34.99],
  ['40743', 27.99, 39.99],
];
const weekendDeals = [
  ['40868', 59.49, 69.99, 'LEGO UK', waveThree],
  ['76419', 127.49, 149.99, 'LEGO UK', waveThree],
  ['10352', 143.99, 179.99, 'LEGO UK', blackFridaySales.get('10352').source],
  ['75405', 35.99, 59.99, 'Disney Store', disneyReport],
  ['75389', 95.99, 159.99, 'Disney Store', disneyReport],
  ['75406', 35.99, 59.99, 'Disney Store', disneyReport],
  ['75402', 35.99, 59.99, 'Disney Store', disneyReport],
  ['75416', 56.99, 94.99, 'Disney Store', disneyReport],
  ['11379', 108, 119.99, 'Amazon UK', amazonReport],
  ...confirmedOfficialDeals.map(([set, sale, rrp]) =>
    [set, sale, rrp, 'LEGO UK', set === '40743'
      ? 'https://www.lego.com/en-gb/product/christmas-table-decoration-40743'
      : observations.find((row) => row.setNumber === set && row.seller === 'LEGO UK' &&
        row.sourceType === 'official-store' && row.checkedDate === '2026-11-28' && row.amount === sale).source]),
];

test('Black Friday observations expire on London dates across cards, detail rows and structured offers', async () => {
  const [{ ProductCard, RelatedSetCard }, { createElement }, { renderToStaticMarkup }] = await Promise.all([
    loadCatalogueData('components/product-card.tsx'), import('react'), import('react-dom/server'),
  ]);
  const futureDir = mkdtempSync(join(tmpdir(), 'zoebrick-expiry-'));
  try {
    for (const date of ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02']) {
      const dir = date === asOf ? outDir : join(futureDir, date);
      if (dir !== outDir) await buildFixture(dir, date);
      if (date === '2026-12-02') {
        const christmas = readFileSync(join(dir, 'seasonal/christmas/index.html'), 'utf8');
        const card = productCards(christmas).find((markup) => markup.includes('#40875</b>'));
        const visibleRows = assertScaledPrices(card, 'price-offers', '40875');
        assert.match(visibleRows[0], /class="cheapest-badge">Cheapest<\/span>/);
        assert.doesNotMatch(visibleRows.at(-1), /--price-step:100%/);
        const disclosure = card.match(/<details class="more-prices"><summary>[^]*?More prices \(1\)<\/summary>([^]*?)<\/details>/);
        assert.ok(disclosure);
        assert.match(card, /class="price-scale-layout"><div class="price-scale">[^]*?<span>HIGH<\/span><\/div><div class="price-scale-content">[^]*?<details class="more-prices">/);
        assert.match(disclosure[1], /--price-step:100%[^]*?£54\.99<\/strong><\/a>/);
        assert.doesNotMatch(disclosure[1], /<span>HIGH<\/span>/);
      }
      for (const [set, amount, listAmount, seller, source] of weekendDeals) {
        const product = productsBySet.get(set);
        const prices = pricesAsOf(product, date);
        const offer = prices.find((row) => row.source === source && row.amount === amount && row.offerEnds);
        const displayOnly = seller !== 'LEGO UK';
        const end = '2026-11-30';
        const checked = set === '10352' || confirmedOfficialDeals.some(([number]) => number === set)
          ? '2026-11-28' : '2026-11-29';
        const current = date <= end;
        assert.deepEqual(
          [offer.seller, offer.marketId, offer.currency, offer.listAmount, offer.checkedDate, offer.offerEnds, Boolean(offer.offerEndIsDisplayOnly)],
          [seller, 'UK', 'GBP', listAmount, checked, end, displayOnly], set,
        );
        assert.ok(isRetailerPriceUrl(seller, offer.sellerUrl), set);
        const html = readFileSync(join(dir, setPath(product), 'index.html'), 'utf8');
        const row = priceRows(html).find((markup) => markup.includes(`href="${offer.sellerUrl}"`) &&
          markup.includes(formatPrice(amount, 'GBP')));
        assert.equal(Boolean(row), current, `${set} on ${date}`);
        if (row) {
          assert.ok(row.includes(seller), set);
          assert.doesNotMatch(row, /Checked |Was £|Sale ends|Display window through|EXTRA20|Past deal|Later observation/, set);
        }
        if (set === '40868') {
          assert.equal(decode(html.match(/<meta name="description" content="([^"]+)">/)[1]), richSetContent[set].metaDescription);
        }
        const schema = productJsonLd(html).offers;
        const sale = schema.find((entry) => entry.price === amount && entry.priceCurrency === 'GBP' && entry.seller.name === seller);
        assert.equal(Boolean(sale), current, set);
        if (sale) assert.equal(sale.url, offer.sellerUrl, set);
        if (row && displayOnly) assert.doesNotMatch(row, /zoebrick-21|brickfanatics\.com/, set);
        if (!current) {
          assert.notEqual(displayCheapest(set, prices, date)?.offer, offer, set);
          assert.ok(prices.some((entry) => entry.sourceType === 'official-rrp' && entry.amount === listAmount), set);
        }
        for (const Card of [ProductCard, RelatedSetCard]) {
          const card = renderToStaticMarkup(createElement(Card, { p: product, image: {}, asOf: date }));
          const saleAmount = `<strong>${formatPrice(amount, 'GBP')}</strong>`;
          assert.equal(card.includes(saleAmount), current, `${set} on ${date}`);
          assert.doesNotMatch(card, /Checked |Was £|Sale ends|Display window through|EXTRA20|Past deal|Later observation/, set);
        }
      }
      const bookshop = productsBySet.get('11379');
      const bookshopPage = readFileSync(join(dir, setPath(bookshop), 'index.html'), 'utf8');
      const bookshopLow = historySteps(bookshopPage, 'UK').find(({ amount }) => amount === 108);
      assert.deepEqual(bookshopLow, { date: '2026-11-29', amount: 108, seller: 'Amazon UK' });
      assert.doesNotMatch(historySection(bookshopPage), /brickfanatics\.com|zoebrick-21/);
      if (date >= '2026-12-01') {
        const ukRows = priceRows(bookshopPage).filter((row) => row.includes('> UK</span>'));
        assert.ok(ukRows.every((row) => !row.includes('>Amazon UK</a>')));
        const officialUk = ukRows.filter((row) => row.includes('>LEGO UK</a>'));
        assert.equal(officialUk.length, 1);
        assert.match(officialUk[0], /£119\.99 GBP[^]*?>LEGO UK<\/a>[^]*?Official RRP/);
        for (const Card of [ProductCard, RelatedSetCard]) {
          const markup = renderToStaticMarkup(createElement(Card, { p: bookshop, image: {}, asOf: date }));
          assert.match(markup, /UK · LEGO UK<\/span><strong>£119\.99<\/strong><\/a>/);
          assert.doesNotMatch(markup, /£108\.00|Amazon UK/);
        }
      }
      if (date >= '2026-12-01') {
        const ended = observations.filter(({ offerEnds }) => offerEnds === '2026-11-30');
        assert.equal(ended.length, 84);
        assert.equal(new Set(ended.map(({ setNumber }) => setNumber)).size, 82);
        for (const { setNumber, seller, amount, currency } of ended) {
          const product = productsBySet.get(setNumber);
          const html = readFileSync(join(dir, setPath(product), 'index.html'), 'utf8');
          assert.ok(!priceRows(html).some((row) => row.includes(seller) &&
            row.includes(formatPrice(amount, currency) + ' ' + currency)), `${setNumber} on ${date}`);
          const card = renderToStaticMarkup(createElement(ProductCard, { p: product, image: {}, asOf: date }));
          assert.ok(!card.includes(`<strong>${formatPrice(amount, currency)}</strong>`), `${setNumber} on ${date}`);
          if (setNumber === '40875') {
            assert.match(card,
              /LEGO UK<\/span><strong>£54\.99<\/strong><\/a>/);
            assert.ok(priceRows(html).some((row) => row.includes('£54.99 GBP') && row.includes('Official RRP')));
            assert.ok(historySteps(html, 'UK').some(({ date, amount }) => date === '2026-11-28' && amount === 43.99));
          }
        }
      }
    }
  } finally {
    rmSync(futureDir, { recursive: true, force: true });
  }
  assert.ok(!productPrices(productsBySet.get('75192')).some((row) =>
    row.marketId === 'UK' && row.sourceType === 'official-store' && row.amount < 734.99));
  assert.ok(!productPrices(productsBySet.get('40958')).some((row) =>
    row.seller === 'LEGO UK' && row.sourceType === 'official-store' && row.amount < 29.99));
});

test('67021 has one announced entry and no current price before its December checks', () => {
  const name = 'Lego 67021 Doctor Doom Collector’s Edition';
  const path = '/marvel/67021-doctor-doom-collector-s-edition/';
  const source = 'https://brickset.com/sets/67021-1';
  const image = '/product-images/67021-doctor-doom-collectors-edition.webp';
  const matches = products.filter(catalogueQueryMatcher('67021'));
  assert.deepEqual(matches.map(({ set }) => set), ['67021']);
  const [product] = matches;
  assert.deepEqual(
    [product.name, product.theme, product.pieces, product.age, product.release, product.month,
      product.status, product.checked, product.source, product.announcementSource, product.image, product.rrp, product.price],
    [name, 'Marvel', 1421, '18+', '1 March 2027', 'March 2027', 'Announced', product.observations.at(-1).checkedDate, source, source, image, null, null],
  );
  assert.deepEqual(productPrices(product), []);
  assert.deepEqual(product.observations.map((row) => [row.seller, row.amount, row.checkedDate]), [
    ['Smyths Toys', 129.99, '2026-12-22'], ['LEGO UK', 129.99, '2026-12-22'],
  ].concat(product.observations.slice(2).map((row) => [row.seller, 129.99, row.checkedDate])));
  assert.equal(setPath(product), path);
  const category = categoryHref(product.theme);
  const cards = readdirSync(join(outDir, category), { recursive: true })
    .filter((file) => file.endsWith('index.html'))
    .flatMap((file) => productCards(readFileSync(join(outDir, category, file), 'utf8')))
    .filter((markup) => cardPaths(markup).includes(path));
  assert.equal(cards.length, 1);
  const [card] = cards;
  assert.match(card, /Doctor Doom Collector(?:’|&#8217;|&#x2019;|&rsquo;)s Edition/);
  assert.match(card, /1,421<small>pieces<\/small>/);
  assert.match(card, /<p>1 March 2027 · Ages 18\+<\/p>/);
  assert.match(card, /<strong>Price unavailable<\/strong>/);
  assert.doesNotMatch(card, /price-offer|[$£€]\d/);

  const html = document(path);
  const main = html.replace(/<section><h2>Related sets<\/h2>[^]*?<\/section>/, '');
  assert.match(main, /<h1>Lego 67021 Doctor Doom Collector(?:’|&#8217;|&#x2019;|&rsquo;)s Edition<\/h1>/);
  assert.match(main, /<div class="detail-badges"><span>Announced<\/span>/);
  for (const [label, value] of [['Pieces', '1,421'], ['Age', '18+'], ['Release', '1 March 2027']]) {
    assert.ok(main.includes(`<dt>${label}</dt><dd>${value}</dd>`), label);
  }
  assert.ok(card.includes(`src="${image}?v=20270102c"`));
  assert.ok(main.includes(`src="${r2Origin}/sets/67021/67021-1.webp?v=20270102c"`));
  assert.ok(main.includes(`href="${source}"`));
  assert.match(main, /Brickset lists no RRP yet/);
  assert.ok(main.includes('<h2>Prices by market</h2>'));
  assert.match(priceSection(html), /<p>No dated prices recorded<\/p>/);
  assert.equal(priceRows(html).length, 0);
  assert.equal(historySection(html), undefined);
  assert.equal(productJsonLd(html).offers, undefined);
});

test('the former 67021 Marvel URL permanently redirects with or without a trailing slash', () => {
  const path = '/marvel/67021-doctor-doom-collector-s-edition/';
  const htaccess = readFileSync(join(outDir, '.htaccess'), 'utf8');
  const [rule] = htaccess.matchAll(/^  RewriteRule (\^marvel\/67021-\S+) (\S+) \[R=301,L\]$/gm);
  assert.ok(rule);
  const [, pattern, target] = rule;
  for (const old of ['marvel/67021-buildable-doctor-doom', 'marvel/67021-buildable-doctor-doom/']) {
    assert.match(old, new RegExp(pattern));
    assert.equal(target, path);
  }
  assert.ok(htaccess.includes(`RewriteRule ^set/67021/?$ ${path} [R=301,L]`));
  assert.ok(existsSync(pageFile(path)));
});

test('unconfirmed upcoming sets have searchable cards and sourced watch pages without prices', () => {
  for (const [set, checked, source, reported] of [
    ['72365', '2026-11-29', 'https://x.com/lgmbricks/status/2126992223929512173', /1,409 pieces.*April 2027.*€129\.99/],
  ]) {
    const product = productsBySet.get(set);
    assert.ok(product);
    assert.deepEqual(products.filter(catalogueQueryMatcher(set)).map((match) => match.set), [set]);
    assert.deepEqual([product.status, product.rrp, product.price, product.image], ['Unconfirmed', null, null, null]);
    assert.deepEqual(productPrices(product), []);
    const html = setDocument(set);
    assert.match(html, /Unconfirmed.*detail-badges|detail-badges[^]*?<span>Unconfirmed/);
    assert.ok(html.includes(checked));
    const category = categoryHref(product.theme);
    const cards = readdirSync(join(outDir, category), { recursive: true })
      .filter((file) => file.endsWith('index.html'))
      .flatMap((file) => productCards(readFileSync(join(outDir, category, file), 'utf8')));
    const card = cards.find((markup) => cardPaths(markup).includes(setPath(product)));
    assert.match(card, /Unconfirmed/);
    assert.ok(card.includes(source));
    assert.doesNotMatch(card, /Official RRP|price-offer|[$£€]\d/);
    assert.ok(html.includes(`href="${source}"`));
    assert.match(html, reported);
    const ownDetails = html.replace(/<section><h2>Related sets<\/h2>[^]*?<\/section>/, '');
    assert.doesNotMatch(ownDetails, /Prices by market|Announced price|Official RRP|See price on Amazon|Official UK price source/);
    assert.equal(productJsonLd(html), undefined);
  }
});

test('Duel on Bespin uses verified Brickset facts and retains the earlier report', () => {
  const product = productsBySet.get('75480');
  assert.notEqual(product.status, 'Unconfirmed');
  assert.equal(product.age, '9+');
  assert.match(product.notes, /\$79\.99/);
  const html = setDocument('75480');
  assert.match(html, /href="https:\/\/x\.com\/lgmbricks\/status\/2126995218314498510">Earlier report<\/a>/);
  assert.doesNotMatch(html, /Unconfirmed|\$79\.99/);
  assert.match(sellerRow('75480', 'LEGO UK'), /£69\.99 GBP/);
  assert.ok(productJsonLd(html));
});

test('gift detail pages contain no resale prices, history or structured offers', () => {
  for (const set of ['40888', '40914', '40918']) {
    const html = setDocument(set);
    assert.match(priceSection(html), /No dated prices recorded/, set);
    assert.doesNotMatch(priceSection(html), /static-price-link|cheapest-badge|HK\$/, set);
    assert.doesNotMatch(html, /<h2>Price history/, set);
    assert.equal(productJsonLd(html).offers, undefined, set);
  }
});

test('GWP pages retain Brickset thresholds and link the final-day report', () => {
  for (const [set, threshold] of [['40918', '£155, $170'], ['40914', '£225, $250']]) {
    const html = setDocument(set);
    assert.ok(html.includes(threshold));
    assert.match(html, /Brickset lists 21–29 November 2026/);
    assert.match(html, /stacked on a qualifying \$250 purchase/);
    assert.match(html, /https:\/\/www\.thebrickfan\.com\/last-day-for-lego-black-friday-2026-deals-more-4x-sets-added\//);
    assert.deepEqual(productPrices(productsBySet.get(set)), []);
  }
});

test('the logo has a transparent background for dark pages', () => {
  assert.equal(readFileSync('public/zoebrick-logo.png')[25], 6); // PNG colour type 6 has an alpha channel.
});

test('seasonal archive uses existing set links, cards, prices and sitemap conventions', async () => {
  const { collectionProducts } = await loadCatalogueData('app/catalogue-bootstrap.ts');
  const path = '/seasonal/christmas/';
  const html = document(path);
  const index = document('/seasonal/');
  assert.match(index, /href="\/category\/seasonal\/">All seasonal sets/);
  const tiles = index.match(/<ul class="seasonal-tiles">([\s\S]*?)<\/ul>/)[1];
  assert.deepEqual([...tiles.matchAll(/<a class="seasonal-tile" href="([^"]+)"/g)].map(([, href]) => href), seasonalCollections.map(seasonalPath));
  assert.equal([...tiles.matchAll(/<svg [^>]*><[a-z]/g)].length, seasonalCollections.length);
  assert.match(tiles, /<svg width="64" height="64"[^>]*aria-hidden="true">/);
  assert.match(tiles, /<strong>Christmas<\/strong><span>122 sets<\/span>/);
  assert.doesNotMatch(index, /class="category-chips"/);
  assert.match(document('/category/seasonal/'), /href="\/seasonal\/christmas\/">Christmas collection/);
  assert.match(html, /href="\/category\/seasonal\/">All seasonal sets/);
  assert.match(html, /<p class="static-muted">122 sets<\/p>/);
  assert.match(html, /data-seasonal-default="off"/); // The fixture is built in November.
  assert.ok(readFileSync(join(outDir, 'sitemap.xml'), 'utf8').includes(`<loc>${new URL(path, site).href}</loc>`));
  for (const collection of seasonalCollections) {
    const page = document(seasonalPath(collection));
    const expected = collectionProducts(products, collection).map(setPath);
    assert.deepEqual(cardPaths(page), expected, collection.id);
    assert.ok(page.includes(`<h1>${collection.title}</h1>`), collection.id);
    assert.ok(page.includes(`<p class="static-muted">${expected.length} sets</p>`), collection.id);
    assert.ok(page.includes(`<title>LEGO ${collection.title} sets | ZoeBrick</title>`), collection.id);
  }
  assert.deepEqual(cardPaths(html), collectionProducts(products, seasonalCollections[0]).map(setPath));
  const amounts = (markup) => [...decode(markup).matchAll(/(HK\$|NT\$|£)\s*([\d,]+(?:\.\d+)?)/g)]
    .map(([, symbol, amount]) => symbol + Number(amount.replaceAll(',', '')));
  const withoutRrp = new Set(['4524', '4124', '2250', '1076', '1298']);
  for (const [card] of html.matchAll(/<article class="product-card">[\s\S]*?<\/article>/g)) {
    const [url] = cardPaths(card);
    const detail = decode(document(url).split('<h2>Related sets</h2>')[0]);
    const set = setByPath.get(url);
    assert.equal(productJsonLd(detail).sku, set);
    if (withoutRrp.has(set)) {
      assert.match(card, /<strong>Price unavailable<\/strong>/);
      assert.match(priceSection(detail), /No dated prices recorded/);
    }
    if (set === '41131') {
      for (const markup of [card, priceSection(detail)]) {
        assert.ok(markup.includes('https://www.lego.com/en-gb/'));
        assert.match(markup, /£19\.99/);
        assert.doesNotMatch(markup, /Checked |% off/);
      }
      const rrpRow = sellerRow(set, 'LEGO UK');
      assert.match(rrpRow, /£19\.99 GBP[\s\S]*?Cheapest[\s\S]*?Official RRP/);
      assert.match(card, /class="price-benchmark">[^]*?£19\.99[^]*?Cheapest/);
      assert.deepEqual(priceRows(detail).filter((row) => !row.includes('static-amazon')), [rrpRow]);
      assert.doesNotMatch(card, removedPriceDetails);
    }
    if (set === '41706') {
      const src = richSetContent[set].images[0].src;
      assert.ok(card.includes(`src="${src}"`));
      assert.ok(detail.includes(`src="${src}?v=20270102c"`));
    }
    const detailAmounts = new Set(amounts(priceSection(detail)));
    for (const amount of amounts(card)) assert.ok(detailAmounts.has(amount), `${url} ${amount}`);
  }
});

test('the homepage and Christmas archive share date-gated decorative markup', () => {
  const home = snapshot('index.html');
  const hero = home.match(/<section class="best-deals"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  const archive = document('/seasonal/christmas/');
  assert.ok(hero);
  assert.match(home, /class="christmas-page-snow" aria-hidden="true" data-seasonal-surface="christmas"/);
  assert.match(archive, /class="christmas-page-snow"[^>]*data-seasonal-default="off"/);
  for (const html of [hero, archive]) {
    assert.match(html, /class="seasonal-decoration" aria-hidden="true" data-seasonal-surface="christmas"/);
    assert.equal([...html.matchAll(/class="seasonal-bulb"/g)].length, 24);
    assert.equal([...html.matchAll(/class="seasonal-flake"/g)].length, 16);
  }
  assert.match(archive, /class="seasonal-decoration"[^>]*data-seasonal-default="off"/);
  const panel = home.match(/<section class="seasonal-feature shell"[^>]*data-seasonal-surface="christmas"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(panel);
  assert.match(panel.replaceAll('<!-- -->', ''), /^<div class="category-heading"><div><h2 id="christmas-feature-heading">Christmas decorations special<\/h2><p>[^<]+<\/p><a href="\/seasonal\/christmas\/">See all 122 Christmas sets <span aria-hidden="true">→<\/span><\/a>/);
  assert.equal(productCards(panel).length, 6);
});

test('stale cheaper BrickDeal asks stay in history only, while confirmed asks can win on both surfaces', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'zoebrick-current-'));
  try {
    await buildFixture(dir, '2026-12-27');
    const { ProductCard } = await loadCatalogueData('components/product-card.tsx');
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const bridge = productsBySet.get('10214');
    const bridgeCard = renderToStaticMarkup(createElement(ProductCard, { p: bridge, asOf: '2026-12-27' }));
    const bridgePage = readFileSync(join(dir, setPath(bridge), 'index.html'), 'utf8');
    for (const markup of [bridgeCard, priceSection(bridgePage)]) {
      assert.match(markup, /HK\$2,900/);
      assert.match(markup, /HobbyDigi/);
      assert.doesNotMatch(markup, /£219\.99|LEGO UK/);
    }
    const bridgeOffers = productJsonLd(bridgePage).offers;
    assert.equal(bridgeOffers.length, 1);
    assert.equal(bridgeOffers[0].seller.name, 'HobbyDigi');
    assert.equal(bridgeOffers[0].price, 2900);
    const bridgeUk = historySteps(bridgePage, 'UK');
    assert.ok(bridgeUk.some(({ amount }) => amount === 219.99));
    assert.deepEqual(bridgeUk.at(-1), { date: '2026-12-27', amount: null });
    assert.equal(historySeries(bridgePage).find(({ marketId }) => marketId === 'UK').fullPrice, 219.99);
    assert.deepEqual(JSON.parse(readFileSync(join(dir, 'exchange-rates.json'), 'utf8')), exchangeRates);
    for (const set of ['71807', '75381']) {
      const p = productsBySet.get(set);
      const card = renderToStaticMarkup(createElement(ProductCard, { p, asOf: '2026-12-27' }));
      const page = readFileSync(join(dir, setPath(p), 'index.html'), 'utf8');
      const section = priceSection(page);
      if (set === '71807') {
        assert.ok(historySteps(page, 'HK').some((row) => row.amount === 120));
        for (const markup of [card, section]) {
          assert.match(markup, /HK\$180/);
          assert.doesNotMatch(markup, /BrickDeal|HK\$120/);
        }
      } else {
        for (const markup of [card, priceRows(page)[0]]) {
          assert.match(markup, /carousell\.com\.hk\/p\/[^]*HK\$380[^]*BrickDeal \(Carousell\)[^]*>Cheapest</);
        }
        assert.match(priceRows(page)[0], /27 Dec 2026/);
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
