import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setFacts, statedAge } from './sync-set-facts.mjs';

const guide = (overview) => ({ metaDescription: '', overview, buyerHighlights: [], faqs: [] });

test('set facts count minifigures by exact set number and leave unlisted sets unknown', () => {
  const product = (set, extra) => ({ set, theme: 'City', pieces: 10, age: '5+', ...extra });
  const facts = setFacts([
    product('100'), product('101'), product('102'), product('103', { theme: 'Collectible Minifigures', pieces: null }),
    product('104', { pieces: null, age: 'Not verified' }), product('10'),
    product('105', { theme: 'DUPLO' }),
  ], {
    sets: [
      { set_num: '100-1', year: '2026', num_parts: '50' }, { set_num: '101-1', year: '2025', num_parts: '20' },
      { set_num: '102-1', year: '2027', num_parts: '0' }, { set_num: '103-1', year: '2026', num_parts: '7' },
      { set_num: '104-1', year: '2024', num_parts: '88' }, { set_num: '105-1', year: '2025', num_parts: '19' },
    ],
    inventories: [
      { id: '2', version: '2', set_num: '100-1' }, { id: '1', version: '1', set_num: '100-1' },
      { id: '3', version: '1', set_num: '103-1' },
    ],
    inventory_minifigs: [
      { inventory_id: '1', quantity: '2' }, { inventory_id: '1', quantity: '1' },
      { inventory_id: '2', quantity: '9' }, { inventory_id: '3', quantity: '1' },
    ],
  }, { 104: guide('Suggested for ages 7+.') });
  assert.deepEqual(facts, {
    100: { year: 2026, minifigs: 3 }, 101: { year: 2025, minifigs: 0 }, 102: { year: 2027 },
    103: { year: 2026, minifigs: 1 }, 104: { year: 2024, minifigs: 0, pieces: 88, age: '7+' },
    105: { year: 2025 },
  });
});

test('ages come only from one clear statement', () => {
  assert.equal(statedAge(guide('Recommended for ages 12 and up.')), '12+');
  assert.equal(statedAge(guide('For ages 7+ or ages 9+.')), undefined);
  assert.equal(statedAge(guide('A 65 cm model.')), undefined);
  assert.equal(statedAge(undefined), undefined);
});
