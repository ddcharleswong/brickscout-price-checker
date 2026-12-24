import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { inSeason, matchesSeasonalCollection, seasonalClockScript, seasonalCollections } from '../lib/seasonal.mjs';

const [christmas] = seasonalCollections;
const [{ catalogueBootstrap, fullCatalogue, collectionProducts, isSeasonallyRetired }, { matchesCategory }] = await Promise.all([
  loadCatalogueData('app/catalogue-bootstrap.ts'),
  loadCatalogueData('app/catalogue-categories.ts'),
]);
const { products } = fullCatalogue();
const isSeasonal = (product) => matchesCategory(product, 'Seasonal');
const bySet = new Map(products.map((product) => [product.set, product]));

test('Christmas follows the inclusive London window across New Year', () => {
  for (const [date, active] of [
    ['2026-11-30', false], ['2026-12-01', true], ['2026-12-25', true],
    ['2027-01-01', true], ['2027-01-06', true], ['2027-01-07', false],
    ['2027-12-01', true],
  ]) {
    assert.equal(inSeason(christmas.window, date), active, date);
    const [bootstrap] = catalogueBootstrap(date).seasonal;
    assert.equal(bootstrap.active, active, date);
    assert.equal(bootstrap.products.length, 6);
    assert.equal(bootstrap.count, 122);
  }
  assert.equal(inSeason({ start: '04-01', end: '04-05' }, '2027-04-05'), true);
  assert.equal(inSeason({ start: '04-01', end: '04-05' }, '2027-04-06'), false);
});

test('the client clock corrects a stale build and updates at London midnight', () => {
  let instant = '2026-11-30T23:59:00Z';
  let timer;
  const attributes = new Map();
  const browser = {
    Date: class extends Date { constructor() { super(instant); } },
    document: {
      documentElement: { setAttribute: (key, value) => attributes.set(key, value) },
      addEventListener() {},
    },
    window: { setInterval: (update) => { timer = update; }, addEventListener() {} },
  };
  runInNewContext(seasonalClockScript([christmas]), browser);
  assert.equal(attributes.get('data-season-christmas'), 'off');
  instant = '2026-12-01T00:00:00Z';
  timer();
  assert.equal(attributes.get('data-season-christmas'), 'on');
  instant = '2027-01-06T23:59:00Z';
  timer();
  assert.equal(attributes.get('data-season-christmas'), 'on');
  instant = '2027-01-07T00:00:00Z';
  timer();
  assert.equal(attributes.get('data-season-christmas'), 'off');
});

test('Christmas draws from Seasonal and exact-name matches across the catalogue', () => {
  const match = (product) => matchesSeasonalCollection(product, christmas, isSeasonal);
  for (const set of ['40865', '43273', '7574', '4524', '40903', '40806', ...Object.keys(christmas.allow)]) {
    assert.ok(match(bySet.get(set)), set);
  }
  for (const set of Object.keys(christmas.deny)) assert.equal(match(bySet.get(set)), false, set);
  assert.equal(match({ set: '40410-extra', name: 'Charles Dickens Tribute', theme: 'Seasonal' }), false);
  assert.equal(match({ name: 'Adventurer Winter Soldier', theme: 'Marvel' }), false);
  assert.equal(match({ name: 'Mystery build', theme: 'Icons', subtheme: 'Winter Village' }), true);
  const matched = collectionProducts(products, christmas);
  assert.equal(matched.length, 122);
  assert.equal(matched.filter(isSeasonal).length, 114);
  const calendars = products.filter(({ name }) => /\badvent calendars?\b/i.test(name));
  assert.equal(calendars.length, 82);
  assert.ok(calendars.every((calendar) => christmas.names.test(calendar.name) && match(calendar)));
  const yearOnly = matched.filter(({ release }) => /^\d{4}$/.test(release));
  for (const retired of [false, true]) {
    const years = yearOnly.filter((p) => isSeasonallyRetired(p) === retired).map(({ release }) => release);
    assert.deepEqual(years, [...years].sort((a, b) => Number(a) - Number(b)).reverse());
  }
  assert.deepEqual(matched.map(isSeasonallyRetired), matched.map(isSeasonallyRetired).sort());
  for (const set of ['5007710', '5702011900045', '5702011900076', 'COMCON015']) {
    assert.equal(bySet.has(set), false, set);
  }
});

test('each holiday lists its sets, and only Festival Calendar is in two', () => {
  const sets = Object.fromEntries(seasonalCollections.map((collection) =>
    [collection.id, collectionProducts(products, collection).map(({ set }) => set).sort((a, b) => a - b)]));
  assert.equal(sets.christmas.length, 122);
  assert.deepEqual({ ...sets, christmas: undefined }, {
    christmas: undefined,
    'lunar-new-year': ['40234', '40355', '40417', '40466', '40491', '40575', '40611', '40648', '40673', '40678', '40707',
      '40756', '40779', '40813', '40864', '40915', '40976', '50028', '80104', '80106', '80108', '80112', '80116', '80117',
      '80118', '80119', '80120', '80122', '80123'],
    valentines: ['10328', '10374', '21365', '31214', '40460', '40638', '40711', '40821', '40824', '40867', '40977'],
    easter: ['30579', '40371', '40523', '40527', '40639', '40709', '40764', '40808', '40816', '40863', '40920', '40957'],
    'dragon-boat-festival': ['40678', '80103'],
    halloween: ['21351', '40721', '40822', '40825', '40900'],
    'day-of-the-dead': ['21372', '40492', '40811'],
  });
  const all = Object.values(sets).flat();
  assert.deepEqual(all.filter((set, index) => all.indexOf(set) !== index), ['40678']);
  const unclassified = products.filter((product) => isSeasonal(product) && !all.includes(product.set)).map(({ set }) => set);
  assert.deepEqual(unclassified.sort(), ['40780', '40807', '40815', '40871']);
});
