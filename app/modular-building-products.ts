import type { Product } from './catalogue-types';

// Exact -1 records from the 22 November 2026 Rebrickable set and theme dumps.
const modularBuildings = [
  ['10182', 'Cafe Corner', '2007', 2058],
  ['10197', 'Fire Brigade', '2009', 2236],
  ['10218', 'Pet Shop', '2011', 2034],
  ['10224', 'Town Hall', '2012', 2772],
  ['10230', 'Mini Modulars', '2012', 1356],
  ['10232', 'Palace Cinema', '2013', 2194],
  ['10246', "Detective's Office", '2015', 2262],
  ['10251', 'Brick Bank', '2016', 2384],
  ['10278', 'Police Station', '2021', 2923],
] as const;

export const modularBuildingProducts = modularBuildings.map(([set, name, release, pieces]): Product => ({
  set,
  name: `Lego ${set} ${name}`,
  theme: 'Modular Buildings',
  pieces,
  age: '',
  rrp: null,
  price: null,
  retailer: '',
  release,
  month: '',
  status: '',
  quality: 'Rebrickable catalogue data',
  source: 'https://cdn.rebrickable.com/media/downloads/sets.csv.gz',
  image: null,
  color: '#8b715c',
}));
