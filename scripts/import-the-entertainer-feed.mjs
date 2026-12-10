import { open, readFile, rename, rm, stat, unlink, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import { appendObservation, httpsSellerUrl, replacePriceFile } from './recrawl-prices.mjs';
import { isEntertainerAwinUrl } from '../lib/entertainer-awin.mjs';
import { londonDate, parseCsv } from './sync-rebrickable-catalogue.mjs';

const data = new URL('../data/', import.meta.url);
const pricesFile = new URL('prices.json', data);
const snapshotFile = new URL('the-entertainer-lego.json', data);
const importLock = new URL('the-entertainer-import.lock', data);
const seller = 'The Entertainer';
const columns = [
  'product_name', 'brand_name', 'model_number', 'mpn', 'search_price', 'currency',
  'in_stock', 'merchant_deep_link', 'aw_deep_link', 'merchant_image_url', 'large_image', 'ean',
];
const exactSetNumber = /^\d{4,6}$/;

function retailerUrl(value) {
  const url = httpsSellerUrl(value);
  return url && /^(?:www\.)?thetoyshop\.com$/.test(url.host) && !/\s/.test(value) ? url : null;
}

export function readEntertainerFeed(bytes, feedDate) {
  const csv = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes;
  const rows = parseCsv(csv.toString('utf8'), columns, 'The Entertainer', ['stock_status']);
  const counts = {
    feedRows: rows.length, legoRows: 0, setRows: 0, nonLego: 0, nonSet: 0,
    ambiguous: 0, outOfStock: 0, invalid: 0, invalidTracking: 0,
  };
  const candidates = new Map();
  for (const row of rows) {
    if (!/\blego\b/i.test(row.product_name) && !/^lego/i.test(row.brand_name)) {
      counts.nonLego++;
      continue;
    }
    counts.legoRows++;
    const numbers = [...new Set([row.model_number, row.mpn].filter((number) => exactSetNumber.test(number)))];
    if (!numbers.length) {
      counts.nonSet++;
      continue;
    }
    counts.setRows++;
    for (const number of numbers) {
      const group = candidates.get(number) ?? [];
      group.push(numbers.length === 1 ? row : null);
      candidates.set(number, group);
    }
    if (numbers.length > 1) counts.ambiguous++;
  }

  const products = [];
  const unavailable = new Set();
  for (const [setNumber, group] of candidates) {
    const [row] = group;
    if (setNumber === '51320' || group.length !== 1 || !row) {
      counts.ambiguous += group.filter(Boolean).length;
      continue;
    }
    const parsedUrl = retailerUrl(row.merchant_deep_link);
    if (/\/(?:games|gaming|lifestyle-and-homewares\/storage)\//i.test(parsedUrl?.pathname ?? '') ||
        /\b(?:download code|storage brick|party game)\b/i.test(row.product_name) ||
        /^(?:Nintendo Switch|PlayStation|Xbox)\b/i.test(row.product_name)) {
      counts.nonSet++;
      continue;
    }
    if (/^(?:0|false)$/i.test(row.in_stock.trim()) ||
        /^(?:out[\s_-]*of[\s_-]*stock|sold[\s_-]*out)$/i.test(row.stock_status?.trim() ?? '')) {
      counts.outOfStock++;
      unavailable.add(setNumber);
      continue;
    }
    if (!/^(?:1|true)$/i.test(row.in_stock.trim())) {
      counts.invalid++;
      continue;
    }
    const url = row.aw_deep_link;
    if (!isEntertainerAwinUrl(url)) {
      counts.invalidTracking++;
      continue;
    }
    const price = Number(row.search_price);
    const name = row.product_name.trim().replace(/^LEGO\s+/i, '');
    if (!parsedUrl || parsedUrl.search || parsedUrl.hash || row.currency !== 'GBP' ||
        !/^\d+(?:\.\d{1,2})?$/.test(row.search_price) || !Number.isFinite(price) || price <= 0 || !name) {
      counts.invalid++;
      continue;
    }
    products.push({
      setNumber, name, price, url,
      image: [row.merchant_image_url, row.large_image].find(retailerUrl) ?? null,
      ...(/^\d{8,14}$/.test(row.ean) && { ean: row.ean }),
      inStock: true, feedDate,
    });
  }
  products.sort((a, b) => a.setNumber.localeCompare(b.setNumber));
  return { products, counts, unavailable, present: new Set(candidates.keys()), feedDate };
}

export function appendEntertainerPrices(original, { products, unavailable, present, feedDate }, catalogueSets) {
  // Last entry for a set on a given day wins, including corrected stock states.
  const latest = new Map();
  for (const row of JSON.parse(original)) {
    if (row.marketId !== 'UK' || row.seller !== seller) continue;
    const prior = latest.get(row.setNumber);
    if (!prior || row.checkedDate >= prior.checkedDate) latest.set(row.setNumber, row);
  }

  const updates = products.map(({ setNumber, price, url }) => ({
    setNumber, amount: price, sellerUrl: url, availability: 'In stock',
  }));
  for (const prior of latest.values()) {
    const { setNumber, amount, sellerUrl } = prior;
    // A present but unverified match supplies no new stock evidence.
    if (!present.has(setNumber) || unavailable.has(setNumber)) {
      updates.push({ setNumber, amount, sellerUrl, availability: 'Out of stock' });
    }
  }

  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeZone: 'UTC',
  }).format(new Date(feedDate));
  let next = original;
  const changes = { markedOutOfStock: 0, restoredInStock: 0, unchanged: 0, appended: 0, olderChecks: 0 };
  for (const update of updates) {
    const { setNumber, amount, sellerUrl, availability } = update;
    if (!catalogueSets.has(setNumber)) continue;
    const prior = latest.get(setNumber);
    if (prior && feedDate < prior.checkedDate) {
      changes.olderChecks++;
      continue;
    }
    if (prior?.amount === amount && prior.sellerUrl === sellerUrl && prior.availability === availability) {
      changes.unchanged++;
      continue;
    }
    next = appendObservation(next, {
      setNumber, marketId: 'UK', seller, sellerUrl, amount, currency: 'GBP',
      checkedDate: feedDate, source: `${seller} Awin product feed, ${dateLabel}`,
      sourceType: 'retailer-ask', availability,
    });
    changes.appended++;
    if (availability === 'Out of stock') changes.markedOutOfStock++;
    if (availability === 'In stock' && prior?.availability === 'Out of stock') changes.restoredInStock++;
  }
  return { next, ...changes };
}

async function importFeed(path, write) {
  const [bytes, file, original] = await Promise.all([readFile(path), stat(path), readFile(pricesFile, 'utf8')]);
  const feedDate = londonDate(file.mtime);
  const feed = readEntertainerFeed(bytes, feedDate);
  const { products, counts } = feed;
  const { loadCatalogueData } = await import('./catalogue-assets.mjs');
  const { products: catalogue } = await loadCatalogueData();
  const catalogueSets = new Set(catalogue.map(({ set }) => set));
  const { next, ...changes } = appendEntertainerPrices(original, feed, catalogueSets);
  const outsideCatalogue = products.filter(({ setNumber }) => !catalogueSets.has(setNumber)).length;
  if (write) {
    if (changes.appended) await replacePriceFile(pricesFile, original, next);
    const snapshot = JSON.stringify(products, null, 2) + '\n';
    if (snapshot !== await readFile(snapshotFile, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    })) {
      const pending = new URL(`the-entertainer-lego.${randomUUID()}.tmp`, data);
      try {
        await writeFile(pending, snapshot, { flag: 'wx' });
        await rename(pending, snapshotFile);
      } finally {
        await rm(pending, { force: true });
      }
    }
  }
  console.log(JSON.stringify({ mode: write ? 'write' : 'dry-run', feedDate, ...counts,
    imported: products.length, outsideCatalogue, ...changes }, null, 2));
}

async function main([path, ...options]) {
  if (!path || path.startsWith('--') || options.length > 1 || options.some((arg) => arg !== '--write')) {
    throw new Error('Usage: node scripts/import-the-entertainer-feed.mjs <path-to-feed.csv|csv.gz> [--write]');
  }
  const write = options.includes('--write');
  if (!write) return importFeed(path, false);
  const lock = await open(importLock, 'wx');
  try {
    await importFeed(path, true);
  } finally {
    await lock.close();
    await unlink(importLock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
