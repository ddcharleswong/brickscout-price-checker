import { open, readFile, unlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { hermesRetailerHomepages, hermesSourceType, hiddenSellers } from '../lib/hermes-prices.mjs';
import { observationDate, verifiedObservationDate } from '../lib/observation-date.mjs';
import { appendObservations, httpsSellerUrl, replacePriceFile } from './recrawl-prices.mjs';
import { londonDate, parseCsv } from './sync-rebrickable-catalogue.mjs';

const pricesFile = new URL('../data/prices.json', import.meta.url);
const importLock = new URL('hermes-price-import.lock', pricesFile);
const columns = ['set_number', 'store', 'price', 'currency', 'in_stock', 'source_url', 'checked_at'];
const aliases = new Map([
  ...[...hermesRetailerHomepages.keys()].filter((seller) => !hiddenSellers.has(seller))
    .map((seller) => [seller.toLowerCase(), seller]),
  ['smyths', 'Smyths Toys'],
  ['lego', 'LEGO UK'],
]);
const domain = (url) => url.hostname.replace(/^www\./, '');
const keyFor = (setNumber, seller) => JSON.stringify([setNumber, seller]);
const timestamp = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

const legoCsvProductUrl = /^https:\/\/www\.lego\.com\/en-gb\/product\/[a-z0-9-]+-(\d+)$/;
const legoProductPath = /^\/en-gb\/product\/[a-z0-9-]+-(\d+)\/?$/i;
const legoProductUrls = /https:\/\/(?:www\.)?lego\.com\/en-gb\/product\/[a-z0-9-]+\/?(?=['"`?\s]|$)/gi;

function legoProductSet(url) {
  if (url && !url.port && domain(url) === 'lego.com') return legoProductPath.exec(url.pathname)?.[1];
}

function buildLegoProductUrls(observations, catalogueSources) {
  const products = new Map();
  const dates = new Map();
  for (const row of observations) {
    if (row.marketId !== 'UK' || row.seller !== 'LEGO UK') continue;
    const url = httpsSellerUrl(row.sellerUrl);
    const date = verifiedObservationDate(row);
    if (legoProductSet(url) !== row.setNumber || !date || date < (dates.get(row.setNumber) ?? '')) continue;
    products.set(row.setNumber, url.href);
    dates.set(row.setNumber, date);
  }
  for (const source of catalogueSources) {
    for (const [link] of source.matchAll(legoProductUrls)) {
      const set = legoProductSet(new URL(link));
      if (set && !products.has(set)) products.set(set, link);
    }
  }
  return products;
}

export function importHermesPrices(original, csv, catalogueSets, catalogueSources = []) {
  const rows = parseCsv(csv, columns, 'Hermes');
  const counts = {
    rows: 0, amazon: 0, unknownSet: 0, wrongCurrency: 0, invalidPrice: 0,
    invalidUrl: 0, invalidCheckedAt: 0, unknownStore: 0, wrongHost: 0,
    notFound: 0, noProductUrl: 0, entertainerSkipped: 0,
    legoCsvProductUrl: 0, legoFallbackProductUrl: 0,
    superseded: 0, olderChecks: 0, unchanged: 0, appended: 0,
  };
  const stores = new Map();
  function count(store, reason) {
    counts[reason]++;
    const summary = stores.get(store);
    if (reason === 'appended') summary.imported++;
    else if (reason === 'legoCsvProductUrl' || reason === 'legoFallbackProductUrl') {
      summary[reason] = (summary[reason] ?? 0) + 1;
    } else if (reason === 'rows' || reason === 'unchanged') summary[reason]++;
    else summary.skipped[reason] = (summary.skipped[reason] ?? 0) + 1;
  }
  const observations = JSON.parse(original);
  const productUrls = buildLegoProductUrls(observations, catalogueSources);
  const candidates = new Map();
  for (const row of rows) {
    const store = row.store.trim().replace(/\s+/g, ' ').toLowerCase();
    const seller = aliases.get(store);
    const storeName = seller ?? (store || '(blank)');
    if (!stores.has(storeName)) stores.set(storeName, { rows: 0, imported: 0, unchanged: 0, skipped: {} });
    count(storeName, 'rows');
    if (seller === 'The Entertainer') { count(storeName, 'entertainerSkipped'); continue; }
    if (row.price === '未查到') { count(storeName, 'notFound'); continue; }
    const setNumber = row.set_number.trim();
    const price = row.price.trim();
    const amount = Number(price);
    const sourceUrl = row.source_url.trim();
    let url = httpsSellerUrl(sourceUrl);
    const checkedAt = row.checked_at.trim();
    const time = Date.parse(checkedAt);
    if (store.includes('amazon')) { count(storeName, 'amazon'); continue; }
    if (!catalogueSets.has(setNumber)) { count(storeName, 'unknownSet'); continue; }
    if (row.currency.trim() !== 'GBP') { count(storeName, 'wrongCurrency'); continue; }
    if (!/^\d+(?:\.\d+)?$/.test(price) || !Number.isFinite(amount) || amount <= 0) {
      count(storeName, 'invalidPrice');
      continue;
    }
    if (seller !== 'LEGO UK' &&
        (!url || url.port || /[\s\\]/.test(sourceUrl) || !/^https:\/\/[^/]/i.test(sourceUrl))) {
      count(storeName, 'invalidUrl');
      continue;
    }
    if ((!observationDate(checkedAt) && !timestamp.test(checkedAt)) ||
        !observationDate(checkedAt.slice(0, 10)) || !Number.isFinite(time)) {
      count(storeName, 'invalidCheckedAt');
      continue;
    }
    if (!seller) { count(storeName, 'unknownStore'); continue; }
    if (seller === 'LEGO UK') {
      const csvProductSet = legoCsvProductUrl.exec(sourceUrl.split(/[?#]/, 1)[0])?.[1];
      if (csvProductSet === setNumber) {
        count(storeName, 'legoCsvProductUrl');
      } else {
        url = httpsSellerUrl(productUrls.get(setNumber));
        if (!url) { count(storeName, 'noProductUrl'); continue; }
        count(storeName, 'legoFallbackProductUrl');
      }
    } else if (domain(url) !== domain(new URL(hermesRetailerHomepages.get(seller)))) {
      count(storeName, 'wrongHost');
      continue;
    }
    url.search = '';
    url.hash = '';
    const key = keyFor(setNumber, seller);
    const previous = candidates.get(key);
    if (previous) count(storeName, 'superseded');
    if (previous && previous.time > time) continue;
    candidates.set(key, {
      time,
      record: {
        setNumber, marketId: 'UK', seller, sellerUrl: url.href, amount, currency: 'GBP',
        checkedDate: londonDate(new Date(time)), source: 'Hermes UK price CSV',
        sourceType: hermesSourceType,
      },
    });
  }

  const latest = new Map();
  for (const row of observations) {
    if (row.marketId !== 'UK' || row.currency !== 'GBP' || !httpsSellerUrl(row.sellerUrl)) continue;
    const seller = aliases.get(row.seller.trim().toLowerCase());
    const key = keyFor(row.setNumber, seller);
    if (!candidates.has(key)) continue;
    const checkedDate = verifiedObservationDate(row);
    if (checkedDate && checkedDate >= (latest.get(key)?.checkedDate ?? '')) {
      latest.set(key, { ...row, checkedDate });
    }
  }

  const additions = [];
  for (const [key, { record }] of candidates) {
    const prior = latest.get(key);
    const storeName = record.seller;
    if (prior && record.checkedDate < prior.checkedDate) {
      count(storeName, 'olderChecks');
    } else if (prior?.sourceType === hermesSourceType &&
        prior.amount === record.amount && prior.sellerUrl === record.sellerUrl) {
      count(storeName, 'unchanged');
    } else {
      // A new Hermes check can replace a sale or stock claim at the same price.
      additions.push(record);
      count(storeName, 'appended');
    }
  }
  return { next: appendObservations(original, additions), counts, stores: Object.fromEntries(stores) };
}

async function importFile(path, dryRun) {
  const { loadCatalogueData } = await import('./catalogue-assets.mjs');
  const [csv, original, { products }, catalogueSources] = await Promise.all([
    readFile(path, 'utf8'), readFile(pricesFile, 'utf8'), loadCatalogueData(),
    Promise.all([
      'lego-uk-official-prices', 'lego-uk-new-store-snapshot', 'lego-uk-catalogue-products', 'catalogue-data',
    ].map((name) => readFile(new URL(`../app/${name}.ts`, import.meta.url), 'utf8'))),
  ]);
  const { next, counts, stores } = importHermesPrices(original, csv, new Set(products.map(({ set }) => set)), catalogueSources);
  if (!dryRun && counts.appended) await replacePriceFile(pricesFile, original, next);
  console.log(JSON.stringify({ mode: dryRun ? 'dry-run' : 'write', ...counts, stores }, null, 2));
}

async function main([path, ...options]) {
  if (!path || path.startsWith('--') || options.length > 1 || options.some((arg) => arg !== '--dry-run')) {
    throw new Error('Usage: node scripts/import-hermes-prices.mjs <path-to-csv> [--dry-run]');
  }
  if (options.length) return importFile(path, true);
  const lock = await open(importLock, 'wx');
  try {
    await importFile(path, false);
  } finally {
    await lock.close();
    await unlink(importLock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.code ? `Hermes import failed (${error.code})` : error.message);
    process.exitCode = 1;
  });
}
