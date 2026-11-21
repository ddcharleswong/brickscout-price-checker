import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import {
  appendObservation,
  httpsSellerUrl,
  isChallenge,
  londonDate,
  replacePriceFile,
} from './recrawl-prices.mjs';

export const category = new URL(
  'https://www.costco.co.uk/Toys-Baby-Child/Toys-Games/Lego-Construction-Toys/c/cos_4.1.6',
);
const dataUrl = new URL('../data/prices.json', import.meta.url);

function decode(value) {
  const named = {
    amp: '&',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    pound: '£',
    reg: '®',
    trade: '™',
    ndash: '–',
    mdash: '—',
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
    if (!code.startsWith('#')) return named[code.toLowerCase()] ?? entity;
    const point = /^#x/i.test(code)
      ? parseInt(code.slice(2), 16)
      : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff
      ? String.fromCodePoint(point)
      : entity;
  });
}

const tags = () => /<\/?([a-z][\w:-]*)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
const plainText = (html) =>
  decode(html.replace(tags(), '')).replace(/\s+/g, ' ').trim();

function attributes(tag) {
  return Object.fromEntries(
    [
      ...tag
        .replace(/^<[\w:-]+/, '')
        .matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),
    ].map(([, key, double, single, bare]) => [
      key.toLowerCase(),
      decode(double ?? single ?? bare),
    ]),
  );
}

function* blocks(html, select) {
  const re = tags();
  for (const match of html.matchAll(re)) {
    if (match[0].startsWith('</')) continue;
    const name = match[1].toLowerCase();
    const attrs = attributes(match[0]);
    if (!select(name, attrs)) continue;
    const closing = tags();
    closing.lastIndex = match.index + match[0].length;
    const start = closing.lastIndex;
    let depth = 1;
    for (let next; (next = closing.exec(html));) {
      if (next[1].toLowerCase() !== name) continue;
      depth += next[0].startsWith('</') ? -1 : 1;
      if (!depth) {
        yield { attrs, body: html.slice(start, next.index) };
        break;
      }
    }
  }
}

const hasClass = (attrs, name) => attrs.class?.split(/\s+/).includes(name);
const isCard = (tag, attrs) =>
  tag === 'sip-product-list-item' || hasClass(attrs, 'sip-product-list-item');
const anchors = (html) =>
  blocks(html, (name, attrs) => name === 'a' && attrs.href);
const distinct = (values) => [...new Set(values)];

function costcoUrl(href, base) {
  if (!URL.canParse(href, base)) return null;
  const url = new URL(href, base);
  return url.origin === category.origin &&
    !url.username &&
    !url.password &&
    httpsSellerUrl(url.href)
    ? url
    : null;
}

function productUrl(href) {
  const url = costcoUrl(href, category);
  if (!url || !/\/p\/\d+\/?$/.test(url.pathname)) return null;
  return url.origin + url.pathname;
}

function matchSet(title) {
  const model = [...title.matchAll(/\bModel\s*[:#]?\s*(\d{4,7})\b/gi)].map(
    (match) => match[1],
  );
  const isYear = (number) => /^(?:19|20)\d{2}$/.test(number);
  const explicit = [
    ...title.matchAll(/\b(?:Set\s*[:#]?|LEGO[®™]?)\s+(\d{4,7})\b/gi),
  ]
    .map((match) => match[1])
    .filter((number) => !isYear(number));
  const numbers = distinct([
    ...model,
    ...explicit,
    ...[...title.matchAll(/\b\d{4,7}\b/g)]
      .map((match) => match[0])
      .filter((number) => !isYear(number)),
  ]);
  if (
    numbers.length > 1 ||
    /\bModels\b|\b\d{4,7}\s*[/,]\s*\d{1,7}\b/i.test(title)
  )
    return { reason: 'Ambiguous set numbers' };
  const setNumber = model[0] ?? explicit[0];
  return setNumber ? { setNumber } : { reason: 'No set number' };
}

function parseCard(body, date) {
  const links = [...anchors(body)];
  const products = links.filter(({ attrs }) => productUrl(attrs.href));
  const urls = distinct(products.map(({ attrs }) => productUrl(attrs.href)));
  const headings = [...blocks(body, (name) => /^h[1-6]$/.test(name))].map(
    ({ body }) => plainText(body),
  );
  const titles = distinct(
    [
      ...headings,
      ...(products.length ? products : links).flatMap(({ attrs, body }) => [
        plainText(body),
        attrs.title?.trim(),
      ]),
    ].filter(Boolean),
  );
  const title =
    titles.find((value) => /\bModels?\b/i.test(value)) ??
    titles.find((value) => /\b\d{4,7}\b/.test(value)) ??
    titles[0] ??
    '';
  const match = matchSet(title);
  if (match.reason) return { title, reason: match.reason };
  const otherMatches = titles
    .filter(
      (value) =>
        value !== title &&
        (/\b(?:LEGO|Models?)\b/i.test(value) || headings.includes(value)),
    )
    .map(matchSet);
  if (
    otherMatches.some(
      ({ setNumber, reason }) =>
        (setNumber && setNumber !== match.setNumber) ||
        reason === 'Ambiguous set numbers',
    )
  )
    return { title, reason: 'Ambiguous set numbers' };
  if (urls.length !== 1)
    return { title, reason: 'Missing or ambiguous product link' };
  const amounts = distinct(
    [
      ...blocks(
        body,
        (_, attrs) =>
          hasClass(attrs, 'product-price-amount') ||
          attrs.id === 'product-price-amount',
      ),
    ]
      .flatMap(({ body }) => [
        ...plainText(body).matchAll(
          /£\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{2})?(?![\d.,])/g,
        ),
      ])
      .map(([price]) => Number(price.replace(/[£,\s]/g, ''))),
  );
  if (amounts.length !== 1 || !Number.isFinite(amounts[0]))
    return { title, reason: 'Missing or ambiguous sterling price' };
  return {
    title,
    record: {
      setNumber: match.setNumber,
      marketId: 'UK',
      seller: 'Costco UK',
      sellerUrl: urls[0],
      amount: amounts[0],
      currency: 'GBP',
      checkedDate: date,
      source: 'Costco UK LEGO category card title and displayed sterling price',
      sourceType: 'retailer-ask',
      availability: 'Member price',
    },
  };
}

export function parseCategory(html, date, page = category) {
  const content = html.replace(
    /<!--[^]*?-->|<(script|style)\b[^>]*>[^]*?<\/\1\s*>/gi,
    '',
  );
  const cards = [...blocks(content, isCard)].map(({ body }) =>
    parseCard(body, date),
  );
  const pages = [];
  for (const { attrs, body } of anchors(content)) {
    const url = costcoUrl(attrs.href, page);
    if (!url || url.pathname !== category.pathname || !url.search) continue;
    if (
      !/(?:^|\s)(?:next|prev)(?:\s|$)/i.test(attrs.rel ?? '') &&
      !/^(?:\d+|next(?: page)?|previous(?: page)?|[‹›«»])$/i.test(
        plainText(body),
      ) &&
      !/\b(?:page|next|previous)\b/i.test(attrs['aria-label'] ?? '') &&
      !/^\d+$/.test(url.searchParams.get('page') ?? '')
    )
      continue;
    url.hash = '';
    pages.push(url.href);
  }
  return { cards, pages: distinct(pages) };
}

export async function crawlCostco({
  fetchPage = fetch,
  date = londonDate(),
} = {}) {
  const report = { date, attemptedPages: 0, cards: [], stop: null };
  const pages = new Set([category.href]);
  let lastStart = 0;
  for (const page of pages) {
    const wait = 1500 - (performance.now() - lastStart);
    if (report.attemptedPages && wait > 0) await delay(Math.ceil(wait));
    lastStart = performance.now();
    report.attemptedPages++;
    let html;
    try {
      const response = await fetchPage(page, {
        signal: AbortSignal.timeout(90_000),
        redirect: 'manual',
      });
      if (!response.ok) {
        report.stop = `HTTP ${response.status}`;
        break;
      }
      html = await response.text();
    } catch {
      report.stop = 'Transport failure';
      break;
    }
    if (
      isChallenge(html) ||
      /_Incapsula_Resource|Incapsula incident|Request (?:Blocked|Rejected)|<title[^>]*>\s*(?:Forbidden|Security Check|Pardon Our Interruption)/i.test(
        html,
      )
    ) {
      report.stop = 'Challenge page';
      break;
    }
    const parsed = parseCategory(html, date, page);
    report.cards.push(...parsed.cards);
    for (const next of parsed.pages) pages.add(next);
  }
  return report;
}

export async function appendCostcoObservations(report, target = dataUrl) {
  if (report.stop) return 0;
  const records = report.cards.flatMap(({ record }) =>
    record ? [record] : [],
  );
  if (!records.length) return 0;
  const original = await readFile(target, 'utf8');
  const unique = new Map(
    records.map((record) => [JSON.stringify(record), record]),
  );
  const next = [...unique.values()].reduce(appendObservation, original);
  await replacePriceFile(target, original, next);
  return unique.size;
}

function reportMarkdown(report, appended) {
  const matched = report.cards.filter(({ record }) => record);
  const unmatched = report.cards.filter(({ reason }) => reason);
  return [
    `# Costco UK LEGO recrawl · ${report.date}`,
    '',
    `Attempted ${report.attemptedPages} category page(s) and inspected ${report.cards.length} product cards. Matched ${matched.length} cards, skipped ${unmatched.length}, and appended ${appended} observations.`,
    report.stop
      ? `Crawl stopped on page attempt ${report.attemptedPages} (${report.stop}). No observations were appended.`
      : 'The crawl finished without a stop.',
    '',
    ...(matched.length
      ? [
          '## Matched set examples',
          '',
          ...matched
            .slice(0, 10)
            .map(
              ({ record }) =>
                `- [${record.setNumber}](${record.sellerUrl}) · £${record.amount.toFixed(2)} · Member price`,
            ),
          '',
        ]
      : []),
    ...(unmatched.length
      ? [
          '## Skipped cards',
          '',
          ...unmatched.map(
            ({ title, reason }) =>
              `- ${(title || '(title unavailable)').replace(/[<>`\r\n]/g, '')} · ${reason}`,
          ),
          '',
        ]
      : []),
  ].join('\n');
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const report = await crawlCostco();
  const appended = await appendCostcoObservations(report);
  const markdown = reportMarkdown(report, appended);
  await writeFile(
    new URL(`../docs/recrawl-costco-uk-${report.date}.md`, import.meta.url),
    markdown,
  );
  console.log(markdown);
  if (report.stop) process.exitCode = 1;
}
