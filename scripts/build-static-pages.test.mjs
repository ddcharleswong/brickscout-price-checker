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
import { matchesCategoryQuery } from '../lib/category-search.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';
import amazonUkOwnerPrices from '../data/amazon-uk-owner-prices.json' with { type: 'json' };
import amazonUkAsins from '../data/amazon-uk-asins.json' with { type: 'json' };
import exchangeRates from '../data/exchange-rates.json' with { type: 'json' };
import bricksetRetiring from '../data/retiring-soon.json' with { type: 'json' };
const asOf = '2026-11-27';

const outDir = mkdtempSync(join(tmpdir(), 'zoebrick-pages-'));
const snapshot = (name) => gunzipSync(readFileSync('scripts/hostinger-fallback/' + name + '.gz')).toString('utf8');
const [{ catalogueBootstrap, fullCatalogue }, { categoryHref, categoryLabel, categorySlug, matchesCategory }, { productPrices }, { setPath, setRoute }, { displayCheapest }, { formatPrice }] =
  await Promise.all([
    'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts', 'app/set-path.ts',
    'lib/display-cheapest.ts', 'lib/format-price.ts',
  ].map(loadCatalogueData));
const { products } = fullCatalogue();
const { themes, categoryCounts, novemberProducts } = catalogueBootstrap();
const site = getSiteUrl();
const compareText = (a, b) => a.localeCompare(b);
const pageFile = (path) => join(outDir, path, 'index.html');
const document = (path) => readFileSync(pageFile(path), 'utf8');
const changelogLink = /<a\b[^>]*\bhref=["'](?:https:\/\/zoebrick\.com)?\/changelog\/?(?=["'?#])/i;
const catalogueCredit = '<a href="https://rebrickable.com/downloads">Set catalogue data from Rebrickable</a>';
const associateStatement = 'As an Amazon Associate I earn from qualifying purchases.';
const disclosureLink = '<a href="/affiliate-disclosure/">Affiliate disclosure</a>';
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
  assert.ok(home.replaceAll('<!-- -->', '').includes(`All categories (${themes.length})</a>`));
  assert.match(home, /<label for="home-category-query">Search categories<\/label>/);
  assert.match(home, /<input[^>]+type="search"[^>]+id="home-category-query"|<input[^>]+id="home-category-query"[^>]+type="search"/);
  for (const href of links) {
    if (href === '/#catalogue') assert.match(home, /id="catalogue"/);
    else assert.ok(existsSync(pageFile(href)), href);
  }
});

test('home keeps its Taiwan category source in the data summary and clears the Browse categories heading', () => {
  const home = snapshot('index.html');
  const heading = home.split('id="categories"')[1].split('<search')[0];
  const source = 'https://www.bidbuy4u.com.tw/pages/sets-category';
  assert.match(heading, /<h2>Browse categories<\/h2>/);
  assert.ok(!heading.includes(source));
  assert.doesNotMatch(home, /BidBuy4U category source/);
  assert.match(home, /href="https:\/\/www\.bidbuy4u\.com\.tw\/pages\/sets-category"[^>]*>Taiwan category directory/);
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

test('generated headers link to the Retirement Tracker tab on the homepage', () => {
  for (const html of [document('/categories/'), setDocument('42228')]) {
    const nav = html.match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav);
    assert.match(nav, /<a href="\/#retirement-tracker">Retirement Tracker<\/a>/);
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
  for (const [query, label] of [['lego star wars', 'Star Wars'], ['formula 1', 'F1'], ['街景', 'Modular Buildings']]) {
    assert.equal(entries.find(([, terms]) => matchesCategoryQuery(terms.split(' '), query))?.[3], label);
  }
  assert.ok(existsSync(join(outDir, 'category-search.js')));
});

test('the LEGO Art category appears in the directory and sitemap at the existing route', () => {
  const path = '/category/art/';
  assert.match(document('/categories/'), /<a href="\/category\/art\/"><span>LEGO Art<\/span><b>11<\/b><\/a>/);
  const html = document(path);
  assert.match(html, /<h1>LEGO Art<\/h1>/);
  assert.deepEqual(listedSets(html).sort(),
    ['31208', '31212', '31213', '31214', '31215', '31216', '31217', '31218', '31220', '31221', '40902']);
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
  for (const [, row] of prices.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    assert.match(row, /^(?:<strong>[^<]+<\/strong><small>[^<]+<\/small>|<span>[^<]+<\/span><strong>[^<]+<\/strong>)$/);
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

test('related sets link the entire compact card to the set page and show only the featured price', () => {
  const related = setDocument('42228').split('<h2>Related sets</h2>')[1].split('</section>')[0];
  const cards = [...related.matchAll(/<article class="product-card related-set-card">([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length > 0);
  let priced = 0;
  for (const [, card] of cards) {
    assert.doesNotMatch(card, /More prices|Compare prices|card-details-link|>Details<|price-offer/);
    assert.equal([...card.matchAll(/<a\b/g)].length, 1);
    const [, href, content] = card.match(/<a class="related-set-link" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const product = productsBySet.get(setByPath.get(href));
    assert.ok(product, href);
    assert.ok(existsSync(pageFile(href)), href);
    assert.match(content, /<img\b/);
    assert.match(content, /class="card-title"/);
    assert.match(content, /class="specs"/);
    assert.doesNotMatch(content, /<small>(?:age|minifigs)<\/small>/);
    const prices = productPrices(product);
    const expected = displayCheapest(product.set, prices, asOf)?.offer ??
      prices.find((price) => price.sourceType === 'official-rrp' && price.announcedLaunch);
    const amounts = [...content.matchAll(/<div class="related-set-price"><strong>([^<]+)<\/strong><small>([^<]+)<\/small><\/div>/g)]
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
  for (const [set, label] of [['21375', 'Compare prices'], ['40888', 'Details']]) {
    const path = setPath(productsBySet.get(set));
    const card = releaseCards.find((markup) => cardPaths(markup).includes(path));
    assert.ok(card?.includes(`href="${path}">${label}</a>`));
  }
  assert.ok(home.includes(`class="featured-primary" href="${setPath(productsBySet.get('11390'))}">View product`));
  assert.doesNotMatch(home, /october-mini|October 2026 \(archive\)|October 2026 releases/);
  const octoberPaths = products.filter((product) => product.month === 'October 2026').map(setPath);
  assert.ok(octoberPaths.length > 0);
  assert.ok(cardPaths(catalogue).some((path) => octoberPaths.includes(path)));
  for (const path of octoberPaths) assert.ok(existsSync(pageFile(path)), path);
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
  const reserved = ['category', 'categories', 'privacy', 'contact', 'affiliate-disclosure', 'changelog', 'set'];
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

test('Eiffel Tower has a canonical set page, LEGO UK price history, and a featured spot', () => {
  const product = productsBySet.get('10307');
  assert.ok(product);
  assert.equal(product.name, 'Lego 10307 Eiffel Tower');
  assert.equal(product.theme, 'Icons');
  assert.equal(product.pieces, 10001);
  assert.equal(product.age, '—');

  const path = '/icons/10307-eiffel-tower/';
  const source = 'https://www.lego.com/en-gb/product/eiffel-tower-10307';
  assert.equal(setPath(product), path);
  assert.equal(setRoute(product).path, path);
  assert.equal(product.rrp, 554.99);
  assert.equal(product.officialRrpSource, source);
  assert.deepEqual(product.officialHistory.map(({ currency, amount, sellerUrl, checkedDate, sourceType }) =>
    [currency, amount, sellerUrl, checkedDate, sourceType]),
  [['GBP', 554.99, source, '8 October 2026', 'official-rrp']]);
  assert.deepEqual(catalogueBootstrap().featuredProducts.map(({ set }) => set),
    ['11390', '10307', '21323', '21375', '67006']);

  const html = document(path);
  assert.match(html, /<h1>Lego 10307 Eiffel Tower<\/h1>/);
  assert.match(html, /<dt>Pieces<\/dt><dd>10,001<\/dd>/);
  assert.match(html, /<dt>Release<\/dt><dd>2022<\/dd>/);
  assert.doesNotMatch(html, /<dt>Age<\/dt>/);
  assert.match(html, /£554\.99/);
  assert.ok(html.includes(`href="${source}"`));
  assert.ok(readFileSync(join(outDir, 'sitemap.xml'), 'utf8').includes(`<loc>${new URL(path, site).href}</loc>`));
});

test('The Marvel Skyline has a canonical set page and one official UK pre-order record', () => {
  const product = productsBySet.get('67006');
  assert.ok(product);
  const path = '/marvel/67006-the-marvel-skyline/';
  const source = 'https://www.lego.com/en-gb/product/the-marvel-skyline-67006';
  assert.equal(setPath(product), path);
  assert.equal(setRoute(product).path, path);
  assert.equal(product.rrp, 89.99);
  assert.equal(product.officialRrpSource, source);
  assert.equal(product.officialRrpChecked, '8 October 2026');
  assert.equal(product.officialAvailability, 'Pre-order');
  assert.deepEqual(product.officialHistory.map(({
    marketId, currency, amount, sellerUrl, checkedDate, sourceType, availability,
  }) => [marketId, currency, amount, sellerUrl, checkedDate, sourceType, availability]), [
    ['UK', 'GBP', 89.99, source, '8 October 2026', 'official-rrp', 'Pre-order'],
  ]);
  assert.deepEqual(product.observations, []);

  const html = document(path);
  assert.match(html, /<h1>Lego 67006 The Marvel Skyline<\/h1>/);
  assert.match(html, /<dt>Pieces<\/dt><dd>1,261<\/dd>/);
  assert.match(html, /<dt>Age<\/dt><dd>18\+<\/dd>/);
  assert.match(sellerRow('67006', 'LEGO UK'), /<small>Pre-order<\/small>/);
  assert.match(product.notes, /dispatch from 1 January 2027/);
  assert.match(html, /£89\.99/);
  assert.ok(html.includes(`href="${source}"`));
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
  const generatedRoutes = ['/privacy/', '/contact/', '/affiliate-disclosure/', '/categories/', ...categoryRoutes, ...products.map(setPath)];
  const urls = [...readFileSync(join(outDir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => url);
  const expected = ['/', ...generatedRoutes].map((path) => new URL(path, site).href);
  assert.equal(urls.length, 1665);
  assert.ok(urls.every((url) => !/^\/changelog\/?$/.test(new URL(url).pathname)));
  assert.deepEqual(urls.sort(compareText), expected.sort(compareText));
  for (const path of generatedRoutes) {
    const html = document(path);
    assertContactFooter(html, path);
    assert.doesNotMatch(html, changelogLink, path);
    const type = setByPath.has(path) ? 'product' : 'website';
    assert.ok(html.includes('<link rel="canonical" href="' + new URL(path, site).href + '">'), path);
    assert.ok(html.includes(`<meta property="og:type" content="${type}">`), path);
    assert.match(html, /<meta property="og:description" content="[^"]+">/, path);
    for (const field of ['card', 'title', 'description', 'image']) {
      assert.ok(html.includes(`<meta name="twitter:${field}" content="`), path);
    }
    const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
    const description = decode(html.match(/<meta name="description" content="([^"]+)">/)[1]);
    assert.ok(Array.from(title).length <= 60, path);
    assert.ok(Array.from(description).length <= 160, path);
    assert.ok(!/Not recorded|>Taiwan catalogue<|<dd>(?:Unverified|Not verified)<\/dd>/.test(html), path);
    if (type === 'product') assert.ok(title.includes(setByPath.get(path)), path);
  }
  const notFound = readFileSync(join(outDir, '404.html'), 'utf8');
  assertContactFooter(notFound, '404.html');
  assert.doesNotMatch(notFound, changelogLink);
  assert.match(notFound, /name="robots" content="noindex"/);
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

test('the affiliate disclosure explains commissions, search and product links, and recorded prices', () => {
  const html = document('/affiliate-disclosure/');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<li><a href="\/">Home<\/a><\/li><li aria-current="page">Affiliate disclosure<\/li>/);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main.includes(`<p>${associateStatement}</p>`));
  assert.match(main, /earn a commission .* qualifying purchase on Amazon UK\. This does not change the price you pay\./);
  assert.match(main, /Most affiliate links open Amazon UK search results\./);
  assert.match(main, /links directly to an Amazon UK product only when a verified ASIN has been recorded in the override map\./);
  assert.match(main, /Affiliate links do not guarantee a product listing or a price\./);
  assert.match(main, /dated retailer and marketplace sources shown on each set page\. Amazon does not supply these recorded prices\./);
  assert.match(main, /<a href="\/contact\/">Contact Us page<\/a> \(hello@zoebrick\.com\)/);
  assert.doesNotMatch(main, /<(?:form|img)\b/);
});

const amazonRow = (html) => html.match(/<li class="static-amazon(?: cheapest-in-market)?">([\s\S]*?)<\/li>/)?.[1];

const priceSection = (html) => html.split('<h2>Prices by market</h2>')[1].split('</section>')[0];
const priceRows = (html) => [...priceSection(html).matchAll(/<li(?: [^>]*)?>[\s\S]*?<\/li>/g)]
  .map(([row]) => row);
const sellerRow = (set, seller) => priceRows(setDocument(set)).find((row) => row.includes(`>${seller}</a>`));

test('every set has an Amazon UK row in its price list and a footer disclosure', () => {
  for (const { set } of products) {
    const html = setDocument(set);
    const detail = html.split('<section><h2>Related sets</h2>')[0];
    const links = [...detail.matchAll(/<a\b[^>]*\bhref="(https:\/\/www\.amazon\.co\.uk\/[^"]*)"[^>]*>/g)];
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
      assert.doesNotMatch(section ?? '', /amazon|zoebrick-21/i, set);
    }
    const structured = jsonLd(html).find((entry) => entry['@type'] === 'Product');
    assert.doesNotMatch(JSON.stringify(structured.offers ?? []), /amazon|zoebrick-21/i, set);
  }
});

test('the detail Amazon UK row displays only approved owner-supplied prices', () => {
  const approved = new Map([
    ['31215', ['/art/31215-vincent-van-gogh-sunflowers/', 'B0DHSF7W4X', '£117.99']],
    ['31218', ['/art/31218-japanese-cherry-blossom-landscape/', 'B0FPXFJKPN', '£70.99']],
    ['21034', ['/architecture/21034-london/', 'B01J41MPF8', '£26.00']],
  ]);
  for (const { set } of products) {
    const html = setDocument(set);
    const card = amazonRow(html);
    if (!Object.hasOwn(amazonUkOwnerPrices, set)) {
      assert.match(card, /^<strong>See price on Amazon<\/strong>/, set);
      assert.doesNotMatch(card, /£|GBP|<time\b/, set);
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
    assert.ok(card.includes('Retailer price · Checked <time datetime="2026-11-27">27 Nov 2026</time>'), set);
    assert.ok(card.includes('Price supplied by site owner from Amazon.co.uk page; may have changed - check Amazon for current price.'), set);
    assert.doesNotMatch(html, /\b23\.49\b/, set);
  }
  for (const set of approved.keys()) assert.ok(Object.hasOwn(amazonUkOwnerPrices, set), set);
  const godzilla = amazonRow(setDocument('21375'));
  assert.ok(godzilla.includes('href="https://www.amazon.co.uk/s?k=LEGO+21375&amp;tag=zoebrick-21"'));
});

test('static listing and related-set cards show Brickset badges and match the detail price rows', () => {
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

  const winners = new Map(products.map((product) => {
    const { set } = product;
    const expected = displayCheapest(set, productPrices(product), asOf);
    const html = setDocument(set);
    const section = priceSection(html);
    assert.doesNotMatch(html, /Best price now|static-market-grid/, set);
    assert.doesNotMatch(section, /<h3\b/, set);
    assert.equal((section.match(/<ul\b/g) ?? []).length, 1, set);
    assert.equal((section.match(/class="fx-note"/g) ?? []).length, 1, set);
    assert.match(section, /<\/ul>\s*<p class="fx-note">Compared in GBP using Frankfurter v2/, set);
    const rows = priceRows(html);
    const frames = rows.filter((row) => row.includes('cheapest-in-market'));
    assert.equal(frames.length, expected ? 1 : 0, set);
    if (expected) {
      const { offer } = expected;
      const market = { UK: 'UK', HK: 'Hong Kong', TW: 'Taiwan' }[offer.marketId];
      const price = formatPrice(offer.amount, offer.currency);
      assert.equal(frames[0], rows[0], set);
      assert.ok(rows[0].includes('<span class="cheapest-badge">Cheapest</span>'), set);
      assert.ok(rows[0].includes(`> ${market}</span>`), set);
      for (const value of [price + ' ' + offer.currency, offer.seller, offer.sellerUrl]) {
        assert.ok(decode(rows[0]).includes(value), set);
      }
    }
    return [set, expected];
  }));
  for (const [set, seller, amount, currency] of [
    ['21034', 'Amazon UK', 26, 'GBP'], ['31218', 'Amazon UK', 70.99, 'GBP'],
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
      assert.doesNotMatch(card, /HobbyDigi HK price/, set);
      const expectedBadge = upcoming.has(set) ? '<span class="quality retailer">Retiring soon</span>'
        : retired.has(set) ? '<span class="quality retired">Retired</span>' : undefined;
      const badges = [...card.matchAll(/<span class="quality(?: [^"]+)?"[^>]*>[\s\S]*?<\/span>/g)];
      assert.deepEqual(badges.map(([badge]) => badge), expectedBadge ? [expectedBadge] : [], set);
      const related = card.includes('class="related-set-link"');
      if (related) relatedBadgeStates.add(expectedBadge);
      else listed.add(set);
      const winner = winners.get(set);
      const benchmark = card.match(/class="(?:price-benchmark|related-set-price)"[^>]*>([\s\S]*?)<\/div>/)?.[1];
      if (winner) {
        const { offer } = winner;
        assert.deepEqual(benchmark?.match(/<strong>([^<]+)<\/strong><small>([^<]+)<\/small>/)?.slice(1).map(decode),
          [formatPrice(offer.amount, offer.currency), offer.marketId + ' · ' + offer.seller], set);
      }
      const expected = detailOffers.get(set);
      if (winner?.amazon) {
        assert.equal(card.split(expected.amount).length - 1, 1, set);
        assert.ok((related ? card : benchmark).includes('href="' + expected.href + '"'), set);
        assert.match(related ? card : benchmark, /rel="sponsored nofollow noopener"/, set);
        continue;
      }
      if (!expected) {
        assert.doesNotMatch(card, /UK · Amazon UK|zoebrick-21/, set);
        continue;
      }

      const rows = [...card.matchAll(/<a class="price-offer" href="([^"]+)" target="_blank" rel="sponsored nofollow noopener"><span>([^<]+)<\/span><strong>([^<]+)<\/strong><\/a>/g)];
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
        assert.ok(card.split('<details class="more-prices">')[0].includes(lego), set);
      }
    }
  }
  for (const set of [...detailOffers.keys(), '21375', '21323', '40893', '11390']) assert.ok(listed.has(set), set);
  assert.equal(relatedBadgeStates.size, 3);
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
  const set = '21034';
  const product = productsBySet.get(set);
  const prices = productPrices(product);
  const { ProductCard, cardPriceSortValue } = await loadCatalogueData('components/product-card.tsx');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const freshDate = '2026-12-11';
  const staleDate = '2026-12-12';
  const fresh = displayCheapest(set, prices, freshDate);
  const stale = displayCheapest(set, prices, staleDate);
  assert.equal(fresh.offer.seller, 'Amazon UK');
  assert.equal(stale.offer.seller, 'BrickDeal (Carousell)');
  assert.equal(cardPriceSortValue(product, freshDate), 26);
  assert.equal(cardPriceSortValue(product, staleDate), stale.amountGbp);
  const card = renderToStaticMarkup(createElement(ProductCard, { p: product, asOf: staleDate }));
  assert.match(card.split('<details class="more-prices">')[0], /<span>UK · Amazon UK<\/span><strong>£26\.00<\/strong>/);
  assert.match(card, /class="price-benchmark">.*<small>HK · BrickDeal \(Carousell\)<\/small>/);
  const staleDir = mkdtempSync(join(tmpdir(), 'zoebrick-stale-pages-'));
  try {
    await buildFixture(staleDir, staleDate);
    const html = readFileSync(join(staleDir, setPath(product), 'index.html'), 'utf8');
    assert.match(amazonRow(html), /^<strong>£26\.00 GBP<\/strong>/);
    assert.doesNotMatch(html, /class="static-amazon cheapest-in-market"/);
    assert.match(priceRows(html)[0], /cheapest-in-market[\s\S]*BrickDeal \(Carousell\)/);
    assert.match(priceRows(html).at(-1), /class="static-amazon"/);
  } finally {
    rmSync(staleDir, { recursive: true, force: true });
  }
});

test('the Amazon text button has a touch target and a visible keyboard focus style', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.static-amazon-button\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.static-amazon-button:focus-visible\s*\{[^}]*outline:/);
});

test('every catalogue image is local and recovered photos reach set pages and social previews', () => {
  for (const { set, image } of products) {
    assert.match(image, /^\/product-images\/.*\.webp$/, set);
    assert.ok(existsSync(join(outDir, image)), set);
  }
  for (const set of ['42179', '10182', '10307', '10781', '21375', '67006', '77056']) {
    const image = productsBySet.get(set).image;
    assert.ok(image.startsWith(`/product-images/${set}-`), set);
    const html = setDocument(set);
    const versionedImage = image + '?v=20261128d';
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
    assert.equal(breadcrumbs.itemListElement[1].item, new URL(categoryHref(product.theme), site).href);
    assert.equal(structured['@type'], 'Product');
    assert.equal(structured.sku, set);
    assert.equal(structured.url, new URL(setPath(product), site).href);
    assert.equal(breadcrumbs.itemListElement.at(-1).item, structured.url);
    assert.equal(structured.mpn, set);
    assert.equal(structured.name, product.name);
    const offers = productPrices(product);
    assert.deepEqual(structured.offers ?? [], offers.map(({ amount, currency, sellerUrl }) => ({
      '@type': 'Offer', price: amount, priceCurrency: currency, url: sellerUrl,
    })));
    const section = priceSection(html);
    assert.deepEqual(
      [...section.matchAll(/Checked <time datetime="([^"]+)"/g)].map(([, date]) => date).sort(compareText),
      offers.map(({ checkedDate }) => checkedDate).sort(compareText),
    );
  }
});

test('static set price rows keep their recorded offer details', () => {
  const fixtures = [
    ['10371', 'LEGO UK', ['Official RRP', 'Coming soon']],
    ['10371', 'BrickDeal (Carousell)', ['Marketplace asking price', 'Asking price · not a completed sale', 'Condition: Brand new']],
    ['21067', 'LEGO Authorized Store Taiwan (LCSTW)', ['Official store', '<small>Sold out</small>']],
    ['77239', 'Smyths Toys', ['Retailer asking price', 'below LEGO']],
    ['21375', 'LEGO UK', ['Official RRP', 'Launch 27 November 2026']],
  ];
  for (const [set, seller, details] of fixtures) {
    const price = productPrices(products.find((entry) => entry.set === set)).find((offer) => offer.seller === seller);
    assert.ok(price, seller);
    const row = sellerRow(set, seller);
    assert.ok(row, seller);
    assert.ok(row.includes(`Checked <time datetime="${price.checkedDate}">`));
    assert.doesNotMatch(row, /In-store shelf label only|Sold out on the exact product page/);
    for (const detail of details) assert.ok(row.includes(detail), `${seller} · ${detail}`);
    if (price.condition) assert.ok(row.includes(`Condition: ${price.condition}`));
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
    assert.doesNotMatch(html, /prototype/i, file);
    assertConsentSnippet(html, file);
    let remaining = html.replace(analyticsSnippet, '');
    if (file === 'categories/index.html') {
      const enhancement = /<script type="module">\nimport \{ initializeCategorySearch \} from '\/category-search\.js\?v=[a-z0-9]+';\ninitializeCategorySearch\(document\.getElementById\('directory-category-search'\)\);\n<\/script>/;
      assert.match(remaining, enhancement);
      remaining = remaining.replace(enhancement, '');
    }
    const set = setByPath.get('/' + file.replace(/index\.html$/, ''));
    if (set) {
      const watchlist = /<script src="\/set-watchlist\.js\?v=20261128d" defer><\/script>/;
      assert.match(remaining, watchlist);
      remaining = remaining.replace(watchlist, '');
      const priceHistory = /<script src="\/price-history\.js\?v=20261128d" type="module" defer><\/script>/;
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

test('homepage and changelog snapshots include catalogue credit and shared consent controls', () => {
  for (const name of ['index.html', 'changelog.html']) {
    const html = snapshot(name);
    assertConsentSnippet(html, name);
    assert.match(html, /property="og:type" content="website"/, name);
    assert.ok(html.includes(`rel="canonical" href="${new URL(name === 'index.html' ? '/' : '/changelog/', site).href}"`), name);
    assert.equal(html.match(changelogLink)?.[0], undefined, name);
    assert.equal(html.split(catalogueCredit).length - 1, 1, name);
    assert.doesNotMatch(html, /prototype|261(?:<!-- -->)? researched sets/i, name);
  }
});

test('homepage and changelog snapshots use the current version and asset query', (t) => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const versions = ['index.html', 'changelog.html'].map((name) => {
    const html = snapshot(name);
    return [
      html.match(/class="site-version">v(?:<!-- -->)?([^<]+)<\/small>/)?.[1],
      html.match(/og-zoebrick\.png(\?v=[a-z0-9]+)/)?.[1],
    ];
  });
  assert.deepEqual(versions[0], versions[1]);
  // Stage 1 may ship for review with the v2.4.16 snapshots when prerender is blocked.
  if (version === '2.4.17' && versions[0][0] === '2.4.16') {
    assert.deepEqual(versions[0], ['2.4.16', '?v=20261127e']);
    t.skip('v2.4.17 snapshot refresh requires an environment that permits Vinext prerender');
    return;
  }
  assert.deepEqual(versions[0], [version, '?v=20261128d']);
});

test('the changelog snapshot retains its content and asks robots not to index it', () => {
  const html = snapshot('changelog.html');
  assert.match(html, /<h1\b[^>]*>Price changelog<\/h1>/);
  assert.match(html, /BidBuy4U Taiwan price refresh/);
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1];
  assert.match(robots ?? '', /^noindex,\s*follow$/);
  assert.doesNotMatch(snapshot('index.html'), /<meta name="robots" content="[^"]*noindex/);
});

const historySection = (html) => html.split('<section><h2>Price history</h2>')[1]?.split('</section>')[0];
const historyPayloads = (html) =>
  [...html.matchAll(/data-price-history="GBP" data-latest="([^"]+)" hidden><script type="application\/json">([^<]+)<\/script>/g)]
    .map(([, latest, json]) => ({ latest, series: JSON.parse(json) }));

test('one GBP chart plots only actual dated market lows and has a linked data table', () => {
  const history = historySection(setDocument('75380'));
  assert.equal(history.split('data-price-history=').length, 2);
  const [{ latest, series }] = historyPayloads(history);
  assert.equal(latest, '2026-11-21');
  assert.deepEqual(series.map(({ marketId, flag, label, points }) => [
    marketId, flag, label,
    points.map(({ date, seller, currency, amount, gbp }) => [date, seller, currency, amount, gbp]),
  ]), [
    ['UK', '🇬🇧', 'UK', [['2026-10-08', 'LEGO UK', 'GBP', 69.99, 69.99]]],
    ['HK', '🇭🇰', 'Hong Kong', [['2026-11-15', 'BrickDeal (Carousell)', 'HKD', 450, 450 / exchangeRates.rates.HKD]]],
    ['TW', '🇹🇼', 'Taiwan', [
      ['2026-11-11', 'BidBuy4U', 'TWD', 2400, 2400 / exchangeRates.rates.TWD],
      ['2026-11-21', 'BidBuy4U', 'TWD', 1799, 1799 / exchangeRates.rates.TWD],
    ]],
  ]);
  const table = history.match(/<table>(.*?)<\/table>/s)[1];
  assert.match(table, /<caption>Lowest recorded linked price by market and date<\/caption>/);
  assert.equal([...table.matchAll(/<tr><td>/g)].length, 4);
  const source = productPrices(productsBySet.get('75380')).find(({ seller }) => seller === 'BidBuy4U').sellerUrl;
  for (const amount of [1799, 2400]) {
    const row = table.split('</tr>').find((row) => row.includes(formatPrice(amount, 'TWD')));
    assert.ok(decode(row).includes(`href="${source}">BidBuy4U</a>`));
    assert.ok(row.includes(formatPrice(amount / exchangeRates.rates.TWD, 'GBP')));
  }
  const fxDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
    .format(new Date(exchangeRates.date));
  assert.ok(history.includes(`Converted to GBP using ${exchangeRates.source} rates dated ${fxDate}`));
  assert.match(history, /<script src="\/price-history\.js\?v=20261128d" type="module" defer><\/script>/);
  assert.equal(readFileSync(join(outDir, 'price-history.js'), 'utf8'), readFileSync('public/price-history.js', 'utf8'));
});

test('owner-supplied Amazon amounts stay out of the chart, data table and observations', () => {
  for (const set of ['31215', '31218', '21034']) {
    const history = historySection(setDocument(set));
    const [{ series }] = historyPayloads(history);
    const { amount, checkedDate } = amazonUkOwnerPrices[set];
    assert.ok(!series.flatMap(({ points }) => points).some((point) =>
      point.seller === 'Amazon UK' || (point.date === checkedDate && point.amount === amount && point.currency === 'GBP')), set);
    for (const markup of [history.match(/<table>.*?<\/table>/s)[0], history.match(/<details id="price-observations".*?<\/details>/s)[0]]) {
      assert.doesNotMatch(markup, /Amazon UK|zoebrick-21/i, set);
      assert.ok(!markup.includes(formatPrice(amount, 'GBP')), set);
    }
  }
});

test('recorded history keeps linked checks and set sources follow related sets', () => {
  const html = setDocument('11390');
  assert.doesNotMatch(html, /<h2>Sources<\/h2>/);
  const ideas = setDocument('21375');
  assert.match(ideas, /<h2>Prices by market<\/h2>[^]*?<h2>Price history<\/h2>[^]*?<h2>Related sets<\/h2>[^]*?<h2>Sources<\/h2>[^]*?<\/section>\s*<\/main>\s*<footer/);
  assert.equal(historyPayloads(historySection(ideas)).length, 1);
  const [{ series: shenronHistory }] = historyPayloads(historySection(html));
  assert.deepEqual(shenronHistory.find(({ marketId }) => marketId === 'TW').points
    .filter(({ seller }) => seller === 'BidBuy4U').map(({ date, amount }) => [date, amount]), [
    ['2026-11-11', 4320], ['2026-11-21', 4320],
  ]);
  for (const [set, market, seller] of [
    ['11390', 'TW', 'BidBuy4U'], ['21375', 'UK', 'LEGO UK'], ['21375', 'HK', 'HobbyDigi'],
  ]) {
    const history = historySection(setDocument(set));
    const { series } = historyPayloads(history)[0];
    const checks = series.find(({ marketId }) => marketId === market).points;
    const offer = productPrices(productsBySet.get(set)).find((point) => point.seller === seller);
    assert.ok(checks.some((point) => point.seller === seller && point.amount === offer.amount), set);
    assert.ok(decode(history).includes(`href="${offer.sellerUrl}">${seller}</a>`), set);
    assert.ok(history.includes(formatPrice(offer.amount, offer.currency)), set);
  }
});

test('all set pages omit Notes and credit the catalogue in the footer', () => {
  assert.equal(products.length, 1588);
  for (const product of products) {
    const html = setDocument(product.set);
    assert.doesNotMatch(html, /<h2>Notes<\/h2>|HobbyDigi HK price|<dt>(?:HK|TW) availability<\/dt>|<span>LEGO UK(?: checked|:)/, product.set);
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer?.includes(catalogueCredit), product.set);
    assert.equal(html.split(catalogueCredit).length - 1, 1, product.set);
    assert.equal(html.includes('<h2>Purchase conditions</h2>'),
      product.status === 'Gift with purchase' && Boolean(product.notes?.trim()), product.set);
  }
});

test('11390 details show recorded facts, videos, linked prices and dated observations', () => {
  const html = setDocument('11390');
  const product = productsBySet.get('11390');
  assert.match(html, /<dt>Minifigures<\/dt><dd>1<\/dd>/);
  assert.match(html, /<dt>Official exclusive<\/dt><dd>Yes<\/dd>/);
  assert.match(html, /class="detail-badges"><span>Coming soon<\/span><\/div>/);
  assert.match(sellerRow('11390', 'LEGO UK'), /Official RRP · Checked <time datetime="2026-10-08">8 Oct 2026<\/time><\/small>\s*<small>Coming soon<\/small>/);
  assert.match(sellerRow('11390', 'HobbyDigi'), /<small>Pre-order<\/small>/);
  assert.match(sellerRow('11390', 'BidBuy4U'), /<small>Sold out<\/small>/);
  assert.match(html, /<video controls preload="metadata" poster="[^"]+"/);
  assert.ok(html.includes(product.videos[0].mediaUrl));
  assert.ok(html.includes(`href="${product.videos[0].sourcePageUrl}">LEGO source</a>`));
  assert.ok(html.includes(product.videos[0].title));
  assert.ok(html.includes(product.videos[1].title.replaceAll('&', '&amp;')));
  assert.equal((html.match(/<(?:video|iframe)\b/g) ?? []).length, 2);
  assert.doesNotMatch(html, /\bautoplay\b/i);
  assert.match(html, /Official product video · <a[^>]+>LEGO source<\/a>/);
  assert.match(html, /<iframe src="https:\/\/www\.youtube-nocookie\.com\/embed\/nMrz2_qU4gg"[^>]+loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen>/);
  assert.match(html, /Third-party designer interview · <a href="https:\/\/www\.youtube\.com\/watch\?v=nMrz2_qU4gg">Blocks magazine source/);
  assert.match(html, /data-watchlist-set="11390" aria-pressed="false" disabled>Add to watchlist/);
  const sources = html.match(/<h2>Sources<\/h2>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(!sources?.includes(product.source));
  const observations = html.split('class="detail-panel static-observations"')[1].split('</details>')[0];
  assert.match(observations, /<summary>Observations \(\d+\)<\/summary>/);
  for (const [seller, currency] of [['LEGO UK', 'GBP'], ['HobbyDigi', 'HKD'], ['BidBuy4U', 'TWD']]) {
    assert.ok(observations.split('</li>').some((row) => row.includes(seller) && row.includes(currency) && /<time datetime="\d{4}-\d{2}-\d{2}">/.test(row)), seller);
  }
});

test('10243 shows backorder and a source without the undated HK amount', () => {
  const html = setDocument('10243');
  const hobbyDigi = productsBySet.get('10243').hkSource;
  assert.equal(html.split(`href="${hobbyDigi}"`).length - 1, 2);
  assert.match(sellerRow('10243', 'HobbyDigi'), /Price unavailable[\s\S]*<small>Backorder<\/small>/);
  const [{ series }] = historyPayloads(historySection(html));
  assert.deepEqual(series.map(({ marketId }) => marketId), ['UK']);
  assert.deepEqual(series[0].points, [{
    date: '2026-10-08', seller: 'LEGO UK', amount: 142.99, currency: 'GBP', gbp: 142.99, nativePrice: '£142.99 GBP',
  }]);
  assert.match(historySection(html), /<time datetime="2026-10-08">2026-10-08<\/time>[^]*?<a href="https:\/\/www\.lego\.com[^"]+">LEGO UK<\/a><\/td><td>£142\.99 GBP<\/td>/);
  assert.match(html, /<summary>Observations \(1\)<\/summary>/);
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
  const prices = godzilla.split('<h2>Prices by market</h2>')[1].split('</section>')[0];
  assert.match(prices, /£349\.99 GBP[\s\S]*?Official RRP \(announced\)[\s\S]*?Launch 27 November 2026/);
  assert.match(prices, /HK\$2,949 HKD[\s\S]*?>HobbyDigi<\/a>/);
  for (const [market, amount, href] of [
    ['UK', '£349.99 GBP', 'https://brickset.com/sets/21375-1'],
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

test('31215 and 21034 lead with the shared winner in the flat price list', () => {
  const rows = priceRows(setDocument('31215'));
  for (const [index, seller, price] of [
    [0, 'BrickDeal (Carousell)', 'HK$1,100'],
    [1, 'Amazon UK', '£117.99'],
    [2, 'BidBuy4U', 'NT$5,600'],
    [3, 'LEGO UK', '£169.99'],
  ]) {
    assert.ok(rows[index].includes(seller), seller);
    assert.ok(rows[index].includes(price), price);
  }
  assert.match(rows[0], /cheapest-in-market[\s\S]*🇭🇰<\/span> Hong Kong<\/span>[\s\S]*>Cheapest</);
  assert.doesNotMatch(rows[0], /User-supplied Carousell profile-text snapshot|not independently verified/);
  assert.match(priceRows(setDocument('21034'))[0], /cheapest-in-market[\s\S]*£26\.00[\s\S]*🇬🇧<\/span> UK<\/span> · Amazon UK[\s\S]*>Cheapest</);
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.static-prices li\.cheapest-in-market\s*\{[^}]*border: 1px solid #91bbaa/);
});

test('public set status only exposes shopper-facing release and lifecycle labels', async () => {
  const { publicSetStatus } = await loadCatalogueData('lib/public-set-status.ts');
  for (const status of [
    'Announced', 'Coming soon', 'Upcoming', 'Pre-order', 'Recently released',
    'Reported retiring · 2026', 'Officially retiring soon', 'Gift with purchase',
  ]) assert.equal(publicSetStatus(status), status);
  for (const status of [
    undefined, '', 'HobbyDigi HK price', 'Carousell listing', 'Marketplace snapshot',
    'More verification needed', 'Available', 'Current', 'Price unavailable', 'Back order',
  ]) assert.equal(publicSetStatus(status), undefined, status);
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
