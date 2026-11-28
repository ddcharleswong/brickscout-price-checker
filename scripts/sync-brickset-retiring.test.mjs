import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { syncBricksetRetiring } from './sync-brickset-retiring.mjs';

const apiKey = 'test-only-key#%';
const now = new Date('2026-07-10T23:30:00Z');
const row = (number, exitDate, dateLastAvailable) => ({
  number, exitDate, name: 'Fixture', theme: 'City',
  LEGOCom: { UK: { dateLastAvailable } },
  bricksetURL: 'https://brickset.com/sets/' + number + '-1',
});
const success = (sets) => Response.json({ status: 'success', matches: sets.length, sets });

async function snapshotFile(t) {
  const dir = await mkdtemp(join(tmpdir(), 'zoebrick-brickset-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const output = pathToFileURL(join(dir, 'retiring-soon.json'));
  await writeFile(output, 'previous snapshot');
  return { dir, output };
}

test('splits exact catalogue sets at London today and sorts each list by exit date then set number', async (t) => {
  const { output } = await snapshotFile(t);
  const sets = [
    row('600', null, '2026-07-10'),
    { ...row('601', '2026-07-11'), numberVariant: 2 },
    row('500', '2026-12-01', '2026-07-10'),
    row('501', '2026-07-11', '2026-07-10'),
    row('401', '2027-07-12', '2026-07-10'),
    row('403', '2020-01-01'),
    row('402', '2026-07-10', '2026-07-01'),
    row('400', '2026-07-10'),
    row('300', '2027-07-11'),
    row('201', '2026-07-11', '2026-07-11T00:00:00Z'),
    row('200', '2026-07-11T00:00:00Z', null),
    row('2000', '2026-07-11'),
  ];
  let request;
  const snapshot = await syncBricksetRetiring({
    apiKey, now, output,
    setNumbers: [...sets.slice(0, -1).map(({ number }) => number), '200', '200-2', 'fig-01'],
    fetchSetsRequest: async (...args) => {
      request = args;
      return success(sets);
    },
  });
  const [url, options] = request;
  assert.equal(url, 'https://brickset.com/api/v3.asmx/getSets');
  assert.equal(options.method, 'POST');
  assert.equal(options.body.get('apiKey'), apiKey);
  assert.equal(options.body.get('userHash'), '');
  assert.deepEqual(JSON.parse(options.body.get('params')), {
    setNumber: '200-1,201-1,300-1,400-1,401-1,402-1,403-1,500-1,501-1,600-1,601-1', pageSize: 500,
  });
  assert.equal(snapshot.fetchedAt, '2026-07-11');
  assert.equal(snapshot.windowFrom, '2026-07-11');
  assert.equal(snapshot.windowTo, '2027-07-11');
  assert.equal(snapshot.requestCount, 1);
  assert.equal(snapshot.retiringSoonCount, 5);
  assert.equal(snapshot.alreadyRetiredCount, 3);
  assert.equal(snapshot.retiringSoonLeftUk, 2);
  assert.deepEqual(snapshot.retiringSoon.map(({ set }) => set), ['200', '201', '501', '500', '300']);
  assert.deepEqual(snapshot.alreadyRetired.map(({ set }) => set), ['400', '402', '403']);
  assert.deepEqual(snapshot.retiringSoon[0], {
    set: '200', name: 'Fixture', theme: 'City', exitDate: '2026-07-11',
    ukLastAvailable: null, bricksetUrl: 'https://brickset.com/sets/200-1',
  });
  assert.equal(snapshot.retiringSoon[1].ukLastAvailable, '2026-07-11');
  assert.deepEqual(snapshot.retiringSoon.filter(({ ukLastAvailable }) =>
    ukLastAvailable && ukLastAvailable < snapshot.fetchedAt).map(({ set }) => set), ['501', '500']);
  assert.equal(snapshot.alreadyRetired[1].ukLastAvailable, '2026-07-01');
  const json = await readFile(output, 'utf8');
  assert.equal(json, JSON.stringify(snapshot, null, 2) + '\n');
  assert.ok(!json.includes(apiKey));
});

test('dry run previews a leap-day window without a key and can consume a fixture without writing', async (t) => {
  const { output } = await snapshotFile(t);
  const leapDay = new Date('2028-02-29T12:00:00Z');
  assert.deepEqual(await syncBricksetRetiring({
    apiKey: '', dryRun: true, now: leapDay, setNumbers: ['100'],
  }), { plannedCalls: 1, windowFrom: '2028-02-29', windowTo: '2029-02-28' });
  const snapshot = await syncBricksetRetiring({
    apiKey, dryRun: true, now, setNumbers: ['100'], output,
    fetchSetsRequest: async () => success([row('100', '2026-07-11')]),
  });
  assert.equal(snapshot.retiringSoon.length, 1);
  assert.deepEqual(snapshot.alreadyRetired, []);
  assert.equal(await readFile(output, 'utf8'), 'previous snapshot');
});

test('stops on the first API, HTTP or network error without serializing request details', async (t) => {
  const { dir, output } = await snapshotFile(t);
  for (const [failure, message] of [
    [() => Response.json({ status: 'error', message: apiKey }), /error or incomplete response/],
    [() => Response.json({ status: 'error', message: 'API limit exceeded ' + apiKey }), /API limit exceeded/],
    [() => new Response(apiKey, { status: 503 }), /HTTP error/],
    [() => { throw new Error(apiKey); }, /request or response decoding failed/],
    [() => new Response(apiKey), /request or response decoding failed/],
  ]) {
    const calls = [];
    const waits = [];
    await assert.rejects(syncBricksetRetiring({
      apiKey, now, output, setNumbers: Array.from({ length: 501 }, (_, i) => String(1000 + i)),
      wait: async (ms) => waits.push(ms),
      fetchSetsRequest: async (_url, { body }) => {
        calls.push(JSON.parse(body.get('params')).setNumber.split(',').length);
        return calls.length === 1 ? success([row('1000', '2026-07-11')]) : failure();
      },
    }), (error) => {
      assert.match(error.message, message);
      assert.ok(!String(error.stack).includes(apiKey));
      return true;
    });
    assert.deepEqual(calls, [250, 250]);
    assert.deepEqual(waits, [1500]);
    assert.equal(await readFile(output, 'utf8'), 'previous snapshot');
    assert.deepEqual(await readdir(dir), ['retiring-soon.json']);
  }
});

test('rejects successful responses that echo the key before writing', async (t) => {
  const { output } = await snapshotFile(t);
  await assert.rejects(syncBricksetRetiring({
    apiKey, now, output, setNumbers: ['100'],
    fetchSetsRequest: async () => success([{ ...row('100', '2026-07-11'), name: apiKey }]),
  }), /confidential data/);
  assert.equal(await readFile(output, 'utf8'), 'previous snapshot');
});

test('allows 15 calls and rejects a larger sync before sending any requests', async (t) => {
  const { output } = await snapshotFile(t);
  const numbers = Array.from({ length: 3751 }, (_, i) => String(i + 1000));
  let requests = 0;
  const options = {
    apiKey, now, output, wait: async () => {},
    fetchSetsRequest: async () => { requests++; return success([]); },
  };
  await assert.rejects(syncBricksetRetiring({ ...options, setNumbers: numbers }), /15-call cap/);
  assert.equal(requests, 0);
  assert.equal(await readFile(output, 'utf8'), 'previous snapshot');
  const result = await syncBricksetRetiring({ ...options, setNumbers: numbers.slice(0, -1) });
  assert.equal(requests, 15);
  assert.equal(result.requestCount, 15);
});
