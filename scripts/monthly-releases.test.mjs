import assert from 'node:assert/strict';
import { test } from 'node:test';
import { londonCalendarDate, recordedRelease, upcomingReleaseGroups } from '../lib/monthly-releases.mjs';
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

test('December releases sort by day and set number and retain January for rollover', () => {
  const products = [
    { set: '8', release: 'December 2026', month: '' },
    { set: '10', release: '2 Dec 2026', month: '' },
    { set: '9', release: 'Ships by 2 Dec 2026', month: '' },
    { set: '11', release: '1 Dec 2026', month: '' },
    { set: '12', release: '1 January 2027', month: '' },
  ];
  const december = upcomingReleaseGroups(products, '2026-12');
  assert.deepEqual(december.map(({ heading }) => heading), ['December 2026', 'January 2027']);
  assert.deepEqual(december[0].products.map(({ set }) => set), ['11', '9', '10', '8']);
  assert.deepEqual(upcomingReleaseGroups(products, '2027-01'), december.slice(1));
});

test('the bundled catalogue selects November, December and January on the London calendar', async () => {
  const { catalogueBootstrap } = await loadCatalogueData('app/catalogue-bootstrap.ts');
  const november = catalogueBootstrap('2026-11-30').newReleaseMonths;
  assert.equal(november[0].heading, 'November 2026');
  for (const set of ['11390', '21065', '43267', '76338', '76343', '21375']) {
    assert.ok(november[0].products.some((product) => product.set === set), set);
  }
  const december = catalogueBootstrap('2026-12-01').newReleaseMonths;
  assert.deepEqual(december, catalogueBootstrap('2026-12-02').newReleaseMonths);
  assert.equal(december[0].heading, 'December 2026');
  assert.deepEqual(december[0].products.map(({ set }) => set), ['40903', '6695501', '40904', '50028']);
  assert.deepEqual(november.slice(1), december);
  const january = catalogueBootstrap('2027-01-01').newReleaseMonths;
  assert.equal(january[0].heading, 'January 2027');
  const januarySets = january[0].products.map(({ set }) => set);
  assert.equal(januarySets.length, 128);
  const bricksetJanuary = bricksetMonthly.releases.filter(({ launchDate }) => launchDate.startsWith('2027-01-'));
  assert.equal(bricksetJanuary.length, 125);
  for (const { set } of bricksetJanuary) assert.ok(januarySets.includes(set), set);
  for (const announced of ['71054', '11227', '42728']) {
    assert.ok(januarySets.includes(announced), announced);
    assert.ok(!bricksetJanuary.some(({ set }) => set === announced), announced);
  }
  assert.ok(december.every(({ products }) => products.every(({ status }) => status !== 'Unconfirmed')));
  assert.ok(!december.some(({ products }) => products.some(({ set }) => set === '72365')));
  const march = catalogueBootstrap('2027-03-01').newReleaseMonths;
  assert.deepEqual(march.find(({ month }) => month === '2027-03').products
    .filter(({ set }) => set === '67021').map(({ status }) => status), ['Announced']);
  assert.deepEqual(december.filter(({ month }) => month >= '2027-01'), january);
});
