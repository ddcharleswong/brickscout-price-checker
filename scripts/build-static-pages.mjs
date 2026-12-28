import { inSeason, seasonalCategoryPath, seasonalClockScript, seasonalCollections, seasonalGateCss, seasonalPath } from '../lib/seasonal.mjs';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legoFullPrice, marketLowHistory, recordedPriceGroups } from './price-history.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { analyticsSnippet } from '../lib/analytics-snippet.mjs';
import { getSiteUrl } from '../lib/site-url.mjs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { entertainerAwinRel, isEntertainerAwinUrl, isUnavailableEntertainerOffer } from '../lib/entertainer-awin.mjs';
import { amazonUkOffer } from '../lib/amazon-uk-offer.mjs';
import { verifiedObservationDate } from '../lib/observation-date.mjs';
import { isReleased, recentReleaseDays, recordedRelease as releaseDate } from '../lib/monthly-releases.mjs';
import { confirmedInStock, lastPriceChange } from '../lib/price-checks.mjs';
import priceChecks from '../data/price-checks.json' with { type: 'json' };
import bricksetRetiring from '../data/retiring-soon.json' with { type: 'json' };
import exchangeRates from '../data/exchange-rates.json' with { type: 'json' };
import { fxRateWarning } from '../lib/fx-rate-status.mjs';
import series30Figures from '../data/71054-figures.json' with { type: 'json' };
import richSetContent from '../data/rich-set-content.json' with { type: 'json' };
import packageInfo from '../package.json' with { type: 'json' };
import { setVideos } from '../lib/set-videos.mjs';
import categoryImages from '../data/category-images.json' with { type: 'json' };
import largePhotos from '../data/set-large-photos.json' with { type: 'json' };
import r2Photos from '../data/set-r2-photos.json' with { type: 'json' };
import setFacts from '../data/set-facts.json' with { type: 'json' };

const { assetVersion, comparePricesLabel, retirementTrackerHash, retirementTrackerLabel } = await loadCatalogueData('app/catalogue-config.ts');
const site = getSiteUrl();
const socialImage = '/og-zoebrick.png' + assetVersion;
const amazonDisclosure = 'As an Amazon Associate I earn from qualifying purchases.';
const [{ SiteFooter }, { ChristmasPageSnow, SeasonalDecoration }] = await Promise.all([
  loadCatalogueData('components/site-footer.tsx'),
  loadCatalogueData('components/seasonal-decoration.tsx'),
]);
const staticFooter = renderToStaticMarkup(createElement(SiteFooter, {
  version: packageInfo.version,
  staticPage: true,
}));
// Same button as the homepage's header, whose styles it shares.
const menuButton = `<div class="cat-actions"><button type="button" class="mobile-menu" aria-label="Toggle navigation" aria-expanded="false" aria-controls="header-nav" onclick="this.setAttribute('aria-expanded',document.getElementById('header-nav').classList.toggle('menu-open'))"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16"></path></svg></button></div>`;
const homeLogo = `<a class="cat-brand" href="/" aria-label="ZoeBrick home"><img src="/zoebrick-logo.png${assetVersion}" width="144" height="43" alt="ZoeBrick"></a>`;
const largePhotoSets = new Set(largePhotos);
const r2PhotoSets = new Set(r2Photos);
const r2Origin = 'https://pub-65d467cdd2d949f789ca2a093096b2d1.r2.dev';
const pageSize = 48;
const later = (a, b) => (b > a ? b : a);
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character]);
const absolute = (path) => new URL(path, site).href;
const categoryPagePath = (path, page) => page === 1 ? path : path + 'page/' + page + '/';
const entertainerLinkAttributes = ` target="_blank" rel="${entertainerAwinRel}"`;
const setReviews = {
  '75646': {
    title: 'LEGO One Piece Garp’s Marine Battleship (75646) Review',
    publisher: 'The Brick Fan',
    url: 'https://www.thebrickfan.com/lego-one-piece-garps-marine-battleship-75646-review/',
  },
  '72054': {
    title: '72054: Racing With Mario Set Review',
    publisher: 'BricksFanz',
    url: 'https://bricksfanz.com/72054-racing-with-mario-set-review/',
  },
};

const link = (path, label) => `<a href="${escape(path)}"${isEntertainerAwinUrl(path) ? entertainerLinkAttributes : ''}>${escape(label)}</a>`;

function jsonLd(data) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function layout({ title, description, path, image = socialImage, crumbs, product, css, body, head = '' }) {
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
${seo}${head}</head><body>
<div>${analyticsSnippet}</div>
<header class="catalogue-header static-header">${homeLogo}
<nav id="header-nav" aria-label="Main navigation">${link('/#catalogue', 'All sets')}${link('/categories/', 'Categories')}${link('/seasonal/', 'Seasonal')}${link('/' + retirementTrackerHash, retirementTrackerLabel)}${link('/compare-prices/', comparePricesLabel)}${link('/#watchlist', 'Watchlist')}</nav>${menuButton}</header>
<main class="shell static-page">${breadcrumbs}${body}</main>
${staticFooter}
</body></html>
`;
}

function imagePaths(product, outDir, localWebp) {
  if (product.status === 'Unconfirmed') return {};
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
  const html = items.map(({ product, image, cardProps }) =>
    renderToStaticMarkup(createElement(ProductCard, {
      p: product, image, heading, asOf, ...cardProps,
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

function amazonButton({ href, linkLabel, rel, target }) {
  return `<a class="static-amazon-button" href="${escape(href)}" rel="${rel}" target="${target}">${linkLabel}</a>`;
}

const marketLabels = { UK: ['🇬🇧', 'UK'], HK: ['🇭🇰', 'Hong Kong'], TW: ['🇹🇼', 'Taiwan'] };
const shortDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const schemaAvailability = {
  'In stock': 'https://schema.org/InStock',
  'Available now': 'https://schema.org/InStock',
  'Sold out': 'https://schema.org/OutOfStock',
  'Pre-order': 'https://schema.org/PreOrder',
  Backorder: 'https://schema.org/BackOrder',
};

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
  const { announcedRrpLabel, offerSourceLabel, isSellerPriceUrl, carousellSellerProfile,
    displayCheapest, amazonSortGbp, amountInGbp, displayOfferGbp, canBeCheapest, isSoldOut, formatPrice, retailerLinkGuide, asOf } = details;
  const { product, prices } = item;
  const winner = displayCheapest(product.set, prices, asOf);
  const amazon = amazonUkOffer(product.set);
  const amazonGbp = amazonSortGbp(amazon, winner, asOf);
  const rows = prices.map((price) => {
    const winning = winner?.offer === price;
    const gbp = amountInGbp(price, exchangeRates.rates);
    const equivalent = price.currency !== 'GBP' && gbp !== undefined
      ? `<small class="gbp-equivalent">≈ ${escape(formatPrice(gbp, 'GBP'))} GBP</small>`
      : '';
    const amount = priceLabel(price);
    const sponsored = price.seller === 'The Entertainer' && isEntertainerAwinUrl(price.sellerUrl);
    const href = isSellerPriceUrl(price.sellerUrl) ? escape(price.sellerUrl) : '';
    const carousell = carousellSellerProfile(price.seller);
    const linkGuide = retailerLinkGuide(price.seller, price.sellerUrl, product.set);
    const priceLink = href
      ? `<a class="static-price-link" href="${href}" target="_blank" rel="${sponsored ? entertainerAwinRel : carousell ? 'nofollow noopener' : 'nofollow noopener noreferrer'}">${amount}<span aria-hidden="true">↗</span></a>`
      : amount;
    // Sold-out and old prices that would look cheaper than the winner go below the scale.
    const comparable = !winner?.current || canBeCheapest(price, asOf) || gbp >= winner.amountGbp;
    const official = price.sourceType === 'official-rrp' || price.sourceType === 'official-store';
    const seller = href ? `<a href="${href}"${sponsored ? entertainerLinkAttributes : `${carousell ? ' target="_blank"' : ''} rel="nofollow noopener"`}>${escape(price.seller)}</a>` : escape(price.seller);
    return { winning, gbp, priced: comparable, displayGbp: displayOfferGbp(price, exchangeRates.rates, asOf), html: `<li${priceRowAttributes(winning)}><strong>${priceLink}</strong>
${equivalent}
${marketLabel(price.marketId)} · ${seller}
${winning && winner.current ? '<span class="cheapest-badge">Cheapest</span>' : ''}
${isSoldOut(price) ? '<small>Out of stock</small>' : ''}
${linkGuide ? `<small class="price-link-guide">${escape(linkGuide)}</small>` : ''}
${price.checkedDate ? `<small>${checkedTime(price.checkedDate)}</small>` : ''}
${official ? `<small>${escape(price.announcedLaunch ? announcedRrpLabel : offerSourceLabel(price.sourceType))}</small>` : ''}</li>` };
  });
  if (product.status === 'Announced' && prices.length === 1 && prices[0].announcedLaunch &&
      prices[0].sourceType === 'official-rrp' && !amazon.price) {
    return { section: `<section><h2>Announced price</h2><ul class="detail-panel static-prices">${rows[0].html}</ul></section>` };
  }
  const amazonWins = Boolean(winner?.amazon);
  // Only shops with a recorded price get a row.
  if (amazon.price) rows.push({ winning: amazonWins, gbp: amazonGbp, priced: true, displayGbp: amazonGbp,
    html: `<li${priceRowAttributes(amazonWins, true)}><strong>${priceLabel(amazon.price)}</strong>
${marketLabel('UK')} · Amazon UK
${amazonWins ? '<span class="cheapest-badge">Cheapest</span>' : ''}
<div>${amazonButton(amazon)}</div></li>`,
  });

  if (!rows.length) {
    return { section: '<section><h2>Prices by market</h2><p>No ' +
      (item.recorded ? 'current prices' : 'dated prices recorded') + '</p></section>' };
  }

  // The shared comparison can prefer confirmed retail within 1%.
  // Lead with that winner, then the scale, then prices left off it, each by GBP equivalent.
  rows.sort((a, b) => Number(Boolean(b.winning)) - Number(Boolean(a.winning)) ||
    Number(Boolean(b.priced)) - Number(Boolean(a.priced)) ||
    (a.gbp ?? Number.MAX_VALUE) - (b.gbp ?? Number.MAX_VALUE));
  const priced = rows.filter((row) => row.priced);
  const showSort = priced.length > 1 && priced.every(({ displayGbp }, index) =>
    displayGbp !== undefined && (index === 0 || displayGbp >= priced[index - 1].displayGbp));
  const plainList = (entries) => `<ul class="detail-panel static-prices">${entries.map(({ html }) => html).join('')}</ul>`;
  const unpriced = showSort ? rows.filter((row) => !row.priced) : [];
  const priceList = showSort
    ? `<div class="price-scale-layout">
<div class="price-scale"><span>LOW</span><span class="price-scale-arrow" aria-hidden="true"></span><span>HIGH</span></div>
<ol class="static-prices scaled-prices" role="list">${priced.map(({ html }, index) =>
    html.replace('<li', `<li style="--price-step:${100 * index / (priced.length - 1)}%"`)).join('')}</ol>
</div>
${unpriced.length ? plainList(unpriced) : ''}`
    : plainList(rows);
  const { date, rates, source } = exchangeRates;
  return {
    section: `<section><h2>Prices by market<sup class="fx-ref"><a href="#fx-note" aria-label="Exchange rate note">*</a></sup></h2>
${priceList}</section>`,
    footnote: `<p class="fx-note fx-footnote" id="fx-note">* Compared in GBP using ${escape(source)} rates dated ${shortDate.format(new Date(date))} (1 GBP = HK$${rates.HKD} / NT$${rates.TWD}). Equivalents are approximate.</p>${fxRateWarning(date, asOf) ? `<p class="fx-note fx-warning">${escape(fxRateWarning(date, asOf))}</p>` : ''}`,
  };
}

const marketNames = { UK: 'the UK', HK: 'Hong Kong', TW: 'Taiwan' };

function typicalSentence(difference, market) {
  if (Math.abs(difference) < 3) return `about the same in ${marketNames[market]}`;
  return `about ${Math.abs(difference)}% ${difference < 0 ? 'less' : 'more'} in ${marketNames[market]}`;
}

function comparisonTable(rows, formatPrice) {
  const cell = ({ prices, cheapest }, market) => {
    const { amount, currency, gbp, seller } = prices[market];
    const converted = currency === 'GBP' ? '' : ` <small>≈ ${escape(formatPrice(gbp, 'GBP'))}</small>`;
    return `<td data-market="${escape(marketLabels[market][1])}"${cheapest === market ? ' class="market-cheapest"' : ''}><strong>${escape(formatPrice(amount, currency))}</strong>${converted}
<small class="market-seller">${escape(seller)}</small>${cheapest === market ? '<span class="cheapest-badge">Cheapest</span>' : ''}</td>`;
  };
  return `<table class="market-table"><thead><tr><th scope="col">Set</th>${Object.values(marketLabels).map(([flag, label]) =>
    `<th scope="col"><span aria-hidden="true">${flag}</span> ${escape(label)}</th>`).join('')}<th scope="col">Difference</th></tr></thead>
<tbody>${rows.map((row) => `<tr><th scope="row"><a href="${escape(row.path)}">${row.image.primary
    ? `<img src="${escape(row.image.primary)}" alt="" width="64" height="64" loading="lazy">` : ''}<span>${escape(row.product.name)}</span></a></th>
${Object.keys(marketLabels).map((market) => cell(row, market)).join('')}
<td data-market="Difference"><strong>${escape(formatPrice(row.gap, 'GBP'))}</strong></td></tr>`).join('')}</tbody></table>`;
}

const marketCurrencies = { UK: 'GBP', HK: 'HKD', TW: 'TWD' };
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function trendChange(steps) {
  const first = steps[0];
  const last = steps.at(-1);
  const since = 'since ' + dayMonth.format(new Date(first.date));
  if (last.amount === null) return '<span>No current price</span>';
  const percent = Math.abs(last.amount - first.amount) / first.amount * 100;
  if (percent < 1) return `<span>${percent ? 'Little' : 'No'} change <span class="trend-since">${since}</span></span>`;
  const [name, arrow, word] = last.amount < first.amount ? ['down', '▼', 'Down'] : ['up', '▲', 'Up'];
  return `<span class="trend-${name}"><span aria-hidden="true">${arrow}</span> ${word} ${Math.round(percent)}%</span> <span class="trend-since">${since}</span>`;
}

function trendSection(records, product, { asOf, formatPrice, isSoldOut, isSellerPriceUrl, isSourceUrl, retirementStatus }, hasAmazonPrice) {
  const observations = records.flatMap((row) => {
    const checkedDate = verifiedObservationDate(row);
    const linked = isSellerPriceUrl(row.sellerUrl) || (row.offerEnds && isSourceUrl(row.source));
    return checkedDate && linked ? [{ ...row, checkedDate }] : [];
  });
  const series = marketLowHistory(observations, marketCurrencies, asOf, {
    isSoldOut, isRetired: retirementStatus(product.set) === 'Retired',
  });
  if (!series.length) return '';
  const payload = series.map(({ marketId, currency, steps }) => ({
    marketId, label: marketLabels[marketId][1], currency, rate: exchangeRates.rates[currency], steps,
    fullPrice: legoFullPrice(observations, marketId, currency, asOf),
  }));
  const json = JSON.stringify(payload).replaceAll('<', '\\u003c');
  const cards = series.map(({ marketId, currency, steps, lastChecked }) => {
    const shown = steps.findLast(({ amount }) => amount !== null);
    const current = steps.at(-1).amount !== null;
    return `<div class="trend-market"><span>${marketLabel(marketId)}</span><strong>${escape(formatPrice(shown.amount, currency))}</strong><small class="trend-shop">${current ? '' : 'Last price · '}${escape(shown.seller)}</small><small>${trendChange(steps)}</small>${lastChecked ? `<small>Last checked ${dayMonth.format(new Date(lastChecked))}</small>` : ''}</div>`;
  });
  return `<section><h2>Price history</h2><div class="detail-panel price-trend" data-price-history data-as-of="${asOf}" data-rates-date="${exchangeRates.date}">
<div class="trend-markets">${cards.join('')}</div>
<script type="application/json">${json}</script>
<p class="fx-note">Lowest price at the shops we check.${hasAmazonPrice ? ' Amazon prices aren’t included.' : ''} It can also move when a shop is added, sells out or hasn’t been checked for 30 days.${payload.some(({ fullPrice }) => fullPrice) ? ' LEGO’s full price is the highest recorded at its own store in that market.' : ''}</p>
</div>
<script src="/price-history.js${assetVersion}" type="module" defer></script></section>`;
}

function productVideos(videos, poster, isSourceUrl, clickToLoad) {
  if (!videos?.length) return '';
  return videos.map((video) => {
    const title = escape(video.title);
    const kind = video.kind === 'official-product' ? 'Official product video' : 'Third-party designer interview';
    const player = video.mediaType === 'mp4'
      ? `<video controls preload="${clickToLoad ? 'none' : 'metadata'}"${poster ? ` poster="${escape(poster)}"` : ''} aria-label="${title}"><source src="${escape(video.mediaUrl)}" type="video/mp4"></video>`
      : clickToLoad ? youtubeFacade(video.youtubeId, video.title)
        : `<iframe src="${videoEmbed(video.youtubeId)}" title="${title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    const sourceLink = clickToLoad ? communityLink : link;
    const source = isSourceUrl(video.sourcePageUrl) ? sourceLink(video.sourcePageUrl, video.sourceName + ' source') : '';
    return `<figure class="detail-panel"><div class="product-videos-player">${player}</div>
<figcaption><strong>${title}</strong><div>${kind}${source ? ' · ' + source : ''}</div></figcaption></figure>`;
  }).join('');
}

function sourceSection(product, prices, isSourceUrl) {
  const destinations = new Set(prices.map(({ sellerUrl }) => sellerUrl).filter(isSourceUrl).map((url) => new URL(url).href));
  const sources = [
    [product.announcementSource, product.status === 'Unconfirmed' ? 'Unconfirmed report' : 'Announcement'],
    [product.priorReportSource, 'Earlier report'],
    [product.promotionUpdateSource, '29 November promotion update'],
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

function series30Gallery(revealUrl) {
  const figures = series30Figures.map(({ name, image, width, height }) =>
    `<figure class="detail-panel"><img src="${escape(image + assetVersion)}" width="${width}" height="${height}" alt="${escape(name)}" loading="lazy"><figcaption>${escape(name)}</figcaption></figure>`);
  return `<section><h2>All 12 minifigures</h2><div class="static-figure-gallery">${figures.join('')}</div>
<p>Official press renders published with these figure names in the ${link(revealUrl, 'Brickset reveal')} on <time datetime="2026-12-02">2 December 2026</time>.</p></section>`;
}

function galleryImage({ src, width, height, alt }, loading) {
  return `<img src="${escape(src + assetVersion)}" width="${width}" height="${height}" alt="${escape(alt)}" loading="${loading}">`;
}

function zoomLink(href, content) {
  return `<a class="set-photo-zoom" href="${escape(href)}" title="Enlarge photo">${content}<span class="set-photo-hint" aria-hidden="true">Enlarge</span></a>`;
}

function setPhoto(item) {
  const { product: { set }, image } = item;
  if (!image.primary) return art(item, true);
  const large = r2PhotoSets.has(set) ? `${r2Origin}/large/${set}.webp${assetVersion}`
    : largePhotoSets.has(set) ? `/product-images/${set}.jpg${assetVersion}` : image.primary;
  return `<div class="set-photo">${zoomLink(large, art(item, true))}</div>`;
}

function setGallery(images) {
  return `<section class="set-gallery" aria-label="Set photos">
<div class="set-gallery-main">${zoomLink(images[0].src + assetVersion, galleryImage(images[0], 'eager'))}</div>
<div class="set-gallery-thumbnails">${images.map((image, index) =>
    `<a href="${escape(image.src + assetVersion)}"${index === 0 ? ' aria-current="true"' : ''}>${galleryImage(image, 'lazy')}</a>`,
  ).join('')}</div></section>`;
}

function buyerContent({ overview, buyerHighlights, faqs }, community) {
  return `<div class="set-buyer-content">
<section><h2>Overview</h2><p>${escape(overview)}</p></section>
<section><h2>Buyer highlights</h2><ul>${buyerHighlights.map((item) => `<li>${escape(item)}</li>`).join('')}</ul></section>
${community}
<section><h2>Frequently asked questions</h2>${faqs.map(({ q, a }) =>
    `<details class="detail-panel"><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`,
  ).join('')}</section></div>`;
}

const videoThumbnail = (id) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
const videoEmbed = (id) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
const communityLink = (url, label) =>
  `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;

function youtubeFacade(videoId, title) {
  return `<div class="set-video-player">
<img src="${videoThumbnail(videoId)}" width="480" height="360" alt="" loading="lazy" referrerpolicy="no-referrer">
<button type="button" data-youtube-embed="${videoEmbed(videoId)}" data-title="${escape(title)}" aria-label="Play ${escape(title)}" hidden>▶</button>
</div>`;
}

function communityPosts({ youtubeVideos, instagramEmbeds }, legacyVideos) {
  if (!legacyVideos && !youtubeVideos.length && !instagramEmbeds.length) return '';
  const videos = youtubeVideos.map(({ videoId, url, title, creator }) =>
    `<figure class="detail-panel">${youtubeFacade(videoId, title)}
<figcaption>${communityLink(url, title)}<div>${escape(creator)}</div></figcaption></figure>`);
  const posts = instagramEmbeds.map(({ url, title, creator }) =>
    `<figure class="detail-panel">
<button type="button" data-instagram-load aria-label="Load Instagram post: ${escape(title)}" hidden>Load Instagram post</button>
<template><blockquote class="instagram-media" data-instgrm-permalink="${escape(url)}" data-instgrm-version="14">${communityLink(url, title)}</blockquote></template>
<figcaption>${communityLink(url, title)}<div>${escape(creator)}</div></figcaption></figure>`);
  return `<section class="set-community"><h2>Videos &amp; Community Posts</h2><div class="static-videos">${legacyVideos}${videos.concat(posts).join('')}</div></section>`;
}

function buyerTitle(identity) {
  const full = `${identity} Price UK – Compare Deals`;
  return Array.from(full + ' | ZoeBrick').length <= 65 ? full : `${identity} Price UK`;
}

function setPage({
  RelatedSetCard, item, category, css, priceLabel, trends, records, offerDetails,
  path, metadata, recordedRelease, recordedFact, publicSetStatus, isSourceUrl, setName, rich,
}) {
  const { product, image, prices } = item;
  const { publicOfferAvailability, currentPriceRows, asOf } = offerDetails;
  const currentPrices = currentPriceRows(prices, asOf);
  const unconfirmed = product.status === 'Unconfirmed';
  const recordedSources = [...trends.values()].flat(2).flatMap(({ points }) => points);
  const gift = product.status === 'Gift with purchase';
  const theme = recordedFact(product.theme);
  const recorded = setFacts[product.set] ?? {};
  const pieces = (product.pieces || recorded.pieces)?.toLocaleString('en-GB');
  const name = recordedFact(setName(product));
  const identity = ['LEGO', product.set, name].filter(Boolean).join(' ');
  const description = [
    `${identity}.`,
    theme && `The theme is ${theme}.`,
    pieces && `Piece count is ${pieces}.`,
  ].filter(Boolean).join(' ');
  const facts = [
    ['Theme', theme],
    ['Pieces', pieces],
    ['Age', recordedFact(product.age) ?? recorded.age],
    ['Release', recordedRelease(product.release) ?? recorded.year],
    ['Minifigures', product.minifigs ?? recorded.minifigs],
  ].map(([label, value]) => [label, value ?? '—']);
  if (product.exclusive === true) facts.push(['Official exclusive', 'Yes']);
  if ((gift || unconfirmed) && product.checked) facts.push(['Last checked', product.checked]);
  const notes = typeof product.notes === 'string' ? product.notes.trim() : '';
  const status = publicSetStatus(product.status, product.release, asOf);
  const related = relatedItems(category.items, product.set);
  const review = setReviews[product.set];
  const offers = currentPrices.filter(({ announcedLaunch }) => product.status !== 'Announced' || !announcedLaunch)
    .map(({ amount, currency, seller, sellerUrl, marketId, availability }) => ({
      '@type': 'Offer', price: amount, priceCurrency: currency, url: sellerUrl,
      seller: seller ? { '@type': 'Organization', name: seller } : undefined,
      availability: isUnavailableEntertainerOffer(seller, marketId, availability)
        ? schemaAvailability['Sold out'] : schemaAvailability[publicOfferAvailability(availability) ??
          (confirmedInStock({ seller, amount }, product.set, asOf, priceChecks) ? 'In stock' : '')],
    }));
  const { section: marketPrices, footnote = '' } = unconfirmed
    ? { section: `<section><h2>Reported details</h2><p>${escape(notes)}</p></section>` }
    : priceSections({ product, prices: currentPrices, recorded: prices.length > 0 }, priceLabel, offerDetails);
  const videos = setVideos(product);
  const legacyVideos = productVideos(videos,
    rich ? rich.images[0].src + assetVersion : image.primary, isSourceUrl, Boolean(rich));
  const legacyYoutube = videos.filter(({ mediaType }) => mediaType === 'youtube')
    .map(({ title, youtubeId }) => ({ title, videoId: youtubeId }));
  return layout({
    ...metadata,
    ...(rich && { title: buyerTitle(identity), description: rich.metaDescription }),
    path,
    image: rich ? rich.images[0].src + assetVersion : image.primary?.startsWith('/') ? image.primary : socialImage,
    crumbs: [['Home', '/'], [category.label, category.path], [product.name, path]],
    css,
    product: unconfirmed ? undefined : {
      '@type': 'Product', name: product.name, sku: product.set, mpn: product.set, url: absolute(path),
      description: rich?.overview ?? description,
      brand: { '@type': 'Brand', name: 'LEGO' },
      ...(rich ? { image: rich.images.map(({ src }) => absolute(src + assetVersion)) }
        : image.primary && { image: absolute(image.primary) }),
      ...(offers.length && { offers }),
    },
    head: rich ? `<link rel="stylesheet" href="/rich-set.css${assetVersion}">
<script src="/rich-set.js${assetVersion}" defer></script>
${jsonLd({
    '@type': 'FAQPage',
    mainEntity: rich.faqs.map(({ q, a }) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  })}
${legacyYoutube.concat(rich.youtubeVideos).map(({ title, videoId }) => jsonLd({
    '@type': 'VideoObject', name: title, thumbnailUrl: videoThumbnail(videoId), embedUrl: videoEmbed(videoId),
  })).join('')}` : '',
    body: `<div class="static-set-intro">${rich ? setGallery(rich.images) : setPhoto(item)}<div><p class="static-set-kicker">Set #${product.set} · ${escape(product.theme)}</p><h1>${escape(product.name)}</h1>
${status ? `<div class="detail-badges"><span>${escape(status)}</span></div>` : ''}
<dl class="detail-panel static-facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
<button class="static-watchlist" type="button" data-watchlist-set="${escape(product.set)}" aria-pressed="false" disabled>Add to watchlist</button>
<script src="/set-watchlist.js${assetVersion}" defer></script>${rich || image.primary ? `<script src="/set-photos.js${assetVersion}" defer></script>` : ''}</div></div>
${!rich && legacyVideos ? `<section><h2>Product videos</h2><div class="static-videos">${legacyVideos}</div></section>` : ''}
${gift && notes ? `<section><h2>Purchase conditions</h2><p>${escape(notes)}</p></section>` : ''}
${product.status === 'Announced' && notes ? `<section><h2>Announcement details</h2><p>${escape(notes)} ${isSourceUrl(product.source) ? link(product.source, 'Product and price source') : ''}</p></section>` : ''}
${marketPrices}
${review ? `<section><h2>Reviews</h2><p><a href="${escape(review.url)}" target="_blank" rel="noopener">${escape(review.title)}</a> by ${escape(review.publisher)}</p></section>` : ''}
${rich ? buyerContent(rich, communityPosts(rich, legacyVideos)) : ''}
${product.set === '71054' ? series30Gallery(product.announcementSource) : ''}
${trendSection(records, product, offerDetails, Boolean(amazonUkOffer(product.set).price))}
${related.length ? `<section><h2>Related sets</h2>${cards(RelatedSetCard, related, undefined, offerDetails.asOf)}</section>` : ''}
${sourceSection(product, [...prices, ...recordedSources], isSourceUrl)}
${footnote}`,
  });
}

function redirectPage(path, css) {
  const canonical = escape(absolute(path));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Set page moved | ZoeBrick</title>
<link rel="stylesheet" href="${escape(css)}">
<link rel="canonical" href="${canonical}"><meta http-equiv="refresh" content="0; url=${canonical}">
<script>location.replace(${JSON.stringify(path)} + location.search + location.hash)</script>
</head><body><header class="catalogue-header static-header">${homeLogo}</header><p>This set page has moved. ${link(path, 'Go to the set page')}</p></body></html>
`;
}

const redirectsBlock = /(# BEGIN generated set redirects[^\n]*\n)[\s\S]*?(  # END generated set redirects)/;
const htaccessFile = new URL('../public/.htaccess', import.meta.url);

// Icons for the holiday tiles on /seasonal/, drawn on a 64 by 64 grid.
const seasonalIcons = {
  christmas: '<path fill="#28594a" d="M32 12 17 31h7L11 47h18v8h6v-8h18L40 31h7Z"/><path fill="#bc934d" d="m32 3 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z"/><circle fill="#a04c50" cx="32" cy="37" r="3"/>',
  'lunar-new-year': '<path stroke="#bc934d" stroke-width="3" d="M32 4v8M32 48v12M26 50v7M38 50v7"/><ellipse fill="#b8323a" cx="32" cy="30" rx="22" ry="17"/><path fill="none" stroke="#e7b95c" stroke-width="2" d="M32 13c-14 8-14 26 0 34M32 13c14 8 14 26 0 34"/><path fill="#bc934d" d="M23 10h18v5H23zM23 45h18v5H23z"/>',
  valentines: '<path fill="#c2405f" d="M32 56C10 40 6 30 6 22 6 8 25 5 32 18 39 5 58 8 58 22c0 8-4 18-26 34Z"/><path fill="none" stroke="#f3b6c4" stroke-width="3" stroke-linecap="round" d="M14 23c0-6 4-8 8-8"/>',
  easter: '<path fill="#8a6bb0" d="M32 5c11 0 19 18 19 31a19 21 0 0 1-38 0C13 23 21 5 32 5Z"/><path fill="none" stroke="#f6d77a" stroke-width="4" d="m14 32 6-5 6 5 6-5 6 5 6-5 6 5"/><g fill="#fff"><circle cx="22" cy="43" r="3"/><circle cx="32" cy="46" r="3"/><circle cx="42" cy="43" r="3"/></g>',
  'dragon-boat-festival': '<path fill="#1f7a78" d="M4 36h45c4 0 6-4 5-9l6-3-4-7-9 1c-4 2-5 8-6 12H4Z"/><circle fill="#fff" cx="52" cy="22" r="2"/><path stroke="#bc934d" stroke-width="3" stroke-linecap="round" d="m14 24-5 24M25 24l-5 24M36 24l-5 24"/><path fill="none" stroke="#6bb3c9" stroke-width="3" d="M4 53c5-5 9-5 14 0s9 5 14 0 9-5 14 0 9 5 14 0"/>',
  halloween: '<path fill="#5a7a3a" d="M29 16c0-6 2-9 7-11l3 4c-4 1-4 4-4 7Z"/><path fill="#d9732b" d="M32 17c6-5 26-3 26 18S42 58 32 55C22 58 6 56 6 35s20-23 26-18Z"/><path fill="#3a2416" d="m16 34 6-9 6 9ZM36 34l6-9 6 9ZM15 41h34c-3 8-9 11-17 11s-14-3-17-11Z"/><path fill="#d9732b" d="M27 41h5v4h-5zM36 48h5v5h-5z"/>',
  'day-of-the-dead': '<path fill="#fff" stroke="#7a3d86" stroke-width="2" d="M32 6c15 0 24 10 24 23 0 8-4 12-9 15v12H17V44c-5-3-9-7-9-15C8 16 17 6 32 6Z"/><g fill="#d9732b"><circle cx="22" cy="30" r="7"/><circle cx="42" cy="30" r="7"/></g><g fill="#3a2416"><circle cx="22" cy="30" r="4"/><circle cx="42" cy="30" r="4"/><path d="m32 37-3 6h6Z"/></g><path stroke="#7a3d86" stroke-width="2" d="M24 48v8M32 48v8M40 48v8"/><path fill="#c2405f" d="m32 9 3 4-3 4-3-4Z"/>',
};

// Take the sets that follow this one in its category, going back to the start at the end.
// Taking the first six on every page left most sets without a link from any other set.
function relatedItems(items, set) {
  const index = items.findIndex(({ product }) => product.set === set);
  return [...items.slice(index + 1), ...items.slice(0, index)].slice(0, 6);
}

function redirectFiles(products, setRoute) {
  const setNumbers = products.map(({ set }) => set);
  if (new Set(setNumbers).size !== products.length || setNumbers.some((set) => !/^\d+$/.test(set)))
    throw new Error('Invalid or duplicate set number');

  const mapping = products.map((product) => ({
    set: product.set, old: `/set/${product.set}/`, ...setRoute(product),
  })).sort((a, b) => Number(a.set) - Number(b.set));
  if (new Set(mapping.map(({ path }) => path)).size !== mapping.length ||
      mapping.some(({ path }) => !/^\/[a-z0-9-]+\/\d+(?:-[a-z0-9-]+)?\/$/.test(path) ||
        /^\/(?:category|categories|privacy|about|contact|affiliate-disclosure|changelog|set)\//.test(path))) {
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
  const cssFiles = readdirSync(join(outDir, cssDir)).filter((file) => /^(?:index\.)?[\w-]+\.css$/.test(file));
  if (cssFiles.length !== 1) throw new Error('Expected one built catalogue stylesheet');
  const css = `/${cssDir}/${cssFiles[0]}`;
  const [{ fullCatalogue, collectionProducts, homepageReleases }, { catalogueThemes, categoryHref, categoryLabel, categorySearchTerms, categorySlug, matchesCategory },
    { productPrices, cataloguePriceObservations, historicalProductPrices }, { announcedRrpLabel, offerSourceLabel, linkedPriceObservations }, { formatPrice, publicOfferAvailability }, { trendChartForSet }, { ProductCard, RelatedSetCard }, { setRoute, setName }, { setMetadata, recordedRelease, recordedFact }, { localWebp }, { isSourceUrl, isSellerPriceUrl, carousellSellerProfile }, { displayCheapest, displayBuildDate, amazonSortGbp }, { amountInGbp, displayOfferGbp, canBeCheapest, isSoldOut }, { publicSetStatus }, { currentPriceRows }, { retailerPriceRows, retailerLinkGuide }, { retirementStatus, datedRetirementLists }, { ukDeals }, { discountPercent }, { marketComparisons, typicalDifference }] =
    await Promise.all([
      'app/catalogue-bootstrap.ts', 'app/catalogue-categories.ts', 'lib/catalogue-price-observations.ts',
      'lib/price-types.ts', 'lib/format-price.ts', 'lib/price-trend.ts', 'components/product-card.tsx', 'app/set-path.ts', 'lib/set-metadata.ts', 'lib/local-product-images.ts', 'lib/source-url.ts', 'lib/display-cheapest.ts', 'lib/cheapest-offer.ts', 'lib/public-set-status.ts', 'lib/display-date.ts', 'lib/retailer-price-url.ts', 'lib/retirement-status.ts', 'lib/best-deals.ts', 'lib/deal-discount.ts', 'lib/market-prices.ts',
    ].map(loadCatalogueData));
  const offerDetails = {
    announcedRrpLabel,
    offerSourceLabel,
    currentPriceRows,
    publicOfferAvailability,
    isSellerPriceUrl,
    isSourceUrl,
    carousellSellerProfile,
    retailerLinkGuide,
    displayCheapest,
    amazonSortGbp,
    amountInGbp,
    displayOfferGbp,
    canBeCheapest,
    isSoldOut,
    retirementStatus,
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

  const items = products.map((product) => {
    const prices = productPrices(product, asOf);
    // The display price may already be overlaid with a newer file observation.
    const history = [
      ...cataloguePriceObservations(product, product.offers ?? []),
      ...(product.officialHistory ?? []),
      ...(product.observations ?? []),
      ...prices,
    ];
    const updated = [
      lastPriceChange(history.map((row) => ({ ...row, checkedDate: verifiedObservationDate(row) })), offerDetails.asOf),
      richSetContent[product.set]?.updated,
    ].filter((date) => date && date <= offerDetails.asOf).reduce(later, '') || offerDetails.asOf;
    return { product, prices, history, updated, image: imagePaths(product, outDir, localWebp) };
  });
  const itemsBySet = new Map(items.map((item) => [item.product.set, item]));
  const categories = new Map(themes.filter((theme) => categorySlug(theme) !== 'all').map((theme) =>
    [categorySlug(theme), {
      label: categoryLabel(theme),
      path: categoryHref(theme),
      items: items.filter(({ product }) => matchesCategory(product, theme)),
    }],
  ));

  const seasonal = seasonalCollections.filter(({ enabled }) => enabled).map((collection) => {
    return {
      collection,
      path: seasonalPath(collection),
      items: collectionProducts(products, collection).map(({ set }) => itemsBySet.get(set)),
    };
  }).filter(({ items }) => items.length);

  // Remove generated category pages and legacy redirects before writing the current inventory.
  for (const dir of ['category', 'set', 'deals', 'new-releases', 'retiring-soon', 'compare-prices']) rmSync(join(outDir, dir), { recursive: true, force: true });
  for (const collection of seasonalCollections) {
    rmSync(join(outDir, seasonalPath(collection)), { recursive: true, force: true });
  }
  const routes = ['/'];
  const lastModified = new Map();
  // A page of cards changes when any of its sets does.
  const saveItems = (path, pageItems, html) => {
    lastModified.set(path, pageItems.map((item) => item.updated).reduce(later, ''));
    save(path, html);
  };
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
      const pageItems = categoryItems.slice((page - 1) * pageSize, page * pageSize);
      saveItems(route, pageItems, layout({
        title,
        description: `Browse ${categoryItems.length} LEGO sets in ${label}${page === 1 ? '' : `, page ${page} of ${total}`}. Find set details and recorded prices on ZoeBrick.`,
        path: route, crumbs, css,
        body: `<div class="static-category-intro"><h1>${escape(title)}</h1><p class="static-muted">${categoryItems.length} ${categoryItems.length === 1 ? 'set' : 'sets'}</p>${route === seasonalCategoryPath && seasonal.length
          ? `<ul class="seasonal-category-links">${seasonal.map(({ collection, path }) => `<li>${link(path, collection.title + ' collection')}</li>`).join('')}</ul>`
          : ''}</div>
${cards(ProductCard, pageItems, 'h2', offerDetails.asOf)}${pagination(path, page, total)}`,
      }));
    }
  }

  lastModified.set('/', items.map(({ updated }) => updated).reduce(later, ''));

  // Landing pages for what people search for: retiring sets, UK deals and new releases.
  const { asOf: today } = offerDetails;
  const retiring = datedRetirementLists(bricksetRetiring, today).retiringSoon.flatMap((row) => {
    const item = itemsBySet.get(row.set);
    return item ? [{ ...item, exitDate: row.exitDate, cardProps: {
      retirementNote: `Retiring: ${monthYear.format(new Date(row.exitDate))} (Brickset)`,
      noLongerSoldByLegoUk: Boolean(row.ukLastAvailable && row.ukLastAvailable < today),
    } }] : [];
  });
  const exitYears = [...new Set(retiring.map(({ exitDate }) => exitDate.slice(0, 4)))].join(' and ');
  const retiringTotal = Math.max(1, Math.ceil(retiring.length / pageSize));
  for (let page = 1; page <= retiringTotal; page++) {
    const path = '/retiring-soon/';
    const route = categoryPagePath(path, page);
    const suffix = page === 1 ? '' : ` – Page ${page}`;
    const crumbs = [['Home', '/'], ['Retiring soon', path]];
    if (page > 1) crumbs.push(['Page ' + page, route]);
    const pageItems = retiring.slice((page - 1) * pageSize, page * pageSize);
    saveItems(route, pageItems, layout({
      title: `LEGO sets retiring soon${exitYears && page === 1 ? ' in ' + exitYears : suffix}`,
      description: `${retiring.length} LEGO sets expected to retire${exitYears ? ' in ' + exitYears : ' soon'}, soonest first${page === 1 ? '' : `, page ${page} of ${retiringTotal}`}. Compare UK, Hong Kong and Taiwan prices before they go.`,
      path: route, crumbs, css,
      body: `<div class="static-category-intro"><h1>LEGO sets retiring soon${suffix}</h1>
${page === 1 ? `<p>These sets are expected to leave LEGO’s range soon, with the earliest first. Dates are Brickset’s estimates as of ${checkedTime(bricksetRetiring.fetchedAt)}, and LEGO may change them.</p>
<p>${link('/' + retirementTrackerHash, 'See sets that have already retired')}</p>` : ''}
<p class="static-muted">${retiring.length} ${retiring.length === 1 ? 'set' : 'sets'}</p></div>
${cards(ProductCard, pageItems, 'h2', today)}${pagination(path, page, retiringTotal)}`,
    }));
  }

  const deals = ukDeals(products, today).map((deal) => ({ ...itemsBySet.get(deal.product.set), deal, cardProps: {
    discount: discountPercent(deal),
    retirementNote: `${formatPrice(deal.amount, 'GBP')} at ${deal.seller} · LEGO’s full price ${formatPrice(deal.fullPrice, 'GBP')}`,
  } }));
  const checks = deals.map(({ deal }) => deal.checked).sort((a, b) => a.localeCompare(b));
  const dealsTotal = Math.max(1, Math.ceil(deals.length / pageSize));
  for (let page = 1; page <= dealsTotal; page++) {
    const path = '/deals/';
    const route = categoryPagePath(path, page);
    const suffix = page === 1 ? '' : ` – Page ${page}`;
    const crumbs = [['Home', '/'], ['UK deals', path]];
    if (page > 1) crumbs.push(['Page ' + page, route]);
    const pageItems = deals.slice((page - 1) * pageSize, page * pageSize);
    saveItems(route, pageItems.length ? pageItems : items, layout({
      title: page === 1 ? 'LEGO deals UK: best prices today' : `LEGO deals UK${suffix}`,
      description: `LEGO sets at least 20% below LEGO’s full UK price, biggest discount first${page === 1 ? '. Compare Argos, Smyths Toys, John Lewis, LEGO UK and more.' : `, page ${page} of ${dealsTotal}.`}`,
      path: route, crumbs, css,
      body: `<div class="static-category-intro"><h1>LEGO deals in the UK${suffix}</h1>
${page === 1 ? '<p>Sets at least 20% below LEGO’s full UK price, biggest discount first. Prices needing a store membership are left out.</p>\n<p><a href="/compare-prices/">See whether a set is cheaper in Hong Kong or Taiwan</a></p>' : ''}
${deals.length ? `<p class="static-muted">${deals.length} ${deals.length === 1 ? 'set' : 'sets'} · prices checked ${checks[0] === checks.at(-1) ? '' : checkedTime(checks[0]) + ' to '}${checkedTime(checks.at(-1))}</p>` : ''}
<p id="no-deals"${deals.length ? ' hidden' : ''}>There are no current deals to show here. ${link('/#catalogue', 'Browse all sets')}</p></div>
<div id="deal-cards">${cards(ProductCard, pageItems, 'h2', today)}</div>${pagination(path, page, dealsTotal)}
<script>(() => {
  // Hide each deal once its price check is too old, as the homepage does.
  const until = ${JSON.stringify(pageItems.map(({ deal }) => deal.until))};
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  const cards = document.querySelectorAll('#deal-cards .product-card');
  cards.forEach((card, index) => { if (until[index] < today) card.style.display = 'none'; });
  if (until.every((date) => date < today)) document.getElementById('no-deals').hidden = false;
})();</script>`,
    }));
  }

  const comparisons = marketComparisons(products, today).map((row) => ({
    ...row, ...itemsBySet.get(row.product.set), prices: row.prices, path: routesBySet.get(row.product.set).path,
  }));
  const cheapestCount = (market) => comparisons.filter(({ cheapest }) => cheapest === market).length;
  const comparisonDates = comparisons.flatMap(({ prices }) => Object.values(prices).map(({ checked }) => checked));
  const comparisonsTotal = Math.max(1, Math.ceil(comparisons.length / pageSize));
  for (let page = 1; page <= comparisonsTotal; page++) {
    const path = '/compare-prices/';
    const route = categoryPagePath(path, page);
    const suffix = page === 1 ? '' : ` – Page ${page}`;
    const crumbs = [['Home', '/'], ['UK, Hong Kong and Taiwan prices', path]];
    if (page > 1) crumbs.push(['Page ' + page, route]);
    const pageItems = comparisons.slice((page - 1) * pageSize, page * pageSize);
    const { date, rates, source } = exchangeRates;
    saveItems(route, pageItems.length ? pageItems : items, layout({
      title: `LEGO prices: UK vs Hong Kong vs Taiwan${page === 1 ? '' : ` (${page})`}`,
      description: `See where ${comparisons.length} LEGO sets are cheapest: the UK, Hong Kong or Taiwan. Shop prices compared in pounds${page === 1 ? ', biggest difference first.' : `, page ${page} of ${comparisonsTotal}.`}`,
      path: route, crumbs, css,
      body: `<div class="static-category-intro"><h1>LEGO prices: UK, Hong Kong and Taiwan${suffix}</h1>
${page === 1 && comparisons.length ? `<p>${comparisons.length} sets have a current shop price in all three markets. Taiwan is cheapest for ${cheapestCount('TW')}, the UK for ${cheapestCount('UK')} and Hong Kong for ${cheapestCount('HK')}.</p>
<p>Compared with the UK, a typical set costs ${typicalSentence(typicalDifference(comparisons, 'TW'), 'TW')} and ${typicalSentence(typicalDifference(comparisons, 'HK'), 'HK')}.</p>
<p>Prices do not include delivery, import tax or customs charges, so buying from abroad can cost more than the difference shown. Marketplace sellers and member-only shops are left out.</p>` : ''}
${comparisons.length ? `<p class="static-muted">Biggest difference first · prices checked ${checkedTime(comparisonDates.reduce((a, b) => (b < a ? b : a)))} to ${checkedTime(comparisonDates.reduce(later))}</p>` : '<p>No set has a current price in all three markets.</p>'}</div>
${pageItems.length ? comparisonTable(pageItems, formatPrice) : ''}${pagination(path, page, comparisonsTotal)}
<p class="fx-note">Compared in GBP using ${escape(source)} rates dated ${shortDate.format(new Date(date))} (1 GBP = HK$${rates.HKD} / NT$${rates.TWD}). Check stock and the final price with the shop.</p>${fxRateWarning(date, today) ? `<p class="fx-note fx-warning">${escape(fxRateWarning(date, today))}</p>` : ''}`,
    }));
  }

  const releases = homepageReleases(today).map(({ set }) => {
    const item = itemsBySet.get(set);
    return { ...item, cardProps: { release: { released: isReleased(item.product, today) } } };
  });
  const coming = releases.filter(({ cardProps }) => !cardProps.release.released);
  const released = releases.filter(({ cardProps }) => cardProps.release.released);
  const releaseYear = coming.length ? releaseDate(coming[0].product).month.slice(0, 4) : today.slice(0, 4);
  saveItems('/new-releases/', releases.length ? releases : items, layout({
    title: `New LEGO sets ${releaseYear}: release dates`,
    description: `${coming.length} upcoming LEGO sets with release dates, plus sets released in the last ${recentReleaseDays} days. Compare prices in the UK, Hong Kong and Taiwan.`,
    path: '/new-releases/', crumbs: [['Home', '/'], ['New releases', '/new-releases/']], css,
    body: `<div class="static-category-intro"><h1>New LEGO sets</h1>
<p>Announced sets with a release date, soonest first, then sets released in the last ${recentReleaseDays} days. Release dates can change.</p></div>
${[['Coming soon', coming], ['Just released', released]].filter(([, list]) => list.length).map(([heading, list]) =>
    `<section><h2>${escape(heading)} (${list.length})</h2>${cards(ProductCard, list, 'h3', today)}</section>`).join('')}`,
  }));

  save('/seasonal/', layout({
    title: 'Seasonal collections',
    description: 'Browse LEGO sets for Christmas, Lunar New Year, Valentine’s Day, Easter, Halloween and more, with recorded prices on ZoeBrick.',
    path: '/seasonal/',
    crumbs: [['Home', '/'], ['Seasonal collections', '/seasonal/']],
    css,
    body: `<h1>Seasonal collections</h1>
<p>${link(seasonalCategoryPath, 'All seasonal sets')}</p>
<ul class="seasonal-tiles">${seasonal.map(({ collection, path, items }) =>
    `<li><a class="seasonal-tile" href="${escape(path)}" data-collection="${escape(collection.id)}">
<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">${seasonalIcons[collection.id]}</svg>
<strong>${escape(collection.title)}</strong><span>${items.length} ${items.length === 1 ? 'set' : 'sets'}</span></a></li>`,
  ).join('')}</ul>`,
  }));

  for (const { collection, path, items: collectionItems } of seasonal) {
    const { title, description, window, id, accents } = collection;
    const active = window && inSeason(window, offerDetails.asOf);
    const decoration = window && accents
      ? renderToStaticMarkup(createElement(SeasonalDecoration, { id, active, accents })) : '';
    const snow = id === 'christmas' && window
      ? renderToStaticMarkup(createElement(ChristmasPageSnow, { active })) : '';
    saveItems(path, collectionItems, layout({
      title: `LEGO ${title} sets`, description, path, css,
      crumbs: [['Home', '/'], ['All seasonal sets', seasonalCategoryPath], [title, path]],
      head: window ? `<style>${seasonalGateCss([collection])}</style><script>${seasonalClockScript([collection])}</script>` : '',
      body: `${snow}<div class="static-category-intro seasonal-archive-intro">
${decoration}
<div class="seasonal-archive-copy">
<h1>${escape(title)}</h1>
<p>${escape(description)}</p><p class="static-muted">${collectionItems.length} sets</p>
</div>
</div>${cards(ProductCard, collectionItems, 'h2', offerDetails.asOf)}`,
    }));
  }

  for (const item of items) {
    const { product } = item;
    const category = categories.get(categorySlug(product.theme));
    if (!category) throw new Error('No category for set ' + product.set);
    const records = retailerPriceRows(linkedPriceObservations(item.history));
    const trends = recordedPriceGroups(trendChartForSet(records, product.set, {})?.series ?? [], isSellerPriceUrl);
    const { path, old } = routesBySet.get(product.set);
    const rich = richSetContent[product.set];
    lastModified.set(path, item.updated);
    const metadata = setMetadata(
      product,
      currentPriceRows(item.prices, offerDetails.asOf),
      exchangeRates.rates,
      historicalProductPrices(product),
    );
    save(path, setPage({
      RelatedSetCard, item, category, css, priceLabel, trends, records, offerDetails,
      path, metadata, recordedRelease, recordedFact, publicSetStatus, isSourceUrl, setName, rich,
    }));
    save(old, redirectPage(path, css), false);
  }

  const directoryThemes = [
    ...themes.slice(1).sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB')),
  ];
  // Public copy of the exact snapshot used by all rendered prices. The next
  // deployment can recover it if the FX provider is temporarily unavailable.
  writeFileSync(join(outDir, 'exchange-rates.json'), JSON.stringify(exchangeRates, null, 2) + '\n');
  copyFileSync(new URL('../public/price-history.js', import.meta.url), join(outDir, 'price-history.js'));
  copyFileSync(new URL('../public/llms.txt', import.meta.url), join(outDir, 'llms.txt'));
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
    const count = categories.get(categorySlug(theme)).items.length;
    const image = categoryImages[theme];
    const photo = image ? `<img src="${escape(image.path + assetVersion)}" width="${image.width}" height="${image.height}" alt="" loading="lazy">` : '';
    return `<li data-category-terms="${escape(categorySearchTerms(theme).join(' '))}"><a href="${escape(categoryHref(theme))}">${photo}<span>${escape(categoryLabel(theme))}</span><b>${count}</b></a></li>`;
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
<p>Your watchlist and the last shop you chose are saved in your browser only. We do not receive them.</p>
<h2>How to change your choice</h2>
<p>Use Cookie settings in the footer at any time and choose Reject to withdraw consent. You can also delete ZoeBrick’s site data in your browser settings.</p>
<p>For privacy questions, see the <a href="/contact/">Contact Us page</a>.</p>
</div>`,
  }));

  save('/about/', layout({
    title: 'About us',
    description: 'What ZoeBrick does, where its LEGO prices come from, and why the shop’s own price is always the final one.',
    path: '/about/',
    crumbs: [['Home', '/'], ['About us', '/about/']],
    css,
    body: `<div class="static-privacy">
<h1>About us</h1>
<p>ZoeBrick is an independent website for LEGO fans. We compare what the same set costs at shops in the UK, Hong Kong and Taiwan, so you can see whether a price is good before you buy.</p>
<h2>What you can do here</h2>
<ul>
<li><a href="/#catalogue">Look up a set</a> to compare shops and see how its price has changed</li>
<li><a href="/deals/">Find UK deals</a> at least 20% below LEGO’s full price</li>
<li><a href="/compare-prices/">Compare the UK, Hong Kong and Taiwan</a> in pounds</li>
<li><a href="/retiring-soon/">Check which sets are retiring soon</a></li>
</ul>
<h2>Where our prices come from</h2>
<p>We record prices from shops’ own websites, other price lists and marketplace listings. Each set page shows where a price came from and the date we checked it.</p>
<h2 id="prices">Prices can change</h2>
<p>The prices we find are a guide, not an offer to sell. Shops can change a price or run out of stock at any time, and a price in store can differ from the one online. The price the shop charges when you buy is the final price. Delivery, import tax and customs charges are not included unless we say so.</p>
<p>If you spot a wrong price, email <a href="mailto:hello@zoebrick.com">hello@zoebrick.com</a> and we will check it.</p>
<h2>How we make money</h2>
<p>Some shop links are affiliate links, so we may earn a commission when you buy. This does not change the price you pay. See our <a href="/affiliate-disclosure/">affiliate disclosure</a>.</p>
<h2>Not part of the LEGO Group</h2>
<p>ZoeBrick is not affiliated with, sponsored by or endorsed by the LEGO Group. LEGO® is a trademark of the LEGO Group.</p>
<p>Shop names and logos belong to their owners. We show them only so you can tell which shop we mean; it does not mean the shop is our partner.</p>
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
    description: 'How ZoeBrick uses Amazon UK Associates and The Entertainer Awin links and where recorded prices come from.',
    path: '/affiliate-disclosure/',
    crumbs: [['Home', '/'], ['Affiliate disclosure', '/affiliate-disclosure/']],
    css,
    body: `<div class="static-privacy">
<h1>Affiliate disclosure</h1>
<p>${amazonDisclosure}</p>
<p>ZoeBrick may earn a commission when you follow an affiliate link and make a qualifying purchase on Amazon UK. This does not change the price you pay.</p>
<p>The Entertainer links are Awin affiliate links. ZoeBrick may earn a commission from qualifying purchases through these links without changing the price you pay.</p>
<p>Most Amazon UK affiliate links open Amazon UK search results. A set page links directly to an Amazon UK product only when a verified ASIN has been recorded in the override map. Affiliate links do not guarantee a product listing or a price.</p>
<p>Data sources: Set names, themes and piece counts come from the <a href="https://rebrickable.com/downloads">Rebrickable catalogue</a> (rebrickable.com).</p>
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
    ...routes.map((route) => {
      const lastmod = lastModified.get(route);
      return `  <url><loc>${escape(absolute(route))}</loc>${lastmod ? `<lastmod>${escape(lastmod)}</lastmod>` : ''}</url>`;
    }),
    '</urlset>',
    '',
  ].join('\n'));
  console.log(`Built ${routes.length - items.length - seasonal.length - retiringTotal - dealsTotal - comparisonsTotal - 8} category pages, ${comparisonsTotal} price comparison pages, ${retiringTotal} retiring-soon pages, ${dealsTotal} deals pages, a new releases page, ${items.length} set pages, a category directory, ${seasonal.length} seasonal collections and their index, a privacy page, an about page, a contact page, an affiliate disclosure page, a 404 page and a sitemap.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write-url-map')) await writeUrlMap();
  else await buildStaticPages('dist/client', { asOf: process.env.ZOEBRICK_BUILD_DATE });
}
