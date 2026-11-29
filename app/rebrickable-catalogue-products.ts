import type { Product } from './catalogue-types';

export const rebrickableCatalogueProducts: Product[] = [
  {
    set: '10307',
    name: 'Lego 10307 Eiffel Tower',
    theme: 'Icons',
    pieces: 10001,
    age: '18+',
    rrp: null,
    price: null,
    retailer: '',
    release: '2022',
    month: '',
    status: '',
    quality: 'Rebrickable catalogue matched',
    source: 'https://rebrickable.com/downloads',
    // The dump lists https://cdn.rebrickable.com/media/sets/10307-1.jpg.
    // Use the LEGO product photo already in the repository when that URL cannot be fetched.
    image: '/product-images/10307.jpg',
    notes: 'Rebrickable’s public catalogue supplies the name, theme, release year and piece count for 10307-1. The recommended age and UK RRP come from the LEGO UK product page. The photo is from the repository’s LEGO product image archive.',
    color: '#52657c',
  },
];
