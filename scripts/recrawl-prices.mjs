import { verifiedObservationDate } from '../lib/observation-date.mjs';
import { open, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
export const londonDate = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const sellers = {
  'lego.kidslandgroup.com': ['LEGO Certified Store HK (Kidsland)', 'HK', 'HKD'],
  'www.lcstw.com.tw': ['LEGO Authorized Store Taiwan (LCSTW)', 'TW', 'TWD'],
  'www.bidbuy4u.com.tw': ['BidBuy4U', 'TW', 'TWD'],
  'www.hobbydigi.com': ['HobbyDigi', 'HK', 'HKD'],
};

const legoMarkets = {
  'en-gb': ['LEGO UK', 'UK', 'GBP'],
  'zh-hk': ['LEGO HK', 'HK', 'HKD'],
  'zh-tw': ['LEGO TW', 'TW', 'TWD'],
};
const unverifiedSellers = new Set([
  sellers['lego.kidslandgroup.com'][0],
  sellers['www.lcstw.com.tw'][0],
  'LEGO HK',
  'LEGO TW',
]);

export function httpsSellerUrl(value) {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

// Only unambiguous Product JSON-LD with exact identity and one currency/price.
// Do not use search-page-wide prices, recommendations, ranges or list prices.
export function parsePrice(html, target, requireSingleProduct = false) {
  const products = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(visit);
    const types = [].concat(value['@type'] || []);
    if (types.includes('Product')) products.push(value);
    if (requireSingleProduct) visit(value['@graph']);
    else {
      for (const [key, child] of Object.entries(value)) {
        if (key !== 'offers') visit(child);
      }
    }
  }
  for (const match of html.matchAll(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      visit(JSON.parse(match[1]));
    } catch {
      /* Skip malformed structured data. */
    }
  }
  if (requireSingleProduct && products.length !== 1) return null;
  const amounts = [];
  for (const product of products) {
    const identifiers = [product.sku, product.mpn, product.productID]
      .filter(Boolean)
      .map(String);
    const exact = identifiers.some(
      (id) => id === target.setNumber || id === `${target.setNumber}-1`,
    );
    // A LEGO set number in the product name is acceptable only with a LEGO brand.
    const brand =
      typeof product.brand === 'string' ? product.brand : product.brand?.name;
    const named =
      /lego/i.test(brand || '') &&
      new RegExp(`\\b${target.setNumber}\\b`).test(product.name || '');
    if (!exact && (requireSingleProduct || !named)) continue;
    const offers = [].concat(product.offers || []);
    if (requireSingleProduct && offers.length !== 1) return null;
    for (const offer of offers) {
      if (requireSingleProduct && offer?.['@type'] !== 'Offer') return null;
      if (offer?.priceCurrency !== target.currency || offer.price == null)
        continue;
      if (!/^(?:\d+)(?:\.\d{1,2})?$/.test(String(offer.price))) continue;
      const amount = Number(offer.price);
      if (Number.isFinite(amount) && amount > 0) amounts.push(amount);
    }
  }
  const unique = [...new Set(amounts)];
  return unique.length === 1 ? unique[0] : null;
}

const textContent = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

function englishAvailability(html) {
  const availability = textContent(html);
  const preorder = availability.match(
    /^(Pre-order:)\s*(\d{4})年\s*(1[0-2]|[1-9])月\s*(\d{1,2}-\d{1,2})日$/i,
  );
  if (preorder) {
    const [, prefix, year, month, days] = preorder;
    const monthName = new Intl.DateTimeFormat('en-GB', {
      month: 'short',
      timeZone: 'UTC',
    }).format(Date.UTC(Number(year), Number(month) - 1, 1));
    return `${prefix} ${days} ${monthName} ${year}`;
  }
  return /\p{Script=Han}/u.test(availability) ? undefined : availability;
}

const attribute = (tag, name) =>
  tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
const one = (values) => {
  const distinct = [...new Set(values)];
  return distinct.length === 1 ? distinct[0] : null;
};
const exactTitle = (title, set) =>
  new RegExp(`^LEGO(?:®|&#174;)?\\s+${set}\\b`, 'i').test(title) &&
  ![...title.matchAll(/\b\d{4,7}\b/g)].some((m) => m[0] !== set);

// Login forms commonly load reCAPTCHA scripts even on normal product pages.
// Only stop for an actual interstitial/challenge, not a script-library mention.
export function isChallenge(html) {
  return (
    /<title[^>]*>\s*(?:Just a moment|Attention Required|Access denied)/i.test(
      html,
    ) || /\bcf-chl-|id=["']challenge-(?:form|running)["']/i.test(html)
  );
}

export function parseObservation(html, target) {
  if (isChallenge(html) || unverifiedSellers.has(target.seller)) return null;
  if (target.seller === 'BidBuy4U') {
    const canonical = [...html.matchAll(/<link\b[^>]*>/gi)]
      .map((m) => m[0])
      .find((tag) => attribute(tag, 'rel') === 'canonical');
    if (attribute(canonical || '', 'href') !== target.sellerUrl) return null;
    const titles = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (
      titles.length !== 1 ||
      !exactTitle(textContent(titles[0][1]), target.setNumber)
    )
      return null;
    // Main price controls immediately follow the exact product title. Related
    // products/recommendations occur after the review summary, outside this scope.
    const start = titles[0].index + titles[0][0].length;
    const end = html.indexOf('product-review-summary-container', start);
    if (end < 0) return null;
    const scope = html.slice(start, end);
    const amountsFor = (token) =>
      [...scope.matchAll(/<div\b([^>]*)>([^<]*NT\$[\d,.]+)\s*<\/div>/gi)]
        .filter((m) =>
          (attribute(m[1], 'class') || '').split(/\s+/).includes(token),
        )
        .map((m) =>
          Number(m[2].match(/NT\$([\d,]+(?:\.\d+)?)/)[1].replaceAll(',', '')),
        );
    const sale = amountsFor('price-sale');
    const regular = amountsFor('price-regular');
    if (/class=["'][^"']*\bprice-sale\b/i.test(scope) && !sale.length)
      return null;
    const amount = one(sale.length ? sale : regular);
    if (!(amount > 0)) return null;
    // Structured price, when present for this named product, must agree.
    const structured = [
      ...html.matchAll(
        /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ].flatMap((m) => {
      try {
        const p = JSON.parse(m[1]);
        return p['@type'] === 'Product' &&
          exactTitle(p.name || '', target.setNumber)
          ? [p]
          : [];
      } catch {
        return [];
      }
    });
    for (const p of structured) {
      const offers = [].concat(p.offers || []);
      if (
        !offers.length ||
        offers.some(
          (o) => o.priceCurrency !== 'TWD' || Number(o.price) !== amount,
        )
      )
        return null;
    }
    const listAmount = one(regular);
    return {
      amount,
      ...(sale.length && listAmount > amount ? { listAmount } : {}),
      source: 'BidBuy4U exact product title and main NT$ price controls',
      sourceType: 'retailer-ask',
    };
  }
  if (
    target.seller === 'HobbyDigi' &&
    target.sellerUrl.includes('/catalogsearch/')
  ) {
    const lists = [...html.matchAll(/<ol\b([^>]*)>([\s\S]*?)<\/ol>/gi)].filter(
      (m) => attribute(m[1], 'data-infinite') === 'products',
    );
    if (lists.length !== 1) return null;
    const matches = [];
    for (const item of lists[0][2].matchAll(
      /<li\b([^>]*\bdata-ga-product-id=["'][^"']+["'][^>]*)>([\s\S]*?)<\/li>/gi,
    )) {
      const block = item[2];
      const title = [...block.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].find(
        (m) =>
          (attribute(m[1], 'class') || '')
            .split(/\s+/)
            .includes('product-item-link'),
      );
      if (!title || !exactTitle(textContent(title[2]), target.setNumber))
        continue;
      const prices = { finalPrice: [], oldPrice: [] };
      for (const span of block.matchAll(
        /<span\b([^>]*\bdata-price-amount=["'][^"']+["'][^>]*)>([\s\S]*?)<\/span>/gi,
      )) {
        const type = attribute(span[1], 'data-price-type');
        if (!Object.hasOwn(prices, type)) continue;
        const numeric = attribute(span[1], 'data-price-amount');
        const visible = textContent(span[2]).match(
          /^HK\$\s*([\d,]+(?:\.\d+)?)$/,
        );
        if (!visible || !/^\d+(?:\.\d+)?$/.test(numeric || '')) continue;
        const amount = Number(numeric);
        if (amount > 0 && amount === Number(visible[1].replaceAll(',', '')))
          prices[type].push(amount);
      }
      const amount = one(prices.finalPrice);
      if (!(amount > 0)) return null;
      const listAmount = one(prices.oldPrice);
      const availabilityHtml = block.match(
        /<div\b[^>]*class=["'][^"']*\binventory_status\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
      )?.[1];
      const availability = availabilityHtml && englishAvailability(availabilityHtml);
      matches.push({
        amount,
        ...(listAmount > amount ? { listAmount } : {}),
        ...(availability ? { availability } : {}),
        source: 'HobbyDigi exact-set search-result title and HK$ finalPrice',
        sourceType: 'retailer-ask',
      });
    }
    // Multiple matching products (bundles/variants) require manual review.
    return matches.length === 1 ? matches[0] : null;
  }
  const regionalHobbyDigi =
    target.seller === 'HobbyDigi' &&
    new URL(target.sellerUrl).pathname.startsWith('/zh_hant_hk/');
  if (regionalHobbyDigi) {
    const productPath = new URL(target.sellerUrl).pathname;
    if (
      !new RegExp(`(?:/|-)legor-${target.setNumber}(?:-|$)`, 'i').test(
        productPath,
      )
    )
      return null;
    const canonicals = [...html.matchAll(/<link\b[^>]*>/gi)]
      .map(([tag]) => tag)
      .filter((tag) => attribute(tag, 'rel') === 'canonical');
    if (
      canonicals.length !== 1 ||
      attribute(canonicals[0], 'href') !== target.sellerUrl
    )
      return null;
  }
  const amount = parsePrice(html, target, regionalHobbyDigi);
  if (amount == null) return null;
  // Preserve official list/RRP semantics: skip discounted modules we cannot resolve.
  if (
    target.seller === 'LEGO UK' &&
    /data-test=["'][^"']*(?:sale-price|price-sale|discount-price)/i.test(html)
  )
    return null;
  return {
    amount,
    source: `${target.seller} exact-set Product JSON-LD`,
    sourceType: target.seller === 'LEGO UK' ? 'official-rrp' : 'retailer-ask',
  };
}

export function appendObservation(original, record) {
  return appendObservations(original, [record]);
}

export function appendObservations(original, records) {
  if (!records.length) return original;
  if (records.some((record) => !httpsSellerUrl(record.sellerUrl)))
    throw new Error('An HTTPS sellerUrl is required');
  const existing = JSON.parse(original);
  if (!Array.isArray(existing) || !/\]\s*$/.test(original))
    throw new Error('Invalid price array');
  const additions = records.map((record) => JSON.stringify(record, null, 2)
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n'));
  return original.replace(/\]\s*$/, () =>
    `${existing.length ? ',' : ''}\n${additions.join(',\n')}\n]\n`);
}

export async function replacePriceFile(dataUrl, original, next) {
  const pending = new URL('prices.json.recrawl-tmp', dataUrl);
  const file = await open(pending, 'wx');
  try {
    try {
      if ((await readFile(dataUrl, 'utf8')) !== original)
        throw new Error('Price file changed during recrawl');
      await file.writeFile(next);
    } finally {
      await file.close();
    }
    await rename(pending, dataUrl);
  } catch (error) {
    await unlink(pending);
    throw error;
  }
}

export async function discoverTargets(readSource = read) {
  const result = new Map();
  function add(setNumber, sellerUrl) {
    const url = httpsSellerUrl(sellerUrl);
    if (
      !url ||
      url.search ||
      url.hash ||
      url.port ||
      !/^\d{4,7}$/.test(setNumber)
    )
      return;
    const { hostname, pathname } = url;
    const config =
      hostname === 'www.lego.com'
        ? legoMarkets[
            pathname.match(/^\/(en-gb|zh-hk|zh-tw)\/product\/.+/)?.[1]
          ]
        : sellers[hostname];
    if (!config) return;
    if (hostname === 'www.hobbydigi.com') {
      if (
        !/^\/(?:en_us|zh_hant_hk)\/(?:lego(?:\/.*)?$|catalogsearch\/result\/index\/q\/\d+\/?$)/.test(
          pathname,
        )
      )
        return;
    } else if (
      hostname !== 'www.lego.com' &&
      !/^\/products\/.+/.test(pathname)
    ) {
      return;
    }
    const [seller, marketId, currency] = config;
    const key = `${setNumber}|${sellerUrl}`;
    if (!result.has(key))
      result.set(key, { setNumber, sellerUrl, seller, marketId, currency });
  }
  // Existing observations get first priority, including both 10214 sources.
  for (const row of JSON.parse(await readSource('data/prices.json')))
    add(row.setNumber, row.sellerUrl);
  // Direct official URLs include the set number; never fabricate a slug.
  for (const path of [
    'app/catalogue-data.ts',
    'app/lego-uk-official-prices.ts',
    'app/lego-uk-new-store-snapshot.ts',
  ]) {
    const text = await readSource(path);
    for (const match of text.matchAll(
      /https:\/\/www\.lego\.com\/(?:en-gb|zh-hk|zh-tw)\/product\/[\w-]+-(\d{4,7})(?=['"\s])/g,
    ))
      add(match[1], match[0]);
  }
  const taiwan = await readSource('app/taiwan-products.ts');
  for (const block of taiwan.split(/\n  \{/).slice(1)) {
    const set = block.match(/set:\s*['"](\d+)['"]/)?.[1];
    const url = block.match(
      /https:\/\/www\.bidbuy4u\.com\.tw\/products\/[^'"\s]+/,
    )?.[0];
    if (set && url) add(set, url);
  }
  const catalogue = await readSource('app/catalogue-data.ts');
  for (const match of catalogue.matchAll(
    /https:\/\/www\.hobbydigi\.com\/(?:en_us|zh_hant_hk)\/catalogsearch\/result\/index\/q\/(\d+)\/?(?=[\x27"\s])/g,
  ))
    add(match[1], match[0]);
  // Existing direct product paths encode the set; do not infer from neighbouring records.
  for (const match of catalogue.matchAll(
    /https:\/\/www\.hobbydigi\.com\/(?:en_us|zh_hant_hk)\/lego\/(?:[\w-]+\/)*legor-(\d+)-[^'"\s]+/g,
  ))
    add(match[1], match[0]);
  return [...result.values()];
}

export function markdownSummary(report) {
  const moves = report.outcomes.filter(
    (o) =>
      o.status === 'succeeded' &&
      o.previousAmount != null &&
      o.previousAmount !== o.amount,
  );
  const hosts = Object.entries(report.stoppedHosts);
  return [
    `# BrickScout recrawl · ${report.date}${report.dryRun ? ' (dry run)' : ''}`,
    '',
    `Attempted ${report.attempted} of ${report.discovered} targets (${report.unattempted} unattempted).`,
    `Succeeded: ${report.succeeded}. Skipped: ${report.skipped}. Blocked: ${report.blocked}.`,
    '',
    '## Coverage by seller',
    '',
    ...Object.entries(report.discoveredBySeller)
      .filter(([, count]) => count > 0)
      .map(
        ([seller, count]) =>
          `- ${seller}: ${report.outcomes.filter((o) => o.seller === seller).length} of ${count} attempted`,
      ),
    '',
    '## Stopped hosts',
    '',
    ...(hosts.length
      ? hosts.map(([host, reason]) => `- ${host}: ${reason}`)
      : ['None.']),
    '',
    '## Price moves',
    '',
    ...(moves.length
      ? moves.map(
          ({ seller, setNumber, currency, previousAmount, amount }) =>
            `- ${seller} · ${setNumber}: ${currency} ${previousAmount} → ${currency} ${amount}`,
        )
      : ['None recorded.']),
    '',
  ].join('\n');
}

export async function runRecrawl({
  args = process.argv.slice(2),
  directory = root,
  fetchPage = fetch,
  log = console.log,
} = {}) {
  const read = (path) => readFile(new URL(path, directory), 'utf8');
  const dryRun = args.includes('--dry-run');
  const resume = args.includes('--resume');
  if (dryRun && resume)
    throw new Error('--dry-run does not use a saved checkpoint');
  const limitArg = args.find((arg) => arg.startsWith('--limit='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity;
  if (limitArg && (!Number.isSafeInteger(limit) || limit < 1))
    throw new Error('--limit must be a positive integer');
  const date = londonDate();
  const all = await discoverTargets(read);
  if (args.includes('--list')) {
    log(JSON.stringify(all, null, 2));
    return;
  }
  const reportUrl = new URL(`docs/recrawl-${date}.json`, directory);
  const markdownUrl = new URL(`docs/recrawl-${date}.md`, directory);
  const prior = resume
    ? JSON.parse(await read(`docs/recrawl-${date}.json`))
    : null;
  if (prior && prior.date !== date)
    throw new Error('Cannot resume a different fetch date');
  const outcomes = prior?.outcomes || [];
  const stopped = new Map(Object.entries(prior?.stoppedHosts || {}));
  const completed = new Set(
    outcomes.map((o) => `${o.setNumber}|${o.sellerUrl}`),
  );
  const lastRequest = new Map();
  const blocks = new Map();
  for (const outcome of outcomes) {
    if (outcome.status === 'blocked' && outcome.reason === 'HTTP 403') {
      const host = new URL(outcome.sellerUrl).hostname;
      blocks.set(host, (blocks.get(host) || 0) + 1);
    }
  }
  const dataUrl = new URL('data/prices.json', directory);
  let original = await read('data/prices.json');
  const previousPrices = new Map();
  const priceKey = ({ setNumber, marketId, seller, currency }) =>
    JSON.stringify([setNumber, marketId, seller, currency]);
  for (const record of JSON.parse(original)) {
    const checkedDate = verifiedObservationDate(record);
    if (!checkedDate) continue;
    const key = priceKey(record);
    const previous = previousPrices.get(key);
    if (!previous || checkedDate >= previous.checkedDate)
      previousPrices.set(key, { ...record, checkedDate });
  }
  async function saveReport() {
    const counts = Object.fromEntries(
      ['succeeded', 'skipped', 'blocked'].map((status) => [
        status,
        outcomes.filter((o) => o.status === status).length,
      ]),
    );
    const report = {
      date,
      dryRun,
      discovered: all.length,
      discoveredBySeller: Object.fromEntries(
        [...Object.values(legoMarkets), ...Object.values(sellers)].map(
          ([seller]) => [seller, all.filter((t) => t.seller === seller).length],
        ),
      ),
      attempted: outcomes.length,
      ...counts,
      unattempted: all.filter(
        (target) => !completed.has(`${target.setNumber}|${target.sellerUrl}`),
      ).length,
      stoppedHosts: Object.fromEntries(stopped),
      additionalRequests: prior?.additionalRequests || [],
      outcomes,
    };
    if (!dryRun) {
      await writeFile(reportUrl, `${JSON.stringify(report, null, 2)}\n`);
      await writeFile(markdownUrl, markdownSummary(report));
    }
    return report;
  }
  for (const target of all) {
    if (outcomes.length >= limit) break;
    const host = new URL(target.sellerUrl).hostname;
    const key = `${target.setNumber}|${target.sellerUrl}`;
    if (stopped.has(host) || completed.has(key)) continue;
    const last = lastRequest.get(host);
    if (last != null) {
      const delay = 1500 - (performance.now() - last);
      if (delay > 0)
        await new Promise((resolve) => setTimeout(resolve, Math.ceil(delay)));
    }
    lastRequest.set(host, performance.now());
    const outcome = { ...target, status: 'skipped', reason: '' };
    let response;
    let html;
    try {
      response = await fetchPage(target.sellerUrl, {
        headers: {
          'User-Agent':
            'BrickScoutPriceCheck/1.0 (public LEGO price research; no purchases)',
          Accept: 'text/html',
        },
        signal: AbortSignal.timeout(25000),
        redirect: 'manual',
      });
      html = await response.text();
    } catch (error) {
      outcome.status = 'blocked';
      outcome.reason =
        error.name === 'TimeoutError'
          ? 'Request timed out'
          : 'Transport failure';
      stopped.set(host, outcome.reason);
    }
    if (html !== undefined) {
      if (isChallenge(html)) {
        outcome.status = 'blocked';
        outcome.reason = `HTTP ${response.status}: challenge page; host stopped`;
        stopped.set(host, outcome.reason);
      } else if ([403, 429].includes(response.status)) {
        outcome.status = 'blocked';
        outcome.reason = `HTTP ${response.status}`;
        blocks.set(host, (blocks.get(host) || 0) + 1);
        if (response.status === 429 || blocks.get(host) >= 2)
          stopped.set(host, outcome.reason);
      } else if (!response.ok) {
        outcome.reason = `HTTP ${response.status}`;
      } else {
        const parsed = parseObservation(html, target);
        if (parsed == null)
          outcome.reason = unverifiedSellers.has(target.seller)
            ? 'Exact-set price parser unverified for this storefront'
            : 'No unambiguous exact-set seller price';
        else {
          const record = {
            ...target,
            ...parsed,
            checkedDate: londonDate(),
          };
          const next = appendObservation(original, record);
          if (!dryRun) {
            await replacePriceFile(dataUrl, original, next);
            original = next;
          }
          outcome.status = 'succeeded';
          Object.assign(outcome, parsed);
          outcome.checkedDate = record.checkedDate;
          const previous = previousPrices.get(priceKey(target));
          if (previous) outcome.previousAmount = previous.amount;
        }
      }
    }
    outcomes.push(outcome);
    completed.add(key);
    if (!dryRun) await saveReport();
    log(
      `${target.seller} ${target.setNumber}: ${outcome.status} ${outcome.reason}`,
    );
  }
  const report = await saveReport();
  if (dryRun) log(markdownSummary(report));
  log(JSON.stringify({ ...report, outcomes: undefined }, null, 2));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runRecrawl();
