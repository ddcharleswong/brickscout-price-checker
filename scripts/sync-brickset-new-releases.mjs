import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { isCalendarDay, londonCalendarDate } from '../lib/monthly-releases.mjs';

const endpoint = 'https://brickset.com/api/v3.asmx/getSets';
const snapshotFile = new URL('../data/brickset-monthly-releases.json', import.meta.url);
const priceFile = new URL('../data/prices.json', import.meta.url);
const pageSize = 500;
const maxCalls = 8;
const priceSource = 'Brickset LEGOCom.UK.retailPrice';

function isoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return null;
  const day = value.slice(0, 10);
  return isCalendarDay(day) && Number.isFinite(Date.parse(value)) ? day : null;
}

async function fetchPage(request, apiKey, year, pageNumber) {
  let response;
  let data;
  try {
    response = await request(endpoint, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
      body: new URLSearchParams({
        apiKey,
        userHash: '',
        params: JSON.stringify({ year, pageSize, pageNumber }),
      }),
    });
    if (response.ok) data = await response.json();
  } catch {
    throw new Error('Brickset request or response decoding failed');
  }
  if (!response.ok) throw new Error(`Brickset returned HTTP ${response.status}`);
  if (/api limit exceeded/i.test(data?.message)) throw new Error('Brickset API limit exceeded');
  if (data?.status !== 'success' || !Number.isInteger(data.matches) || data.matches < 0 ||
      (!Array.isArray(data.sets) && !(data.matches === 0 && data.sets == null))) {
    throw new Error('Brickset returned an invalid response');
  }
  return { matches: data.matches, sets: data.sets ?? [] };
}

function exactSetUrl(value, set) {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.origin !== 'https://brickset.com' || url.username || url.password ||
      !url.pathname.startsWith('/sets/' + set + '-1/') && url.pathname !== '/sets/' + set + '-1') return null;
  return url.origin + url.pathname;
}

function imageUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.origin === 'https://images.brickset.com' && !url.username && !url.password ? url.href : null;
}

export async function fetchMonthlyReleases({ apiKey, request = fetch, wait = delay, date = londonCalendarDate() }) {
  if (!apiKey?.trim()) throw new Error('BRICKSET_API_KEY is required');
  if (!isCalendarDay(date)) throw new Error('Expected a London date in YYYY-MM-DD format');
  const months = [date.slice(0, 7), new Date(date.slice(0, 7) + '-01')];
  months[1].setUTCMonth(months[1].getUTCMonth() + 1);
  months[1] = months[1].toISOString().slice(0, 7);
  let requestCount = 0;
  const releases = new Map();
  const skipped = { missingLaunchDate: 0, incomplete: 0, alternateVariant: 0 };

  for (const year of new Set(months.map((month) => month.slice(0, 4)))) {
    for (let page = 1; ; page++) {
      if (requestCount >= maxCalls) throw new Error('Brickset sync reached its eight-call cap');
      if (requestCount++) await wait(1500);
      const { matches, sets } = await fetchPage(request, apiKey, year, page);
      for (const row of sets) {
        if (row?.numberVariant !== 1) {
          skipped.alternateVariant++;
          continue;
        }
        const launchDate = isoDay(row.launchDate);
        if (!launchDate) {
          skipped.missingLaunchDate++;
          continue;
        }
        if (!months.includes(launchDate.slice(0, 7))) continue;
        const { number: set, name, theme, pieces, ageRange, LEGOCom, image } = row;
        const bricksetUrl = exactSetUrl(row.bricksetURL, set);
        if (typeof set !== 'string' || !/^\d+$/.test(set) || !bricksetUrl ||
            typeof name !== 'string' || !name.trim() || typeof theme !== 'string' || !theme.trim()) {
          skipped.incomplete++;
          continue;
        }
        const release = {
          set, name: name.trim(), theme: theme.trim(), launchDate, bricksetUrl,
          pieces: Number.isInteger(pieces) && pieces > 0 ? pieces : null,
          minAge: Number.isInteger(ageRange?.min) && ageRange.min > 0 ? ageRange.min : null,
          maxAge: Number.isInteger(ageRange?.max) && ageRange.max > 0 ? ageRange.max : null,
          image: imageUrl(image?.imageURL) ?? imageUrl(image?.thumbnailURL),
          ukFirstAvailable: isoDay(LEGOCom?.UK?.dateFirstAvailable),
          ukRrp: Number.isFinite(LEGOCom?.UK?.retailPrice) && LEGOCom.UK.retailPrice > 0
            ? LEGOCom.UK.retailPrice : null,
        };
        const previous = releases.get(set);
        if (previous && JSON.stringify(previous) !== JSON.stringify(release)) {
          throw new Error('Brickset returned conflicting releases for the same set');
        }
        releases.set(set, release);
      }
      const scanned = (page - 1) * pageSize + sets.length;
      if (sets.length > pageSize || (sets.length < pageSize && matches > scanned)) {
        throw new Error('Brickset returned an incomplete page');
      }
      if (sets.length < pageSize || (matches > pageSize && scanned >= matches)) break;
    }
  }

  const rows = [...releases.values()].sort((a, b) =>
    a.launchDate.localeCompare(b.launchDate) || Number(a.set) - Number(b.set));
  return { fetchedAt: date, months, requestCount, skipped, rows };
}

export function priceAppends(rows, observations, checkedDate) {
  return rows.flatMap(({ set, ukRrp, bricksetUrl, launchDate }) => {
    if (ukRrp == null || observations.some((row) =>
      row.setNumber === set && row.marketId === 'UK' && row.currency === 'GBP' &&
      row.seller === 'LEGO UK' && row.sourceType === 'official-rrp' &&
      row.amount === ukRrp && row.checkedDate === checkedDate && row.sellerUrl === bricksetUrl)) return [];
    return [{
      setNumber: set, marketId: 'UK', seller: 'LEGO UK', sellerUrl: bricksetUrl,
      amount: ukRrp, currency: 'GBP', checkedDate, source: priceSource,
      sourceType: 'official-rrp',
      ...(launchDate > checkedDate && { announcedLaunch: launchDate }),
    }];
  });
}

function safeOutput(value, apiKey) {
  const json = JSON.stringify(value, null, 2) + '\n';
  const encodedKey = new URLSearchParams({ apiKey }).toString().slice('apiKey='.length);
  if ([apiKey, encodedKey, JSON.stringify(apiKey).slice(1, -1)].some((key) => json.includes(key))) {
    throw new Error('Brickset response contained confidential data');
  }
  return json;
}

async function atomicWrite(file, content) {
  const temporary = new URL(`.${randomUUID()}.tmp`, file);
  try {
    await writeFile(temporary, content, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function sync(apiKey, dryRun) {
  const result = await fetchMonthlyReleases({ apiKey });
  safeOutput(result, apiKey);
  const lock = new URL('.brickset-monthly-releases.lock', snapshotFile);
  if (!dryRun) await writeFile(lock, '', { flag: 'wx' });
  try {
    const { loadCatalogueData } = await import('./catalogue-assets.mjs');
    const [previous, priceText, { products }] = await Promise.all([
      readFile(snapshotFile, 'utf8').then(JSON.parse),
      readFile(priceFile, 'utf8'),
      loadCatalogueData(),
    ]);
    const observations = JSON.parse(priceText);
    const appends = priceAppends(result.rows, observations, result.fetchedAt);
    const bySet = new Map(previous.releases.map((row) => [row.set, row]));
    const knownSets = new Set(products.map(({ set }) => set));
    for (const row of result.rows) bySet.set(row.set, row);
    const snapshot = {
      sourceUrl: endpoint,
      fetchedAt: result.fetchedAt,
      months: result.months,
      requestCount: result.requestCount,
      releases: [...bySet.values()].sort((a, b) => a.launchDate.localeCompare(b.launchDate) || Number(a.set) - Number(b.set)),
    };
    const snapshotJson = safeOutput(snapshot, apiKey);
    const appendJson = safeOutput(appends, apiKey);
    if (!dryRun) {
      await atomicWrite(snapshotFile, snapshotJson);
      if (appends.length) {
        const insertion = appendJson.trim().slice(1, -1);
        await atomicWrite(priceFile, priceText.trimEnd().slice(0, -1).trimEnd() +
          (observations.length ? ',' : '') + insertion + ']\n');
      }
    }
    console.log(`Brickset ${dryRun ? 'dry run' : 'sync'} on ${result.fetchedAt}: ${result.requestCount} calls, ${appends.length} new UK RRP observations.`);
    for (const month of result.months) {
      const rows = result.rows.filter(({ launchDate }) => launchDate.startsWith(month));
      console.log(`${String(month)}: ${rows.length} verified releases`);
      for (const row of rows) {
        const action = knownSets.has(row.set) ? 'Existing catalogue match' : 'New catalogue set';
        const price = row.ukRrp === null ? 'no UK RRP supplied' : `UK RRP £${row.ukRrp.toFixed(2)}`;
        console.log(`  ${action}: ${row.set} ${row.name} — ${row.launchDate} — ${row.bricksetUrl} — ${price}`);
      }
    }
    console.log(`Skipped across queried years: ${result.skipped.missingLaunchDate} without valid launch dates, ${result.skipped.alternateVariant} non-primary variants, ${result.skipped.incomplete} incomplete release records.`);
  } finally {
    if (!dryRun) await rm(lock);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    await sync(process.env.BRICKSET_API_KEY, process.argv.includes('--dry-run'));
  } catch (error) {
    const key = process.env.BRICKSET_API_KEY;
    const message = error instanceof Error ? error.message : 'Brickset sync failed';
    console.error(key && message.includes(key) ? 'Brickset sync failed' : message);
    process.exitCode = 1;
  }
}
