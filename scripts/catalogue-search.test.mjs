import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogueQueryMatcher } from '../lib/catalogue-search.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';

const { fullCatalogue } = await loadCatalogueData('app/catalogue-bootstrap.ts');
const { products } = fullCatalogue();
const matchingSets = (query) => products.filter(catalogueQueryMatcher(query)).map(({ set }) => set).sort();

test('catalogue search matches Poké Ball with or without accents and spaces', () => {
  for (const query of ['Pokeball', 'Poke Ball', 'Poké Ball', 'poké ball', 'POKEBALL', '  Pokeball  ']) {
    assert.deepEqual(matchingSets(query), ['72152', '72154'], query);
  }
});

test('catalogue search preserves set-number, name and theme matches', () => {
  assert.deepEqual(matchingSets('72152'), ['72152']);
  assert.ok(matchingSets('Iconic Trainer Moments').includes('72154'));
  assert.ok(matchingSets('star wars').includes(products.find(({ theme }) => theme === 'Star Wars').set));
  assert.deepEqual(matchingSets('Poke Train'), []);
  for (const query of ['31213', 'Mona Lisa', 'mona lisa', 'LEGO Mona Lisa', 'lego 31213', 'Lego 31213 Mona Lisa']) {
    assert.deepEqual(matchingSets(query), ['31213'], query);
  }
  assert.equal(catalogueQueryMatcher('   ')(products[0]), true);
  assert.deepEqual(matchingSets('!!!'), []);
});
