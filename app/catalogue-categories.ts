import type { Product } from './catalogue-types';

import { normalizeCategoryQuery } from '@/lib/category-search.mjs';

const firstCategories = ['All themes', 'Star Wars', 'City', 'F1', 'Collectible Minifigures'];

const categoryAliases: Record<string, string> = {
  allsets: 'allthemes',
  starwar: 'starwars',
  cities: 'city',
  formula1: 'f1',
  formulaone: 'f1',
  speedchampionsf1: 'f1',
  speedchampionf1: 'f1',
  ideasandcuusoo: 'ideas',
  superheroesdc: 'dc',
  dccomicssuperheroes: 'dc',
  superheroesmarvel: 'marvel',
  marvelsuperheroes: 'marvel',
  sonicthehedgehog: 'sonic',
};

// Use the catalogue's plural spellings for singular English variants.
const pluralCategories = [
  'animals', 'botanicals', 'chinesetraditionalfestivals', 'collectibleminifigures',
  'editions', 'editionssports', 'games',
  'icons', 'ideas', 'minifigures', 'minions', 'modularbuildings',
  'monsterfighters', 'otherlegosets', 'speedchampions',
];
const singularAliases = new Map(pluralCategories.map((key) => [key.slice(0, -1), key]));

export function categoryKey(label: string) {
  const key = normalizeCategoryQuery(label);
  return Object.hasOwn(categoryAliases, key)
    ? categoryAliases[key]
    : singularAliases.get(key) ?? key;
}

export function categorySearchTerms(theme: string) {
  const key = categoryKey(theme);
  return [
    key,
    ...(key === 'modularbuildings' ? ['streetview', 'streetscape', 'street', '街景', 'modular', 'modulars'] : []),
    ...Object.keys(categoryAliases).filter((alias) => categoryAliases[alias] === key),
    ...[...singularAliases].filter(([, canonical]) => canonical === key).map(([alias]) => alias),
  ];
}

const canonicalLabels = new Map([
  ['brickheadz', 'BrickHeadz'], ['duplo', 'DUPLO'], ['gabbysdollhouse', "Gabby's Dollhouse"],
  ['ideas', 'Ideas'], ['dc', 'DC'], ['marvel', 'Marvel'], ['sonic', 'Sonic'],
]);

export function canonicalCategoryLabel(label: string) {
  return canonicalLabels.get(categoryKey(label)) ?? label;
}

export function catalogueThemes(products: readonly Pick<Product, 'theme'>[]) {
  const categories = new Map<string, string>();
  for (const label of [...firstCategories, ...products.map((p) => p.theme)]) {
    const key = categoryKey(label);
    if (!categories.has(key)) categories.set(key, canonicalCategoryLabel(label));
  }
  return [...categories.values()];
}

export function categoryLabel(theme: string) {
  if (theme === 'All themes') return 'All sets';
  return categoryKey(theme) === 'art' ? 'LEGO Art' : theme;
}

const f1NameTerms = [
  'McLaren MP4/4',
  'Williams Racing FW14B',
  'Ferrari F2004',
  'Scuderia Ferrari HP',
  'McLaren Mercedes Pit Stop',
  'Aston Martin Vantage Safety Car & AMR23',
];
const f1Pattern = /\b(?:Formula (?:1|One)|F1)\b/i;

export function f1MatchedTerm(name: string) {
  return name.replace(/\bMcLaren F1 LM\b/gi, '').match(f1Pattern)?.[0] ??
    f1NameTerms.find((term) => name.includes(term));
}

export function matchesCategory(product: Pick<Product, 'theme' | 'name'>, category: string) {
  const key = categoryKey(category);
  if (key === 'allthemes') return true;
  if (key === 'f1') return Boolean(f1MatchedTerm(product.name));
  // LEGO files its Dragon Ball sets under Icons, so they appear in both.
  if (key === 'dragonball' && /\bDragon Ball\b/i.test(product.name)) return true;
  return categoryKey(product.theme) === key;
}

export function categorySlug(theme: string) {
  return categoryKey(theme) === 'allthemes' ? 'all' : categoryKey(theme);
}

export function categoryHref(theme: string) {
  const slug = categorySlug(theme);
  return slug === 'all' ? '/#catalogue' : `/category/${slug}/`;
}
