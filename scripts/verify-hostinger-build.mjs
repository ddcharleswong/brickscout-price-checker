import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import ownerPrices from '../data/amazon-uk-owner-prices.json' with { type: 'json' };
import observations from '../data/prices.json' with { type: 'json' };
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
  const check = observations.filter((entry) => entry.setNumber === set &&
    entry.seller === 'LEGO UK' && entry.sourceType === 'hermes-uk' && entry.checkedDate <= date)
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
  assert.match(home, /og-zoebrick\.png\?v=20261223c/);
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
  assert.match(html, /<p class="static-muted">The lowest recorded price for LEGO 40868 Up-Scaled Red Minifigure is £59\.49 at LEGO UK/);
  assert.match(descriptions(html), /Lowest recorded price £59\.49 GBP\./);
});

test(`shipped cards and set pages apply sale expiry and Amazon owner-price exclusions on ${date}`, () => {
  const starWarsCards = globSync('category/starwars/**/index.html', { cwd: 'dist/client' })
    .flatMap((file) => cards(shipped(file)));
  for (const [set, seller, amount, card] of [
    ['40875', 'LEGO UK', '£43.99', cardFor(cards(home), '40875')],
    ['75405', 'Disney Store', '£35.99', cardFor(starWarsCards, '75405')],
    ['11379', 'Amazon UK', '£108.00', cardFor(cards(home), '11379')],
  ]) {
    assert.ok(card, set);
    assert.equal(card.includes(amount), !past, set);
    assert.doesNotMatch(card, /Checked |Past deal|Was £|Sale ends/, set);
    const row = priceRows(detail(set)).find((row) => row.includes(seller) && row.includes(amount));
    assert.equal(Boolean(row), !past, set);
  }
  const bookshop = detail('11379');
  const bookshopCard = cardFor(cards(home), '11379');
  assert.match(bookshop.split('id="price-observations"')[1],
    /2026-11-29[^\n]*<a href="https:\/\/www\.amazon\.co\.uk\/">Amazon UK<\/a> · UK · <strong>£108\.00 GBP/);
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
  if (past) assert.ok(cardFor(cards(home), '40875').includes(currentMrsClaus));
  assert.match(mrsClaus.split('id="price-observations"')[1], /2026-11-28[^\n]*LEGO UK<\/a> · UK · <strong>£43\.99 GBP/);
  const london = detail('21034');
  const londonRows = priceRows(london);
  const londonAmazon = londonRows.find((row) => row.includes('Amazon UK'));
  const amazonAge = (timestamp - Date.parse(ownerPrices['21034'].checkedDate)) / 86_400_000;
  assert.ok(londonAmazon?.includes('£26.00 GBP'));
  if (amazonAge <= 14) {
    assert.equal(londonRows[0], londonAmazon);
    assert.match(londonAmazon, /cheapest-badge/);
  } else {
    assert.equal(londonRows.at(-1), londonAmazon);
    assert.doesNotMatch(londonAmazon, /cheapest-badge/);
  }
  assert.match(london, /<p class="static-muted">The lowest recorded price for LEGO 21034 London is HK\$280 at BrickDeal/);
  assert.doesNotMatch(descriptions(london), /£26\.00/);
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
