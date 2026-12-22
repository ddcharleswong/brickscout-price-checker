import { readFileSync, renameSync, writeFileSync } from 'node:fs';

const cachePath = new URL('../data/exchange-rates.json', import.meta.url);
const tempPath = new URL(`../data/exchange-rates.${process.pid}.tmp`, import.meta.url);
const sourceUrl = 'https://api.frankfurter.dev/v2/rates?base=GBP&quotes=HKD,TWD';
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' }).format();
const currencies = ['HKD', 'TWD'];

function save(cache) {
  writeFileSync(tempPath, JSON.stringify(cache, null, 2) + '\n');
  renameSync(tempPath, cachePath);
}

try {
  const cache = JSON.parse(readFileSync(cachePath, 'utf8'));
  if (cache.lastAttemptDate !== today && cache.date !== today) {
    // Record failed attempts too, so repeated offline builds use the same cache.
    save({ ...cache, lastAttemptDate: today });
    const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const quotes = await response.json();
    const rates = { GBP: 1 };
    const rateDates = {};
    for (const currency of currencies) {
      const quote = quotes.find((row) => row.base === 'GBP' && row.quote === currency);
      if (!quote || !Number.isFinite(quote.rate) || quote.rate <= 0 ||
          !/^\d{4}-\d{2}-\d{2}$/.test(quote.date) || quote.date > today) {
        throw new Error(`Invalid ${currency} quote`);
      }
      rates[currency] = quote.rate;
      rateDates[currency] = quote.date;
    }
    const date = Object.values(rateDates).sort((a, b) => a.localeCompare(b))[0];
    if (date < cache.date) throw new Error('Rates are older than the cache');
    save({ base: 'GBP', date, rateDates, source: 'Frankfurter v2', sourceUrl, lastAttemptDate: today, rates });
  }
} catch (error) {
  console.warn(`FX refresh unavailable. Using the bundled rate cache: ${error.message}`);
}
