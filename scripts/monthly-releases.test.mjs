import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isReleased, londonCalendarDate, newReleases, recordedRelease } from '../lib/monthly-releases.mjs';
import bricksetMonthly from '../data/brickset-monthly-releases.json' with { type: 'json' };
import { loadCatalogueData } from './catalogue-assets.mjs';

test('release dates take precedence over month labels and reject vague or invalid dates', () => {
  for (const release of ['1 Nov 2026', '04 November 2026', 'Ships by 5 Nov 2026', '2026-11-27']) {
    assert.equal(recordedRelease({ release, month: 'December 2026' }).month, '2026-11');
  }
  for (const release of ['2026', 'Current', 'Recent', 'Available now', '31 Nov 2026']) {
    assert.equal(recordedRelease({ release, month: 'Current' }), null);
  }
  assert.deepEqual(recordedRelease({ release: '2026', month: 'November 2026' }), { month: '2026-11', day: null });
  assert.deepEqual(recordedRelease({ release: 'Oct 2026' }), { month: '2026-10', day: null });
  assert.deepEqual(recordedRelease({ release: 'April 2027' }), { month: '2027-04', day: null });
});

test('London midnight rolls over even when the UTC calendar day has not changed', () => {
  assert.equal(londonCalendarDate(new Date('2027-05-31T22:59:59Z')), '2027-05-31');
  assert.equal(londonCalendarDate(new Date('2027-05-31T23:00:00Z')), '2027-06-01');
});

test('sets still to come are listed soonest first, then the last 30 days of releases', () => {
  const set = (id, release, month = '') => ({ set: id, release, month });
  const products = [
    set('later', '1 March 2027'), set('month-only', 'January 2027'), set('soon-a', '1 January 2027'), set('soon-b', '1 Jan 2027'),
    set('out-first', '2 Dec 2026'), set('out-last', '23 Dec 2026'), set('old', '23 Nov 2026'), set('edge', '24 Nov 2026'),
    set('undated', '2026'),
  ];
  const ids = (asOf) => newReleases(products, asOf).map((product) => product.set);
  assert.deepEqual(ids('2026-12-24'), ['soon-a', 'soon-b', 'month-only', 'later', 'out-last', 'out-first', 'edge']);
  assert.deepEqual(ids('2027-01-01'), ['month-only', 'later', 'soon-a', 'soon-b', 'out-last', 'out-first']);
  assert.deepEqual(ids('2027-04-01'), []);
  assert.equal(isReleased(set('x', 'January 2027'), '2027-01-31'), false);
  assert.equal(isReleased(set('x', 'January 2027'), '2027-02-01'), true);
  assert.equal(isReleased(set('x', 'December 2026'), '2027-01-01'), true);
});

test('the full release list keeps every announced set and the homepage shows its first 12', async () => {
  const { catalogueBootstrap, homepageReleases } = await loadCatalogueData('app/catalogue-bootstrap.ts');
  const releases = homepageReleases('2026-12-24');
  const preview = catalogueBootstrap('2026-12-24');
  assert.equal(preview.releaseCount, releases.length);
  assert.deepEqual(preview.releases.map(({ set }) => set), releases.slice(0, 12).map(({ set }) => set));
  const sets = releases.map(({ set }) => set);
  const bricksetJanuary = bricksetMonthly.releases.filter(({ launchDate }) => launchDate.startsWith('2027-01-'));
  assert.equal(bricksetJanuary.length, 125);
  for (const { set } of bricksetJanuary) assert.ok(sets.includes(set), set);
  for (const set of ['71054', '11227', '42728', '67021', '40903', '6695501']) assert.ok(sets.includes(set), set);
  assert.ok(!sets.includes('72365'), 'unconfirmed sets are left out');
  assert.ok(sets.indexOf('67021') > sets.indexOf('42728') && sets.indexOf('40903') > sets.indexOf('67021'));
  assert.ok(sets.indexOf('30739') > sets.indexOf('42728'), 'priced sets come first on the same date');
  assert.deepEqual(newReleases(releases, '2026-12-24'), releases);
});

test('a New Year release changes from Coming to Released on launch day', () => {
  const product = { release: '1 January 2027' };
  assert.equal(isReleased(product, '2026-12-31'), false);
  assert.equal(isReleased(product, '2027-01-01'), true);
  assert.equal(isReleased(product, '2027-01-02'), true);
});
