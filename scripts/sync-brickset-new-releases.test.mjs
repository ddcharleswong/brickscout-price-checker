import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchMonthlyReleases, priceAppends } from './sync-brickset-new-releases.mjs';

const apiKey = 'test-only-key';
const row = (number, launchDate, extra = {}) => ({
  number, numberVariant: 1, launchDate, name: 'Fixture set', theme: 'City',
  bricksetURL: `https://brickset.com/sets/${number}-1?tracking=remove`,
  ...extra,
});
const response = (sets, matches = sets.length) => Response.json({ status: 'success', matches, sets });

test('monthly sync pages the current and next year, skips uncertain matches, and uses only the UK RRP', async () => {
  const requests = [];
  const waits = [];
  const result = await fetchMonthlyReleases({
    apiKey,
    date: '2026-12-02',
    wait: async (ms) => { waits.push(ms); },
    request: async (endpoint, options) => {
      assert.equal(endpoint, 'https://brickset.com/api/v3.asmx/getSets');
      assert.equal(options.method, 'POST');
      assert.equal(options.redirect, 'error');
      assert.equal(options.body.get('apiKey'), apiKey);
      const { year, pageNumber, pageSize } = JSON.parse(options.body.get('params'));
      assert.equal(pageSize, 500);
      requests.push([year, pageNumber]);
      if (year === '2027') return response([
        row('30007', '2027-01-01T00:00:00Z', { LEGOCom: { US: { retailPrice: 19.99 } } }),
      ]);
      if (pageNumber === 1) return response(Array.from({ length: 500 }, (_, index) =>
        row(String(10000 + index), '2026-11-23')), 505);
      return response([
        row('30001', '2026-12-15', {
          pieces: 120, ageRange: { min: 8 },
          LEGOCom: { UK: { retailPrice: 12.99, dateFirstAvailable: '2026-12-15' } },
        }),
        row('30002', '2026-12-01', { numberVariant: 2 }),
        row('30003', '2026-02-30'),
        row('30004', null),
        row('30005', '2026-12-01', { bricksetURL: 'https://brickset.com/sets/30001-1' }),
      ], 505);
    },
  });
  assert.deepEqual(requests, [['2026', 1], ['2026', 2], ['2027', 1]]);
  assert.deepEqual(waits, [1500, 1500]);
  assert.deepEqual(result.skipped, { missingLaunchDate: 2, incomplete: 1, alternateVariant: 1 });
  assert.deepEqual(result.rows.map(({ set, ukRrp }) => [set, ukRrp]), [['30001', 12.99], ['30007', null]]);
  const prices = priceAppends(result.rows, [], result.fetchedAt);
  assert.deepEqual(prices, [{
    setNumber: '30001', marketId: 'UK', seller: 'LEGO UK', sourceType: 'official-rrp',
    source: 'Brickset LEGOCom.UK.retailPrice', sellerUrl: 'https://brickset.com/sets/30001-1',
    amount: 12.99, currency: 'GBP', checkedDate: '2026-12-02', announcedLaunch: '2026-12-15',
  }]);
  assert.deepEqual(priceAppends(result.rows, prices, result.fetchedAt), []);
  assert.equal(priceAppends(result.rows, prices, '2026-12-03').length, 1);
});

test('Brickset sync stops on API limits, HTTP errors and incomplete pages', async () => {
  for (const [failedResponse, error] of [
    [Response.json({ status: 'error', message: 'API limit exceeded' }), /limit exceeded/],
    [new Response(null, { status: 403 }), /HTTP 403/],
    [response([], 25), /incomplete page/],
  ]) {
    let calls = 0;
    await assert.rejects(fetchMonthlyReleases({
      apiKey, date: '2026-12-02', request: async () => { calls++; return failedResponse; },
    }), error);
    assert.equal(calls, 1);
  }
});
