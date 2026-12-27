import assert from 'node:assert/strict';
import { test } from 'node:test';
import observations from '../data/prices.json' with { type: 'json' };
import { loadCatalogueData } from './catalogue-assets.mjs';
const { currentPriceRows, isCurrentOffer } = await loadCatalogueData('lib/display-date.ts');
import { legoUkOfficialPrices } from '../app/lego-uk-official-prices.ts';

test('LEGO UK official-store sales have an expiry and offer windows are valid', () => {
  for (const { setNumber, marketId, seller, sourceType, amount, listAmount, checkedDate, offerEnds } of observations) {
    const context = `${setNumber} · ${seller} · ${checkedDate}`;
    if (marketId === 'UK' && seller === 'LEGO UK' && sourceType === 'official-store' && listAmount > amount) {
      assert.ok(offerEnds, `Missing offerEnds for ${context}`);
    }
    if (offerEnds !== undefined) {
      assert.match(offerEnds, /^\d{4}-\d{2}-\d{2}$/, context);
      assert.ok(offerEnds >= checkedDate, `offerEnds precedes checkedDate for ${context}`);
    }
  }
});

test('40875 switches to official RRP after the last London sale day', () => {
  const sale = observations.find(({ setNumber, seller, marketId, offerEnds }) =>
    setNumber === '40875' && seller === 'LEGO UK' && marketId === 'UK' && offerEnds);
  const rows = [sale, { checkedDate: '2026-11-27', amount: legoUkOfficialPrices['40875'].rrp }];
  const amountsOn = (date) => currentPriceRows(rows, date).map(({ amount }) => amount);
  assert.deepEqual(amountsOn('2026-11-27'), [54.99]);
  assert.deepEqual(amountsOn('2026-11-30'), [43.99, 54.99]);
  assert.deepEqual(amountsOn('2026-12-01'), [54.99]);
  assert.deepEqual(amountsOn('2026-12-02'), [54.99]);
});

test('sales with no end date drop on day 31 and dated windows take precedence', () => {
  const sale = observations.find(({ seller, checkedDate, amount, listAmount }) =>
    seller === 'BidBuy4U' && checkedDate === '2026-11-11' && listAmount > amount);
  assert.ok(sale);
  const dated = { ...sale, offerEnds: '2026-12-21' };
  const regular = { ...sale, listAmount: sale.amount };
  assert.deepEqual(currentPriceRows([sale, dated, regular], '2026-12-11'), [sale, dated, regular]);
  assert.deepEqual(currentPriceRows([sale, dated, regular], '2026-12-12'), []);
  assert.deepEqual(currentPriceRows([sale, dated, regular], '2026-12-21'), []);
  assert.deepEqual(currentPriceRows([sale, dated, regular], '2026-12-22'), []);
  assert.ok(isCurrentOffer(dated, '2026-12-21'));
  const shorter = { ...sale, offerEnds: '2026-11-30' };
  assert.deepEqual(currentPriceRows([shorter, sale], '2026-12-01'), [sale]);
});
