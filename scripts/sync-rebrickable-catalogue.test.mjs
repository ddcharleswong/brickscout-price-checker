import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { loadDailyDumps, londonDate, parseCsv, syncCatalogue } from './sync-rebrickable-catalogue.mjs';

const setsFields = ['set_num', 'name', 'year', 'theme_id', 'num_parts'];
const themeFields = ['id', 'name', 'parent_id'];
const setsCsv = [
  'set_num,name,year,theme_id,num_parts,img_url',
  '100-2,Other variant,2021,1,70,unused',
  '100-1,"The ""first"", model",2022,2,88,https://example.test/ignored.jpg',
  '101-1,Other model,2024,3,99,unused',
  '1020-1,Different set number,2020,1,90,unused',
  '103,Exact unsuffixed set,2023,2,0,unused',
  '104-2,Only an alternate variant,2022,1,82,unused',
].join('\r\n');
const themesCsv = 'id,name,parent_id\n1,City,\n2,Example subtheme,1\n3,Unmapped,\n';

test('uses one request per official CSV per London day and reuses the parsed local files', async (t) => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'zoebrick-cache-'));
  t.after(() => rm(cacheDir, { recursive: true, force: true }));
  const requested = [];
  const fetchCsv = async (url, options) => {
    requested.push(url);
    assert.match(options.headers['User-Agent'], /ZoeBrick/);
    return new Response(gzipSync(url.endsWith('sets.csv.gz') ? setsCsv : themesCsv));
  };
  const date = londonDate(new Date('2026-07-10T23:30:00Z'));
  assert.equal(date, '2026-07-11');
  const first = await loadDailyDumps({ cacheDir, date, fetchCsv });
  assert.deepEqual(await loadDailyDumps({ cacheDir, date, fetchCsv }), first);
  assert.equal(first.downloaded, date);
  assert.equal(first.sets[1].name, 'The "first", model');
  assert.ok(!Object.hasOwn(first.sets[1], 'img_url'));
  const urls = ['sets.csv.gz', 'themes.csv.gz'].map((name) => 'https://cdn.rebrickable.com/media/downloads/' + name);
  assert.deepEqual(requested, urls);
  await loadDailyDumps({ cacheDir, date: '2026-07-12', fetchCsv });
  assert.deepEqual(requested, [...urls, ...urls]);
});

test('a failed request is counted against the daily limit', async (t) => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'zoebrick-cache-'));
  t.after(() => rm(cacheDir, { recursive: true, force: true }));
  let calls = 0;
  const fetchCsv = async () => {
    calls++;
    throw new Error('offline');
  };
  const options = { cacheDir, date: '2026-11-24', fetchCsv };
  await assert.rejects(loadDailyDumps(options), /offline/);
  await assert.rejects(loadDailyDumps(options), /already attempted/);
  assert.equal(calls, 1);
});

test('enriches only exact tracked sets, prefers -1 and official names, and reports exceptions', async () => {
  const products = [
    { set: '100', name: 'Old name', theme: 'City', release: 'Unverified', pieces: null },
    { set: '101', name: 'Old second name', theme: 'City', release: 'Retiring soon', pieces: 100 },
    { set: '102', name: 'Unmatched', theme: 'City', release: '', pieces: null },
    { set: '103', name: 'Old third name', theme: 'City', release: '2020', pieces: null },
    { set: '104', name: 'Unmatched variant', theme: 'City', release: 'Retiring 2026', pieces: null },
  ];
  const { categoryKey, canonicalCategoryLabel } = await loadCatalogueData('app/catalogue-categories.ts');
  const { catalogue, report } = syncCatalogue({
    products, tracked: products, categoryKey, canonicalCategoryLabel, existing: { overrides: [] },
    listings: { 100: { name: 'Official English name' } },
    sets: parseCsv(setsCsv, setsFields),
    themes: parseCsv(themesCsv, themeFields),
    downloaded: '2026-11-24',
  });
  assert.deepEqual(catalogue.overrides.map(({ set }) => set), ['100', '101', '103']);
  const [first, second, third] = catalogue.overrides;
  assert.equal(first.rebrickableSetNum, '100-1');
  assert.equal(first.match, 'rebrickable-1');
  assert.equal(first.name, 'Lego 100 Official English name');
  assert.equal(first.nameSource, 'lego-uk-new-store-snapshot');
  assert.equal(first.themeMapReason, 'existing-category:City');
  assert.equal(first.year, '2022');
  assert.equal(first.pieces, 88);
  assert.equal(second.name, 'Lego 101 Other model');
  assert.equal(second.theme, 'City');
  assert.match(second.flag, /Unmapped/);
  assert.equal(second.year, undefined);
  assert.equal(second.pieces, undefined);
  assert.equal(third.match, 'rebrickable-exact');
  assert.equal(third.year, undefined);
  assert.equal(third.pieces, undefined);
  assert.deepEqual(report.unmatched, ['102', '104']);
  assert.deepEqual(report.pieces, [['101', 100, 99]]);
  assert.deepEqual(report.years, [['103', '2020', '2023']]);
  assert.equal(report.matched, 3);
  assert.deepEqual(report.fills, { name: 3, theme: 0, year: 1, pieces: 1 });
  assert.doesNotMatch(JSON.stringify(catalogue), /ignored\.jpg|img_url/);
});

test('selects box metadata across runs and prefers an exact current name over a default variant', async () => {
  const tracked = [
    { set: '200', name: 'Lego 200 Series 28 - Random Box', theme: 'Collectible Minifigures', pieces: 0 },
    { set: '201', name: 'Lego 201 Mighty Machines Series 1 - Random Box', theme: 'Technic', pieces: 0 },
    { set: '202', name: 'Lego 202 Matching Alternate', theme: 'DUPLO', pieces: 0 },
    { set: '203', name: 'Lego 203 Play House', theme: "Gabby's Dollhouse", pieces: 12 },
  ];
  const products = tracked.map((product) => product.set === '201'
    ? { ...product, name: 'Lego 201 Mighty Machines', release: '2025', pieces: 39 }
    : product);
  const sets = parseCsv([
    'set_num,name,year,theme_id,num_parts',
    '200-1,First Figure,2026,1,9',
    '200-0,Series 28 - Random Box,2026,1,0',
    '201-1,Road Roller,2026,2,39',
    '201-0,Mighty Machines Series 1 - Random Box,2026,2,0',
    '202-1,First Variant,2025,3,4',
    '202-2,Matching Alternate\u200B\u2060,2026,3,8',
    '203-1,Play\u200B House,2026,4,0',
  ].join('\n'), setsFields);
  const themes = parseCsv(
    "id,name,parent_id\n1,Collectible Minifigures,\n2,Technic,\n3,Duplo,\n4,Gabby’s Dollhouse,",
    themeFields,
  );
  const { categoryKey, canonicalCategoryLabel } = await loadCatalogueData('app/catalogue-categories.ts');
  const { catalogue, report } = syncCatalogue({
    products, tracked, categoryKey, canonicalCategoryLabel,
    existing: { overrides: [{ set: '201', rebrickableSetNum: '201-1', year: '2025', pieces: 39 }] },
    listings: { 201: { name: 'Mighty Machines' } },
    sets, themes, downloaded: '2026-11-24',
  });
  const bySet = new Map(catalogue.overrides.map((row) => [row.set, row]));
  const [figures, machines, alternate, house] = ['200', '201', '202', '203'].map((set) => bySet.get(set));
  assert.equal(figures.rebrickableSetNum, '200-0');
  assert.equal(figures.name, 'Lego 200 Series 28 - Random Box');
  assert.equal(figures.pieces, undefined);
  assert.equal(machines.rebrickableSetNum, '201-0');
  assert.equal(machines.name, 'Lego 201 Mighty Machines');
  assert.equal(machines.pieces, undefined);
  assert.equal(machines.year, '2026');
  assert.equal(alternate.rebrickableSetNum, '202-2');
  assert.equal(alternate.name, 'Lego 202 Matching Alternate');
  assert.equal(alternate.rebrickableName, 'Matching Alternate');
  assert.equal(alternate.pieces, 8);
  assert.equal(alternate.theme, 'DUPLO');
  assert.equal(alternate.themeChanged, false);
  assert.equal(house.name, 'Lego 203 Play House');
  assert.equal(house.theme, "Gabby's Dollhouse");
  assert.equal(house.pieces, undefined);
  assert.deepEqual(report.pieces, [['203', 12, 0]]);
  assert.equal(report.fills.pieces, 1);
  assert.equal(report.fills.theme, 0);
  assert.deepEqual(report.themes, []);
});

test('corrected daily overrides reach the assembled catalogue', async () => {
  const { products } = await loadCatalogueData();
  const bySet = new Map(products.map((product) => [product.set, product]));
  assert.equal(bySet.get('71051').name, 'Lego 71051 Series 28 - Random Box');
  assert.equal(bySet.get('71052').name, 'Lego 71052 Series 29 - Random Box');
  assert.equal(bySet.get('42233').name, 'Lego 42233 Mighty Machines');
  assert.equal(bySet.get('42233').pieces, 0);
  assert.equal(bySet.get('10371').pieces, 248);
  assert.equal(bySet.get('21375').pieces, 5363);
  assert.equal(bySet.get('67006').pieces, 1261);
  assert.doesNotMatch(bySet.get('43217').name, /\p{Cf}/u);
});
