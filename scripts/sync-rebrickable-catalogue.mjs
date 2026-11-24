import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { loadCatalogueData } from './catalogue-assets.mjs';

const downloads = 'https://cdn.rebrickable.com/media/downloads';
const files = ['sets.csv.gz', 'themes.csv.gz'];
const schemas = [
  ['set_num', 'name', 'year', 'theme_id', 'num_parts'],
  ['id', 'name', 'parent_id'],
];

export function londonDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(date);
}

async function readIfPresent(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function replaceFile(path, data) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, data);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

export function parseCsv(csv, fields) {
  const rows = [];
  let row = [];
  // Consume a complete quoted or unquoted field together with its delimiter.
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\n|\r|$)/gy;
  csv = csv.replace(/^\uFEFF/, '');
  while (field.lastIndex < csv.length) {
    const match = field.exec(csv);
    if (!match) throw new Error('Malformed Rebrickable CSV field');
    row.push(match[1] === undefined ? match[2] : match[1].replaceAll('""', '"'));
    if (match[3] !== ',') {
      rows.push(row);
      row = [];
    }
  }
  if (row.length) rows.push([...row, '']);
  const header = rows.shift();
  if (!header || !rows.length || fields.some((key) => !header.includes(key))) {
    throw new Error('Missing Rebrickable CSV columns or rows');
  }
  const columns = fields.map((key) => [key, header.indexOf(key)]);
  return rows.map((values) => {
    if (values.length !== header.length) throw new Error('Malformed Rebrickable CSV row');
    return Object.fromEntries(columns.map(([key, index]) => [key, values[index]]));
  });
}

export async function loadDailyDumps({ cacheDir, date, fetchCsv = fetch, seedDir }) {
  const dailyDir = join(cacheDir, date);
  await mkdir(dailyDir, { recursive: true });
  const parsed = [];
  for (const [index, file] of files.entries()) {
    const path = join(dailyDir, file);
    const decode = (bytes) => parseCsv(gunzipSync(bytes).toString('utf8'), schemas[index]);
    const cached = await readIfPresent(path);
    const seed = !cached && seedDir ? await readIfPresent(join(seedDir, file)) : null;
    if (cached || seed) {
      parsed.push(decode(cached ?? seed));
      if (seed) await replaceFile(path, seed);
      continue;
    }
    // Claim each download before starting it, including failed attempts.
    try {
      await writeFile(path + '.attempted', '', { flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      throw new Error(`Rebrickable download already attempted for ${file} on ${date}`, { cause: error });
    }
    const response = await fetchCsv(`${downloads}/${file}`, {
      headers: { 'User-Agent': 'ZoeBrick catalogue sync (https://zoebrick.com)' },
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`Rebrickable returned HTTP ${response.status} for ${file}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    parsed.push(decode(bytes));
    await replaceFile(path, bytes);
  }
  return { sets: parsed[0], themes: parsed[1], downloaded: date };
}

function cleanName(name) {
  return name.replace(/\p{Cf}/gu, '').trim();
}

function selectVariant(variants, product, raw, categoryKey) {
  const normalize = (name) => cleanName(name).toLowerCase().replace(/\s+/g, ' ');
  const prefix = `lego ${product.set.toLowerCase()} `;
  const title = (name) => normalize(name).startsWith(prefix)
    ? normalize(name).slice(prefix.length)
    : normalize(name);
  const currentTitle = title(product.name);
  const nameMatches = [...variants.values()].filter((row) => normalize(row.name) === currentTitle);
  // The source title still identifies the box after an official display name is applied.
  const isBox = categoryKey(product.theme) === 'collectibleminifigures' ||
    [currentTitle, title(raw.name)].some((name) => /\b(?:random|series)\b.*\bbox\b/.test(name));
  const preference = isBox ? ['0', '1', ''] : ['1', ''];
  for (const suffix of preference) {
    const row = variants.get(suffix);
    if (row && nameMatches.includes(row)) return row;
  }
  if (nameMatches.length === 1) return nameMatches[0];
  return preference.map((suffix) => variants.get(suffix)).find(Boolean);
}

function selectTheme(product, match, themes, categories, categoryKey, previous) {
  const leaf = themes.get(match.theme_id);
  const source = `rebrickable-sets.csv ${match.set_num} theme_id=${match.theme_id} ${leaf?.name ?? ''}`.trim();
  const special = { 40504: 'Promotional', 10280: 'Botanicals', 10281: 'Botanicals' };
  const exception = special[product.set] ??
    (categoryKey(product.theme) === 'collectibleminifigures' ? 'Collectible Minifigures' : null);
  if (exception) {
    return { theme: exception, themeSource: source, themeMapReason: `catalogue-exception:${exception}`, flag: null };
  }
  // Retain the reviewed mapping for the same Rebrickable theme and set record.
  if (previous?.themeSource === source && !previous.flag && categories.has(categoryKey(previous.theme))) {
    return { theme: categories.get(categoryKey(previous.theme)), themeSource: source, themeMapReason: previous.themeMapReason, flag: null };
  }
  const candidates = [];
  const visited = new Set();
  for (let theme = leaf; theme && !visited.has(theme.id); theme = themes.get(theme.parent_id)) {
    visited.add(theme.id);
    const label = categories.get(categoryKey(theme.name));
    if (label) candidates.push({ label, name: theme.name });
  }
  const mapped = candidates.find(({ label }) => categoryKey(label) === categoryKey(product.theme)) ?? candidates[0];
  return mapped
    ? { theme: mapped.label, themeSource: source, themeMapReason: `existing-category:${mapped.name}`, flag: null }
    : {
        theme: product.theme, themeSource: source, themeMapReason: 'theme-unmapped',
        flag: `Rebrickable theme ${leaf?.name ?? match.theme_id} has no existing ZoeBrick category`,
      };
}

export function syncCatalogue({
  products, tracked, listings, categoryKey, canonicalCategoryLabel, existing, sets, themes, downloaded,
}) {
  const rebSets = new Map(products.map(({ set }) => [set, new Map()]));
  for (const row of sets) {
    rebSets.get(row.set_num)?.set('', row);
    const variant = /^(.*)-(\d+)$/.exec(row.set_num);
    if (variant) rebSets.get(variant[1])?.set(variant[2], row);
  }
  const rebThemes = new Map(themes.map((row) => [row.id, row]));
  const excluded = new Set(['allthemes', 'f1', 'parts', 'iconic', 'marveldc']);
  const categories = new Map(products.map(({ theme }) => [categoryKey(theme), canonicalCategoryLabel(theme)])
    .filter(([key]) => !excluded.has(key)));
  const base = new Map(tracked.map((product) => [product.set, product]));
  const overrides = new Map(existing.overrides.map((row) => [row.set, row]));
  const report = {
    tracked: products.length, matched: 0, unmatched: [],
    fills: { name: 0, theme: 0, year: 0, pieces: 0 },
    names: [], themes: [], pieces: [], years: [], themeFlags: [],
  };
  for (const product of products) {
    const { set } = product;
    const raw = base.get(set);
    const match = selectVariant(rebSets.get(set), product, raw, categoryKey);
    if (!match) {
      report.unmatched.push(set);
      continue;
    }

    report.matched++;
    const prior = overrides.get(set);
    const sameVariant = prior?.rebrickableSetNum === match.set_num;
    const officialName = cleanName(Object.hasOwn(listings, set) ? listings[set].name : '');
    const rebrickableName = cleanName(match.name);
    const englishName = officialName || rebrickableName;
    if (!englishName) throw new Error(`Missing English name for ${match.set_num}`);
    const name = `Lego ${set} ${englishName}`;
    const themeDetails = selectTheme(product, match, rebThemes, categories, categoryKey, prior);
    const previousName = prior?.previousName ?? raw.name;
    const previousTheme = canonicalCategoryLabel(prior?.previousTheme ?? raw.theme);
    const theme = canonicalCategoryLabel(themeDetails.theme);
    const variant = match.set_num === set ? 'exact' : match.set_num.slice(set.length + 1);
    const override = {
      set, name, theme, previousName, previousTheme, englishName,
      nameSource: officialName ? 'lego-uk-new-store-snapshot' : 'rebrickable-sets.csv',
      themeSource: themeDetails.themeSource, rebrickableSetNum: match.set_num,
      rebrickableName, match: `rebrickable-${variant}`,
      themeMapReason: themeDetails.themeMapReason, flag: themeDetails.flag,
      nameChanged: name !== previousName, themeChanged: categoryKey(theme) !== categoryKey(previousTheme),
    };
    if (name !== product.name) {
      report.fills.name++;
      report.names.push([set, product.name, name]);
    }
    if (categoryKey(theme) !== categoryKey(product.theme)) {
      report.fills.theme++;
      report.themes.push([set, canonicalCategoryLabel(product.theme), theme]);
    }
    if (themeDetails.flag) report.themeFlags.push([set, themeDetails.flag]);

    const pieces = /^\d+$/.test(match.num_parts) ? Number(match.num_parts) : NaN;
    const retainedPieces = (raw.pieces > 0 ? raw.pieces : null) ??
      (sameVariant && prior.pieces > 0 ? prior.pieces : null);
    if (!(raw.pieces > 0)) {
      if (retainedPieces != null) {
        override.pieces = retainedPieces;
      } else if (Number.isSafeInteger(pieces) && pieces > 0) {
        override.pieces = pieces;
        if (!(product.pieces > 0)) report.fills.pieces++;
      }
    }
    if (retainedPieces != null && Number.isSafeInteger(pieces) && retainedPieces !== pieces) {
      report.pieces.push([set, retainedPieces, pieces]);
    }

    if (/^\d{4}$/.test(match.year)) {
      if (!raw.release?.trim() || /^unverified$/i.test(raw.release.trim())) {
        override.year = (sameVariant ? prior.year : undefined) ?? match.year;
        if (override.year !== product.release) report.fills.year++;
      }
      const retainedYear = override.year ?? raw.release;
      if (/^\d{4}$/.test(retainedYear) && retainedYear !== match.year) {
        report.years.push([set, retainedYear, match.year]);
      }
    } else if (sameVariant && prior.year !== undefined) {
      override.year = prior.year;
    }
    overrides.set(set, override);
  }
  return {
    catalogue: {
      source: {
        rebrickableSetsCsv: `${downloads}/${files[0]}`,
        rebrickableThemesCsv: `${downloads}/${files[1]}`,
        downloaded,
        attribution: 'Set metadata from Rebrickable public downloads (https://rebrickable.com/downloads/). Exact LEGO UK store snapshot names take precedence.',
      },
      overrides: [...overrides.values()],
    },
    report,
  };
}

function markdown(value) {
  return String(value).replace(/[\\`*_[\]<>|]/g, '\\$&').replace(/\r?\n/g, ' ');
}

function formatReport(date, report) {
  const differences = (title, entries) => [
    `## ${title} (${entries.length})`, '',
    ...(entries.length ? entries.map(([set, before, after]) =>
      `- ${markdown(set)} — ${markdown(before)} → ${markdown(after)}`) : ['None.']),
    '',
  ];
  return [
    `# Rebrickable catalogue sync — ${date}`, '',
    'Date in Europe/London. Source files from [Rebrickable](https://rebrickable.com/downloads).', '',
    `- Tracked sets — ${report.tracked}`,
    `- Matched sets — ${report.matched}`,
    `- Unmatched sets (${report.unmatched.length}) — ${report.unmatched.map(markdown).join(', ') || 'None'}`,
    `- Names updated — ${report.fills.name}`,
    `- Themes updated — ${report.fills.theme}`,
    `- Release years filled — ${report.fills.year}`,
    `- Piece counts filled — ${report.fills.pieces}`, '',
    ...differences('Name changes (previous → selected)', report.names),
    ...differences('Theme changes (previous → selected)', report.themes),
    ...differences('Piece-count differences (retained → Rebrickable)', report.pieces),
    ...differences('Release-year differences (retained → Rebrickable)', report.years),
    `## Themes for review (${report.themeFlags.length})`, '',
    ...(report.themeFlags.length ? report.themeFlags.map(([set, reason]) =>
      `- ${markdown(set)} — ${markdown(reason)}`) : ['None.']), '',
  ].join('\n');
}

async function main() {
  const date = londonDate();
  const overridePath = 'data/catalogue-english-overrides.json';
  const reportPath = `docs/rebrickable-sync-${date}.md`;
  const [current, { products, trackedCatalogueProducts }, { legoUkNewStoreListings }, { categoryKey, canonicalCategoryLabel }] =
    await Promise.all([
      readFile(overridePath, 'utf8'),
      loadCatalogueData(),
      loadCatalogueData('app/lego-uk-new-store-snapshot.ts'),
      loadCatalogueData('app/catalogue-categories.ts'),
    ]);
  const dumps = await loadDailyDumps({
    cacheDir: 'data/rebrickable-cache', date,
    seedDir: date === '2026-11-24' ? '/workspace/rebrickable' : undefined,
  });
  const { catalogue, report } = syncCatalogue({
    ...dumps, products, tracked: trackedCatalogueProducts, listings: legoUkNewStoreListings,
    categoryKey, canonicalCategoryLabel, existing: JSON.parse(current),
  });
  const updated = JSON.stringify(catalogue, null, 2) + '\n';
  const output = formatReport(dumps.downloaded, report);
  if (updated !== current || !(await readIfPresent(reportPath))) {
    await mkdir(dirname(reportPath), { recursive: true });
    await replaceFile(reportPath, output);
    if (updated !== current) await replaceFile(overridePath, updated);
  }
  console.log(`${report.matched}/${report.tracked} sets matched. See ${reportPath}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
