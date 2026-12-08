import type { Product } from './catalogue-types';

// Keep the initial catalogue entries even if a set leaves the retailer feed.
const listedSets = [
  {
    "set": "72155",
    "name": "Lego 72155 SMART Play Compatible Berry Bash with Bulbasaur and Bidoof Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Berry-Bash-with-Bulbasaur-and-Bidoof-Construction-Set-72155/p/582558"
  },
  {
    "set": "72156",
    "name": "Lego 72156 SMART Play Compatible Trainer’s Buggy Adventure With Squirtle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Trainer%E2%80%99s-Buggy-Adventure-With-Squirtle-Construction-Set-72156/p/582559"
  },
  {
    "set": "72157",
    "name": "Lego 72157 SMART Play Compatible Charmander and Geodude’s Cavern Clash Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Charmander-and-Geodude%E2%80%99s-Cavern-Clash-Construction-Set-72157/p/582560"
  },
  {
    "set": "72159",
    "name": "Lego 72159 SMART Play Compatible Jigglypuff Concert Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Jigglypuff-Concert-Construction-Set-72159/p/582561"
  },
  {
    "set": "72161",
    "name": "Lego 72161 SMART Play Compatible Drone Search for Mythical Mew Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Drone-Search-for-Mythical-Mew-Construction-Set-72161/p/582563"
  },
  {
    "set": "72162",
    "name": "Lego 72162 SMART Play Compatible Eevee And Lapras’s Treasure Hunt Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Eevee-And-Lapras%E2%80%99s-Treasure-Hunt-Construction-Set-72162/p/582564"
  },
  {
    "set": "72163",
    "name": "Lego 72163 SMART Play Compatible Mewtwo’s Lab Break Toy Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Mewtwo%E2%80%99s-Lab-Break-Toy-Construction-Set-72163/p/582565"
  },
  {
    "set": "72165",
    "name": "Lego 72165 SMART Play Compatible Umbreon vs. Garchomp Championship Battle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Umbreon-vs-Garchomp-Championship-Battle-Construction-Set-72165/p/582567"
  },
  {
    "set": "72166",
    "name": "Lego 72166 SMART Play Compatible Cubone and Gengar’s Spooky Showdown Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-SMART-Play-Compatible-Cubone-and-Gengar%E2%80%99s-Spooky-Showdown-Construction-Set-72166/p/582568"
  },
  {
    "set": "72167",
    "name": "Lego 72167 With SMART Brick Charizard vs. Jolteon Ultimate Battle Construction Set",
    "theme": "Pokémon",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Pokemon-With-SMART-Brick-Charizard-vs-Jolteon-Ultimate-Battle-Construction-Set-72167/p/582569"
  },
  {
    "set": "75421",
    "name": "Lego 75421 SMART Play With SMART Brick Darth Vader's TIE Fighter Construction Set",
    "theme": "Star Wars",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Star-Wars-SMART-Play-With-SMART-Brick-Darth-Vader%27s-TIE-Fighter-Construction-Set-75421/p/578318"
  },
  {
    "set": "75423",
    "name": "Lego 75423 SMART Play With SMART Brick Luke’s Red Five X-Wing Construction Set",
    "theme": "Star Wars",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Star-Wars-SMART-Play-With-SMART-Brick-Luke%E2%80%99s-Red-Five-X-Wing-Construction-Set-75423/p/578320"
  },
  {
    "set": "75424",
    "name": "Lego 75424 SMART Play Compatible AT-ST Attack On Endor Construction Set",
    "theme": "Star Wars",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Star-Wars-SMART-Play-Compatible-AT-ST-Attack-On-Endor-Construction-Set-75424/p/578321"
  },
  {
    "set": "75425",
    "name": "Lego 75425 SMART Play Compatible Mos Eisley Cantina Construction Set",
    "theme": "Star Wars",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Star-Wars-SMART-Play-Compatible-Mos-Eisley-Cantina-Construction-Set-75425/p/578322"
  },
  {
    "set": "75427",
    "name": "Lego 75427 SMART Play With SMART Brick Throne Room Duel and A-Wing Construction Set",
    "theme": "Star Wars",
    "source": "https://www.thetoyshop.com//construction-toys/building-blocks/LEGO-Star-Wars-SMART-Play-With-SMART-Brick-Throne-Room-Duel-and-A-Wing-Construction-Set-75427/p/578324"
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
