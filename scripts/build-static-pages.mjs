import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordedPriceGroups, recordedStats } from './price-history.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { analyticsSnippet } from '../lib/analytics-snippet.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { amazonUkOffer } from '../lib/amazon-uk-offer.mjs';
import exchangeRates from '../data/exchange-rates.json' with { type: 'json' };
import packageInfo from '../package.json' with { type: 'json' };

const { assetVersion } = await loadCatalogueData('app/catalogue-config.ts');
const site = getSiteUrl();
const socialImage = '/og-zoebrick.png' + assetVersion;
const amazonDisclosure = 'As an Amazon Associate I earn from qualifying purchases.';
const pageSize = 48;
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character]);
const absolute = (path) => new URL(path, site).href;
const categoryPagePath = (path, page) => page === 1 ? path : path + 'page/' + page + '/';
const link = (path, label) => `<a href="${escape(path)}">${escape(label)}</a>`;

function jsonLd(data) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function layout({ title, description, path, image = socialImage, crumbs, product, css, body }) {
  const heading = escape(title + ' | ZoeBrick');
  const canonical = path ? escape(absolute(path)) : '';
  const seo = path ? `<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${heading}">
<meta property="og:type" content="${product ? 'product' : 'website'}">
<meta property="og:description" content="${escape(description)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${heading}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${escape(absolute(image))}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${escape(absolute(image))}">
<meta property="og:site_name" content="ZoeBrick">
${jsonLd({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, url], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: absolute(url),
    })),
  })}${product ? jsonLd(product) : ''}` : '<meta name="robots" content="noindex">';
  const breadcrumbs = crumbs ? `<nav class="static-breadcrumb" aria-label="Breadcrumb"><ol>${crumbs.map(([label, url], index) =>
    index === crumbs.length - 1 ? `<li aria-current="page">${escape(label)}</li>` : `<li>${link(url, label)}</li>`,
  ).join('')}</ol></nav>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title><meta name="description" content="${escape(description)}">
<link rel="stylesheet" href="${escape(css)}"><link rel="icon" href="/favicon.ico${assetVersion}">
${seo}</head><body>
<div>${analyticsSnippet}</div>
<header class="catalogue-header static-header"><a class="cat-brand" href="/"><img src="/zoebrick-logo.png${assetVersion}" width="144" height="43" alt="ZoeBrick"></a>
<nav aria-label="Main navigation">${link('/#categories', 'Categories')}</nav></header>
<main class="shell static-page">${breadcrumbs}${body}</main>
<footer class="static-footer"><div class="shell">${link('/#categories', 'Categories')} · <a class="cookie-footer-link" href="/privacy/">Privacy</a> · <a class="cookie-footer-link" href="/contact/">Contact</a> · <a class="cookie-footer-link" href="/affiliate-disclosure/">Affiliate disclosure</a> · <button class="cookie-footer-link" type="button" data-cookie-settings="" aria-controls="cookie-banner">Cookie settings</button> · <a href="https://rebrickable.com/downloads">Set catalogue data from Rebrickable</a> · v${packageInfo.version} · ${amazonDisclosure}</div></footer>
</body></html>
`;
}

function imagePaths(product, outDir, localWebp) {
  const jpg = '/product-images/' + product.set + '.jpg';
  const webp = localWebp(jpg);
  const localFallback = webp && existsSync(join(outDir, webp)) ? webp + assetVersion
    : existsSync(join(outDir, jpg)) ? jpg : undefined;
  const image = product.image;
  const local = image?.startsWith('/product-images/') && existsSync(join(outDir, image));
  const remote = /^https?:\/\//i.test(image ?? '') && URL.canParse(image);
  const primary = local ? (image.endsWith('.webp') ? image + assetVersion : image) : remote ? image : localFallback;
  return { primary, fallback: remote ? localFallback : undefined };
}

function art({ product, image }, eager = false) {
  const fallback = image.fallback ? ` style="background-image:url('${escape(image.fallback)}')"` : '';
  const content = image.primary
    ? `<img src="${escape(image.primary)}" alt="${escape(product.name)}" width="400" height="400" loading="${eager ? 'eager' : 'lazy'}"${fallback}>`
    : '<span class="missing-art">Image unavailable</span>';
  return `<div class="product-art static-art">${content}</div>`;
}

function cards(ProductCard, items, heading, asOf) {
  const html = items.map(({ product, image }) =>
    renderToStaticMarkup(createElement(ProductCard, {
      p: product, image, heading, asOf,
    })),
  );
  return `<div class="product-grid">${html.join('')}</div>`;
}

function pagination(path, page, total) {
  if (total < 2) return '';
  const links = Array.from({ length: total }, (_, index) => {
    const number = index + 1;
    return number === page
      ? `<li><span aria-current="page">Page ${number}</span></li>`
      : `<li>${link(categoryPagePath(path, number), 'Page ' + number)}</li>`;
  });
  return `<nav aria-label="Category pages"><ul class="static-pagination">${links.join('')}</ul></nav>`;
}

const amazonPriceNote = 'Price supplied by site owner from Amazon.co.uk page; may have changed - check Amazon for current price.';

function amazonButton({ href, linkLabel, rel, target }) {
  return `<a class="static-amazon-button" href="${escape(href)}" rel="${rel}" target="${target}">${linkLabel}</a>`;
}

const marketLabels = { UK: ['🇬🇧', 'UK'], HK: ['🇭🇰', 'Hong Kong'], TW: ['🇹🇼', 'Taiwan'] };
const shortDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

function marketLabel(market) {
  const [flag, label] = marketLabels[market] ?? ['', market];
  return `<span class="price-market"><span aria-hidden="true">${flag}</span> ${escape(label)}</span>`;
}

function checkedTime(date) {
  return `<time datetime="${escape(date)}">${shortDate.format(new Date(date))}</time>`;
}

function priceRowAttributes(winning, amazon = false) {
  const classes = [amazon && 'static-amazon', winning && 'cheapest-in-market'].filter(Boolean);
  return classes.length ? ` class="${classes.join(' ')}"` : '';
}

function priceSections(item, priceLabel, details) {
  const { announcedRrpLabel, offerSourceLabel, offerDetailLines, publicOfferAvailability, isSellerPriceUrl,
    displayCheapest, freshAmazonPrice, amountInGbp, formatPrice, asOf } = details;
  const { product, prices } = item;
  const winner = displayCheapest(product.set, prices, asOf);
  const amazon = amazonUkOffer(product.set);
  const fresh = freshAmazonPrice(amazon, asOf);
  const rrp = prices.find((price) => price.sourceType === 'official-rrp');
  const catalogueOffers = [
    { market: 'HK', source: product.hkSource, availability: product.hkAvailability, host: 'hobbydigi.com', seller: 'HobbyDigi' },
    { market: 'TW', source: product.twSource, availability: product.twAvailability, host: 'bidbuy4u.com.tw', seller: 'BidBuy4U' },
  ].filter(({ source, host }) => isSellerPriceUrl(source) &&
    new URL(source).hostname.replace(/^www\./, '') === host);
  const rows = prices.map((price) => {
    const winning = winner?.offer === price;
    const gbp = amountInGbp(price, exchangeRates.rates);
    const equivalent = price.currency !== 'GBP' && gbp !== undefined
      ? `<small class="gbp-equivalent">≈ ${escape(formatPrice(gbp, 'GBP'))} GBP</small>`
      : '';
    const amount = priceLabel(price);
    const href = isSellerPriceUrl(price.sellerUrl) ? escape(price.sellerUrl) : '';
    const priceLink = href
      ? `<a class="static-price-link" href="${href}" target="_blank" rel="nofollow noopener noreferrer">${amount}<span aria-hidden="true">↗</span></a>`
      : amount;
    const recordedAvailability = catalogueOffers.find(({ market, source, seller }) =>
      market === price.marketId && source === price.sellerUrl && seller === price.seller)?.availability;
    const publicDetails = offerDetailLines({ ...price, availability: price.availability || recordedAvailability }, rrp);
    if (winning && price.sourceType === 'marketplace-ask') publicDetails.push('Stock is unverified.');
    const seller = href ? `<a href="${href}" rel="nofollow noopener">${escape(price.seller)}</a>` : escape(price.seller);
    return { winning, gbp, html: `<li${priceRowAttributes(winning)}><strong>${priceLink}</strong>
${equivalent}
${marketLabel(price.marketId)} · ${seller}
${winning ? '<span class="cheapest-badge">Cheapest</span>' : ''}
<small>${escape(price.announcedLaunch ? announcedRrpLabel : offerSourceLabel(price.sourceType))}${price.checkedDate ? ' · Checked ' + checkedTime(price.checkedDate) : ''}</small>
${publicDetails.map((line) => `<small>${escape(line)}</small>`).join('')}</li>` };
  });
  const amazonWins = Boolean(winner?.amazon);
  const amazonDetails = amazon.price
    ? `<small>Retailer price · Checked ${checkedTime(amazon.price.checkedDate)}</small><small>${amazonPriceNote}</small>`
    : '';
  rows.push({ winning: amazonWins, gbp: fresh?.amount,
    html: `<li${priceRowAttributes(amazonWins, true)}><strong>${amazon.price ? priceLabel(amazon.price) : 'See price on Amazon'}</strong>
${marketLabel('UK')} · Amazon UK
${amazonWins ? '<span class="cheapest-badge">Cheapest</span>' : ''}
${amazonDetails}
<div>${amazonButton(amazon)}</div></li>`,
  });

  // Some catalogue records have sourced stock information without a dated price.
  for (const { market, source, availability: rawStatus, seller } of catalogueOffers) {
    const availability = publicOfferAvailability(rawStatus);
    if (!availability || prices.some((price) => price.marketId === market &&
      (price.seller === seller || price.sellerUrl === source))) continue;
    rows.push({ html: `<li><strong>Price unavailable</strong>${marketLabel(market)} · ${link(source, seller)}<small>${escape(availability)}</small></li>` });
  }

  // The shared comparison can prefer confirmed retail within 1% or exclude an RRP.
  // Lead with that winner, then order the remaining rows by their GBP equivalents.
  rows.sort((a, b) => Number(Boolean(b.winning)) - Number(Boolean(a.winning)) ||
    (a.gbp ?? Number.MAX_VALUE) - (b.gbp ?? Number.MAX_VALUE));
  const { date, rates, source } = exchangeRates;
  return `<section><h2>Prices by market</h2>${prices.length ? '' : '<p>No dated prices recorded</p>'}
<ul class="detail-panel static-prices">${rows.map(({ html }) => html).join('')}</ul>
<p class="fx-note">Compared in GBP using ${escape(source)} rates dated ${shortDate.format(new Date(date))} (1 GBP = HK$${rates.HKD} / NT$${rates.TWD}). Equivalents are approximate.</p></section>`;
}

function observationDate(date) {
  return `<time datetime="${escape(date)}">${escape(date)}</time>`;
}

function historyGroup(series, currency, latest, priceLabel, marketplace) {
  const data = series.map(({ seller, marketId, points }) =>
    [seller, marketId, points.map(({ checkedDate, amount }) => [checkedDate, amount])]);
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  const recordedAmount = (point) => point
    ? `${link(point.sellerUrl, priceLabel(point))}<br>${observationDate(point.checkedDate)}`
    : '—';
  const rows = series.map(({ seller, marketId, points }) => {
    const { first, current, lowest, highest, average } = recordedStats(points);
    return `<tr><th scope="row">${escape(seller)} · ${escape(marketId)}<small>Recorded since ${observationDate(first.checkedDate)}</small></th><td>${recordedAmount(lowest)}</td><td>${recordedAmount(highest)}</td><td>${recordedAmount(current)}</td><td>${average === undefined ? '—' : link('#price-observations', priceLabel({ amount: average, currency }))}</td><td>${points.length}</td></tr>`;
  });
  const label = marketplace ? 'Marketplace asks (Carousell)' : 'Retailer prices';
  const heading = `${label} · ${escape(currency)}`;
  return `<div class="detail-panel static-history-group"><h4>${heading}</h4>
${marketplace ? '<p>Third-party asking prices, separate from retailer shelf prices.</p>' : ''}
<div data-price-history="${escape(currency)}" data-latest="${latest}" hidden><script type="application/json">${json}</script></div>
<div class="static-history-table" role="region" aria-label="${heading}" tabindex="0"><table aria-label="${heading}"><thead><tr><th scope="col">${marketplace ? 'Seller' : 'Retailer'} · Market</th><th scope="col">Lowest recorded</th><th scope="col">Highest recorded</th><th scope="col">Current</th><th scope="col">Average</th><th scope="col"># checks</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></div>`;
}

function trendSection(groups, priceLabel) {
  if (!groups.size) return '';
  const observations = [...groups.values()].flat(2).flatMap(({ points }) => points);
  const latest = observations.reduce((date, point) => point.checkedDate > date ? point.checkedDate : date, '');
  const charts = [...groups.keys()].sort((a, b) => a.localeCompare(b)).map((currency) => {
    const [retailers, marketplace] = groups.get(currency);
    return `<div class="static-history-currency"><h3>${escape(currency)}</h3>
${retailers.length ? historyGroup(retailers, currency, latest, priceLabel, false) : ''}
${marketplace.length ? historyGroup(marketplace, currency, latest, priceLabel, true) : ''}</div>`;
  });
  const rows = observations.sort((a, b) => b.time - a.time).map((point) => {
    const { checkedDate, seller, marketId, sellerUrl, availability, condition } = point;
    const notes = [availability, condition].filter(Boolean).map((note) => ' · ' + escape(note)).join('');
    return `<li>${observationDate(checkedDate)} · ${link(sellerUrl, seller)} · ${escape(marketId)} · <strong>${priceLabel(point)}</strong>${notes}</li>`;
  });
  return `<section><h2>Price history</h2>${charts.join('')}
<details id="price-observations" class="detail-panel static-observations"><summary>Observations (${rows.length})</summary><ul>${rows.join('')}</ul></details>
<script src="/price-history.js${assetVersion}" type="module" defer></script></section>`;
}

function productVideos(videos, poster, isSourceUrl) {
  if (!videos?.length) return '';
  const players = videos.map((video) => {
    const title = escape(video.title);
    const kind = video.kind === 'official-product' ? 'Official product video' : 'Third-party designer interview';
    const player = video.mediaType === 'mp4'
      ? `<video controls preload="metadata"${poster ? ` poster="${escape(poster)}"` : ''} aria-label="${title}"><source src="${escape(video.mediaUrl)}" type="video/mp4"></video>`
      : `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}" title="${title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    const source = isSourceUrl(video.sourcePageUrl) ? link(video.sourcePageUrl, video.sourceName + ' source') : '';
    return `<figure class="detail-panel"><div class="product-videos-player">${player}</div>
<figcaption><strong>${title}</strong><div>${kind}${source ? ' · ' + source : ''}</div></figcaption></figure>`;
  });
  return `<section><h2>Product videos</h2><div class="static-videos">${players.join('')}</div></section>`;
}

function sourceSection(product, prices, isSourceUrl) {
  const destinations = new Set(prices.map(({ sellerUrl }) => new URL(sellerUrl).href));
  const sources = [
    [product.announcementSource, 'Announcement'],
    [product.officialRrpSource, 'Official UK price source'],
    [product.hkSource, 'Hong Kong source'],
    [product.twSource, 'Taiwan source'],
    [product.source, 'Primary source'],
  ].flatMap(([url, label]) => {
    if (!isSourceUrl(url)) return [];
    const destination = new URL(url).href;
    if (destinations.has(destination)) return [];
    destinations.add(destination);
    return [`<li>${link(url, label)}</li>`];
  });
  return sources.length ? `<section><h2>Sources</h2><ul>${sources.join('')}</ul></section>` : '';
}

function setPage({
  RelatedSetCard, item, category, css, priceLabel, trends, offerDetails,
  path, metadata, recordedRelease, recordedFact, publicSetStatus, isSourceUrl,
}) {
  const { product, image, prices } = item;
  const recordedSources = [...trends.values()].flat(2).flatMap(({ points }) => points);
  const gift = product.status === 'Gift with purchase';
  const facts = [
    ['Theme', recordedFact(product.theme)],
    ['Pieces', product.pieces?.toLocaleString('en-GB')],
    ['Age', recordedFact(product.age)],
    ['Release', recordedRelease(product.release)],
    ['Minifigures', product.minifigs],
    ['Official exclusive', product.exclusive === true ? 'Yes' : undefined],
    ['Last checked', gift ? product.checked : undefined],
  ];
  const notes = typeof product.notes === 'string' ? product.notes.trim() : '';
  const status = publicSetStatus(product.status);
  const related = category.items.filter(({ product: other }) => other.set !== product.set).slice(0, 6);
  const offers = prices.map(({ amount, currency, sellerUrl }) => ({
    '@type': 'Offer', price: amount, priceCurrency: currency, url: sellerUrl,
  }));
  return layout({
    ...metadata,
    path,
    image: image.primary?.startsWith('/') ? image.primary : socialImage,
    crumbs: [['Home', '/'], [category.label, category.path], [product.name, path]],
    css,
    product: {
      '@type': 'Product', name: product.name, sku: product.set, mpn: product.set, url: absolute(path),
      brand: { '@type': 'Brand', name: 'LEGO' },
      ...(image.primary && { image: absolute(image.primary) }),
      ...(offers.length && { offers }),
    },
    body: `<div class="static-set-intro">${art(item, true)}<div><p class="static-set-kicker">Set #${product.set} · ${escape(product.theme)}</p><h1>${escape(product.name)}</h1>
${status ? `<div class="detail-badges"><span>${escape(status)}</span></div>` : ''}
<dl class="detail-panel static-facts">${facts.filter(([, value]) => value != null && value !== '').map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
<button class="static-watchlist" type="button" data-watchlist-set="${escape(product.set)}" aria-pressed="false" disabled>Add to watchlist</button>
<script src="/set-watchlist.js${assetVersion}" defer></script></div></div>
${productVideos(product.videos, image.primary, isSourceUrl)}
${gift && notes ? `<section><h2>Purchase conditions</h2><p>${escape(notes)}</p></section>` : ''}
${priceSections(item, priceLabel, offerDetails)}
${trendSection(trends, priceLabel)}
${related.length ? `<section><h2>Related sets</h2>${cards(RelatedSetCard, related, undefined, offerDetails.asOf)}</section>` : ''}
${sourceSection(product, [...prices, ...recordedSources], isSourceUrl)}`,
  });
}

function redirectPage(path) {
  const canonical = escape(absolute(path));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Set page moved | ZoeBrick</title>
<link rel="canonical" href="${canonical}"><meta http-equiv="refresh" content="0; url=${canonical}">
<script>location.replace(${JSON.stringify(path)} + location.search + location.hash)</script>
</head><body><p>This set page has moved. ${link(path, 'Go to the set page')}</p></body></html>
`;
}

const redirectsBlock = /(# BEGIN generated set redirects[^\n]*\n)[\s\S]*?(  # END generated set redirects)/;
const htaccessFile = new URL('../public/.htaccess', import.meta.url);

function redirectFiles(products, setRoute) {
  const setNumbers = products.map(({ set }) => set);
  if (new Set(setNumbers).size !== products.length || setNumbers.some((set) => !/^\d+$/.test(set)))
    throw new Error('Invalid or duplicate set number');

  const mapping = products.map((product) => ({
    set: product.set, old: `/set/${product.set}/`, ...setRoute(product),
  })).sort((a, b) => Number(a.set) - Number(b.set));
  if (new Set(mapping.map(({ path }) => path)).size !== mapping.length ||
      mapping.some(({ path }) => !/^\/[a-z0-9-]+\/\d+(?:-[a-z0-9-]+)?\/$/.test(path) ||
        /^\/(?:category|categories|privacy|contact|affiliate-disclosure|changelog|set)\//.test(path))) {
    throw new Error('Invalid, duplicate or reserved set path');
  }
  const rules = mapping.map(({ set, path }) => `  RewriteRule ^set/${set}/?$ ${path} [R=301,L]
`).join('');
  const template = readFileSync(htaccessFile, 'utf8');
  if (!redirectsBlock.test(template)) throw new Error('Missing generated redirect block in public/.htaccess');
  const htaccess = template.replace(redirectsBlock, (_, start, end) => start + rules + end);
  const csv = ['set_number,old_url,new_url,category_slug,name_slug',
    ...mapping.map(({ set, old, path, category, name }) => [set, old, path, category, name].join(',')),
    '',
  ].join('\n');
  return { mapping, htaccess, csv };
}

async function writeUrlMap() {
  const [{ fullCatalogue }, { setRoute }] = await Promise.all(
    ['app/catalogue-bootstrap.ts', 'app/set-path.ts'].map(loadCatalogueData),
  );
  const { htaccess, csv } = redirectFiles(fullCatalogue().products, setRoute);
  writeFileSync(htaccessFile, htaccess);
  writeFileSync(new URL(`../data/set-url-map-v${packageInfo.version}.csv`, import.meta.url), csv);
}

export async function buildStaticPages(outDir = 'dist/client', { asOf } = {}) {
  const cssDir = '_next/static/css';
  const cssFiles = readdirSync(join(outDir, cssDir)).filter((file) => /^index\.[\w-]+\.css$/.test(file));
  if (cssFiles.length !== 1) throw new Error('Expected one built catalogue stylesheet');
  const css = `/${cssDir}/${cssFiles[0]}`;
  const [{ fullCatalogue }, { catalogueThemes, categoryHref, categoryLabel, categorySearchTerms, categorySlug, matchesCategory },
    { productPrices, cataloguePriceObservations }, { announcedRrpLabel, offerSourceLabel }, { formatPrice, offerDetailLines, publicOfferAvailability }, { trendChartForSet }, { ProductCard, RelatedSetCard }, { setRoute }, { setMetadata, recordedRelease, recordedFact }, { localWebp }, { isSourceUrl, isSellerPriceUrl }, { displayCheapest, displayBuildDate, freshAmazonPrice }, { amountInGbp }, { publicSetStatus }] =
    await Promise.all([
      'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts',
      'lib/price-types.ts', 'lib/format-price.ts', 'lib/price-trend.ts', 'components/product-card.tsx', 'app/set-path.ts', 'lib/set-metadata.ts', 'lib/local-product-images.ts', 'lib/source-url.ts', 'lib/display-cheapest.ts', 'lib/cheapest-offer.ts', 'lib/public-set-status.ts',
    ].map(loadCatalogueData));
  const offerDetails = {
    announcedRrpLabel,
    offerSourceLabel,
    offerDetailLines,
    publicOfferAvailability,
    isSellerPriceUrl,
    displayCheapest,
    freshAmazonPrice,
    amountInGbp,
    formatPrice,
    asOf: asOf ?? displayBuildDate,
  };
  const priceLabel = ({ amount, currency }) => `${escape(formatPrice(amount, currency))} ${escape(currency)}`;
  const { products } = fullCatalogue();
  const themes = catalogueThemes(products);
  const slugs = themes.map(categorySlug);
  if (new Set(slugs).size !== themes.length || slugs.some((slug) => !/^[a-z0-9]+$/.test(slug)))
    throw new Error('Invalid or duplicate category slug');

  const { mapping, htaccess } = redirectFiles(products, setRoute);
  const routesBySet = new Map(mapping.map((row) => [row.set, row]));
  if (readFileSync(htaccessFile, 'utf8') !== htaccess) {
    throw new Error('Set redirects are stale. Run node scripts/build-static-pages.mjs --write-url-map.');
  }
  writeFileSync(join(outDir, '.htaccess'), htaccess);

  const items = products.map((product) => ({
    product,
    prices: productPrices(product),
    image: imagePaths(product, outDir, localWebp),
  }));
  const categories = new Map(themes.filter((theme) => categorySlug(theme) !== 'all').map((theme) =>
    [categorySlug(theme), {
      label: categoryLabel(theme),
      path: categoryHref(theme),
      items: items.filter(({ product }) => matchesCategory(product, theme)),
    }],
  ));

  // Remove generated category pages and legacy redirects before writing the current inventory.
  for (const dir of ['category', 'set']) rmSync(join(outDir, dir), { recursive: true, force: true });
  const routes = ['/'];
  const save = (path, html, indexable = path.endsWith('/')) => {
    const file = join(outDir, path.endsWith('/') ? path + 'index.html' : path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    if (indexable) routes.push(path);
  };

  for (const { label, path, items: categoryItems } of categories.values()) {
    const total = Math.max(1, Math.ceil(categoryItems.length / pageSize));
    for (let page = 1; page <= total; page++) {
      const route = categoryPagePath(path, page);
      const title = page === 1 ? label : `${label} – Page ${page}`;
      const crumbs = [['Home', '/'], [label, path]];
      if (page > 1) crumbs.push(['Page ' + page, route]);
      save(route, layout({
        title,
        description: `Browse ${categoryItems.length} LEGO sets in ${label}${page === 1 ? '' : `, page ${page} of ${total}`}. Find set details and recorded prices on ZoeBrick.`,
        path: route, crumbs, css,
        body: `<div class="static-category-intro"><h1>${escape(title)}</h1><p class="static-muted">${categoryItems.length} ${categoryItems.length === 1 ? 'set' : 'sets'} · prices from recorded observations</p></div>
${cards(ProductCard, categoryItems.slice((page - 1) * pageSize, page * pageSize), 'h2', offerDetails.asOf)}${pagination(path, page, total)}`,
      }));
    }
  }

  for (const item of items) {
    const { product } = item;
    const category = categories.get(categorySlug(product.theme));
    if (!category) throw new Error('No category for set ' + product.set);
    // The display price may already be overlaid with a newer file observation.
    const history = [
      ...cataloguePriceObservations(product, product.offers ?? []),
      ...(product.officialHistory ?? []),
      ...(product.observations ?? []),
      ...item.prices,
    ];
    const trends = recordedPriceGroups(
      trendChartForSet(history, product.set, {})?.series ?? [], isSellerPriceUrl,
    );
    const { path, old } = routesBySet.get(product.set);
    const metadata = setMetadata(product, item.prices, exchangeRates.rates);
    save(path, setPage({
      RelatedSetCard, item, category, css, priceLabel, trends, offerDetails,
      path, metadata, recordedRelease, recordedFact, publicSetStatus, isSourceUrl,
    }));
    save(old, redirectPage(path), false);
  }

  const allSets = themes[0];
  const directoryThemes = [
    allSets,
    ...themes.slice(1).sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB')),
  ];
  copyFileSync(new URL('../public/price-history.js', import.meta.url), join(outDir, 'price-history.js'));
  copyFileSync(new URL('../lib/category-search.mjs', import.meta.url), join(outDir, 'category-search.js'));
  save('/categories/', layout({
    title: 'All categories',
    description: 'Browse all ZoeBrick categories and find LEGO sets by theme.',
    path: '/categories/',
    crumbs: [['Home', '/'], ['All categories', '/categories/']],
    css,
    body: `<h1>All categories</h1>
<form class="category-search" id="directory-category-search" role="search" aria-label="Category search" aria-controls="directory-category-results" hidden>
<label for="directory-category-query">Search categories</label>
<input id="directory-category-query" type="search" aria-controls="directory-category-results">
<p role="status"></p>
</form>
<ul class="category-chips" id="directory-category-results">${directoryThemes.map((theme) => {
    const count = categories.get(categorySlug(theme))?.items.length ?? items.length;
    return `<li data-category-terms="${escape(categorySearchTerms(theme).join(' '))}"><a href="${escape(categoryHref(theme))}"><span>${escape(categoryLabel(theme))}</span><b>${count}</b></a></li>`;
  }).join('')}</ul>
<script type="module">
import { initializeCategorySearch } from '/category-search.js${assetVersion}';
initializeCategorySearch(document.getElementById('directory-category-search'));
</script>`,
  }));

  save('/privacy/', layout({
    title: 'Privacy & Cookies',
    description: 'How ZoeBrick uses analytics cookies and how you can change your choice.',
    path: '/privacy/',
    crumbs: [['Home', '/'], ['Privacy & Cookies', '/privacy/']],
    css,
    body: `<div class="static-privacy">
<h1>Privacy &amp; Cookies</h1>
<p>ZoeBrick is an independent price-comparison site and is not affiliated with the LEGO Group.</p>
<h2>What we collect and why</h2>
<p>Google Analytics runs only after you accept analytics cookies. It collects information such as which pages you view and their URLs, your approximate location, your device and browser type, the site that referred you, and similar information about how you use ZoeBrick. We use this to understand how people use the site and improve it. We do not use this data for advertising.</p>
<p>Analytics data is kept as configured in Google Analytics.</p>
<h2>How to change your choice</h2>
<p>Use Cookie settings in the footer at any time and choose Reject to withdraw consent. You can also delete ZoeBrick’s site data in your browser settings.</p>
<p>For privacy questions, see the <a href="/contact/">Contact Us page</a>.</p>
</div>`,
  }));

  save('/contact/', layout({
    title: 'Contact Us',
    description: 'Email hello@zoebrick.com for general enquiries, price or catalogue corrections, and partnership or affiliate enquiries.',
    path: '/contact/',
    crumbs: [['Home', '/'], ['Contact Us', '/contact/']],
    css,
    body: `<div class="static-privacy">
<h1>Contact Us</h1>
<p>Email <a href="mailto:hello@zoebrick.com">hello@zoebrick.com</a> for:</p>
<ul>
<li>General enquiries</li>
<li>Corrections to recorded prices or catalogue data</li>
<li>Partnership or affiliate enquiries</li>
</ul>
</div>`,
  }));

  save('/affiliate-disclosure/', layout({
    title: 'Affiliate disclosure',
    description: 'How ZoeBrick uses Amazon UK Associates search links and where the recorded prices on set pages come from.',
    path: '/affiliate-disclosure/',
    crumbs: [['Home', '/'], ['Affiliate disclosure', '/affiliate-disclosure/']],
    css,
    body: `<div class="static-privacy">
<h1>Affiliate disclosure</h1>
<p>${amazonDisclosure}</p>
<p>ZoeBrick may earn a commission when you follow an affiliate link and make a qualifying purchase on Amazon UK. This does not change the price you pay.</p>
<p>Most affiliate links open Amazon UK search results. A set page links directly to an Amazon UK product only when a verified ASIN has been recorded in the override map. Affiliate links do not guarantee a product listing or a price.</p>
<p>Recorded prices come from the dated retailer and marketplace sources shown on each set page. Amazon does not supply these recorded prices.</p>
<p>For questions, see the <a href="/contact/">Contact Us page</a> (hello@zoebrick.com).</p>
</div>`,
  }));

  save('/404.html', layout({
    title: 'Page not found',
    description: 'Return to the ZoeBrick catalogue or browse LEGO categories.',
    css,
    body: `<h1>Page not found</h1><p>${link('/', 'Return to the homepage')}</p>
<h2>Browse categories</h2><ul class="static-category-list">${themes.map((theme) => `<li>${link(categoryHref(theme), categoryLabel(theme))}</li>`).join('')}</ul>`,
  }));

  writeFileSync(join(outDir, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.map((route) => `  <url><loc>${escape(absolute(route))}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n'));
  console.log(`Built ${routes.length - items.length - 5} category pages, ${items.length} set pages, a category directory, a privacy page, a contact page, an affiliate disclosure page, a 404 page and a sitemap.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write-url-map')) await writeUrlMap();
  else await buildStaticPages();
}
