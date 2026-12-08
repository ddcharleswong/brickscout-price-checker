import { open, readFile, unlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { hermesRetailerHomepages, hermesSourceType } from '../lib/hermes-prices.mjs';
import { observationDate, verifiedObservationDate } from '../lib/observation-date.mjs';
import { appendObservations, httpsSellerUrl, replacePriceFile } from './recrawl-prices.mjs';
import { londonDate, parseCsv } from './sync-rebrickable-catalogue.mjs';

const pricesFile = new URL('../data/prices.json', import.meta.url);
const importLock = new URL('hermes-price-import.lock', pricesFile);
const columns = ['set_number', 'store', 'price', 'currency', 'in_stock', 'source_url', 'checked_at'];
const aliases = new Map([
  ...[...hermesRetailerHomepages.keys()].map((seller) => [seller.toLowerCase(), seller]),
  ['smyths', 'Smyths Toys'],
  ['lego', 'LEGO UK'],
]);
const domain = (url) => url.hostname.replace(/^www\./, '');
const keyFor = (setNumber, seller) => JSON.stringify([setNumber, seller]);
const timestamp = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export function importHermesPrices(original, csv, catalogueSets) {
  const rows = parseCsv(csv, columns, 'Hermes');
  const counts = {
    rows: rows.length, amazon: 0, unknownSet: 0, wrongCurrency: 0, invalidPrice: 0,
    invalidUrl: 0, invalidCheckedAt: 0, unknownStore: 0, wrongHost: 0,
    superseded: 0, olderChecks: 0, unchanged: 0, appended: 0,
  };
  const candidates = new Map();
  for (const row of rows) {
    const store = row.store.trim().replace(/\s+/g, ' ').toLowerCase();
    const setNumber = row.set_number.trim();
    const price = row.price.trim();
    const amount = Number(price);
    const sourceUrl = row.source_url.trim();
    const url = httpsSellerUrl(sourceUrl);
    const checkedAt = row.checked_at.trim();
    const time = Date.parse(checkedAt);
    const seller = aliases.get(store);
    if (store.includes('amazon')) { counts.amazon++; continue; }
    if (!catalogueSets.has(setNumber)) { counts.unknownSet++; continue; }
    if (row.currency.trim() !== 'GBP') { counts.wrongCurrency++; continue; }
    if (!/^\d+(?:\.\d+)?$/.test(price) || !Number.isFinite(amount) || amount <= 0) {
      counts.invalidPrice++;
      continue;
    }
    if (!url || url.port || /[\s\\]/.test(sourceUrl) || !/^https:\/\/[^/]/i.test(sourceUrl)) {
      counts.invalidUrl++;
      continue;
    }
    if ((!observationDate(checkedAt) && !timestamp.test(checkedAt)) ||
        !observationDate(checkedAt.slice(0, 10)) || !Number.isFinite(time)) {
      counts.invalidCheckedAt++;
      continue;
    }
    if (!seller) { counts.unknownStore++; continue; }
    if (domain(url) !== domain(new URL(hermesRetailerHomepages.get(seller)))) {
      counts.wrongHost++;
      continue;
    }
    url.search = '';
    url.hash = '';
    const key = keyFor(setNumber, seller);
    const previous = candidates.get(key);
    if (previous) counts.superseded++;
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
  for (const row of JSON.parse(original)) {
    if (row.marketId !== 'UK' || row.currency !== 'GBP' || row.offerEnds || !httpsSellerUrl(row.sellerUrl)) continue;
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
    if (prior && record.checkedDate < prior.checkedDate) {
      counts.olderChecks++;
    } else if (prior?.amount === record.amount && prior.sellerUrl === record.sellerUrl) {
      counts.unchanged++;
    } else {
      additions.push(record);
    }
  }
  counts.appended = additions.length;
  return { next: appendObservations(original, additions), counts };
}

async function importFile(path, dryRun) {
  const { loadCatalogueData } = await import('./catalogue-assets.mjs');
  const [csv, original, { products }] = await Promise.all([
    readFile(path, 'utf8'), readFile(pricesFile, 'utf8'), loadCatalogueData(),
  ]);
  const { next, counts } = importHermesPrices(original, csv, new Set(products.map(({ set }) => set)));
  if (!dryRun && counts.appended) await replacePriceFile(pricesFile, original, next);
  console.log(JSON.stringify({ mode: dryRun ? 'dry-run' : 'write', ...counts }, null, 2));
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
