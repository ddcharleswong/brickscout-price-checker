import assert from 'node:assert/strict';
import test from 'node:test';
import { addPriceChecks, fullListDates, markEndedOffers } from '../lib/price-checks.mjs';
import { marketLowHistory } from './price-history.mjs';
import records from '../data/prices.json' with { type: 'json' };
import checks from '../data/price-checks.json' with { type: 'json' };

const seller = 'Coupang Taiwan (Yellow Brick DB)';
const row = (setNumber, amount, checkedDate, extra) => ({ setNumber, marketId: 'TW', currency: 'TWD', seller, amount, checkedDate, ...extra });

test('a price that leaves the full list ends on the first list without it', () => {
  const rows = [row('1', 500, '2026-12-20'), row('1', 400, '2026-12-24')];
  const other = [row('2', 900, '2026-12-24')];
  const listChecks = { [seller]: { 2: [900, '2026-12-26'], 3: [100, '2026-12-25'] } };
  const dates = fullListDates([...rows, ...other], listChecks);
  assert.deepEqual(dates.get(seller), ['2026-12-20', '2026-12-24', '2026-12-25', '2026-12-26']);
  assert.deepEqual(markEndedOffers(rows, dates), [rows[0], { ...rows[1], endedOn: '2026-12-25' }]);
  // A price confirmed on the latest list, or a shop without a full list, has not ended.
  const confirmed = addPriceChecks(other, '2', listChecks);
  assert.equal(markEndedOffers(confirmed, dates), confirmed);
  const shop = [row('1', 300, '2026-12-01', { seller: 'BidBuy4U' })];
  assert.equal(markEndedOffers(shop, dates), shop);
});

test('the price history moves to the next shop when a listed price ends', () => {
  const [{ steps }] = marketLowHistory([
    row('1', 900, '2026-12-20', { seller: 'BidBuy4U' }), row('1', 400, '2026-12-24', { endedOn: '2026-12-25' }),
  ], { TW: 'TWD' }, '2026-12-26', { isSoldOut: () => false, isRetired: false });
  assert.deepEqual(steps.map(({ date, amount }) => [date, amount]), [['2026-12-20', 900], ['2026-12-24', 400], ['2026-12-25', 900]]);
});

test('most listed prices are on the latest list, so a partial import cannot hide them all', () => {
  const dates = fullListDates(records, checks);
  const bySet = Map.groupBy(records, (entry) => entry.setNumber);
  for (const [shop, lists] of dates) {
    if (shop !== seller) assert.equal(lists[0], '2026-12-27', shop);
    const sets = [...bySet].filter(([, rows]) => rows.some((entry) => entry.seller === shop));
    const ended = sets.filter(([set, rows]) => markEndedOffers(addPriceChecks(rows, set, checks), dates)
      .some((entry) => entry.seller === shop && entry.endedOn));
    assert.ok(ended.length < sets.length / 2, `${shop}: ${ended.length} of ${sets.length} ended`);
  }
});
