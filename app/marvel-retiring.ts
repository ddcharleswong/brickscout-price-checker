import officialImages from '@/lego_og_images.json';
import { legoUkOfficialPrices, legoUkPriceChecked } from './lego-uk-official-prices';

export const marvelRetirementChecked = '24 Nov 2026';

const sets = {
  '76294': 'X-Men: The X-Mansion',
  '76307': 'Iron Man Mech vs. Ultron',
  '76308': 'Spider-Man Mech vs. Anti-Venom',
  '76309': 'Spider-Man vs. Venom Muscle Car',
  '76313': 'MARVEL Logo & Minifigures',
  '76315': "Iron Man's Laboratory: Hall of Armor",
  '76316': 'Fantastic Four vs. Galactus Construction Figure',
  '76317': "Peter Parker's Apartment",
  '76320': 'Iron Man & War Machine vs. Hammer Drones',
  '76321': 'Spider-Man vs. Doc Ock Subway Train Scene',
  '76322': 'Avengers: Endgame Thor vs. Chitauri',
  '76323': 'Avengers: Endgame Final Battle',
  '76324': 'Spider-Man vs. Oscorp',
  '76325': 'Avengers: Age of Ultron Quinjet',
  '76326': 'Iron Spider-Man Bust',
  '76327': 'Iron Man MK4 Bust',
  '76329': "Miles Morales' Mask",
};

const officialSpecs: Record<string, { pieces: number; age: string }> = {
  '76317': { pieces: 394, age: '8+' },
  '76320': { pieces: 204, age: '7+' },
  '76326': { pieces: 379, age: '18+' },
  '76327': { pieces: 436, age: '18+' },
};

const retiringImages: Record<string, string> = {
  ...officialImages,
  '76317': 'https://www.lego.com/cdn/cs/set/assets/bltb94f7195bd208380/76317_Prod.png',
  '76320': 'https://www.lego.com/cdn/cs/set/assets/blt432d46fc27e0198a/76320_Prod.png',
};

export const marvelRetiring = Object.entries(sets).map(([set, name]) => {
  const { url: officialSource, rrp } = set === '76320'
    ? { url: 'https://www.lego.com/en-gb/product/iron-man-war-machine-vs-hammer-drones-76320', rrp: 17.99 }
    : legoUkOfficialPrices[set];
  return {
    set,
    name,
    officialSource,
    rrp,
    rrpChecked: set === '76320' ? marvelRetirementChecked : legoUkPriceChecked,
    image: retiringImages[set],
    specs: officialSpecs[set],
  };
});
