import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { loadCatalogueData } from './catalogue-assets.mjs';

const [{ catalogueBootstrap, fullCatalogue }, { categoryKey, categoryLabel, matchesCategory }] =
  await Promise.all([
    loadCatalogueData('app/catalogue-bootstrap.ts'),
    loadCatalogueData('app/catalogue-categories.ts'),
  ]);

test('category keys unify spelling, spacing, punctuation and equivalent themes', () => {
  const groups = [
    ['Star Wars', ' LEGO  Star Wars ', 'StarWars', 'Star War'],
    ['City', 'LEGO® City', 'Cities'],
    ['F1', 'Formula 1', 'Formula One', 'Speed Champions F1'],
    ['BrickHeadz', 'Brickheadz'],
    ['DUPLO', 'Duplo'],
    ["Gabby's Dollhouse", 'Gabby’s Dollhouse'],
    ['Ideas', 'LEGO Ideas and CUUSOO'],
    ['Marvel', 'Super Heroes Marvel'],
    ['DC', 'Super Heroes DC'],
    ['Sonic', 'Sonic The Hedgehog'],
    ['Speed Champions', 'Speed Champion'],
  ];
  for (const [theme, ...aliases] of groups) {
    for (const alias of aliases) {
      assert.equal(categoryKey(alias), categoryKey(theme), alias);
      if (theme !== 'F1') assert.ok(matchesCategory({ theme: alias, name: '' }, theme), alias);
    }
  }
});

test('every category tile has a unique key and label, an accurate count and a matching image', () => {
  const { themes, categoryCounts, categoryImages } = catalogueBootstrap();
  const { products } = fullCatalogue();
  const keys = themes.map(categoryKey);
  const labels = themes.map(categoryLabel);

  assert.deepEqual(labels.slice(0, 4), ['Star Wars', 'City', 'F1', 'All sets']);
  assert.equal(new Set(keys).size, themes.length);
  assert.equal(new Set(labels).size, themes.length);
  for (const label of ['BrickHeadz', 'DUPLO', "Gabby's Dollhouse"]) assert.ok(labels.includes(label));
  assert.equal(categoryCounts['All themes'], products.length);
  assert.ok(categoryCounts.F1 > 0);
  assert.equal(new Set(Object.values(categoryImages).map(({ path }) => path)).size, themes.length);

  for (const theme of themes) {
    const results = products.filter((product) => matchesCategory(product, theme));
    const sets = new Set(results.map(({ set }) => set));
    assert.equal(results.length, sets.size, theme);
    assert.equal(categoryCounts[theme], sets.size, theme);
    assert.ok(sets.has(categoryImages[theme]?.set), theme);
    assert.ok(existsSync('public' + categoryImages[theme].path), theme);
  }
  for (const product of products) {
    assert.ok(keys.includes(categoryKey(product.theme)), product.theme);
  }
});
