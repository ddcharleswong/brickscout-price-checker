// Regenerates data/set-facts.json: facts the catalogue itself does not record.
// Usage: node scripts/sync-set-facts.mjs [directory holding the Rebrickable CSVs]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { loadCatalogueData } from './catalogue-assets.mjs';
import { parseCsv } from './sync-rebrickable-catalogue.mjs';

const schemas = {
  sets: ['set_num', 'year', 'num_parts'],
  inventories: ['id', 'version', 'set_num'],
  inventory_minifigs: ['inventory_id', 'quantity'],
};

// Only read ages our own set guides state outright, such as "ages 9+" or "aged 9 and up".
export function statedAge(guide) {
  if (!guide) return undefined;
  const text = [guide.metaDescription, guide.overview, ...guide.buyerHighlights, ...guide.faqs.flatMap(({ q, a }) => [q, a])].join(' ');
  const ages = new Set([...text.matchAll(/\bage[sd]? (\d{1,2})(?:\+| and (?:up|over))/g)].map(([, age]) => age));
  return ages.size === 1 ? `${[...ages][0]}+` : undefined;
}

export function setFacts(products, { sets, inventories, inventory_minifigs: figures }, guides = {}) {
  const bySet = new Map(sets.map((row) => [row.set_num, row]));
  const firstInventory = new Map();
  for (const row of inventories) {
    const current = firstInventory.get(row.set_num);
    if (!current || Number(row.version) < Number(current.version)) firstInventory.set(row.set_num, row);
  }
  const figureCounts = new Map();
  for (const { inventory_id: id, quantity } of figures) {
    figureCounts.set(id, (figureCounts.get(id) ?? 0) + Number(quantity));
  }
  return Object.fromEntries(products.flatMap((product) => {
    const number = [`${product.set}-1`, `${product.set}-0`].find((id) => bySet.has(id));
    const row = bySet.get(number);
    const parts = Number(row?.num_parts ?? 0);
    const minifigs = figureCounts.get(firstInventory.get(number)?.id) ?? 0;
    const blindBox = product.theme === 'Collectible Minifigures' || bySet.has(`${product.set}-2`);
    const facts = {
      year: row && Number(row.year),
      // An empty inventory means nobody has listed the set yet, not that it has no minifigures.
      // DUPLO figures are not catalogued as minifigures, so their count of 0 is not reliable.
      minifigs: minifigs || (parts && product.theme !== 'DUPLO') ? minifigs : undefined,
      // Boxes with several variants have no single piece count.
      pieces: !product.pieces && parts && !blindBox ? parts : undefined,
      age: !/\d/.test(product.age ?? '') ? statedAge(guides[product.set]) : undefined,
    };
    const known = Object.fromEntries(Object.entries(facts).filter(([, value]) => value !== undefined));
    return Object.keys(known).length ? [[product.set, known]] : [];
  }).sort(([a], [b]) => a.localeCompare(b, 'en-GB', { numeric: true })));
}

async function table(name, directory) {
  const path = directory && join(directory, `${name}.csv.gz`);
  let bytes;
  if (path && existsSync(path)) bytes = readFileSync(path);
  else {
    const response = await fetch(`https://cdn.rebrickable.com/media/downloads/${name}.csv.gz`, {
      headers: { 'User-Agent': 'ZoeBrick catalogue sync (https://zoebrick.com)' },
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`Rebrickable returned HTTP ${response.status} for ${name}`);
    bytes = Buffer.from(await response.arrayBuffer());
  }
  return [name, parseCsv(gunzipSync(bytes).toString('utf8'), schemas[name])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { fullCatalogue } = await loadCatalogueData('app/catalogue-bootstrap.ts');
  const tables = Object.fromEntries(await Promise.all(Object.keys(schemas).map((name) => table(name, process.argv[2]))));
  const guides = JSON.parse(readFileSync('data/rich-set-content.json', 'utf8'));
  const facts = setFacts(fullCatalogue().products, tables, guides);
  writeFileSync('data/set-facts.json', `{\n${Object.entries(facts)
    .map(([set, values]) => `  ${JSON.stringify(set)}: ${JSON.stringify(values)}`).join(',\n')}\n}\n`);
  console.log(`Recorded facts for ${Object.keys(facts).length} sets.`);
}
