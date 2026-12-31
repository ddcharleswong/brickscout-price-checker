import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { addPriceChecks } from '../lib/price-checks.mjs';
import priceChecks from '../data/price-checks.json' with { type: 'json' };
import ownerPrices from '../data/amazon-uk-owner-prices.json' with { type: 'json' };
import observations from '../data/prices.json' with { type: 'json' };
import richSetContent from '../data/rich-set-content.json' with { type: 'json' };
import packageInfo from '../package.json' with { type: 'json' };

const date = process.env.ZOEBRICK_BUILD_DATE;
const timestamp = Date.parse(date);
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date) && date >= '2026-11-30' &&
  Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date,
  'Set ZOEBRICK_BUILD_DATE to the date of the completed build (2026-11-30 or later).');
const past = date >= '2026-12-01';
const shipped = (file) => readFileSync(`dist/client/${file}`, 'utf8');
const home = shipped('index.html');
const cards = (html) => [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map(([article]) => article);
const cardFor = (deck, set) => deck.find((card) => card.replaceAll('<!-- -->', '').includes(`<b>#${set}</b>`));
const featured = (card) => card.match(/class="price-benchmark"[^>]*>[\s\S]*?<strong>([^<]+)<\/strong>/)?.[1];
const detail = (set) => {
  const files = globSync(`*/${set}-*/index.html`, { cwd: 'dist/client' });
  assert.equal(files.length, 1, set);
  return shipped(files[0]);
};
const priceRows = (html) => [...html.split(/<h2>Prices by market<sup[^]*?<\/h2>/)[1].split('</section>')[0]
  .matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)].map(([row]) => row);
const descriptions = (html) => html.match(/<meta name="description" content="([^"]+)">/)?.[1];

function assertLegoUkPrice(row, set, rrp) {
  const check = addPriceChecks(observations.filter((entry) => entry.setNumber === set), set, priceChecks)
    .filter((entry) => entry.seller === 'LEGO UK' && entry.sourceType === 'hermes-uk' && entry.checkedDate <= date)
    .sort((a, b) => b.checkedDate.localeCompare(a.checkedDate))[0];
  const amount = `£${(check?.amount ?? rrp).toFixed(2)}`;
  assert.ok(row?.includes(`${amount} GBP`), set);
  if (check) {
    assert.ok(row.includes(`<time datetime="${check.checkedDate}">`), set);
  } else {
    assert.match(row, />Official RRP</, set);
  }
  return amount;
}

test(`shipped homepage and set page agree on 40868 on ${date}`, () => {
  assert.ok(home.includes(`data-site-version="${packageInfo.version}"`));
  assert.match(home, /og-zoebrick\.png\?v=20261231c/);
  assert.match(shipped('index.rsc'), /40868/);
  const card = cardFor(cards(home), '40868');
  assert.ok(card);
  const current = past ? '£69.99' : '£59.49';
  assert.equal(featured(card), current);
  assert.equal(card.includes('£59.49'), !past);
  const html = detail('40868');
  const rows = priceRows(html);
  assert.ok(rows[0].includes(current));
  assert.match(rows[0], />Cheapest</);
  assert.equal(rows.some((row) => row.includes('£59.49')), !past);
  assert.equal(descriptions(html).replaceAll('&amp;', '&'), richSetContent['40868'].metaDescription);
});

test(`shipped cards and set pages apply sale expiry and Amazon owner-price exclusions on ${date}`, () => {
  const starWarsCards = globSync('category/starwars/**/index.html', { cwd: 'dist/client' })
    .flatMap((file) => cards(shipped(file)));
  const cardsInCategory = (category) => globSync(`category/${category}/**/index.html`, { cwd: 'dist/client' })
    .flatMap((file) => cards(shipped(file)));
  const bookshopCard = cardFor(cards(home), '11379') ?? cardFor(cardsInCategory('icons'), '11379');
  const mrsClausCard = cardFor(cards(home), '40875') ?? cardFor(cardsInCategory('seasonal'), '40875');
  for (const [set, seller, amount, card] of [
    ['40875', 'LEGO UK', '£43.99', mrsClausCard],
    ['75405', 'Disney Store', '£35.99', cardFor(starWarsCards, '75405')],
    ['11379', 'Amazon UK', '£108.00', bookshopCard],
  ]) {
    assert.ok(card, set);
    assert.equal(card.includes(amount), !past, set);
    assert.doesNotMatch(card, /Checked |Past deal|Was £|Sale ends/, set);
    const row = priceRows(detail(set)).find((row) => row.includes(seller) && row.includes(amount));
    assert.equal(Boolean(row), !past, set);
  }
  const bookshop = detail('11379');
  assert.match(bookshop, /\{"date":"2026-11-29","amount":108,"seller":"Amazon UK"\}/);
  if (past) {
    const uk = priceRows(bookshop).filter((row) => row.includes('> UK</span>'));
    assert.ok(uk.every((row) => !row.includes('>Amazon UK</a>')));
    const legoUk = uk.filter((row) => row.includes('>LEGO UK</a>'));
    assert.equal(legoUk.length, 1);
    const current = assertLegoUkPrice(legoUk[0], '11379', 119.99);
    assert.ok(bookshopCard.replaceAll('<!-- -->', '').includes(`UK · LEGO UK</span><strong>${current}</strong>`));
  }
  const titanic = priceRows(detail('10294')).find((row) => row.includes('£501.49') && row.includes('LEGO UK'));
  assert.equal(Boolean(titanic), !past);
  const mrsClaus = detail('40875');
  const mrsClausPrice = priceRows(mrsClaus).find((row) => row.includes('>LEGO UK</a>') &&
    !row.includes('<small>Official store</small>'));
  const currentMrsClaus = assertLegoUkPrice(mrsClausPrice, '40875', 54.99);
  if (past) assert.ok(mrsClausCard.includes(currentMrsClaus));
  assert.match(mrsClaus, /\{"date":"2026-11-28","amount":43\.99,"seller":"LEGO UK"\}/);
  // The Entertainer’s £65 price sold out on 22 December, so the next shop takes over.
  assert.match(detail('31389'), /\{"date":"2026-12-22","amount":69\.99,"seller":"Costco UK"\}/);
  // Amazon has no main price for London, so its page must not list Amazon.
  assert.ok(priceRows(detail('21034')).every((row) => !row.includes('Amazon UK')));
  const landscapeAmazon = priceRows(detail('31218')).find((row) => row.includes('Amazon UK'));
  assert.ok(landscapeAmazon?.includes('£94.99 GBP'));
  const amazonAge = (timestamp - Date.parse(ownerPrices['31218'].checkedDate)) / 86_400_000;
  if (amazonAge > 14) assert.doesNotMatch(landscapeAmazon, /cheapest-badge/);
});

test('the shipped homepage renders the shop filters before JavaScript runs', () => {
  const shop = home.match(/<fieldset><legend>Shop<\/legend>[^]*?<\/fieldset>/)?.[0];
  assert.ok(shop);
  for (const market of ['United Kingdom', 'Hong Kong', 'Taiwan']) {
    assert.ok(shop.includes(`>${market}</h4>`), market);
  }
  assert.match(shop, /<span>The Entertainer<\/span><span class="shop-filter-count">[\d,]+<\/span>/);
  assert.match(shop, /<span>HobbyDigi<\/span><span class="shop-filter-count">[\d,]+<\/span>/);
  assert.doesNotMatch(home, /Loading shops/);
});
