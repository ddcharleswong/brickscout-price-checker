import { randomUUID } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { loadCatalogueData } from './catalogue-assets.mjs';

const sourceUrl = 'https://brickset.com/';
const endpoint = sourceUrl + 'api/v3.asmx/getSets';
const chunkSize = 250;
const maxCalls = 15;

function nextYear(date) {
  const [year, month, day] = date.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
  return [year + 1, month, Math.min(day, lastDay)]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

function isoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return null;
  const day = value.slice(0, 10);
  const parsed = new Date(day);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(day) ? day : null;
}

async function fetchSets(fetchSetsRequest, apiKey, numbers) {
  let response;
  let result;
  try {
    response = await fetchSetsRequest(endpoint, {
      method: 'POST',
      body: new URLSearchParams({
        apiKey,
        userHash: '',
        params: JSON.stringify({ setNumber: numbers.join(','), pageSize: 500 }),
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (response.ok) result = await response.json();
  } catch {
    throw new Error('Brickset request or response decoding failed');
  }
  if (!response.ok) throw new Error('Brickset returned an HTTP error');
  if (typeof result?.message === 'string' && /api limit exceeded/i.test(result.message)) {
    throw new Error('Brickset API limit exceeded');
  }
  if (result?.status !== 'success' || !Array.isArray(result.sets) || result.matches > result.sets.length) {
    throw new Error('Brickset returned an error or incomplete response');
  }
  return result.sets;
}

async function writeSnapshot(output, json) {
  const temporary = new URL(`retiring-soon-${randomUUID()}.tmp`, output);
  try {
    await writeFile(temporary, json, { flag: 'wx' });
    await rename(temporary, output);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function syncBricksetRetiring({
  apiKey = process.env.BRICKSET_API_KEY,
  setNumbers,
  fetchSetsRequest,
  wait = delay,
  now = new Date(),
  dryRun = false,
  output = new URL('../data/retiring-soon.json', import.meta.url),
} = {}) {
  setNumbers ??= (await loadCatalogueData()).products.map(({ set }) => set);
  const numbers = [...new Set(setNumbers.filter((set) => typeof set === 'string' && /^\d+$/.test(set)))].sort();
  const plannedCalls = Math.ceil(numbers.length / chunkSize);
  if (plannedCalls > maxCalls) throw new Error('Brickset sync would exceed the 15-call cap');
  const windowFrom = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now);
  const windowTo = nextYear(windowFrom);
  if (dryRun && !fetchSetsRequest) return { plannedCalls, windowFrom, windowTo };
  if (!apiKey?.trim()) throw new Error('BRICKSET_API_KEY is required');

  let requestCount = 0;
  const leftUkEarly = new Set();
  const sets = new Map();
  for (let offset = 0; offset < numbers.length; offset += chunkSize) {
    if (requestCount) await wait(1500);
    const batch = numbers.slice(offset, offset + chunkSize);
    const requested = new Set(batch);
    requestCount++;
    for (const row of await fetchSets(fetchSetsRequest ?? fetch, apiKey, batch.map((set) => set + '-1'))) {
      const set = row?.number;
      if (!requested.has(set) || (row.numberVariant != null && row.numberVariant !== 1)) continue;
      const exitDate = isoDay(row.exitDate);
      if (!exitDate || exitDate > windowTo) continue;
      const ukDate = row.LEGOCom?.UK?.dateLastAvailable;
      const ukLastAvailable = isoDay(ukDate);
      if (exitDate >= windowFrom && ukDate != null) {
        if (!ukLastAvailable) continue;
        if (ukLastAvailable < windowFrom) {
          leftUkEarly.add(set);
          continue;
        }
      }
      const { name, theme, bricksetURL: bricksetUrl } = row;
      if (![name, theme, bricksetUrl].every((field) => typeof field === 'string' && field.trim())) continue;
      if (!bricksetUrl.startsWith('https://brickset.com/')) continue;
      sets.set(set, { set, name, theme, exitDate, ukLastAvailable, bricksetUrl });
    }
  }

  const retiringSoon = [];
  const alreadyRetired = [];
  for (const row of sets.values()) {
    if (leftUkEarly.has(row.set)) continue;
    if (row.exitDate >= windowFrom) retiringSoon.push(row);
    else alreadyRetired.push(row);
  }
  retiringSoon.sort((a, b) => a.exitDate.localeCompare(b.exitDate) || Number(a.set) - Number(b.set));
  alreadyRetired.sort((a, b) => b.exitDate.localeCompare(a.exitDate) || Number(a.set) - Number(b.set));

  const snapshot = {
    source: 'Brickset',
    sourceUrl,
    fetchedAt: windowFrom,
    windowFrom,
    windowTo,
    requestCount,
    retiringSoonCount: retiringSoon.length,
    alreadyRetiredCount: alreadyRetired.length,
    excludedLeftUkEarly: leftUkEarly.size,
    retiringSoon,
    alreadyRetired,
  };
  const json = JSON.stringify(snapshot, null, 2) + '\n';
  const encodedKey = new URLSearchParams({ apiKey }).toString().slice('apiKey='.length);
  const escapedKey = JSON.stringify(apiKey).slice(1, -1);
  if ([apiKey, encodedKey, escapedKey].some((key) => json.includes(key))) {
    throw new Error('Brickset response contained confidential data');
  }
  if (!dryRun) await writeSnapshot(output, json);
  return snapshot;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const dryRun = process.argv.includes('--dry-run');
  try {
    const result = await syncBricksetRetiring({ dryRun });
    console.log(dryRun
      ? `Brickset dry run: ${result.plannedCalls} planned calls for ${result.windowFrom} to ${result.windowTo}.`
      : `Brickset sync saved ${result.retiringSoonCount} upcoming and ${result.alreadyRetiredCount} past exit dates from ${result.requestCount} calls.`);
  } catch (error) {
    const key = process.env.BRICKSET_API_KEY;
    const message = error instanceof Error ? error.message : 'Brickset sync failed';
    console.error(key && message.includes(key) ? 'Brickset sync failed' : message);
    process.exitCode = 1;
  }
}
