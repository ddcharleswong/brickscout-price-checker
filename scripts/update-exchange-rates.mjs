import { readFile, rename, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { observationDate } from '../lib/observation-date.mjs';

const cachePath = new URL('../data/exchange-rates.json', import.meta.url);
const sourceUrl = 'https://api.frankfurter.dev/v2/rates?base=GBP&quotes=HKD,TWD';
const deployedCacheUrl = 'https://zoebrick.com/exchange-rates.json';
const currencies = ['HKD', 'TWD'];
const todayInLondon = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' }).format();

function validDate(date, asOf) {
  return typeof date === 'string' && date !== '' && observationDate(date) === date && date <= asOf;
}

function validRate(rate) {
  return Number.isFinite(rate) && rate > 0;
}

function daysBefore(date, days) {
  return new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);
}

// Ask for the recent dates together. A "latest" response can contain mismatched
// dates or a quote dated tomorrow in London. Use the latest complete GBP/HKD/TWD
// snapshot on or before the build date, including across weekends and holidays.
export function selectDailyRates(quotes, asOf) {
  if (!Array.isArray(quotes)) return undefined;
  const dates = new Map();
  for (const row of quotes) {
    if (row?.base !== 'GBP' || !currencies.includes(row.quote) ||
        !validDate(row.date, asOf) || !validRate(row.rate)) continue;
    const rates = dates.get(row.date) ?? { GBP: 1 };
    if (rates[row.quote] !== undefined && rates[row.quote] !== row.rate) {
      // Conflicting quotes for the same currency/date are ambiguous.
      rates[row.quote] = NaN;
    } else rates[row.quote] = row.rate;
    dates.set(row.date, rates);
  }
  const date = [...dates.keys()].sort((a, b) => b.localeCompare(a)).find((day) => currencies.every((currency) => validRate(dates.get(day)[currency])));
  if (!date) return undefined;
  return { base: 'GBP', date, rateDates: { HKD: date, TWD: date }, source: 'Frankfurter v2', sourceUrl, rates: dates.get(date) };
}

function validCache(cache, asOf) {
  return cache?.base === 'GBP' && cache.source === 'Frankfurter v2' &&
    cache.sourceUrl === sourceUrl && validDate(cache.date, asOf) &&
    cache.rates?.GBP === 1 && currencies.every((currency) => validRate(cache.rates[currency]) &&
      validDate(cache.rateDates?.[currency], asOf)) &&
    cache.date === currencies.map((currency) => cache.rateDates[currency]).sort((a, b) => a.localeCompare(b))[0];
}

async function fetchJson(url, fetcher) {
  const response = await fetcher(url, { signal: AbortSignal.timeout(10_000), cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function refreshExchangeRates(cache, asOf, fetcher = fetch) {
  if (!validDate(asOf, asOf)) throw new Error('Invalid London build date');
  const local = validCache(cache, asOf) ? cache : undefined;
  if (local?.date === asOf) return local;
  let selected = local;
  let sourceError;
  try {
    const url = sourceUrl + '&from=' + daysBefore(asOf, 10) + '&to=' + asOf;
    const fresh = selectDailyRates(await fetchJson(url, fetcher), asOf);
    if (!fresh) throw new Error('No complete valid daily quote');
    if (!selected || fresh.date >= selected.date) selected = fresh;
  } catch (error) {
    sourceError = error.message;
  }
  // The build's local cache is bundled from Git. On a fresh hosting checkout,
  // recover the last successfully published snapshot if the provider is down
  // or hasn't published today's rates yet. Never replace it with an older date.
  if (!selected || selected.date < asOf) {
    try {
      const deployed = await fetchJson(deployedCacheUrl, fetcher);
      if (validCache(deployed, asOf) && (!selected || deployed.date > selected.date)) selected = deployed;
    } catch {
      // First deployment, or both services are unreachable: keep bundled rates.
    }
  }
  if (!selected) throw new Error('No valid exchange-rate snapshot available');
  return {
    base: 'GBP', date: selected.date,
    rateDates: { HKD: selected.rateDates.HKD, TWD: selected.rateDates.TWD },
    source: 'Frankfurter v2', sourceUrl,
    rates: { GBP: 1, HKD: selected.rates.HKD, TWD: selected.rates.TWD },
    lastAttemptDate: asOf, ...(sourceError && { refreshError: sourceError }),
  };
}

async function main() {
  const asOf = process.env.ZOEBRICK_BUILD_DATE ?? todayInLondon();
  const cache = JSON.parse(await readFile(cachePath, 'utf8'));
  try {
    const result = await refreshExchangeRates(cache, asOf);
    // Error strings are diagnostic only; don't persist them in the public data.
    const { refreshError, ...snapshot } = result;
    if (refreshError) console.warn(`FX refresh unavailable; using validated ${snapshot.date} rates: ${refreshError}`);
    const tempPath = new URL(`../data/exchange-rates.${process.pid}.tmp`, import.meta.url);
    await writeFile(tempPath, JSON.stringify(snapshot, null, 2) + '\n');
    await rename(tempPath, cachePath);
    console.log(`GBP exchange rates for ${snapshot.date}: HKD ${snapshot.rates.HKD}, TWD ${snapshot.rates.TWD}`);
  } catch (error) {
    // Date-pinned historical builds may be earlier than the committed snapshot.
    // Normal current builds fail closed rather than publishing malformed rates.
    if (validCache(cache, asOf)) console.warn(`FX refresh unavailable. Using bundled rates: ${error.message}`);
    else throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
