import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const londonDate = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const sellers = {
  'www.lego.com': ['LEGO UK', 'UK', 'GBP'],
  'www.bidbuy4u.com.tw': ['BidBuy4U', 'TW', 'TWD'],
  'www.hobbydigi.com': ['HobbyDigi', 'HK', 'HKD'],
};

// Only unambiguous Product JSON-LD with exact identity and one currency/price.
// Do not use search-page-wide prices, recommendations, ranges or list prices.
export function parsePrice(html, target) {
  const products = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(visit);
    const types = [].concat(value['@type'] || []);
    if (types.includes('Product')) products.push(value);
    for (const [key, child] of Object.entries(value)) {
      if (key !== 'offers') visit(child);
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
    if (!exact && !named) continue;
    for (const offer of [].concat(product.offers || [])) {
      if (offer.priceCurrency !== target.currency || offer.price == null)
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
  if (isChallenge(html)) return null;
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
        if (!(type in prices)) continue;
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
      const availability = block.match(
        /<div\b[^>]*class=["'][^"']*\binventory_status\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
      )?.[1];
      matches.push({
        amount,
        ...(listAmount > amount ? { listAmount } : {}),
        ...(availability ? { availability: textContent(availability) } : {}),
        source: 'HobbyDigi exact-set search-result title and HK$ finalPrice',
        sourceType: 'retailer-ask',
      });
    }
    // Multiple matching products (bundles/variants) require manual review.
    return matches.length === 1 ? matches[0] : null;
  }
  const amount = parsePrice(html, target);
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
  const existing = JSON.parse(original);
  if (!Array.isArray(existing) || !/\]\s*$/.test(original))
    throw new Error('Invalid price array');
  return original.replace(
    /\]\s*$/,
    `${existing.length ? ',' : ''}\n${JSON.stringify(record, null, 2)
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n')}\n]\n`,
  );
}

async function targets() {
  const result = new Map();
  function add(setNumber, sellerUrl) {
    try {
      const url = new URL(sellerUrl);
      const config = sellers[url.hostname];
      if (!config || url.protocol !== 'https:' || url.search || url.hash)
        return;
      if (
        url.hostname === 'www.lego.com' &&
        !url.pathname.startsWith('/en-gb/product/')
      )
        return;
      if (
        url.hostname === 'www.bidbuy4u.com.tw' &&
        !url.pathname.startsWith('/products/')
      )
        return;
      if (
        url.hostname === 'www.hobbydigi.com' &&
        !url.pathname.startsWith('/en_us/')
      )
        return;
      const [seller, marketId, currency] = config;
      result.set(`${setNumber}|${sellerUrl}`, {
        setNumber,
        sellerUrl,
        seller,
        marketId,
        currency,
      });
    } catch {
      /* Non-URL catalogue descriptions are not targets. */
    }
  }
  // Existing observations get first priority, including both 10214 sources.
  for (const row of JSON.parse(await read('data/prices.json')))
    add(row.setNumber, row.sellerUrl);
  // Direct official URLs include the set number; never fabricate a slug.
  for (const path of [
    'app/page.tsx',
    'app/lego-uk-official-prices.ts',
    'app/lego-uk-new-store-snapshot.ts',
  ]) {
    const text = await read(path);
    for (const match of text.matchAll(
      /https:\/\/www\.lego\.com\/en-gb\/product\/[\w-]+-(\d{4,7})(?=['"\s])/g,
    ))
      add(match[1], match[0]);
  }
  const taiwan = await read('app/taiwan-products.ts');
  for (const block of taiwan.split(/\n  \{/).slice(1)) {
    const set = block.match(/set:\s*['"](\d+)['"]/)?.[1];
    const url = block.match(
      /https:\/\/www\.bidbuy4u\.com\.tw\/products\/[^'"\s]+/,
    )?.[0];
    if (set && url) add(set, url);
  }
  const catalogue = await read('app/page.tsx');
  for (const match of catalogue.matchAll(
    /https:\/\/www\.hobbydigi\.com\/en_us\/catalogsearch\/result\/index\/q\/(\d+)/g,
  ))
    add(match[1], match[0]);
  // Existing direct product paths encode the set; do not infer from neighbouring records.
  for (const match of catalogue.matchAll(
    /https:\/\/www\.hobbydigi\.com\/en_us\/lego\/legor-(\d+)-[^'"\s]+/g,
  ))
    add(match[1], match[0]);
  return [...result.values()];
}

async function main() {
  const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity;
  if (!(limit > 0)) throw new Error('--limit must be positive');
  const date = londonDate();
  const all = await targets();
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(all, null, 2));
    return;
  }
  const reportUrl = new URL(`docs/recrawl-${date}.json`, root);
  const prior = process.argv.includes('--resume')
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
  const dataUrl = new URL('data/prices.json', root);
  let original = await read('data/prices.json');
  const before = JSON.parse(original);
  let attempted = outcomes.length;
  async function saveReport() {
    const counts = Object.fromEntries(
      ['succeeded', 'skipped', 'blocked'].map((status) => [
        status,
        outcomes.filter((o) => o.status === status).length,
      ]),
    );
    const report = {
      date,
      discovered: all.length,
      discoveredBySeller: Object.fromEntries(
        Object.values(sellers).map(([seller]) => [
          seller,
          all.filter((t) => t.seller === seller).length,
        ]),
      ),
      attempted: outcomes.length,
      ...counts,
      unattempted: all.length - outcomes.length,
      stoppedHosts: Object.fromEntries(stopped),
      additionalRequests: prior?.additionalRequests || [],
      outcomes,
    };
    await writeFile(reportUrl, `${JSON.stringify(report, null, 2)}\n`);
    return report;
  }
  for (const target of all) {
    if (attempted >= limit) break;
    const host = new URL(target.sellerUrl).hostname;
    if (
      stopped.has(host) ||
      completed.has(`${target.setNumber}|${target.sellerUrl}`)
    )
      continue;
    const delay = Math.max(
      0,
      1500 - (Date.now() - (lastRequest.get(host) || 0)),
    );
    await new Promise((resolve) => setTimeout(resolve, delay));
    attempted++;
    lastRequest.set(host, Date.now());
    const outcome = { ...target, status: 'skipped', reason: '' };
    try {
      const response = await fetch(target.sellerUrl, {
        headers: {
          'User-Agent':
            'BrickScoutPriceCheck/1.0 (public LEGO price research; no purchases)',
          Accept: 'text/html',
        },
        signal: AbortSignal.timeout(25000),
        redirect: 'manual',
      });
      const html = await response.text();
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
          outcome.reason = 'No unambiguous exact-set seller price';
        else {
          const record = {
            ...target,
            ...parsed,
            checkedDate: londonDate(),
          };
          // Re-read to avoid overwriting concurrent edits; preserve all existing row bytes.
          if ((await read('data/prices.json')) !== original)
            throw new Error('Price file changed during recrawl');
          const next = appendObservation(original, record);
          await writeFile(dataUrl, next);
          original = next;
          outcome.status = 'succeeded';
          Object.assign(outcome, parsed);
          outcome.checkedDate = record.checkedDate;
          const previous = [...before]
            .reverse()
            .find(
              (r) =>
                r.setNumber === target.setNumber &&
                r.marketId === target.marketId &&
                r.seller === target.seller,
            );
          if (previous) outcome.previousAmount = previous.amount;
        }
      }
    } catch (error) {
      outcome.reason = `${error.message}${error.cause?.code ? ` (${error.cause.code})` : ''}`;
      if (error.message === 'Price file changed during recrawl') throw error;
      // Transport failures are host-wide here; do not hammer a broken connection.
      stopped.set(host, outcome.reason);
    }
    outcomes.push(outcome);
    await saveReport();
    console.log(
      `${target.seller} ${target.setNumber}: ${outcome.status} ${outcome.reason}`,
    );
  }
  const report = await saveReport();
  console.log(JSON.stringify({ ...report, outcomes: undefined }, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();
