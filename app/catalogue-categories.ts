import type { Product } from './catalogue-types';

export const featuredCategories = ['Star Wars', 'City', 'F1'];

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
  return category === 'All themes' ||
    (category === 'F1' ? Boolean(f1MatchedTerm(product.name)) : product.theme === category);
}
