import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import {
  appendCostcoObservations,
  category,
  crawlCostco,
  parseCategory,
} from './recrawl-costco-uk.mjs';

const date = '2026-11-21';
const card = (
  title,
  href = '/p/123456?tracking=example#fragment',
  price = '<span>&pound;</span>1,234.50',
) =>
  `<div class="sip-product-list-item"><div><a href="${href}">${title}</a></div>
    <div class="product-price-amount">${price}</div></div>`;
const parse = (html) => parseCategory(html, date).cards;

test('exact Model numbers and a title year produce GBP member observations', () => {
  const results = parse(
    card('LEGO® Technic Model 42228') + card('LEGO 2025 · Model 42228'),
  );
  assert.equal(results.length, 2);
  for (const { record } of results) {
    assert.deepEqual(record, {
      setNumber: '42228',
      marketId: 'UK',
      seller: 'Costco UK',
      sellerUrl: 'https://www.costco.co.uk/p/123456',
      amount: 1234.5,
      currency: 'GBP',
      checkedDate: date,
      source: 'Costco UK LEGO category card title and displayed sterling price',
      sourceType: 'retailer-ask',
      availability: 'Member price',
    });
  }
});

test('slugged Costco product links retain their exact path and drop tracking', () => {
  const path =
    '/Toys-Baby-Child/Toys-Games/Lego-Construction-Toys/LEGO-Technic-Koenigsegg-Sadairs-Spear-Megacar-Model-42232-18-Years/p/675699';
  const [{ record }] = parse(
    card(
      'LEGO Technic Koenigsegg Sadair’s Spear Megacar Model 42232 18+ Years',
      `${path}?tracking=example#fragment`,
      '£349.99',
    ),
  );
  assert.equal(record.setNumber, '42232');
  assert.equal(record.amount, 349.99);
  assert.equal(record.sellerUrl, `https://www.costco.co.uk${path}`);
});

test('assortments, uncertain numbers and missing or ambiguous evidence are skipped', () => {
  for (const [html, reason] of [
    [card('LEGO Models 43014 / 17 / 23'), 'Ambiguous set numbers'],
    [card('LEGO Model 42228 / 29'), 'Ambiguous set numbers'],
    [card('LEGO Model 42228 and Model 42229'), 'Ambiguous set numbers'],
    [card('LEGO 2025'), 'No set number'],
    [
      card('LEGO Model 42228', '/unverified'),
      'Missing or ambiguous product link',
    ],
    [
      card('LEGO Model 42228', 'https://example.com/p/675699'),
      'Missing or ambiguous product link',
    ],
    [
      card('LEGO Model 42228', 'http://www.costco.co.uk/p/675699'),
      'Missing or ambiguous product link',
    ],
    [
      card('LEGO Model 42228', '/p/675699/reviews'),
      'Missing or ambiguous product link',
    ],
    [
      card('LEGO Model 42228', '/p/non-numeric'),
      'Missing or ambiguous product link',
    ],
    [
      card('LEGO Model 42228', undefined, '€20.00'),
      'Missing or ambiguous sterling price',
    ],
    [
      card('LEGO Model 42228', undefined, '£12.00 £20.00'),
      'Missing or ambiguous sterling price',
    ],
  ])
    assert.equal(parse(html)[0].reason, reason);
});

test('crawl follows linked category pagination and stops at a challenge', async () => {
  const attempted = [];
  const report = await crawlCostco({
    date,
    fetchPage: async (url, options) => {
      assert.equal(options.headers, undefined);
      attempted.push({ url, time: performance.now() });
      return new Response(
        attempted.length === 1
          ? `
      <script src="/recaptcha/api.js"></script>
      ${card('LEGO Model 42228')}
      <a href="?page=1&amp;sort=example" rel="next">Next</a>
      <a href="?page=2" rel="next">Next</a>
      <a href="https://other.example${category.pathname}?page=3" rel="next">Next</a>
    `
          : '<title>Just a moment</title>',
      );
    },
  });
  assert.equal(report.stop, 'Challenge page');
  assert.equal(report.cards.length, 1);
  assert.deepEqual(
    attempted.map(({ url }) => url),
    [category.href, `${category.href}?page=1&sort=example`],
  );
  assert.ok(attempted[1].time - attempted[0].time >= 1500);
  assert.equal(await appendCostcoObservations(report), 0);
});

test('HTTP blocks, Incapsula and transport errors stop on the first request', async () => {
  for (const [response, stop] of [
    [() => new Response('', { status: 403 }), 'HTTP 403'],
    [() => new Response('', { status: 429 }), 'HTTP 429'],
    [
      () => new Response('<iframe src="/_Incapsula_Resource"></iframe>'),
      'Challenge page',
    ],
    [() => new Response('<title>Access Denied</title>'), 'Challenge page'],
    [
      () => {
        throw Error('fetch failed');
      },
      'Transport failure',
    ],
  ]) {
    const report = await crawlCostco({ date, fetchPage: response });
    assert.equal(report.stop, stop);
    assert.equal(report.attemptedPages, 1);
  }
});

test('atomic append preserves earlier observations and writes valid JSON', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'costco-prices-'));
  const file = pathToFileURL(join(dir, 'prices.json'));
  try {
    const earlier = {
      setNumber: '42228',
      checkedDate: '2026-11-10',
      amount: 99,
    };
    await writeFile(file, JSON.stringify([earlier]));
    const cards = parse(card('LEGO Model 42228'));
    assert.equal(
      await appendCostcoObservations({ cards, stop: null }, file),
      1,
    );
    assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), [
      earlier,
      cards[0].record,
    ]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
