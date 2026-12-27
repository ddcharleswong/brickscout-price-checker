import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const moduleUrl = (code) => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(code)).toString('base64')}`;
const load = (code) => import(moduleUrl(code));
const prices = JSON.parse(read('data/prices.json'));
const {taiwanProducts} = await load(read('app/taiwan-products.ts'));
const observationDate = JSON.stringify(new URL('../lib/observation-date.mjs', import.meta.url).href);
const priceTypes = moduleUrl(read('lib/price-types.ts')
  .replace("'./hermes-prices.mjs'", JSON.stringify(new URL('../lib/hermes-prices.mjs', import.meta.url).href))
  .replace("'./observation-date.mjs'", observationDate)
  .replace("'./source-url'", JSON.stringify(moduleUrl(read('lib/source-url.ts'))))
  .replace("import marketData from '@/data/markets.json';", `const marketData = ${read('data/markets.json')};`));
const priceLib = await load(read('lib/price-data.ts')
  .replace("'./hermes-prices.mjs'", JSON.stringify(new URL('../lib/hermes-prices.mjs', import.meta.url).href))
  .replace("'./observation-date.mjs'", observationDate)
  .replaceAll("'./price-types'", JSON.stringify(priceTypes))
  .replace("'./price-checks.mjs'", JSON.stringify(new URL('../lib/price-checks.mjs', import.meta.url).href))
  .replace("import priceChecks from '@/data/price-checks.json';", 'const priceChecks = {};')
  .replace("import confirmedOfferEndings from '@/data/confirmed-offer-endings.json';", `const confirmedOfferEndings = ${read('data/confirmed-offer-endings.json')};`)
  .replace("import priceData from '@/data/prices.json';", `const priceData = ${JSON.stringify(prices)};`));
test('boxed coverage and dated selling observations', () => {
  assert.equal(taiwanProducts.length,1154);
  assert.equal(new Set(taiwanProducts.map(r=>r.set)).size,1154);
  assert(taiwanProducts.some(r=>r.set==='40902'));
  for(const row of taiwanProducts.filter(r=>r.set!=='40902' && r.price!=null)) {
    assert(prices.some(r=>r.setNumber===row.set && r.seller==='BidBuy4U' && r.checkedDate==='2026-11-11' && r.amount===row.price && r.sellerUrl===row.source));
  }
});
test('dated pay-today prices win while list observations are preserved',()=>{
  for(const [set,market,seller,amount,list] of [['11386','TW','BidBuy4U',6400,7999],['11390','TW','BidBuy4U',4320,4799]]) {
    const row=priceLib.latestPricesForSet(set).find(r=>r.marketId===market && r.seller===seller);
    assert.equal(row.amount,amount);
    assert.ok(prices.some(r => r.setNumber === set && r.seller === seller && r.amount === amount && r.listAmount === list));
    assert.equal(row.listAmount, undefined);
    const latestCheckDate = prices
      .filter((record) => record.setNumber === set && record.marketId === market && record.seller === seller)
      .map((record) => record.checkedDate)
      .sort()
      .at(-1);
    assert.equal(row.checkedDate, latestCheckDate);
  }
  const hobbyDigi = prices.filter((r) => r.setNumber === '10214' && r.seller === 'HobbyDigi' && r.checkedDate);
  const november = hobbyDigi.filter((r) => r.checkedDate === '2026-11-11');
  const kept = priceLib.latestPricesForSet('10214', november).find((r) => r.seller === 'HobbyDigi');
  assert.deepEqual([november[0].amount, november[0].listAmount, november[0].availability], [2099, 2900, 'Backorder : 1-2 weeks']);
  assert.equal(kept.checkedDate, hobbyDigi.map((r) => r.checkedDate).sort().at(-1));
  const fallback={...prices[0],checkedDate:''};
  const official = priceLib.latestPricesForSet('10214',[fallback]).find(r=>r.marketId==='UK');
  assert.equal(official.checkedDate,'2026-10-08');
  assert.equal(official.amount,219.99);
  assert.equal(official.endedOn,'2026-12-27');
});

test('BrickDeal direct listing and historical price evidence are preserved', () => {
  const row = priceLib.latestPricesForSet('40897').find((record) => record.seller === 'BrickDeal (Carousell)');
  assert.ok(row.sellerUrl.endsWith('-1470117954/'));
  assert.equal(row.amount, 670);
  assert.equal(row.source, 'Hermes HK price CSV');
  const [month] = priceLib.historyForSet('40897');
  assert.deepEqual(
    [month.observations.get('HK').seller, month.observations.get('HK').amount],
    ['BrickDeal (Carousell)', 690],
  );
});
