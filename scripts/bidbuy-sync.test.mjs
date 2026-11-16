import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const load = (code) => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(code)).toString('base64')}`);
const prices = JSON.parse(read('data/prices.json'));
const {taiwanProducts} = await load(read('app/taiwan-products.ts'));
const priceLib = await load(read('lib/price-data.ts')
  .replace("import marketData from '@/data/markets.json';", `const marketData = ${read('data/markets.json')};`)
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
  for(const [set,market,seller,amount,list] of [['11386','TW','BidBuy4U',6400,7999],['11390','TW','BidBuy4U',4320,4799],['10214','HK','HobbyDigi',2099,2900]]) {
    const row=priceLib.latestPricesForSet(set).find(r=>r.marketId===market && r.seller===seller);
    assert.equal(row.amount,amount);
    assert.equal(row.listAmount,list);
    assert.equal(row.checkedDate,'2026-11-11');
  }
  assert.equal(priceLib.latestPricesForSet('10214').find(r=>r.marketId==='HK').availability,'Backorder : 1-2 weeks');
  const fallback={...prices[0],checkedDate:''};
  assert.equal(priceLib.latestPricesForSet('10214',[fallback]).find(r=>r.marketId==='UK').checkedDate,'2026-10-08');
});

test('cards, offers and panels use dated pay-today prices in every market', async () => {
  const page = read('app/page.tsx');
  const hydrateSource = page.slice(page.indexOf('function applyDatedPrices('),page.indexOf('function productOffers('));
  const {hydrate} = await load(`type Product = any; const latestPricesForSet = (set) => ${JSON.stringify(prices)}.filter(r => r.setNumber === set); ${hydrateSource} export const hydrate = applyDatedPrices;`);
  const tw = hydrate({set:'11386',twPrice:7200});
  assert.equal(tw.twPrice,6400);
  assert.equal(tw.checked,'2026-11-16');
  const soldOut = hydrate({set:'11390',twPrice:4799});
  assert.equal(soldOut.twPrice,4320);
  assert.equal(soldOut.twListPrice,4799);
  assert.equal(soldOut.twAvailability,'Sold out');
  const hk = hydrate({set:'10214',hkPrice:2099,checked:'24 Sep 2026'});
  assert.equal(hk.hkPrice,2099);
  assert.equal(hk.hkAvailability,'Backorder : 1-2 weeks');
  assert.equal(hk.checked,'2026-11-11');
  assert(page.includes('.map(applyDatedPrices)'));
  const offerSource = page.slice(page.indexOf('function productOffers('),page.indexOf('function ProductOfferList('));
  const adapter = read('lib/catalogue-price-observations.ts').replace("import type { PriceRecord } from './price-data';", 'type PriceRecord = any;').replace('export function', 'function');
  const {offers} = await load(`type Product = any; type PriceOffer = any; type PriceRecord = any; const latestPricesForSet = ${priceLib.latestPricesForSet.toString()}; const pricesForSet = (set) => ${JSON.stringify(prices)}.filter(r => r.setNumber === set); const markets = ${read('data/markets.json')}; ${adapter.replace('type PriceRecord = any;', '')} ${offerSource} export const offers = productOffers;`);
  for (const [set, seller, amount] of [['11386','BidBuy4U',6400],['11390','BidBuy4U',4320],['10214','HobbyDigi',2099]]) {
    assert.equal(offers({set}).find(o => o.retailer === seller).price, amount);
  }
  const brickDealOffer = offers({set:'40897'}).find(o => o.retailer === 'BrickDeal (Carousell)');
  assert.deepEqual(
    [brickDealOffer.price, brickDealOffer.checked, brickDealOffer.availability, brickDealOffer.url, brickDealOffer.condition],
    [690, '2026-11-15', 'Listing visible on seller profile at check time; current stock not independently confirmed', '', 'Brand new'],
  );
  const brickDealObservation = priceLib.latestPricesForSet('40897').find(r => r.seller === 'BrickDeal (Carousell)');
  assert.equal(brickDealObservation.source.endsWith('-1470117954/'), true);
  assert.equal(brickDealObservation.sellerUrl, '');
  const brickDealHistory = priceLib.historyForSet('40897');
  assert.equal(brickDealHistory[0].observations.get('HK').seller, 'BrickDeal (Carousell)');
  assert.equal(brickDealHistory[0].observations.get('HK').amount, 690);
  const regional = offers({set:'21067'}).filter(o => o.retailer.includes('Store'));
  assert.deepEqual(regional.map(o => [o.retailer, o.price, o.checked, o.availability]), [
    ['LEGO Certified Store HK (Kidsland)',2184,'2026-11-14','Sold out on the exact product page'],
    ['LEGO Authorized Store Taiwan (LCSTW)',7999,'2026-11-14','Sold out on the exact product page'],
  ]);
  const fallback = offers({set:'not-in-history', hkPrice:100, hkListPrice:200, hkSource:'https://example.com', twPrice:300, twListPrice:400, twSource:'https://example.com'});
  assert.equal(fallback.find(o=>o.country==='HK').price,100);
  assert.equal(fallback.find(o=>o.country==='TW').price,300);
  const panel = read('components/market-price-panel.tsx');
  assert(panel.includes('formatPrice(row.amount, row.currency)'));
  assert(!/listAmount\s*\?\?/.test(page + panel));
});
