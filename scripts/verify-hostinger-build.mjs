import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import packageInfo from '../package.json' with { type: 'json' };

const date = process.env.ZOEBRICK_BUILD_DATE;
assert.ok(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-05', '2026-12-07', '2026-12-08'].includes(date), 'Set ZOEBRICK_BUILD_DATE to the date of the completed build.');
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
const priceRows = (html) => [...html.split('<h2>Prices by market</h2>')[1].split('</section>')[0]
  .matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)].map(([row]) => row);
const descriptions = (html) => html.match(/<meta name="description" content="([^"]+)">/)?.[1];

test(`shipped homepage and set page agree on 40868 on ${date}`, () => {
  assert.ok(home.includes(`data-site-version="${packageInfo.version}"`));
  assert.match(home, /og-zoebrick\.png\?v=20261210a/);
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
    const officialUk = uk.filter((row) => row.includes('>LEGO UK</a>'));
    assert.equal(officialUk.length, 1);
    assert.match(officialUk[0], /£119\.99 GBP[^]*?>LEGO UK<\/a>[^]*?Official RRP/);
    assert.match(bookshopCard.replaceAll('<!-- -->', ''), /UK · LEGO UK<\/span><strong>£119\.99<\/strong>/);
  }
  const titanic = priceRows(detail('10294')).find((row) => row.includes('£501.49') && row.includes('LEGO UK'));
  assert.equal(Boolean(titanic), !past);
  const mrsClaus = detail('40875');
  if (past) assert.ok(cardFor(cards(home), '40875').includes('£54.99'));
  assert.ok(priceRows(mrsClaus).some((row) => row.includes('£54.99') && row.includes('Official RRP')));
  assert.match(mrsClaus.split('id="price-observations"')[1], /2026-11-28[^\n]*LEGO UK<\/a> · UK · <strong>£43\.99 GBP/);
  const london = detail('21034');
  assert.ok(priceRows(london)[0].includes('£26.00'));
  assert.match(descriptions(london), /Lowest recorded price HK\$280 HKD\./);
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
