import { recordedRelease } from './monthly-releases.mjs';

export const seasonalCategoryPath = '/category/seasonal/';

export const seasonalCollections = [
  {
    id: 'christmas',
    title: 'Christmas',
    enabled: true,
    window: { start: '12-01', end: '01-06' },
    homepage: {
      title: 'Christmas decorations special',
      description: 'Build a festive display with trees, ornaments and winter village favourites.',
      featured: ['40812', '40958', '40903', '41843', '40809', '40875'],
    },
    description: 'Explore Christmas decorations, winter village builds and Advent calendars from across the catalogue.',
    accents: { green: '#28594a', red: '#a04c50', gold: '#bc934d' },
    themes: ['Winter Village'],
    names: /\b(?:christmas|xmas|santa(?: claus|['’]s| minifigure)|mrs\.? claus|advent calendars?|winter village|poinsettias?|gingerbread|nutcrackers?|snow globes?)\b/i,
    seasonalNames: /\b(?:holiday (?:ornament|express train|house|train)|elf club house|buddy the elf|snowman ornaments?|winter (?:gazebo|snowball fight)|wintertime polar bears)\b/i,
    allow: {
      '10340': 'Wreath is a Christmas display build with evergreen foliage and berries.',
      '21330': 'Home Alone is a Christmas film, and LEGO describes the set as a festive display.',
      '40410': 'Charles Dickens Tribute depicts a scene from A Christmas Carol.',
      '40658': 'The Millennium Falcon Holiday Diorama depicts a Christmas party.',
      '40776': 'Hot Chocolate Stand is a winter village-style Christmas display build.',
    },
    deny: {
      '21351': 'The Nightmare Before Christmas is a Halloween crossover and is outside this decorations collection.',
      '40825': 'Explicit Halloween wreath.',
      '40957': 'Explicit spring wreath.',
      '40638': 'Heart ornament belongs with Valentine’s Day.',
      '60283': 'City holiday camper van uses holiday in the vacation sense.',
      '60454': 'City holiday adventure camper van uses holiday in the vacation sense.',
      '43256': 'Anna’s Sleigh Adventure is a Frozen story build.',
      '76469': 'Dobby is a Harry Potter house-elf.',
    },
  },
  // The LEGO.com product text names the holiday for each set listed by number below.
  {
    id: 'lunar-new-year', title: 'Lunar New Year', enabled: true,
    description: 'Explore LEGO sets for Lunar New Year, also called Chinese New Year or the Spring Festival, with zodiac animals, lion dances and lucky decorations.',
    themes: ['Chinese Traditional Festivals'],
    seasonalNames: /\b(?:year of the (?:rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig)|lion dance|spring festival|auspicious pixiu)\b/i,
    allow: {
      '40466': 'Chinese New Year Pandas is a BrickHeadz set for Chinese New Year.',
      '40673': 'Spring Festival Mickey Mouse is a BrickHeadz set for Lunar New Year.',
      '40678': 'Festival Calendar has a Lunar New Year build and a Dragon Boat Festival build.',
    },
    deny: {
      '80103': 'Dragon Boat Race belongs with the Dragon Boat Festival.',
      '80121': 'LEGO does not name a holiday for Ancient Moon-Gazing Inn.',
    },
  },
  {
    id: 'valentines', title: 'Valentine’s Day', enabled: true,
    description: 'Explore LEGO sets for Valentine’s Day, from hearts and love bears to roses that never fade.',
    seasonalNames: /\b(?:valentine|love letters|love bears|sweetheart tweety bird|heart ornament|hearts of love|hedgehog picnic date)\b/i,
    allow: {
      '10328': 'LEGO suggests Bouquet of Roses as a Valentine’s Day gift.',
      '10374': 'LEGO suggests Bouquet of Pink Roses as a Valentine’s Day gift.',
      '21365': 'LEGO suggests Love Birds as a Valentine’s Day gift.',
      '31214': 'LEGO suggests LOVE as a Valentine’s Day gift.',
      '40460': 'LEGO suggests Roses as a Valentine’s Day gift.',
    },
  },
  {
    id: 'easter', title: 'Easter', enabled: true,
    description: 'Explore LEGO sets for Easter, with bunnies, chicks, decorated eggs and spring displays.',
    seasonalNames: /\beaster\b/i,
    allow: {
      '40639': 'Bird’s Nest is a spring and Easter build with Easter eggs.',
      '40709': 'Spring Animal Playground is an Easter build with Easter eggs.',
      '40920': 'Bugs Bunny is sold as an Easter gift and decoration.',
      '40957': 'Spring Wreath has a bunny head and Easter egg decorations.',
    },
  },
  {
    id: 'dragon-boat-festival', title: 'Dragon Boat Festival', enabled: true,
    description: 'Explore LEGO sets for the Dragon Boat Festival, with a dragon boat race and a festival calendar.',
    allow: {
      '80103': 'Dragon Boat Race shows the festival’s boat race.',
      '40678': 'Festival Calendar has a Lunar New Year build and a Dragon Boat Festival build.',
    },
  },
  {
    id: 'halloween', title: 'Halloween', enabled: true,
    description: 'Explore LEGO sets for Halloween, with pumpkins, haunted scenes and a wreath.',
    seasonalNames: /\b(?:halloween|jack-o['’]-lantern)\b/i,
    allow: {
      '40900': 'Scary Haunted Tree is a Halloween display build.',
      '21351': 'The Nightmare Before Christmas includes the Halloween Town Hall.',
    },
  },
  {
    id: 'day-of-the-dead', title: 'Day of the Dead', enabled: true,
    description: 'Explore LEGO sets for the Day of the Dead (Día de los Muertos), with La Catrina and an altar.',
    seasonalNames: /\baltar of the dead\b/i,
    allow: {
      '21372': 'La Catrina is a decoration for the Day of the Dead.',
      '40492': 'La Catrina is the figure of the Day of the Dead.',
    },
  },
];

export const seasonalPath = (collection) => `/seasonal/${collection.id}/`;

export function inSeason(window, londonDay) {
  const day = londonDay.slice(5);
  const { start, end } = window;
  return start <= end ? day >= start && day <= end : day >= start || day <= end;
}

export function matchesSeasonalCollection(product, collection, isSeasonal) {
  if (Object.hasOwn(collection.deny ?? {}, product.set)) return false;
  if (Object.hasOwn(collection.allow ?? {}, product.set)) return true;
  return Boolean(collection.themes?.some((theme) =>
    [product.theme, product.subtheme].some((label) => label?.toLowerCase() === theme.toLowerCase()),
  ) || collection.names?.test(product.name) ||
    (isSeasonal(product) && collection.seasonalNames?.test(product.name)));
}

function releaseKey(product) {
  const release = recordedRelease(product);
  if (release) return `${release.month}-${String(release.day ?? 0).padStart(2, '0')}`;
  return /^\d{4}$/.test(product.release) ? product.release : '';
}

/** @template {{ set: string, name: string, theme: string, release: string, month: string }} T
 * @param {T[]} products
 */
export function seasonalProducts(products, collection, isSeasonal, isRetired) {
  return products.filter((product) => matchesSeasonalCollection(product, collection, isSeasonal))
    .sort((a, b) => Number(isRetired(a)) - Number(isRetired(b)) ||
      releaseKey(b).localeCompare(releaseKey(a)) ||
      b.set.localeCompare(a.set, 'en-GB', { numeric: true }));
}

// Run before the seasonal surface paints, then keep the London day current on open tabs.
export function seasonalClockScript(collections) {
  const windows = Object.fromEntries(collections.map(({ id, window }) => [id, window]));
  return `(() => {
    const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' });
    const windows = ${JSON.stringify(windows).replaceAll('<', '\\u003c')};
    const active = ${inSeason.toString()};
    const update = () => {
      const day = calendar.format(new Date());
      for (const [id, window] of Object.entries(windows)) {
        document.documentElement.setAttribute('data-season-' + id, active(window, day) ? 'on' : 'off');
      }
    };
    update();
    window.setInterval(update, 60000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
  })();`;
}

export function seasonalGateCss(collections) {
  return collections.map(({ id }) =>
    `[data-season-${id}="off"] [data-seasonal-surface="${id}"],html:not([data-season-${id}="on"]) [data-seasonal-surface="${id}"][data-seasonal-default="off"]{display:none}`,
  ).join('');
}

export function seasonalAccentStyle({ green, red, gold }) {
  return { '--season-green': green, '--season-red': red, '--season-gold': gold };
}
