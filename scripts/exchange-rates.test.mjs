import assert from 'node:assert/strict';
import test from 'node:test';
import { selectDailyRates, refreshExchangeRates } from './update-exchange-rates.mjs';
import { fxRateWarning } from '../lib/fx-rate-status.mjs';
import { readFileSync } from 'node:fs';

const date = '2026-12-27';
const sourceUrl = 'https://api.frankfurter.dev/v2/rates?base=GBP&quotes=HKD,TWD';
const quote = (date, quote, rate, base = 'GBP') => ({ date, base, quote, rate });
const pair = (date, hk = 10.03, tw = 42.26) => [quote(date, 'HKD', hk), quote(date, 'TWD', tw)];
const cache = (date, hk = 10.31, tw = 43.33) => ({
  base: 'GBP', date, rateDates: { HKD: date, TWD: date }, source: 'Frankfurter v2', sourceUrl,
  lastAttemptDate: date, rates: { GBP: 1, HKD: hk, TWD: tw },
});
const response = (json) => ({ ok: true, json: async () => json });
const unavailable = async () => { throw new Error('offline'); };

test('FX chooses the most recent complete date and rejects incomplete, future or invalid quotes', () => {
  const result = selectDailyRates([
    ...pair('2026-12-25'), ...pair('2026-12-26', 10.04, 42.28),
    quote('2026-12-27', 'HKD', 10.09), quote('2026-12-27', 'TWD', 0),
    ...pair('2026-12-28'), ...pair('2026-12-32'), quote('2026-12-27', 'TWD', 42.17, 'USD'),
  ], date);
  assert.deepEqual(result.rates, { GBP: 1, HKD: 10.04, TWD: 42.28 });
  assert.equal(result.date, '2026-12-26');
  assert.deepEqual(result.rateDates, { HKD: '2026-12-26', TWD: '2026-12-26' });
  assert.equal(selectDailyRates([...pair(date), quote(date, 'HKD', 5)], date), undefined);
  assert.equal(selectDailyRates([quote(date, 'TWD', 42.26)], date), undefined);
});

test('a validated same-day snapshot skips repeat API calls within one build workspace', async () => {
  const calls = [];
  const original = cache(date);
  assert.deepEqual(await refreshExchangeRates(original, date, async (url) => { calls.push(url); throw Error('unexpected'); }), original);
  assert.deepEqual(calls, []);
});

test('daily FX uses one bounded provider request and one complete shared snapshot', async () => {
  const calls = [];
  const result = await refreshExchangeRates(cache('2026-11-20'), date, async (url) => {
    calls.push(url);
    return response([...pair('2026-12-26'), ...pair(date, 10.0313, 42.268), ...pair('2026-12-28')]);
  });
  assert.equal(calls.length, 1);
  assert.match(calls[0], /from=2026-12-17&to=2026-12-27$/);
  assert.equal(result.date, date);
  assert.equal(result.lastAttemptDate, date);
  assert.deepEqual(result.rates, { GBP: 1, HKD: 10.0313, TWD: 42.268 });
});

test('weekend or provider outage recovers latest validated public snapshot on fresh host', async () => {
  const bundled = cache('2026-11-20');
  const deployed = cache('2026-12-26', 10.04, 42.28);
  const requests = [];
  const result = await refreshExchangeRates(bundled, date, async (url) => {
    requests.push(url);
    if (url === 'https://zoebrick.com/exchange-rates.json') return response(deployed);
    throw Error('timeout');
  });
  assert.equal(requests.length, 2);
  assert.equal(result.date, deployed.date);
  assert.deepEqual(result.rates, deployed.rates);
  assert.equal(result.lastAttemptDate, date);
  assert.match(result.refreshError, /timeout/);
  const weekend = await refreshExchangeRates(bundled, date, async (url) =>
    response(url.includes('zoebrick.com') ? deployed : pair('2026-12-25')));
  assert.equal(weekend.date, deployed.date);
});

test('no older or invalid deployed quote can overwrite a newer verified bundled snapshot', async () => {
  const bundled = cache('2026-12-25');
  for (const deployed of [cache('2026-12-24'), cache('2026-12-28'), { ...cache('2026-12-26'), rates: { GBP: 1, HKD: -1, TWD: 42 } }]) {
    const result = await refreshExchangeRates(bundled, date, async (url) =>
      response(url.includes('zoebrick.com') ? deployed : pair('2026-12-23')));
    assert.equal(result.date, bundled.date);
    assert.deepEqual(result.rates, bundled.rates);
  }
  const offline = await refreshExchangeRates(bundled, date, unavailable);
  assert.equal(offline.date, bundled.date);
  assert.deepEqual(offline.rates, bundled.rates);
  await assert.rejects(refreshExchangeRates({}, date, unavailable), /No valid exchange-rate snapshot/);
});

test('warning appears only after seven days, and refresh precedes build and static publication', () => {
  assert.equal(fxRateWarning('2026-12-20', date), '');
  assert.match(fxRateWarning('2026-12-19', date), /more than 7 days old/);
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.match(pkg.scripts.build, /update-exchange-rates\.mjs.*vinext build.*build-static-pages\.mjs/);
  assert.match(readFileSync('scripts/build-static-pages.mjs', 'utf8'), /writeFileSync\(join\(outDir, 'exchange-rates\.json'\), JSON\.stringify\(exchangeRates/);
});
