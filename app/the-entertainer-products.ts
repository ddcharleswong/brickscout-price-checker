import type { Product } from './catalogue-types';

// Keep the initial catalogue entries even if a set leaves the retailer feed.
const listedSets = [
  {
    "set": "72155",
    "name": "Lego 72155 SMART Play Compatible Berry Bash with Bulbasaur and Bidoof Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207904&a=3170632&m=1736"
  },
  {
    "set": "72156",
    "name": "Lego 72156 SMART Play Compatible Trainer’s Buggy Adventure With Squirtle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207987&a=3170632&m=1736"
  },
  {
    "set": "72157",
    "name": "Lego 72157 SMART Play Compatible Charmander and Geodude’s Cavern Clash Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909208021&a=3170632&m=1736"
  },
  {
    "set": "72159",
    "name": "Lego 72159 SMART Play Compatible Jigglypuff Concert Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207835&a=3170632&m=1736"
  },
  {
    "set": "72161",
    "name": "Lego 72161 SMART Play Compatible Drone Search for Mythical Mew Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207791&a=3170632&m=1736"
  },
  {
    "set": "72162",
    "name": "Lego 72162 SMART Play Compatible Eevee And Lapras’s Treasure Hunt Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207918&a=3170632&m=1736"
  },
  {
    "set": "72163",
    "name": "Lego 72163 SMART Play Compatible Mewtwo’s Lab Break Toy Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207957&a=3170632&m=1736"
  },
  {
    "set": "72165",
    "name": "Lego 72165 SMART Play Compatible Umbreon vs. Garchomp Championship Battle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909208020&a=3170632&m=1736"
  },
  {
    "set": "72166",
    "name": "Lego 72166 SMART Play Compatible Cubone and Gengar’s Spooky Showdown Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207946&a=3170632&m=1736"
  },
  {
    "set": "72167",
    "name": "Lego 72167 With SMART Brick Charizard vs. Jolteon Ultimate Battle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.awin1.com/pclick.php?p=44909207837&a=3170632&m=1736"
  },
  {
    "set": "75421",
    "name": "Lego 75421 SMART Play With SMART Brick Darth Vader's TIE Fighter Construction Set",
    "theme": "Star Wars",
    "source": "https://www.awin1.com/pclick.php?p=43747369390&a=3170632&m=1736"
  },
  {
    "set": "75423",
    "name": "Lego 75423 SMART Play With SMART Brick Luke’s Red Five X-Wing Construction Set",
    "theme": "Star Wars",
    "source": "https://www.awin1.com/pclick.php?p=43655069924&a=3170632&m=1736"
  },
  {
    "set": "75424",
    "name": "Lego 75424 SMART Play Compatible AT-ST Attack On Endor Construction Set",
    "theme": "Star Wars",
    "source": "https://www.awin1.com/pclick.php?p=43825284997&a=3170632&m=1736"
  },
  {
    "set": "75425",
    "name": "Lego 75425 SMART Play Compatible Mos Eisley Cantina Construction Set",
    "theme": "Star Wars",
    "source": "https://www.awin1.com/pclick.php?p=43825285034&a=3170632&m=1736"
  },
  {
    "set": "75427",
    "name": "Lego 75427 SMART Play With SMART Brick Throne Room Duel and A-Wing Construction Set",
    "theme": "Star Wars",
    "source": "https://www.awin1.com/pclick.php?p=43655070058&a=3170632&m=1736"
  }
];

export const theEntertainerProducts: Product[] = listedSets.map((set) => ({
  ...set,
  pieces: null,
  age: '—',
  rrp: null,
  price: null,
  retailer: '',
  release: '—',
  month: '',
  status: '',
  quality: 'UK retailer',
  image: null,
  color: '#52657c',
}));
