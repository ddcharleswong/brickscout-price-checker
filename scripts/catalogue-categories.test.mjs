import { addPriceChecks } from '../lib/price-checks.mjs';
import priceChecks from '../data/price-checks.json' with { type: 'json' };
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { matchesCategoryQuery } from '../lib/category-search.mjs';
import { loadCatalogueData } from './catalogue-assets.mjs';

const [{ catalogueBootstrap, fullCatalogue }, { categoryHref, categoryKey, categoryLabel, categorySearchTerms, matchesCategory }] =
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
    ['VIDIYO', 'Lego Vidiyo'],
  ];
  for (const [theme, ...aliases] of groups) {
    for (const alias of aliases) {
      assert.equal(categoryKey(alias), categoryKey(theme), alias);
      if (theme !== 'F1') assert.ok(matchesCategory({ theme: alias, name: '' }, theme), alias);
    }
  }
  for (const [first, second] of [
    ['Creator 3-in-1', 'Creator'], ['Games', 'Gaming'], ['Collectible Minifigures', 'Minifigures'],
    ['Iconic', 'Icons'], ['Marvel & DC', 'Marvel'], ['Marvel & DC', 'DC'],
  ]) {
    assert.notEqual(categoryKey(first), categoryKey(second));
  }
});

test('every category tile has a unique key and label, an accurate count and a matching image', () => {
  const { themes, categoryCounts, categoryImages } = catalogueBootstrap();
  const { products } = fullCatalogue();
  const keys = themes.map(categoryKey);
  const labels = themes.map(categoryLabel);

  assert.deepEqual(labels.slice(0, 4), ['All sets', 'Star Wars', 'City', 'F1']);
  assert.equal(new Set(keys).size, themes.length);
  assert.equal(new Set(labels).size, themes.length);
  for (const label of ['BrickHeadz', 'DUPLO', "Gabby's Dollhouse"]) assert.ok(labels.includes(label));
  assert.equal(categoryCounts['All themes'], products.length);
  assert.ok(categoryCounts.F1 > 0);
  assert.equal(new Set(Object.values(categoryImages).map(({ path }) => path)).size, Object.keys(categoryImages).length);

  for (const theme of themes) {
    const results = products.filter((product) => matchesCategory(product, theme));
    const sets = new Set(results.map(({ set }) => set));
    assert.equal(results.length, sets.size, theme);
    assert.equal(categoryCounts[theme], sets.size, theme);
    const image = categoryImages[theme];
    assert.ok(image, theme);
    assert.ok(sets.has(image.set), theme);
    assert.ok(existsSync('public' + image.path), theme);
  }
  for (const product of products) {
    assert.ok(keys.includes(categoryKey(product.theme)), product.theme);
  }
});

test('LEGO Art uses the Art theme, existing route and existing image', () => {
  const { themes, categoryCounts, categoryImages } = catalogueBootstrap();
  const { products } = fullCatalogue();
  assert.ok(themes.includes('Art'));
  for (const alias of ['art', 'lego art']) {
    assert.equal(categoryKey(alias), 'art');
    assert.equal(categoryLabel(alias), 'LEGO Art');
    assert.equal(categoryHref(alias), '/category/art/');
    assert.ok(matchesCategoryQuery(categorySearchTerms('Art'), alias));
    assert.deepEqual(products.filter((product) => matchesCategory(product, alias)).map(({ set }) => set).sort(),
      ['31208', '31212', '31213', '31214', '31215', '31216', '31217', '31218', '31220', '31221', '31222', '40902', '67012']);
  }
  assert.equal(categoryCounts.Art, 13);
  assert.equal(categoryImages.Art.path, '/category-images/art.webp');
  assert.equal(products.find(({ set }) => set === '31390').theme, 'Creator');
});

test('verified English names and themes reach the live catalogue', () => {
  const { products } = fullCatalogue();
  const { categoryCounts, categoryImages, themes } = catalogueBootstrap();
  const bySet = new Map(products.map((product) => [product.set, product]));

  assert.equal(products.length, 1806);
  for (const { name, theme } of products) {
    assert.doesNotMatch(name, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
    assert.notEqual(categoryKey(theme), 'f1');
  }
  assert.equal(bySet.get('10280').name, 'Lego 10280 Flower Bouquet');
  assert.equal(bySet.get('10280').theme, 'Botanicals');
  assert.equal(bySet.get('77059').name, "Lego 77059 Timmy & Tommy's Fun Day Out");

  assert.equal(categoryCounts['Other LEGO Sets'], 7);
  assert.equal(categoryCounts.VIDIYO, 3);
  assert.equal(categoryCounts.Seasonal, 154);
  assert.deepEqual(products.filter((product) => product.theme === 'VIDIYO').map(({ set }) => set).sort(),
    ['43103', '43104', '43106']);
  assert.equal(categoryImages.VIDIYO.set, '43106');
  assert.deepEqual(products.filter((product) => matchesCategory(product, 'Dragon Ball')).map(({ set }) => set).sort(), ['11390', '72365']);
  assert.equal(bySet.get('11390').theme, 'Icons');
  for (const label of ['Iconic', 'Marvel & DC', 'Minions', 'Editions Sports']) {
    assert.ok(!themes.includes(label), label);
  }
});

test('previously reviewed unmapped sets stay in Other LEGO Sets with notes and CSV entries', () => {
  const { products } = fullCatalogue();
  const reviewed = ['77015', '77037'].map((set) => products.find((product) => product.set === set));
  for (const { theme, notes } of reviewed) {
    assert.equal(theme, 'Other LEGO Sets');
    assert.match(notes, /Catalogue theme needs review:/);
  }

  const [, ...rows] = readFileSync('docs/other-sets-english-review.csv', 'utf8').trim().split(/\r?\n/);
  assert.deepEqual(rows.map((row) => row.split(',')[0]).sort(), ['77015', '77037']);
  for (const row of rows) {
    const product = reviewed.find(({ set }) => row.startsWith(set + ','));
    assert.ok(row.includes(`,${product.name},${product.theme},theme-unmapped,`));
  }
});

test('Modular Buildings search aliases match only that theme', () => {
  const { themes } = catalogueBootstrap();
  for (const query of ['street view', 'streetview', 'streetscape', 'street', '街景', 'modular', 'modulars']) {
    assert.deepEqual(themes.filter((theme) => matchesCategoryQuery(categorySearchTerms(theme), query)),
      ['Modular Buildings'], query);
  }
  assert.ok(!matchesCategoryQuery(categorySearchTerms('Modular Buildings'), '星球大戰'));
});

test('new Rebrickable Modular Buildings records join the category without fabricated prices or check dates', () => {
  const { products } = fullCatalogue();
  const added = ['10182', '10197', '10218', '10224', '10230', '10232', '10246', '10251', '10278'];
  for (const set of added) {
    const product = products.find((entry) => entry.set === set);
    assert.ok(product, set);
    assert.equal(product.theme, 'Modular Buildings');
    assert.match(product.release, /^20\d{2}$/);
    assert.ok(product.pieces > 0);
    assert.equal(product.age, '');
    assert.equal(product.rrp, null);
    assert.equal(product.price, null);
    const recorded = addPriceChecks(JSON.parse(readFileSync('data/prices.json', 'utf8'))
      .filter((row) => row.setNumber === set), set, priceChecks);
    assert.deepEqual(product.observations, recorded);
    assert.equal(product.checked, recorded.map((row) => row.checkedDate).sort().at(-1));
    assert.equal(product.officialHistory.length, 0);
  }
  assert.equal(catalogueBootstrap().categoryCounts['Modular Buildings'], 23);
});
