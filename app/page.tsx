'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  Heart,
  Info,
  Menu,
  PackageSearch,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  X,
} from 'lucide-react';
import { taiwanProducts } from './taiwan-products';
import {
  hkListingSnapshot,
  hkListingSnapshotChecked,
} from './hk-listing-snapshot';

type PriceOffer = {
  retailer: string;
  country: 'UK' | 'HK' | 'TW';
  currency: 'GBP' | 'HKD' | 'TWD';
  price: number;
  url?: string;
  checked?: string;
  availability?: string;
  condition?: string;
};
type Product = {
  set: string;
  name: string;
  theme: string;
  pieces: number | null;
  age: string;
  rrp: number | null;
  price: number | null;
  retailer: string;
  release: string;
  month: string;
  status: string;
  quality: string;
  source: string;
  offers?: PriceOffer[];
  official?: boolean;
  sold?: boolean;
  discount?: number;
  exclusive?: boolean;
  minifigs?: number | null;
  notes?: string;
  hkPrice?: number;
  hkListPrice?: number;
  hkSource?: string;
  hkAvailability?: string;
  twPrice?: number | null;
  twListPrice?: number | null;
  twSource?: string;
  twAvailability?: string;
  image?: string;
  video?: string;
  checked?: string;
  color: string;
};
const lego = 'https://www.lego.com/en-gb/product/';
const smyths =
  'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/c/SM060107';
const jays2026 =
  'https://jaysbrickblog.com/complete-list-of-upcoming-2026-lego-sets/';
const brickFanaticsRetiring =
  'https://www.brickfanatics.com/every-lego-set-retiring-in-2026-august-update';
const legoRetiring = 'https://www.lego.com/en-gb/categories/last-chance-to-buy';
const retirementChecked = '7 Oct 2026';
type RetirementProduct = {
  set: string;
  name: string;
  theme: string;
  pieces: number | null;
  rrp: number | null;
  release: string;
  source: string;
  officialSource: string;
  image: string;
};
const legoOfficialRetiring: RetirementProduct[] = [
  {
    set: '21353',
    name: 'The Botanical Garden',
    theme: 'Ideas',
    pieces: 3792,
    rrp: 289.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/the-botanical-garden-21353',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt70b1f6881b0e0791/21353_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '21351',
    name: "Disney Tim Burton's The Nightmare Before Christmas",
    theme: 'Ideas',
    pieces: 2193,
    rrp: 169.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/disney-tim-burtons-the-nightmare-before-christmas-21351',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blta1405340d716cd20/21351_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '21333',
    name: 'Vincent van Gogh - The Starry Night',
    theme: 'Ideas',
    pieces: 2316,
    rrp: 149.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/vincent-van-gogh-the-starry-night-21333',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltc6d87e5e7bacb3ae/21333.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '10326',
    name: 'Natural History Museum',
    theme: 'Icons',
    pieces: 4014,
    rrp: 259.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/natural-history-museum-10326',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt08ba1f2bb5e8f2fb/10326.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '43263',
    name: 'Beauty and the Beast Castle',
    theme: 'Disney',
    pieces: 2916,
    rrp: 239.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/beauty-and-the-beast-castle-43263',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt72d352ea938eb694/43263_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '10341',
    name: 'NASA Artemis Space Launch System',
    theme: 'Icons',
    pieces: 3601,
    rrp: 219.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/nasa-artemis-space-launch-system-10341',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltd01c9a5d39a5b3bc/10341.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '10335',
    name: 'The Endurance',
    theme: 'Icons',
    pieces: 3011,
    rrp: 229.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource: 'https://www.lego.com/en-gb/product/the-endurance-10335',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt3d163abce4f7ba5f/10335_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '40516',
    name: 'Everyone Is Awesome',
    theme: 'Other',
    pieces: 346,
    rrp: 30.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/everyone-is-awesome-40516',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltced1e10e43211f84/40516_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '75367',
    name: 'Venator-Class Republic Attack Cruiser',
    theme: 'Star Wars',
    pieces: 5374,
    rrp: 559.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/venator-class-republic-attack-cruiser-75367',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt06c6593d8e8d1c13/75367.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '76437',
    name: "The Burrow – Collectors' Edition",
    theme: 'Harry Potter',
    pieces: 2405,
    rrp: 219.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/the-burrow-collectors-edition-76437',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltf77db79fda588d75/76437_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '43021',
    name: 'Nike Dunk Trickshot',
    theme: 'Nike',
    pieces: 454,
    rrp: 34.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/nike-dunk-trickshot-43021',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt01998cd6b54c0525/blt49a8a30e6a124751-43021_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '31378',
    name: 'Space Exploration Telescope',
    theme: 'Creator 3-in-1',
    pieces: 278,
    rrp: 29.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/space-exploration-telescope-31378',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt71fe323b45263a78/31378_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '75429',
    name: 'AT-AT Driver Helmet',
    theme: 'Star Wars',
    pieces: 730,
    rrp: 69.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/at-at-driver-helmet-75429',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltdd27a0cbc5886dd2/75429_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '75428',
    name: 'Battle Droid with STAP',
    theme: 'Star Wars',
    pieces: 1088,
    rrp: 119.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/battle-droid-with-stap-75428',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt5677559d5974a4f3/75428_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '76934',
    name: 'Ferrari F40 Supercar',
    theme: 'Speed Champions',
    pieces: 318,
    rrp: 20.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/ferrari-f40-supercar-76934',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt08aac0509cd0f13d/76934_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '76450',
    name: 'Book Nook: Hogwarts Express',
    theme: 'Harry Potter',
    pieces: 832,
    rrp: 89.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/book-nook-hogwarts-express-76450',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt86a28c5596668d3b/76450_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '75328',
    name: 'The Mandalorian Helmet',
    theme: 'Star Wars',
    pieces: 584,
    rrp: 59.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/the-mandalorian-helmet-75328',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blta6da339d766e9905/75328.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '76304',
    name: 'Batman Forever Batmobile',
    theme: 'Batman',
    pieces: 909,
    rrp: 89.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/batman-forever-batmobile-76304',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltadc1db6fcaf2a3ad/76304_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '31216',
    name: 'Keith Haring - Dancing Figures',
    theme: 'Art',
    pieces: 1773,
    rrp: 104.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/keith-haring-dancing-figures-31216',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt709d460037ccde76/31216_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '76447',
    name: 'Hogwarts Castle: Flying Lessons',
    theme: 'Harry Potter',
    pieces: 651,
    rrp: 69.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/hogwarts-castle-flying-lessons-76447',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltca42229884f56fed/76447_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '21355',
    name: 'The Evolution of STEM',
    theme: 'Ideas',
    pieces: 879,
    rrp: 69.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource:
      'https://www.lego.com/en-gb/product/the-evolution-of-stem-21355',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt9ea99aea2b526f91/21355_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '31174',
    name: 'Retro Telephone',
    theme: 'Creator 3-in-1',
    pieces: 383,
    rrp: 24.99,
    release: 'Retiring soon',
    source: legoRetiring,
    officialSource: 'https://www.lego.com/en-gb/product/retro-telephone-31174',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt405411348a5c6538/31174_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
].filter(
  (product, index, all) =>
    all.findIndex((candidate) => candidate.set === product.set) === index,
);
const retirementCandidates: RetirementProduct[] = [
  {
    set: '75192',
    name: 'Millennium Falcon',
    theme: 'Star Wars',
    pieces: 7541,
    rrp: 734.99,
    release: '14 Sep 2017',
    source: 'https://www.brickfanatics.com/go/75192',
    officialSource:
      'https://www.lego.com/en-gb/product/millennium-falcon-75192',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt3349f56c6f192e18/75192_Prod.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '75367',
    name: 'Venator-Class Republic Attack Cruiser',
    theme: 'Star Wars',
    pieces: 5374,
    rrp: 559.99,
    release: '1 Oct 2023',
    source: 'https://www.brickfanatics.com/go/75367',
    officialSource:
      'https://www.lego.com/en-gb/product/venator-class-republic-attack-cruiser-75367',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt06c6593d8e8d1c13/75367.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
  {
    set: '21360',
    name: 'Willy Wonka & the Chocolate Factory',
    theme: 'Ideas',
    pieces: 2025,
    rrp: 199.99,
    release: '15 Sep 2025',
    source: 'https://www.brickfanatics.com/go/21360',
    officialSource:
      'https://www.lego.com/en-gb/product/willy-wonka-the-chocolate-factory-21360',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt4a296fcbadbe75bd/21360_Prod_en-gb.png?fit=crop&quality=80&width=400&height=400&dpr=1',
  },
];
const baseProducts: Product[] = [
  {
    set: '11390',
    name: 'Dragon Ball: Shenron & Goku',
    theme: 'Icons',
    pieces: 1764,
    age: '18+',
    rrp: 129.99,
    price: 129.99,
    retailer: 'LEGO UK',
    release: '4 Nov 2026',
    month: 'November 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source: 'https://www.lego.com/en-gb/product/dragon-ball-shenron-goku-11390',
    official: true,
    exclusive: true,
    minifigs: 1,
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltd7e602957cfcae53/11390_Prod.png?fit=bounds&format=jpg&quality=80&width=800&height=800&dpr=1',
    video:
      'https://www.lego.com/cdn/cs/set/assets/blt14b0e0ca91f02612/11390_AID261GLc1ed8164_ShopperVideo_30s_16x9_WoText.mp4',
    checked: '7 Oct 2026',
    notes:
      'Official LEGO UK listing: £129.99, 1,764 pieces; LEGO Insiders early access 1 Nov 2026, general release 4 Nov 2026.',
    color: '#168c54',
  },

  {
    set: '21065',
    name: 'Sagrada Família',
    theme: 'Architecture',
    pieces: 12060,
    age: '18+',
    rrp: 649.99,
    price: 649.99,
    retailer: 'LEGO UK',
    release: '1 Nov 2026',
    month: 'November 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: 'https://www.lego.com/en-gb/product/sagrada-familia-21065',
    official: true,
    exclusive: true,
    checked: '7 Oct 2026',
    notes:
      'Official LEGO UK listing: £649.99, 12,060 pieces, dispatch from 1 Nov 2026.',
    color: '#b58b61',
  },
  {
    set: '21067',
    name: 'Tower Bridge',
    theme: 'Architecture',
    pieces: 3745,
    age: '18+',
    rrp: 269.99,
    price: 269.99,
    retailer: 'LEGO UK',
    release: 'Available now',
    month: 'Current',
    status: 'Available',
    quality: 'Official verified',
    source: 'https://www.lego.com/en-gb/product/tower-bridge-21067',
    offers: [
      {
        retailer: 'Smyths Toys',
        country: 'UK',
        currency: 'GBP',
        price: 229.99,
        url: 'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-icons/lego-architecture-21067-tower-bridge-set-for-adults/p/259096',
        checked: '7 Oct 2026',
        availability: 'In stock · offer shown 2–8 Oct 2026',
      },
      {
        retailer: 'Argos',
        country: 'UK',
        currency: 'GBP',
        price: 270,
        url: 'https://www.argos.co.uk/product/9598434',
        checked: '7 Oct 2026',
        availability: 'Stock check required',
      },
      {
        retailer: 'HobbyDigi',
        country: 'HK',
        currency: 'HKD',
        price: 1769,
        url: 'https://www.hobbydigi.com/en_us/lego/legor-21067-architecture-tower-bridge',
        checked: '7 Oct 2026',
        availability: 'In stock · new condition · HK$2,299 regular price',
      },
      {
        retailer: 'toysdotcom (Carousell)',
        country: 'HK',
        currency: 'HKD',
        price: 1700,
        url: 'https://www.carousell.com.hk/p/%F0%9F%92%AF%E6%95%B8%E5%8D%83%E5%A5%BD%E8%A9%95-%E4%BF%A1%E5%BF%83%E4%BF%9D%E8%AD%89-lego-21067-tower-bridge-%E5%85%A8%E6%96%B0%E6%9C%AA%E9%96%8B-%E6%AD%A3%E7%89%88%E6%AD%A3%E8%B2%A8-%E6%AD%A3%E5%83%B9-2299-1453894421/',
        checked: '7 Oct 2026',
        availability:
          'HK$1,700 asking price; search result describes item as new; direct listing availability unconfirmed',
      },
    ],
    official: true,
    checked: '7 Oct 2026',
    hkPrice: 1769,
    hkListPrice: 2299,
    hkSource:
      'https://www.hobbydigi.com/en_us/lego/legor-21067-architecture-tower-bridge',
    hkAvailability: 'In stock · new condition',
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt1f525e9848d6a7c2/bltdc033ed672251563-21067_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    notes:
      'LEGO UK official listing checked 7 Oct 2026: £269.99, available now; 3,745 pieces. HobbyDigi Hong Kong checked 7 Oct 2026: HK$1,769 special price (regular HK$2,299), in stock, new condition. Smyths and Argos UK offers checked separately.',
    color: '#697f91',
  },
  {
    set: '43267',
    name: 'Princess Castle & Royal Pets',
    theme: 'Disney',
    pieces: null,
    age: '—',
    rrp: 109.99,
    price: 109.99,
    retailer: 'LEGO UK',
    release: 'Ships by 4 Nov 2026',
    month: 'November 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source:
      'https://www.lego.com/en-gb/product/princess-castle-royal-pets-43267',
    official: true,
    checked: '7 Oct 2026',
    notes:
      'LEGO UK shipping date confirmed; original launch date not established.',
    color: '#b86bb4',
  },
  {
    set: '76338',
    name: 'Mech Battle: Spider-Man vs. Doc Ock',
    theme: 'Marvel',
    pieces: null,
    age: '—',
    rrp: 24.99,
    price: 24.99,
    retailer: 'LEGO UK',
    release: 'Ships by 5 Nov 2026',
    month: 'November 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source:
      'https://www.lego.com/en-gb/product/mech-battle-spider-man-vs-doc-ock-76338',
    official: true,
    checked: '7 Oct 2026',
    notes: 'LEGO UK shipping date confirmed.',
    color: '#bd383a',
  },
  {
    set: '76343',
    name: 'Epic Battle: Hulkbuster vs. The Hulk',
    theme: 'Marvel',
    pieces: null,
    age: '—',
    rrp: 44.99,
    price: 44.99,
    retailer: 'LEGO UK',
    release: 'Ships by 5 Nov 2026',
    month: 'November 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source:
      'https://www.lego.com/en-gb/product/epic-battle-hulkbuster-vs-the-hulk-76343',
    official: true,
    checked: '7 Oct 2026',
    notes: 'LEGO UK shipping date confirmed.',
    color: '#438956',
  },
  {
    set: '71053',
    name: 'Shrek Series',
    theme: 'Minifigures',
    pieces: 7,
    age: '6+',
    rrp: 3.49,
    price: 3.49,
    retailer: 'LEGO UK',
    release: 'Available now',
    month: 'Recent',
    status: 'Available',
    quality: 'Secondary source',
    source:
      'https://jaysbrickblog.com/news/lego-shrek-collectible-minifigures-series-71053-officially-revealed-september-2026',
    minifigs: 1,
    checked: '7 Oct 2026',
    notes:
      'Secondary reporting describes the 1 Sep 2026 release and 12-figure series; official listing details still need verification.',
    color: '#568d43',
  },
  {
    set: '11385',
    name: 'Star Trek: U.S.S. Enterprise NCC-1701™ Bridge',
    theme: 'Icons',
    pieces: 1701,
    age: '18+',
    rrp: 159.99,
    price: 159.99,
    retailer: 'LEGO UK',
    release: 'Available now',
    month: 'Recent',
    status: 'Available',
    quality: 'Official verified',
    source:
      'https://www.lego.com/en-gb/product/star-trek-uss-enterprise-ncc-1701-bridge-11385',
    official: true,
    exclusive: true,
    minifigs: 8,
    checked: '7 Oct 2026',
    notes: 'Official LEGO UK listing: £159.99, 1,701 pieces and 8 minifigures.',
    color: '#527a9c',
  },
  {
    set: '42228',
    name: 'McLaren MCL39 F1® Car',
    theme: 'Technic',
    pieces: 1675,
    age: '18+',
    rrp: 199.99,
    price: 199.99,
    retailer: 'LEGO UK',
    release: 'Available now',
    month: 'Recent',
    status: 'Available',
    quality: 'Official verified',
    source: 'https://www.lego.com/en-gb/product/mclaren-mcl39-f1-car-42228',
    official: true,
    exclusive: true,
    minifigs: 0,
    checked: '7 Oct 2026',
    notes:
      'Official LEGO UK listing: £199.99, 1,675 pieces; 1:8 scale Technic Formula 1 model.',
    color: '#e46b26',
  },
  {
    set: '42179',
    name: 'Planet Earth and Moon in Orbit',
    theme: 'Technic',
    pieces: 526,
    age: '10+',
    rrp: 69.99,
    price: 69.99,
    retailer: 'LEGO UK',
    release: 'Retiring soon',
    month: 'Current',
    status: 'Research needed',
    quality: 'Unverified',
    source: 'https://www.lego.com/en-us/categories/last-chance-to-buy',
    minifigs: 0,
    notes:
      'Verify membership in the live LEGO UK Last Chance to Buy listing before showing an official retirement label.',
    color: '#428c79',
  },
  {
    set: '43217',
    name: "'Up' House",
    theme: 'Disney',
    pieces: 598,
    age: '9+',
    rrp: 49.99,
    price: 49.99,
    retailer: 'LEGO UK',
    release: 'Retiring soon',
    month: 'Current',
    status: 'Research needed',
    quality: 'Unverified',
    source: 'https://www.lego.com/en-us/categories/last-chance-to-buy',
    minifigs: 2,
    notes:
      'Verify membership in the live LEGO UK Last Chance to Buy listing before showing an official retirement label.',
    color: '#5ba6bd',
  },

  {
    set: '40865',
    name: 'Buddy the Elf',
    theme: 'Seasonal',
    pieces: null,
    age: '—',
    rrp: 34.99,
    price: 34.99,
    retailer: 'Reported UK RRP',
    release: 'Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "UK RRP reported by Jay's Brick Blog; exact October date and retailer availability not yet verified.",
    color: '#3f925f',
  },
  {
    set: '40958',
    name: 'Christmas Stocking',
    theme: 'Seasonal',
    pieces: null,
    age: '—',
    rrp: 29.99,
    price: 29.99,
    retailer: 'Reported UK RRP',
    release: 'Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "UK RRP reported by Jay's Brick Blog; exact October date and retailer availability not yet verified.",
    color: '#b92f3a',
  },
  {
    set: '40866',
    name: "Santa's Sleigh Adventure",
    theme: 'Seasonal',
    pieces: null,
    age: '—',
    rrp: 24.99,
    price: 24.99,
    retailer: 'Reported UK RRP',
    release: 'Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "UK RRP reported by Jay's Brick Blog; exact October date and retailer availability not yet verified.",
    color: '#c33b35',
  },
  {
    set: '40862',
    name: 'Holiday Ornament Selection',
    theme: 'Seasonal',
    pieces: null,
    age: '—',
    rrp: 10.99,
    price: 10.99,
    retailer: 'Reported UK RRP',
    release: 'Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "UK RRP reported by Jay's Brick Blog; exact October date and retailer availability not yet verified.",
    color: '#267f68',
  },
  {
    set: '76348',
    name: 'Epic Battle: Avengers: Doomsday',
    theme: 'Marvel',
    pieces: null,
    age: '—',
    rrp: 89.99,
    price: 89.99,
    retailer: 'Reported UK RRP',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; retailer availability not yet verified.",
    color: '#a82e35',
  },
  {
    set: '76352',
    name: 'Doomsday New Avengers Tower',
    theme: 'Marvel',
    pieces: null,
    age: '—',
    rrp: 99.99,
    price: 99.99,
    retailer: 'Reported UK RRP',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; retailer availability not yet verified.",
    color: '#314f79',
  },
  {
    set: '72154',
    name: 'Iconic Trainer Moments Poké Ball',
    theme: 'Pokémon',
    pieces: null,
    age: '—',
    rrp: 229.99,
    price: 229.99,
    retailer: 'Reported UK RRP',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; retailer availability not yet verified.",
    color: '#d4473d',
  },
  {
    set: '40868',
    name: 'Up-Scaled Red Minifigure',
    theme: 'Pokémon',
    pieces: null,
    age: '—',
    rrp: 69.99,
    price: 69.99,
    retailer: 'Reported UK RRP',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Upcoming',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; retailer availability not yet verified.",
    color: '#d33c32',
  },
  {
    set: '11386',
    name: 'SpongeBob SquarePants: Bikini Bottom',
    theme: 'Icons',
    pieces: null,
    age: '18+',
    rrp: 189.99,
    price: 189.99,
    retailer: 'Reported UK RRP',
    release: '1 Sep 2026',
    month: 'September 2026',
    status: 'Recently released',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; live retailer price not yet verified.",
    color: '#e7bf37',
  },

  {
    set: '11383',
    name: 'Mayor Manor',
    theme: 'Icons',
    pieces: null,
    age: '18+',
    rrp: 99.99,
    price: 99.99,
    retailer: 'Reported UK RRP',
    release: '1 Sep 2026',
    month: 'September 2026',
    status: 'Recently released',
    quality: 'Secondary source',
    source: jays2026,
    notes:
      "Release date and UK RRP reported by Jay's Brick Blog; live retailer price not yet verified.",
    color: '#8b715c',
  },
  {
    set: '21371',
    name: 'Wallace & Gromit',
    theme: 'Ideas',
    pieces: 1038,
    age: '18+',
    rrp: 89.99,
    price: 89.99,
    retailer: 'LEGO UK',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: lego + 'wallace-gromit-21371',
    official: true,
    sold: true,
    minifigs: 0,
    hkSource: 'https://www.lego.com/zh-hk/product/wallace-gromit-21371',
    color: '#f4b342',
  },
  {
    set: '72306',
    name: 'PlayStation',
    theme: 'Icons',
    pieces: 1911,
    age: '18+',
    rrp: 139.99,
    price: 139.99,
    retailer: 'LEGO UK',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source: lego + 'playstation-72306',
    official: true,
    exclusive: true,
    sold: false,
    hkSource: 'https://www.lego.com/zh-hk/product/playstation-72306',
    color: '#5078c8',
  },
  {
    set: '21373',
    name: 'Downton Abbey',
    theme: 'Ideas',
    pieces: 4711,
    age: '18+',
    rrp: 269.99,
    price: 269.99,
    retailer: 'LEGO UK',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source:
      'https://www.lego.com/en-us/aboutus/news/2026/september/downton-abbey-makes-a-grand-debut-in-lego-brick-form',
    official: true,
    exclusive: true,
    minifigs: 13,
    color: '#8c725a',
  },
  {
    set: '11379',
    name: 'Bookstore: Book Nook',
    theme: 'Icons',
    pieces: null,
    age: '18+',
    rrp: 119.99,
    price: 119.99,
    retailer: 'LEGO UK',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: lego + 'bookstore-book-nook-11379',
    official: true,
    exclusive: true,
    color: '#7a4f34',
  },
  {
    set: '76787',
    name: 'Wednesday Backpack',
    theme: 'Wednesday',
    pieces: 401,
    age: '9+',
    rrp: 34.99,
    price: 34.99,
    retailer: 'LEGO UK',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: lego + 'wednesday-backpack-76787',
    official: true,
    minifigs: 2,
    color: '#60557e',
  },
  {
    set: '76347',
    name: 'Avengers: Doomsday Quinjet',
    theme: 'Marvel',
    pieces: 433,
    age: '9+',
    rrp: 54.99,
    price: 54.99,
    retailer: 'LEGO UK',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: lego + 'avengers-doomsday-quinjet-76347',
    official: true,
    minifigs: 4,
    color: '#a62d35',
  },
  {
    set: '40880',
    name: 'Avengers: Doomsday Heroes & Villain',
    theme: 'Marvel',
    pieces: 467,
    age: '10+',
    rrp: 34.99,
    price: 34.99,
    retailer: 'LEGO UK',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source: lego + 'avengers-doomsday-heroes-villain-40880',
    official: true,
    exclusive: true,
    color: '#a62d35',
  },
  {
    set: '75457',
    name: 'Executor Super Star Destroyer',
    theme: 'Star Wars',
    pieces: 6130,
    age: '18+',
    rrp: 649.99,
    price: 649.99,
    retailer: 'LEGO UK',
    release: '4 Oct 2026',
    month: 'October 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source: lego + 'executor-super-star-destroyer-75457',
    official: true,
    exclusive: true,
    minifigs: 7,
    color: '#515b69',
  },
  {
    set: '40874',
    name: "Santa's Holiday Countdown",
    theme: 'Seasonal',
    pieces: null,
    age: '10+',
    rrp: 54.99,
    price: 54.99,
    retailer: 'LEGO UK',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Pre-order',
    quality: 'Official verified',
    source: lego + 'santas-holiday-countdown-40874',
    official: true,
    exclusive: true,
    color: '#b73534',
  },
  {
    set: '40875',
    name: 'Up-Scaled Mrs. Claus Minifigure',
    theme: 'Seasonal',
    pieces: null,
    age: '10+',
    rrp: 54.99,
    price: 54.99,
    retailer: 'LEGO UK',
    release: '1 Oct 2026',
    month: 'October 2026',
    status: 'Coming soon',
    quality: 'Official verified',
    source: lego + 'up-scaled-mrs-claus-minifigure-40875',
    official: true,
    color: '#d2524a',
  },
  {
    set: '72152',
    name: 'Pikachu and Poké Ball',
    theme: 'Pokémon',
    pieces: 2050,
    age: '18+',
    rrp: 179.99,
    price: 134.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Cross-checked',
    source: smyths,
    official: false,
    sold: true,
    discount: 25,
    color: '#f4cb36',
  },
  {
    set: '72160',
    name: 'Arcanine',
    theme: 'Pokémon',
    pieces: null,
    age: '—',
    rrp: 89.99,
    price: 71.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 20,
    color: '#e97a30',
  },
  {
    set: '72164',
    name: 'SMART Play: Training House with Pikachu',
    theme: 'Pokémon',
    pieces: null,
    age: '—',
    rrp: null,
    price: 59.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer data only',
    source: smyths,
    color: '#f1c634',
  },
  {
    set: '60502',
    name: 'Airport with Airplane',
    theme: 'City',
    pieces: null,
    age: '—',
    rrp: 89.99,
    price: 66.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-city/c/SM06010702',
    discount: 26,
    color: '#3d8fc9',
  },
  {
    set: '60510',
    name: 'City Advent Calendar 2026',
    theme: 'City',
    pieces: null,
    age: '—',
    rrp: null,
    price: 22.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Seasonal',
    status: 'Available',
    quality: 'Retailer data only',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-city/c/SM06010702',
    color: '#4b9ec9',
  },
  {
    set: '42704',
    name: 'Heartlake City Grand Hotel',
    theme: 'Friends',
    pieces: 1406,
    age: '—',
    rrp: 139.99,
    price: 124.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-friends/lego-friends-42704-heartlake-city-grand-hotel-set/p/259071',
    minifigs: 6,
    discount: 11,
    color: '#c94e92',
  },
  {
    set: '42652',
    name: 'Friendship Tree House Hangout',
    theme: 'Friends',
    pieces: 701,
    age: '—',
    rrp: 59.99,
    price: 44.99,
    retailer: 'Smyths Toys',
    release: '2025',
    month: 'Current',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-friends/lego-friends-42652-friendship-tree-house-hangout-set/p/243544',
    minifigs: 4,
    discount: 25,
    color: '#d05e9f',
  },
  {
    set: '75455',
    name: 'Boba Fett',
    theme: 'Star Wars',
    pieces: null,
    age: '18+',
    rrp: 149.99,
    price: 127.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-star-wars/c/SM06010709',
    discount: 15,
    color: '#607366',
  },
  {
    set: '75456',
    name: 'Star Wars Advent Calendar 2026',
    theme: 'Star Wars',
    pieces: null,
    age: '—',
    rrp: 29.99,
    price: 24.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Seasonal',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-star-wars/c/SM06010709',
    discount: 16,
    color: '#4d617c',
  },
  {
    set: '76435',
    name: 'Hogwarts Castle: The Great Hall',
    theme: 'Harry Potter',
    pieces: null,
    age: '—',
    rrp: null,
    price: 169.99,
    retailer: 'Smyths Toys',
    release: 'Current',
    month: 'Current',
    status: 'Available',
    quality: 'Retailer data only',
    source: smyths,
    color: '#8b694c',
  },
  {
    set: '76446',
    name: 'Knight Bus Adventure',
    theme: 'Harry Potter',
    pieces: null,
    age: '—',
    rrp: 44.99,
    price: 29.99,
    retailer: 'Smyths Toys',
    release: 'Current',
    month: 'Current',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 33,
    color: '#6c4a87',
  },
  {
    set: '76269',
    name: 'Avengers Tower',
    theme: 'Marvel',
    pieces: 5201,
    age: '18+',
    rrp: 429.99,
    price: 429.99,
    retailer: 'LEGO UK',
    release: 'Current',
    month: 'Current',
    status: 'Back order',
    quality: 'Cross-checked',
    source: lego + 'avengers-tower-76269',
    official: true,
    sold: true,
    minifigs: 31,
    color: '#2d628e',
  },
  {
    set: '76345',
    name: 'Doctor Doom Bust',
    theme: 'Marvel',
    pieces: null,
    age: '18+',
    rrp: 44.99,
    price: 42.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 4,
    color: '#496b52',
  },
  {
    set: '11381',
    name: 'Jaguar E-Type Classic Sports Car',
    theme: 'Icons',
    pieces: null,
    age: '18+',
    rrp: 129.99,
    price: 114.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 12,
    color: '#49685e',
  },
  {
    set: '21368',
    name: "Peanuts: Snoopy's Doghouse",
    theme: 'Ideas',
    pieces: null,
    age: '18+',
    rrp: 69.99,
    price: 59.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 14,
    color: '#cf3f37',
  },

  {
    set: '31170',
    name: 'Wild Animals: Pink Flamingo',
    theme: 'Creator 3-in-1',
    pieces: 288,
    age: '8+',
    rrp: null,
    price: null,
    retailer: 'Smyths Toys',
    release: 'Current',
    month: 'Current',
    status: 'Price unavailable',
    quality: 'Retailer data only',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-creator/lego-creator-31170-3-in-1-wild-animals-pink-flamingo-set/p/243513',
    color: '#dc6f9d',
  },
  {
    set: '11505',
    name: 'Woodland Mushrooms',
    theme: 'Botanicals',
    pieces: null,
    age: '18+',
    rrp: 69.99,
    price: 48.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-flowers-and-botanicals/c/SM06010715',
    discount: 30,
    color: '#976d48',
  },
  {
    set: '21061',
    name: 'Notre-Dame de Paris',
    theme: 'Architecture',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'Example source',
    release: 'Current',
    month: 'Current',
    status: 'Research needed',
    quality: 'Mock data',
    source: 'https://www.lego.com/en-gb/themes/architecture',
    notes: 'Product record placeholder; live price not verified.',
    color: '#958c7d',
  },
  {
    set: '21582',
    name: 'Chicken Jockey',
    theme: 'Minecraft',
    pieces: null,
    age: '—',
    rrp: 24.99,
    price: 22.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source:
      'https://www.smythstoys.com/uk/en-gb/toys/lego-and-bricks/lego-gaming-sets/c/lego-gaming-sets',
    discount: 8,
    color: '#66a253',
  },

  {
    set: '77264',
    name: 'Jaguar F-TYPE & Land Rover Defender',
    theme: 'Speed Champions',
    pieces: null,
    age: '—',
    rrp: 44.99,
    price: 35.99,
    retailer: 'Smyths Toys',
    release: '2026',
    month: 'Recent',
    status: 'Available',
    quality: 'Retailer verified',
    source: smyths,
    discount: 20,
    color: '#517163',
  },
  {
    set: '77051',
    name: 'Fly with Dodo Airlines',
    theme: 'Animal Crossing',
    pieces: null,
    age: '—',
    rrp: null,
    price: null,
    retailer: 'Example source',
    release: 'Current',
    month: 'Current',
    status: 'Research needed',
    quality: 'Mock data',
    source: 'https://www.lego.com/en-gb/themes/animal-crossing',
    notes: 'Catalogue example only; pricing requires verification.',
    color: '#67a9a1',
  },

  // === HobbyDigi Hong Kong products ===
  {
    set: '10185',
    name: 'LEGO Set 10185',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10185',
    hkPrice: 16999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10185',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10185_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10190',
    name: 'LEGO Set 10190',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10190',
    hkPrice: 39999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10190',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10190_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10194',
    name: 'LEGO Set 10194',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10194',
    hkPrice: 5699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10194',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10194_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10211',
    name: 'LEGO Set 10211',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10211',
    hkPrice: 3299,
    hkListPrice: 3999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10211',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10211_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10214',
    name: 'LEGO Set 10214',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10214',
    hkPrice: 2099,
    hkListPrice: 2900,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10214',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10214_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10219',
    name: 'LEGO Set 10219',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10219',
    hkPrice: 3599,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10219',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10219_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10220',
    name: 'LEGO Set 10220',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10220',
    hkPrice: 1199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10220',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10220_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10228',
    name: 'LEGO Set 10228',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10228',
    hkPrice: 3799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10228',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10228_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10233',
    name: 'LEGO Set 10233',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10233',
    hkPrice: 1899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10233',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10233_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10241',
    name: 'LEGO Set 10241',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10241',
    hkPrice: 2699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10241',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10241_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10243',
    name: 'LEGO Set 10243',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10243',
    hkPrice: 2599,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10243',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10243_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10244',
    name: 'LEGO Set 10244',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10244',
    hkPrice: 1299,
    hkListPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10244',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10244_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10247',
    name: 'LEGO Set 10247',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10247',
    hkPrice: 2799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10247',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10247_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10252',
    name: 'LEGO Set 10252',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10252',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10252',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10252_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10254',
    name: 'LEGO Set 10254',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10254',
    hkPrice: 1599,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10254',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10254_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10255',
    name: 'LEGO Set 10255',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10255',
    hkPrice: 2499,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10255',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10255_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10256',
    name: 'LEGO Set 10256',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10256',
    hkPrice: 3299,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10256',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10256_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10257',
    name: 'LEGO Set 10257',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10257',
    hkPrice: 3299,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10257',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10257_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10258',
    name: 'LEGO Set 10258',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10258',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10258',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10258_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10260',
    name: 'LEGO Set 10260',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10260',
    hkPrice: 2599,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10260',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10260_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10262',
    name: 'LEGO Set 10262',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10262',
    hkPrice: 1649,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10262',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10262_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10264',
    name: 'LEGO Set 10264',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10264',
    hkPrice: 2299,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10264',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10264_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10265',
    name: 'LEGO Set 10265',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10265',
    hkPrice: 1299,
    hkListPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10265',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10265_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10267',
    name: 'LEGO Set 10267',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10267',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10267',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10267_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10269',
    name: 'LEGO Set 10269',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10269',
    hkPrice: 1049,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10269',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10269_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10275',
    name: 'LEGO Set 10275',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10275',
    hkPrice: 799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10275',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10275_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10311',
    name: 'LEGO Set 10311',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10311',
    hkPrice: 349,
    hkListPrice: 429,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10311',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10311_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10315',
    name: 'LEGO Set 10315',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10315',
    hkPrice: 599,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10315',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10315_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10318',
    name: 'LEGO Set 10318',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10318',
    hkPrice: 1499,
    hkListPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10318',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10318_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10321',
    name: 'LEGO Set 10321',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10321',
    hkPrice: 129,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10321',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10321_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10323',
    name: 'LEGO Set 10323',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10323',
    hkPrice: 1899,
    hkListPrice: 1959,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10323',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10323_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10326',
    name: 'LEGO Set 10326',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10326',
    hkPrice: 2149,
    hkListPrice: 2299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10326',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10326_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10328',
    name: 'LEGO Set 10328',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10328',
    hkPrice: 359,
    hkListPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10328',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10328_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10329',
    name: 'LEGO Set 10329',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10329',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10329',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10329_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10330',
    name: 'LEGO Set 10330',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10330',
    hkPrice: 519,
    hkListPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10330',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10330_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10334',
    name: 'LEGO Set 10334',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10334',
    hkPrice: 749,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10334',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10334_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10335',
    name: 'LEGO Set 10335',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10335',
    hkPrice: 2049,
    hkListPrice: 2099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10335',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10335_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10340',
    name: 'LEGO Set 10340',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10340',
    hkPrice: 195,
    hkListPrice: 289,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10340',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10340_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10341',
    name: 'LEGO Set 10341',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10341',
    hkPrice: 1929,
    hkListPrice: 1999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10341',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10341_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10343',
    name: 'LEGO Set 10343',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10343',
    hkPrice: 179,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10343',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10343_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10344',
    name: 'LEGO Set 10344',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10344',
    hkPrice: 179,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10344',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10344_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10348',
    name: 'LEGO Set 10348',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10348',
    hkPrice: 369,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10348',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10348_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10349',
    name: 'LEGO Set 10349',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10349',
    hkPrice: 125,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10349',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10349_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10350',
    name: 'LEGO Set 10350',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10350',
    hkPrice: 1599,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10350',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10350_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10352',
    name: 'LEGO Set 10352',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10352',
    hkPrice: 1799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10352',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10352_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10353',
    name: 'LEGO Set 10353',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10353',
    hkPrice: 459,
    hkListPrice: 609,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10353',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10353_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10355',
    name: 'LEGO Set 10355',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10355',
    hkPrice: 599,
    hkListPrice: 789,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10355',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10355_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10360',
    name: 'LEGO Set 10360',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10360',
    hkPrice: 1499,
    hkListPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10360',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10360_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10361',
    name: 'LEGO Set 10361',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10361',
    hkPrice: 849,
    hkListPrice: 969,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10361',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10361_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10366',
    name: 'LEGO Set 10366',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10366',
    hkPrice: 399,
    hkListPrice: 509,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10366',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10366_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10367',
    name: 'LEGO Set 10367',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10367',
    hkPrice: 759,
    hkListPrice: 969,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10367',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10367_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10368',
    name: 'LEGO Set 10368',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10368',
    hkPrice: 189,
    hkListPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10368',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10368_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10369',
    name: 'LEGO Set 10369',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10369',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10369',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10369_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10371',
    name: 'LEGO Set 10371',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10371',
    hkPrice: 125,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10371',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10371_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10372',
    name: 'LEGO Set 10372',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10372',
    hkPrice: 439,
    hkListPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10372',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10372_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10375',
    name: 'LEGO Set 10375',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10375',
    hkPrice: 499,
    hkListPrice: 609,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10375',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10375_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10391',
    name: 'LEGO Set 10391',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10391',
    hkPrice: 749,
    hkListPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10391',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10391_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10696',
    name: 'LEGO Set 10696',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10696',
    hkPrice: 239,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10696',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10696_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10698',
    name: 'LEGO Set 10698',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10698',
    hkPrice: 379,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10698',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10698_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10884',
    name: 'LEGO Set 10884',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10884',
    hkPrice: 2,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10884',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10884_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '10937',
    name: 'LEGO Set 10937',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-10937',
    hkPrice: 1799,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10937',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/10937_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11036',
    name: 'LEGO Set 11036',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11036',
    hkPrice: 399,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11036',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11036_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11039',
    name: 'LEGO Set 11039',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11039',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11039',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11039_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11040',
    name: 'LEGO Set 11040',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11040',
    hkPrice: 129,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11040',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11040_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11206',
    name: 'LEGO Set 11206',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11206',
    hkPrice: 75,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11206',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11206_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11207',
    name: 'LEGO Set 11207',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11207',
    hkPrice: 209,
    hkListPrice: 259,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11207',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11207_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11209',
    name: 'LEGO Set 11209',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11209',
    hkPrice: 119,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11209',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11209_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11214',
    name: 'LEGO Set 11214',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11214',
    hkPrice: 209,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11214',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11214_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11370',
    name: 'LEGO Set 11370',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11370',
    hkPrice: 1799,
    hkListPrice: 2149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11370',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11370_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11371',
    name: 'LEGO Set 11371',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11371',
    hkPrice: 1649,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11371',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11371_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11372',
    name: 'LEGO Set 11372',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11372',
    hkPrice: 659,
    hkListPrice: 859,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11372',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11372_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11373',
    name: 'LEGO Set 11373',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11373',
    hkPrice: 479,
    hkListPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11373',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11373_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11375',
    name: 'LEGO Set 11375',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11375',
    hkPrice: 519,
    hkListPrice: 679,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11375',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11375_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11378',
    name: 'LEGO Set 11378',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11378',
    hkPrice: 1399,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11378',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11378_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11380',
    name: 'LEGO Set 11380',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11380',
    hkPrice: 879,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11380',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11380_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11382',
    name: 'LEGO Set 11382',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11382',
    hkPrice: 829,
    hkListPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11382',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11382_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11384',
    name: 'LEGO Set 11384',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11384',
    hkPrice: 849,
    hkListPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11384',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11384_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11387',
    name: 'LEGO Set 11387',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11387',
    hkPrice: 819,
    hkListPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11387',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11387_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11389',
    name: 'LEGO Set 11389',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11389',
    hkPrice: 949,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11389',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11389_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11502',
    name: 'LEGO Set 11502',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11502',
    hkPrice: 349,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11502',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11502_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11503',
    name: 'LEGO Set 11503',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11503',
    hkPrice: 549,
    hkListPrice: 679,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11503',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11503_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11506',
    name: 'LEGO Set 11506',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11506',
    hkPrice: 135,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11506',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11506_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11507',
    name: 'LEGO Set 11507',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11507',
    hkPrice: 285,
    hkListPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11507',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11507_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11508',
    name: 'LEGO Set 11508',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11508',
    hkPrice: 89,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11508',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11508_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11509',
    name: 'LEGO Set 11509',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11509',
    hkPrice: 169,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11509',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11509_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11511',
    name: 'LEGO Set 11511',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11511',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11511',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11511_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11512',
    name: 'LEGO Set 11512',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11512',
    hkPrice: 369,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11512',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11512_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11513',
    name: 'LEGO Set 11513',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11513',
    hkPrice: 369,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11513',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11513_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '11514',
    name: 'LEGO Set 11514',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-11514',
    hkPrice: 89,
    hkListPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11514',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/11514_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21006',
    name: 'LEGO Set 21006',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21006',
    hkPrice: 849,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21006',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21006_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21027',
    name: 'LEGO Set 21027',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21027',
    hkPrice: 1499,
    hkListPrice: 1999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21027',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21027_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21028',
    name: 'LEGO Set 21028',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21028',
    hkPrice: 369,
    hkListPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21028',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21028_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21035',
    name: 'LEGO Set 21035',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21035',
    hkPrice: 1199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21035',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21035_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21043',
    name: 'LEGO Set 21043',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21043',
    hkPrice: 649,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21043',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21043_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21045',
    name: 'LEGO Set 21045',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21045',
    hkPrice: 599,
    hkListPrice: 759,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21045',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21045_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21046',
    name: 'LEGO Set 21046',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21046',
    hkPrice: 1199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21046',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21046_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21047',
    name: 'LEGO Set 21047',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21047',
    hkPrice: 699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21047',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21047_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21062',
    name: 'LEGO Set 21062',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21062',
    hkPrice: 1049,
    hkListPrice: 1289,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21062',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21062_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21064',
    name: 'LEGO Set 21064',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21064',
    hkPrice: 499,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21064',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21064_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21272',
    name: 'LEGO Set 21272',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21272',
    hkPrice: 349,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21272',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21272_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21273',
    name: 'LEGO Set 21273',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21273',
    hkPrice: 449,
    hkListPrice: 559,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21273',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21273_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21274',
    name: 'LEGO Set 21274',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21274',
    hkPrice: 135,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21274',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21274_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21276',
    name: 'LEGO Set 21276',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21276',
    hkPrice: 269,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21276',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21276_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21277',
    name: 'LEGO Set 21277',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21277',
    hkPrice: 359,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21277',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21277_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21302',
    name: 'LEGO Set 21302',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21302',
    hkPrice: 1599,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21302',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21302_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21316',
    name: 'LEGO Set 21316',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21316',
    hkPrice: 699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21316',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21316_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21317',
    name: 'LEGO Set 21317',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21317',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21317',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21317_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21318',
    name: 'LEGO Set 21318',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21318',
    hkPrice: 1499,
    hkListPrice: 1999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21318',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21318_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21320',
    name: 'LEGO Set 21320',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21320',
    hkPrice: 749,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21320',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21320_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21322',
    name: 'LEGO Set 21322',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21322',
    hkPrice: 2899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21322',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21322_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21324',
    name: 'LEGO Set 21324',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21324',
    hkPrice: 1499,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21324',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21324_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21327',
    name: 'LEGO Set 21327',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21327',
    hkPrice: 2199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21327',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21327_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21332',
    name: 'LEGO Set 21332',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21332',
    hkPrice: 1799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21332',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21332_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21343',
    name: 'LEGO Set 21343',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21343',
    hkPrice: 349,
    hkListPrice: 469,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21343',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21343_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21345',
    name: 'LEGO Set 21345',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21345',
    hkPrice: 489,
    hkListPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21345',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21345_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21349',
    name: 'LEGO Set 21349',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21349',
    hkPrice: 659,
    hkListPrice: 829,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21349',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21349_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21351',
    name: 'LEGO Set 21351',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21351',
    hkPrice: 299,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21351',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21351_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21357',
    name: 'LEGO Set 21357',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21357',
    hkPrice: 419,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21357',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21357_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21358',
    name: 'LEGO Set 21358',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21358',
    hkPrice: 1149,
    hkListPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21358',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21358_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21359',
    name: 'LEGO Set 21359',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21359',
    hkPrice: 1899,
    hkListPrice: 2199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21359',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21359_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21360',
    name: 'LEGO Set 21360',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21360',
    hkPrice: 1299,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21360',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21360_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21361',
    name: 'LEGO Set 21361',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21361',
    hkPrice: 639,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21361',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21361_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21370',
    name: 'LEGO Set 21370',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21370',
    hkPrice: 839,
    hkListPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21370',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21370_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21376',
    name: 'LEGO Set 21376',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21376',
    hkPrice: 729,
    hkListPrice: 769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21376',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21376_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21583',
    name: 'LEGO Set 21583',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21583',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21583',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21583_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21584',
    name: 'LEGO Set 21584',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21584',
    hkPrice: 89,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21584',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21584_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21585',
    name: 'LEGO Set 21585',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21585',
    hkPrice: 135,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21585',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21585_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21589',
    name: 'LEGO Set 21589',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21589',
    hkPrice: 339,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21589',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21589_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21595',
    name: 'LEGO Set 21595',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21595',
    hkPrice: 399,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21595',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21595_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '21598',
    name: 'LEGO Set 21598',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-21598',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21598',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/21598_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '2417',
    name: 'LEGO Set 2417',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-2417',
    hkPrice: 2,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-2417',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/2417_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '2423',
    name: 'LEGO Set 2423',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-2423',
    hkPrice: 1,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-2423',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/2423_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '24866',
    name: 'LEGO Set 24866',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-24866',
    hkPrice: 1,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-24866',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/24866_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '30727',
    name: 'LEGO Set 30727',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-30727',
    hkPrice: 49,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-30727',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/30727_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '30729',
    name: 'LEGO Set 30729',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-30729',
    hkPrice: 79,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-30729',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/30729_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '30730',
    name: 'LEGO Set 30730',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-30730',
    hkPrice: 79,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-30730',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/30730_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31145',
    name: 'LEGO Set 31145',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31145',
    hkPrice: 69,
    hkListPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31145',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31145_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31147',
    name: 'LEGO Set 31147',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31147',
    hkPrice: 139,
    hkListPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31147',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31147_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31161',
    name: 'LEGO Set 31161',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31161',
    hkPrice: 379,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31161',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31161_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31167',
    name: 'LEGO Set 31167',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31167',
    hkPrice: 579,
    hkListPrice: 729,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31167',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31167_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31168',
    name: 'LEGO Set 31168',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31168',
    hkPrice: 759,
    hkListPrice: 969,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31168',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31168_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31215',
    name: 'LEGO Set 31215',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31215',
    hkPrice: 1399,
    hkListPrice: 1519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31215',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31215_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31218',
    name: 'LEGO Set 31218',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31218',
    hkPrice: 829,
    hkListPrice: 929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31218',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31218_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31220',
    name: 'LEGO Set 31220',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31220',
    hkPrice: 1399,
    hkListPrice: 1549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31220',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31220_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31376',
    name: 'LEGO Set 31376',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31376',
    hkPrice: 59,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31376',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31376_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31377',
    name: 'LEGO Set 31377',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31377',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31377',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31377_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31383',
    name: 'LEGO Set 31383',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31383',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31383',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31383_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31385',
    name: 'LEGO Set 31385',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31385',
    hkPrice: 319,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31385',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31385_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31389',
    name: 'LEGO Set 31389',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31389',
    hkPrice: 579,
    hkListPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31389',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31389_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31390',
    name: 'LEGO Set 31390',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31390',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31390',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31390_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '31394',
    name: 'LEGO Set 31394',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-31394',
    hkPrice: 179,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31394',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/31394_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '32607',
    name: 'LEGO Set 32607',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-32607',
    hkPrice: 1,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-32607',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/32607_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40335',
    name: 'LEGO Set 40335',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40335',
    hkPrice: 359,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40335',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40335_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40468',
    name: 'LEGO Set 40468',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40468',
    hkPrice: 79,
    hkListPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40468',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40468_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40469',
    name: 'LEGO Set 40469',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40469',
    hkPrice: 99,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40469',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40469_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40499',
    name: 'LEGO Set 40499',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40499',
    hkPrice: 279,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40499',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40499_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40524',
    name: 'LEGO Set 40524',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40524',
    hkPrice: 89,
    hkListPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40524',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40524_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40594',
    name: 'LEGO Set 40594',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40594',
    hkPrice: 199,
    hkListPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40594',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40594_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40613',
    name: 'LEGO Set 40613',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40613',
    hkPrice: 299,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40613',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40613_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40616',
    name: 'LEGO Set 40616',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40616',
    hkPrice: 279,
    hkListPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40616',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40616_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40617',
    name: 'LEGO Set 40617',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40617',
    hkPrice: 169,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40617',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40617_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40622',
    name: 'LEGO Set 40622',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40622',
    hkPrice: 299,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40622',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40622_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40647',
    name: 'LEGO Set 40647',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40647',
    hkPrice: 95,
    hkListPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40647',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40647_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40668',
    name: 'LEGO Set 40668',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40668',
    hkPrice: 179,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40668',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40668_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40669',
    name: 'LEGO Set 40669',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40669',
    hkPrice: 99,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40669',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40669_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40674',
    name: 'LEGO Set 40674',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40674',
    hkPrice: 99,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40674',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40674_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40676',
    name: 'LEGO Set 40676',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40676',
    hkPrice: 419,
    hkListPrice: 469,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40676',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40676_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40687',
    name: 'LEGO Set 40687',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40687',
    hkPrice: 149,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40687',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40687_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40696',
    name: 'LEGO Set 40696',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40696',
    hkPrice: 249,
    hkListPrice: 269,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40696',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40696_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40705',
    name: 'LEGO Set 40705',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40705',
    hkPrice: 249,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40705',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40705_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40711',
    name: 'LEGO Set 40711',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40711',
    hkPrice: 99,
    hkListPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40711',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40711_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40725',
    name: 'LEGO Set 40725',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40725',
    hkPrice: 99,
    hkListPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40725',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40725_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40728',
    name: 'LEGO Set 40728',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40728',
    hkPrice: 119,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40728',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40728_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40747',
    name: 'LEGO Set 40747',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40747',
    hkPrice: 95,
    hkListPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40747',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40747_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40748',
    name: 'LEGO Set 40748',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40748',
    hkPrice: 199,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40748',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40748_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40762',
    name: 'LEGO Set 40762',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40762',
    hkPrice: 199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40762',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40762_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40767',
    name: 'LEGO Set 40767',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40767',
    hkPrice: 229,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40767',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40767_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40768',
    name: 'LEGO Set 40768',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40768',
    hkPrice: 849,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40768',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40768_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40771',
    name: 'LEGO Set 40771',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40771',
    hkPrice: 799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40771',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40771_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40773',
    name: 'LEGO Set 40773',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40773',
    hkPrice: 349,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40773',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40773_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40774',
    name: 'LEGO Set 40774',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40774',
    hkPrice: 279,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40774',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40774_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40775',
    name: 'LEGO Set 40775',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40775',
    hkPrice: 199,
    hkListPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40775',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40775_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40776',
    name: 'LEGO Set 40776',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40776',
    hkPrice: 179,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40776',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40776_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40791',
    name: 'LEGO Set 40791',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40791',
    hkPrice: 409,
    hkListPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40791',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40791_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40796',
    name: 'LEGO Set 40796',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40796',
    hkPrice: 399,
    hkListPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40796',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40796_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40798',
    name: 'LEGO Set 40798',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40798',
    hkPrice: 79,
    hkListPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40798',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40798_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40799',
    name: 'LEGO Set 40799',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40799',
    hkPrice: 259,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40799',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40799_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40800',
    name: 'LEGO Set 40800',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40800',
    hkPrice: 119,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40800',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40800_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40801',
    name: 'LEGO Set 40801',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40801',
    hkPrice: 319,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40801',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40801_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40802',
    name: 'LEGO Set 40802',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40802',
    hkPrice: 169,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40802',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40802_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40804',
    name: 'LEGO Set 40804',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40804',
    hkPrice: 189,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40804',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40804_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40805',
    name: 'LEGO Set 40805',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40805',
    hkPrice: 349,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40805',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40805_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40806',
    name: 'LEGO Set 40806',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40806',
    hkPrice: 475,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40806',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40806_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40808',
    name: 'LEGO Set 40808',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40808',
    hkPrice: 109,
    hkListPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40808',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40808_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40809',
    name: 'LEGO Set 40809',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40809',
    hkPrice: 289,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40809',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40809_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40812',
    name: 'LEGO Set 40812',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40812',
    hkPrice: 89,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40812',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40812_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40813',
    name: 'LEGO Set 40813',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40813',
    hkPrice: 249,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40813',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40813_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40814',
    name: 'LEGO Set 40814',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40814',
    hkPrice: 199,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40814',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40814_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40819',
    name: 'LEGO Set 40819',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40819',
    hkPrice: 399,
    hkListPrice: 489,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40819',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40819_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40820',
    name: 'LEGO Set 40820',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40820',
    hkPrice: 379,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40820',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40820_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40822',
    name: 'LEGO Set 40822',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40822',
    hkPrice: 105,
    hkListPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40822',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40822_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40825',
    name: 'LEGO Set 40825',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40825',
    hkPrice: 279,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40825',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40825_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40860',
    name: 'LEGO Set 40860',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40860',
    hkPrice: 319,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40860',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40860_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40867',
    name: 'LEGO Set 40867',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40867',
    hkPrice: 155,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40867',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40867_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40878',
    name: 'LEGO Set 40878',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40878',
    hkPrice: 299,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40878',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40878_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40881',
    name: 'LEGO Set 40881',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40881',
    hkPrice: 179,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40881',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40881_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40892',
    name: 'LEGO Set 40892',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40892',
    hkPrice: 323,
    hkListPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40892',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40892_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40893',
    name: 'LEGO Set 40893',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40893',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40893',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40893_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40901',
    name: 'LEGO Set 40901',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40901',
    hkPrice: 249,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40901',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40901_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40913',
    name: 'LEGO Set 40913',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40913',
    hkPrice: 239,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40913',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40913_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40920',
    name: 'LEGO Set 40920',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40920',
    hkPrice: 269,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40920',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40920_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40923',
    name: 'LEGO Set 40923',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40923',
    hkPrice: 199,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40923',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40923_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40924',
    name: 'LEGO Set 40924',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40924',
    hkPrice: 199,
    hkListPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40924',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40924_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40925',
    name: 'LEGO Set 40925',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40925',
    hkPrice: 319,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40925',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40925_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40953',
    name: 'LEGO Set 40953',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40953',
    hkPrice: 155,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40953',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40953_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '40957',
    name: 'LEGO Set 40957',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-40957',
    hkPrice: 299,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40957',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/40957_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '41620',
    name: 'LEGO Set 41620',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-41620',
    hkPrice: 299,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-41620',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/41620_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42030',
    name: 'LEGO Set 42030',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42030',
    hkPrice: 2599,
    hkListPrice: 2799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42030',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42030_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42107',
    name: 'LEGO Set 42107',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42107',
    hkPrice: 519,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42107',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42107_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42115',
    name: 'LEGO Set 42115',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42115',
    hkPrice: 2999,
    hkListPrice: 3399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42115',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42115_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42125',
    name: 'LEGO Set 42125',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42125',
    hkPrice: 1699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42125',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42125_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42130',
    name: 'LEGO Set 42130',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42130',
    hkPrice: 1899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42130',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42130_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42151',
    name: 'LEGO Set 42151',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42151',
    hkPrice: 329,
    hkListPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42151',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42151_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42153',
    name: 'LEGO Set 42153',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42153',
    hkPrice: 349,
    hkListPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42153',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42153_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42161',
    name: 'LEGO Set 42161',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42161',
    hkPrice: 179,
    hkListPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42161',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42161_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42162',
    name: 'LEGO Set 42162',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42162',
    hkPrice: 439,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42162',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42162_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42171',
    name: 'LEGO Set 42171',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42171',
    hkPrice: 1559,
    hkListPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42171',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42171_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42172',
    name: 'LEGO Set 42172',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42172',
    hkPrice: 2799,
    hkListPrice: 3399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42172',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42172_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42176',
    name: 'LEGO Set 42176',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42176',
    hkPrice: 1099,
    hkListPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42176',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42176_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42177',
    name: 'LEGO Set 42177',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42177',
    hkPrice: 1549,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42177',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42177_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42197',
    name: 'LEGO Set 42197',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42197',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42197',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42197_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42202',
    name: 'LEGO Set 42202',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42202',
    hkPrice: 1119,
    hkListPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42202',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42202_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42203',
    name: 'LEGO Set 42203',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42203',
    hkPrice: 289,
    hkListPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42203',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42203_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42204',
    name: 'LEGO Set 42204',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42204',
    hkPrice: 359,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42204',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42204_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42206',
    name: 'LEGO Set 42206',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42206',
    hkPrice: 1349,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42206',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42206_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42207',
    name: 'LEGO Set 42207',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42207',
    hkPrice: 1399,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42207',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42207_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42210',
    name: 'LEGO Set 42210',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42210',
    hkPrice: 899,
    hkListPrice: 1119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42210',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42210_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42212',
    name: 'LEGO Set 42212',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42212',
    hkPrice: 399,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42212',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42212_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42213',
    name: 'LEGO Set 42213',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42213',
    hkPrice: 399,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42213',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42213_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42215',
    name: 'LEGO Set 42215',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42215',
    hkPrice: 2499,
    hkListPrice: 3199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42215',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42215_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42218',
    name: 'LEGO Set 42218',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42218',
    hkPrice: 69,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42218',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42218_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42221',
    name: 'LEGO Set 42221',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42221',
    hkPrice: 379,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42221',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42221_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42225',
    name: 'LEGO Set 42225',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42225',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42225',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42225_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42229',
    name: 'LEGO Set 42229',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42229',
    hkPrice: 375,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42229',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42229_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42231',
    name: 'LEGO Set 42231',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42231',
    hkPrice: 949,
    hkListPrice: 1249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42231',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42231_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42232',
    name: 'LEGO Set 42232',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42232',
    hkPrice: 475,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42232',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42232_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42233',
    name: 'LEGO Set 42233',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42233',
    hkPrice: 279,
    hkListPrice: 312,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42233',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42233_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42235',
    name: 'LEGO Set 42235',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42235',
    hkPrice: 419,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42235',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42235_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42236',
    name: 'LEGO Set 42236',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42236',
    hkPrice: 569,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42236',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42236_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42238',
    name: 'LEGO Set 42238',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42238',
    hkPrice: 309,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42238',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42238_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42239',
    name: 'LEGO Set 42239',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42239',
    hkPrice: 1379,
    hkListPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42239',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42239_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42240',
    name: 'LEGO Set 42240',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42240',
    hkPrice: 1399,
    hkListPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42240',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42240_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42616',
    name: 'LEGO Set 42616',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42616',
    hkPrice: 439,
    hkListPrice: 569,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42616',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42616_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42650',
    name: 'LEGO Set 42650',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42650',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42650',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42650_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42664',
    name: 'LEGO Set 42664',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42664',
    hkPrice: 449,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42664',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42664_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42673',
    name: 'LEGO Set 42673',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42673',
    hkPrice: 779,
    hkListPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42673',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42673_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42679',
    name: 'LEGO Set 42679',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42679',
    hkPrice: 145,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42679',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42679_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42688',
    name: 'LEGO Set 42688',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42688',
    hkPrice: 465,
    hkListPrice: 619,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42688',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42688_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42698',
    name: 'LEGO Set 42698',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42698',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42698',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42698_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '42702',
    name: 'LEGO Set 42702',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-42702',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42702',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/42702_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43010',
    name: 'LEGO Set 43010',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43010',
    hkPrice: 499,
    hkListPrice: 559,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43010',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43010_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43011',
    name: 'LEGO Set 43011',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43011',
    hkPrice: 916,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43011',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43011_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43012',
    name: 'LEGO Set 43012',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43012',
    hkPrice: 229,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43012',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43012_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43013',
    name: 'LEGO Set 43013',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43013',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43013',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43013_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43014',
    name: 'LEGO Set 43014',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43014',
    hkPrice: 679,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43014',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43014_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43015',
    name: 'LEGO Set 43015',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43015',
    hkPrice: 519,
    hkListPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43015',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43015_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43016',
    name: 'LEGO Set 43016',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43016',
    hkPrice: 599,
    hkListPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43016',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43016_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43017',
    name: 'LEGO Set 43017',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43017',
    hkPrice: 589,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43017',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43017_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43019',
    name: 'LEGO Set 43019',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43019',
    hkPrice: 739,
    hkListPrice: 929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43019',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43019_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43020',
    name: 'LEGO Set 43020',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43020',
    hkPrice: 1149,
    hkListPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43020',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43020_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43022',
    name: 'LEGO Set 43022',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43022',
    hkPrice: 689,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43022',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43022_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43023',
    name: 'LEGO Set 43023',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43023',
    hkPrice: 629,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43023',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43023_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43024',
    name: 'LEGO Set 43024',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43024',
    hkPrice: 599,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43024',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43024_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43026',
    name: 'LEGO Set 43026',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43026',
    hkPrice: 679,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43026',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43026_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43027',
    name: 'LEGO Set 43027',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43027',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43027',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43027_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43028',
    name: 'LEGO Set 43028',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43028',
    hkPrice: 179,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43028',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43028_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43029',
    name: 'LEGO Set 43029',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43029',
    hkPrice: 319,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43029',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43029_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43030',
    name: 'LEGO Set 43030',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43030',
    hkPrice: 489,
    hkListPrice: 619,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43030',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43030_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43031',
    name: 'LEGO Set 43031',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43031',
    hkPrice: 849,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43031',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43031_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43032',
    name: 'LEGO Set 43032',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43032',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43032',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43032_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43033',
    name: 'LEGO Set 43033',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43033',
    hkPrice: 165,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43033',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43033_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43230',
    name: 'LEGO Set 43230',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43230',
    hkPrice: 649,
    hkListPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43230',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43230_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43244',
    name: 'LEGO Set 43244',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43244',
    hkPrice: 639,
    hkListPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43244',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43244_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43247',
    name: 'LEGO Set 43247',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43247',
    hkPrice: 799,
    hkListPrice: 1079,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43247',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43247_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43249',
    name: 'LEGO Set 43249',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43249',
    hkPrice: 409,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43249',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43249_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43262',
    name: 'LEGO Set 43262',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43262',
    hkPrice: 439,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43262',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43262_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43269',
    name: 'LEGO Set 43269',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43269',
    hkPrice: 839,
    hkListPrice: 1119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43269',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43269_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43278',
    name: 'LEGO Set 43278',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43278',
    hkPrice: 319,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43278',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43278_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43279',
    name: 'LEGO Set 43279',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43279',
    hkPrice: 169,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43279',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43279_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43280',
    name: 'LEGO Set 43280',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43280',
    hkPrice: 125,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43280',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43280_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43281',
    name: 'LEGO Set 43281',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43281',
    hkPrice: 329,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43281',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43281_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43283',
    name: 'LEGO Set 43283',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43283',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43283',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43283_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43285',
    name: 'LEGO Set 43285',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43285',
    hkPrice: 125,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43285',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43285_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43289',
    name: 'LEGO Set 43289',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43289',
    hkPrice: 249,
    hkListPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43289',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43289_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43290',
    name: 'LEGO Set 43290',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43290',
    hkPrice: 329,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43290',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43290_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43292',
    name: 'LEGO Set 43292',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43292',
    hkPrice: 419,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43292',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43292_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43294',
    name: 'LEGO Set 43294',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43294',
    hkPrice: 125,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43294',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43294_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43295',
    name: 'LEGO Set 43295',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43295',
    hkPrice: 309,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43295',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43295_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43296',
    name: 'LEGO Set 43296',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43296',
    hkPrice: 399,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43296',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43296_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43297',
    name: 'LEGO Set 43297',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43297',
    hkPrice: 639,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43297',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43297_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43298',
    name: 'LEGO Set 43298',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43298',
    hkPrice: 215,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43298',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43298_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43299',
    name: 'LEGO Set 43299',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43299',
    hkPrice: 449,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43299',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43299_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43301',
    name: 'LEGO Set 43301',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43301',
    hkPrice: 929,
    hkListPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43301',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43301_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43302',
    name: 'LEGO Set 43302',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43302',
    hkPrice: 2299,
    hkListPrice: 2699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43302',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43302_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43304',
    name: 'LEGO Set 43304',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43304',
    hkPrice: 299,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43304',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43304_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43305',
    name: 'LEGO Set 43305',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43305',
    hkPrice: 229,
    hkListPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43305',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43305_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43306',
    name: 'LEGO Set 43306',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43306',
    hkPrice: 239,
    hkListPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43306',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43306_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '43307',
    name: 'LEGO Set 43307',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-43307',
    hkPrice: 419,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43307',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/43307_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60056',
    name: 'LEGO Set 60056',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60056',
    hkPrice: 55,
    hkListPrice: 59,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60056',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60056_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60205',
    name: 'LEGO Set 60205',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60205',
    hkPrice: 129,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60205',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60205_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60238',
    name: 'LEGO Set 60238',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60238',
    hkPrice: 145,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60238',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60238_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60337',
    name: 'LEGO Set 60337',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60337',
    hkPrice: 1199,
    hkListPrice: 1349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60337',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60337_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60400',
    name: 'LEGO Set 60400',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60400',
    hkPrice: 75,
    hkListPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60400',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60400_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60404',
    name: 'LEGO Set 60404',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60404',
    hkPrice: 129,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60404',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60404_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60407',
    name: 'LEGO Set 60407',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60407',
    hkPrice: 199,
    hkListPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60407',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60407_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60419',
    name: 'LEGO Set 60419',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60419',
    hkPrice: 679,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60419',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60419_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60423',
    name: 'LEGO Set 60423',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60423',
    hkPrice: 599,
    hkListPrice: 729,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60423',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60423_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60443',
    name: 'LEGO Set 60443',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60443',
    hkPrice: 179,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60443',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60443_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60444',
    name: 'LEGO Set 60444',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60444',
    hkPrice: 459,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60444',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60444_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60445',
    name: 'LEGO Set 60445',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60445',
    hkPrice: 599,
    hkListPrice: 769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60445',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60445_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60451',
    name: 'LEGO Set 60451',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60451',
    hkPrice: 129,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60451',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60451_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60464',
    name: 'LEGO Set 60464',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60464',
    hkPrice: 115,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60464',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60464_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60480',
    name: 'LEGO Set 60480',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60480',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60480',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60480_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60481',
    name: 'LEGO Set 60481',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60481',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60481',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60481_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60482',
    name: 'LEGO Set 60482',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60482',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60482',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60482_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60483',
    name: 'LEGO Set 60483',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60483',
    hkPrice: 59,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60483',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60483_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60484',
    name: 'LEGO Set 60484',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60484',
    hkPrice: 59,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60484',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60484_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60485',
    name: 'LEGO Set 60485',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60485',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60485',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60485_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60488',
    name: 'LEGO Set 60488',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60488',
    hkPrice: 125,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60488',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60488_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60492',
    name: 'LEGO Set 60492',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60492',
    hkPrice: 215,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60492',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60492_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '60511',
    name: 'LEGO Set 60511',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-60511',
    hkPrice: 549,
    hkListPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60511',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/60511_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71043',
    name: 'LEGO Set 71043',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71043',
    hkPrice: 3099,
    hkListPrice: 3799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71043',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71043_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71051',
    name: 'LEGO Set 71051',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71051',
    hkPrice: 989,
    hkListPrice: 1152,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71051',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71051_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71052',
    name: 'LEGO Set 71052',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71052',
    hkPrice: 25,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71052',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71052_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71477',
    name: 'LEGO Set 71477',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71477',
    hkPrice: 539,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71477',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71477_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71481',
    name: 'LEGO Set 71481',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71481',
    hkPrice: 269,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71481',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71481_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71807',
    name: 'LEGO Set 71807',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71807',
    hkPrice: 129,
    hkListPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71807',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71807_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71814',
    name: 'LEGO Set 71814',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71814',
    hkPrice: 1499,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71814',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71814_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71837',
    name: 'LEGO Set 71837',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71837',
    hkPrice: 1499,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71837',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71837_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71846',
    name: 'LEGO Set 71846',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71846',
    hkPrice: 799,
    hkListPrice: 969,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71846',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71846_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71847',
    name: 'LEGO Set 71847',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71847',
    hkPrice: 929,
    hkListPrice: 1249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71847',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71847_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71851',
    name: 'LEGO Set 71851',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71851',
    hkPrice: 65,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71851',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71851_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71858',
    name: 'LEGO Set 71858',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71858',
    hkPrice: 589,
    hkListPrice: 769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71858',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71858_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71860',
    name: 'LEGO Set 71860',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71860',
    hkPrice: 859,
    hkListPrice: 1019,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71860',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71860_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71862',
    name: 'LEGO Set 71862',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71862',
    hkPrice: 69,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71862',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71862_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71863',
    name: 'LEGO Set 71863',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71863',
    hkPrice: 149,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71863',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71863_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71866',
    name: 'LEGO Set 71866',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71866',
    hkPrice: 269,
    hkListPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71866',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71866_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71869',
    name: 'LEGO Set 71869',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71869',
    hkPrice: 839,
    hkListPrice: 1019,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71869',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71869_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71870',
    name: 'LEGO Set 71870',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71870',
    hkPrice: 1059,
    hkListPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71870',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71870_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71871',
    name: 'LEGO Set 71871',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71871',
    hkPrice: 599,
    hkListPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71871',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71871_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '71872',
    name: 'LEGO Set 71872',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-71872',
    hkPrice: 1399,
    hkListPrice: 1549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71872',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/71872_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72037',
    name: 'LEGO Set 72037',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72037',
    hkPrice: 1099,
    hkListPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72037',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72037_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72046',
    name: 'LEGO Set 72046',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72046',
    hkPrice: 399,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72046',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72046_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72051',
    name: 'LEGO Set 72051',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72051',
    hkPrice: 1049,
    hkListPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72051',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72051_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72150',
    name: 'LEGO Set 72150',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72150',
    hkPrice: 649,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72150',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72150_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72151',
    name: 'LEGO Set 72151',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72151',
    hkPrice: 499,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72151',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72151_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72153',
    name: 'LEGO Set 72153',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72153',
    hkPrice: 5899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72153',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72153_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72423',
    name: 'LEGO Set 72423',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72423',
    hkPrice: 749,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72423',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72423_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '72537',
    name: 'LEGO Set 72537',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-72537',
    hkPrice: 399,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72537',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/72537_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75078',
    name: 'LEGO Set 75078',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75078',
    hkPrice: 249,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75078',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75078_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75101',
    name: 'LEGO Set 75101',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75101',
    hkPrice: 899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75101',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75101_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75137',
    name: 'LEGO Set 75137',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75137',
    hkPrice: 359,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75137',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75137_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75192',
    name: 'LEGO Set 75192',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75192',
    hkPrice: 5999,
    hkListPrice: 6999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75192',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75192_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75317',
    name: 'LEGO Set 75317',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75317',
    hkPrice: 279,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75317',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75317_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75367',
    name: 'LEGO Set 75367',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75367',
    hkPrice: 4999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75367',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75367_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75372',
    name: 'LEGO Set 75372',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75372',
    hkPrice: 229,
    hkListPrice: 259,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75372',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75372_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75380',
    name: 'LEGO Set 75380',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75380',
    hkPrice: 499,
    hkListPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75380',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75380_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75384',
    name: 'LEGO Set 75384',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75384',
    hkPrice: 329,
    hkListPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75384',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75384_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75385',
    name: 'LEGO Set 75385',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75385',
    hkPrice: 679,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75385',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75385_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75392',
    name: 'LEGO Set 75392',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75392',
    hkPrice: 599,
    hkListPrice: 869,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75392',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75392_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75394',
    name: 'LEGO Set 75394',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75394',
    hkPrice: 1599,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75394',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75394_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75412',
    name: 'LEGO Set 75412',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75412',
    hkPrice: 139,
    hkListPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75412',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75412_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75431',
    name: 'LEGO Set 75431',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75431',
    hkPrice: 279,
    hkListPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75431',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75431_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75432',
    name: 'LEGO Set 75432',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75432',
    hkPrice: 499,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75432',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75432_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75437',
    name: 'LEGO Set 75437',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75437',
    hkPrice: 179,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75437',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75437_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75438',
    name: 'LEGO Set 75438',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75438',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75438',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75438_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75439',
    name: 'LEGO Set 75439',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75439',
    hkPrice: 349,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75439',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75439_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75440',
    name: 'LEGO Set 75440',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75440',
    hkPrice: 479,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75440',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75440_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75444',
    name: 'LEGO Set 75444',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75444',
    hkPrice: 299,
    hkListPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75444',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75444_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75445',
    name: 'LEGO Set 75445',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75445',
    hkPrice: 519,
    hkListPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75445',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75445_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75446',
    name: 'LEGO Set 75446',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75446',
    hkPrice: 779,
    hkListPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75446',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75446_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75447',
    name: 'LEGO Set 75447',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75447',
    hkPrice: 1099,
    hkListPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75447',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75447_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75449',
    name: 'LEGO Set 75449',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75449',
    hkPrice: 129,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75449',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75449_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75451',
    name: 'LEGO Set 75451',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75451',
    hkPrice: 359,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75451',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75451_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75453',
    name: 'LEGO Set 75453',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75453',
    hkPrice: 1329,
    hkListPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75453',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75453_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75454',
    name: 'LEGO Set 75454',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75454',
    hkPrice: 1099,
    hkListPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75454',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75454_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75459',
    name: 'LEGO Set 75459',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75459',
    hkPrice: 1049,
    hkListPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75459',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75459_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75460',
    name: 'LEGO Set 75460',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75460',
    hkPrice: 529,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75460',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75460_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75461',
    name: 'LEGO Set 75461',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75461',
    hkPrice: 699,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75461',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75461_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75636',
    name: 'LEGO Set 75636',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75636',
    hkPrice: 175,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75636',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75636_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75637',
    name: 'LEGO Set 75637',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75637',
    hkPrice: 299,
    hkListPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75637',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75637_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75638',
    name: 'LEGO Set 75638',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75638',
    hkPrice: 519,
    hkListPrice: 629,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75638',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75638_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75639',
    name: 'LEGO Set 75639',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75639',
    hkPrice: 839,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75639',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75639_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75640',
    name: 'LEGO Set 75640',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75640',
    hkPrice: 1999,
    hkListPrice: 2399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75640',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75640_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75641',
    name: 'LEGO Set 75641',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75641',
    hkPrice: 185,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75641',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75641_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75642',
    name: 'LEGO Set 75642',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75642',
    hkPrice: 349,
    hkListPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75642',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75642_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75643',
    name: 'LEGO Set 75643',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75643',
    hkPrice: 409,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75643',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75643_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75644',
    name: 'LEGO Set 75644',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75644',
    hkPrice: 489,
    hkListPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75644',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75644_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75645',
    name: 'LEGO Set 75645',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75645',
    hkPrice: 589,
    hkListPrice: 769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75645',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75645_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75646',
    name: 'LEGO Set 75646',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75646',
    hkPrice: 1029,
    hkListPrice: 1349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75646',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75646_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75647',
    name: 'LEGO Set 75647',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75647',
    hkPrice: 399,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75647',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75647_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75688',
    name: 'LEGO Set 75688',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75688',
    hkPrice: 249,
    hkListPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75688',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75688_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75872',
    name: 'LEGO Set 75872',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75872',
    hkPrice: 399,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75872',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75872_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75873',
    name: 'LEGO Set 75873',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75873',
    hkPrice: 579,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75873',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75873_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75880',
    name: 'LEGO Set 75880',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75880',
    hkPrice: 299,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75880',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75880_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75888',
    name: 'LEGO Set 75888',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75888',
    hkPrice: 479,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75888',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75888_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75889',
    name: 'LEGO Set 75889',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75889',
    hkPrice: 1299,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75889',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75889_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75890',
    name: 'LEGO Set 75890',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75890',
    hkPrice: 199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75890',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75890_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75891',
    name: 'LEGO Set 75891',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75891',
    hkPrice: 199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75891',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75891_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75892',
    name: 'LEGO Set 75892',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75892',
    hkPrice: 249,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75892',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75892_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75893',
    name: 'LEGO Set 75893',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75893',
    hkPrice: 1199,
    hkListPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75893',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75893_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75895',
    name: 'LEGO Set 75895',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75895',
    hkPrice: 379,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75895',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75895_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75899',
    name: 'LEGO Set 75899',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75899',
    hkPrice: 579,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75899',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75899_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75909',
    name: 'LEGO Set 75909',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75909',
    hkPrice: 549,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75909',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75909_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '75911',
    name: 'LEGO Set 75911',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-75911',
    hkPrice: 799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75911',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/75911_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76038',
    name: 'LEGO Set 76038',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76038',
    hkPrice: 999,
    hkListPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76038',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76038_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76102',
    name: 'LEGO Set 76102',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76102',
    hkPrice: 299,
    hkListPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76102',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76102_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76125',
    name: 'LEGO Set 76125',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76125',
    hkPrice: 699,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76125',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76125_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76139',
    name: 'LEGO Set 76139',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76139',
    hkPrice: 3799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76139',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76139_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76161',
    name: 'LEGO Set 76161',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76161',
    hkPrice: 1699,
    hkListPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76161',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76161_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76199',
    name: 'LEGO Set 76199',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76199',
    hkPrice: 999,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76199',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76199_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76271',
    name: 'LEGO Set 76271',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76271',
    hkPrice: 3799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76271',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76271_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76282',
    name: 'LEGO Set 76282',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76282',
    hkPrice: 359,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76282',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76282_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76294',
    name: 'LEGO Set 76294',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76294',
    hkPrice: 279,
    hkListPrice: 389,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76294',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76294_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76300',
    name: 'LEGO Set 76300',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76300',
    hkPrice: 2499,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76300',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76300_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76303',
    name: 'LEGO Set 76303',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76303',
    hkPrice: 519,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76303',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76303_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76304',
    name: 'LEGO Set 76304',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76304',
    hkPrice: 629,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76304',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76304_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76307',
    name: 'LEGO Set 76307',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76307',
    hkPrice: 115,
    hkListPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76307',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76307_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76313',
    name: 'LEGO Set 76313',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76313',
    hkPrice: 829,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76313',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76313_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76315',
    name: 'LEGO Set 76315',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76315',
    hkPrice: 419,
    hkListPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76315',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76315_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76317',
    name: 'LEGO Set 76317',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76317',
    hkPrice: 449,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76317',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76317_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76321',
    name: 'LEGO Set 76321',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76321',
    hkPrice: 449,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76321',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76321_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76323',
    name: 'LEGO Set 76323',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76323',
    hkPrice: 899,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76323',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76323_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76324',
    name: 'LEGO Set 76324',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76324',
    hkPrice: 849,
    hkListPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76324',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76324_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76327',
    name: 'LEGO Set 76327',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76327',
    hkPrice: 419,
    hkListPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76327',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76327_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76331',
    name: 'LEGO Set 76331',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76331',
    hkPrice: 209,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76331',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76331_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76332',
    name: 'LEGO Set 76332',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76332',
    hkPrice: 209,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76332',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76332_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76334',
    name: 'LEGO Set 76334',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76334',
    hkPrice: 189,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76334',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76334_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76335',
    name: 'LEGO Set 76335',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76335',
    hkPrice: 69,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76335',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76335_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76337',
    name: 'LEGO Set 76337',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76337',
    hkPrice: 99,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76337',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76337_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76339',
    name: 'LEGO Set 76339',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76339',
    hkPrice: 399,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76339',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76339_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76340',
    name: 'LEGO Set 76340',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76340',
    hkPrice: 219,
    hkListPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76340',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76340_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76342',
    name: 'LEGO Set 76342',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76342',
    hkPrice: 749,
    hkListPrice: 859,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76342',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76342_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76344',
    name: 'LEGO Set 76344',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76344',
    hkPrice: 899,
    hkListPrice: 1019,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76344',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76344_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76349',
    name: 'LEGO Set 76349',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76349',
    hkPrice: 349,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76349',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76349_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76350',
    name: 'LEGO Set 76350',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76350',
    hkPrice: 719,
    hkListPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76350',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76350_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76354',
    name: 'LEGO Set 76354',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76354',
    hkPrice: 2599,
    hkListPrice: 2999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76354',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76354_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76355',
    name: 'LEGO Set 76355',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76355',
    hkPrice: 1799,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76355',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76355_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76356',
    name: 'LEGO Set 76356',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76356',
    hkPrice: 349,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76356',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76356_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76414',
    name: 'LEGO Set 76414',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76414',
    hkPrice: 139,
    hkListPrice: 219,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76414',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76414_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76417',
    name: 'LEGO Set 76417',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76417',
    hkPrice: 4199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76417',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76417_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76427',
    name: 'LEGO Set 76427',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76427',
    hkPrice: 419,
    hkListPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76427',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76427_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76440',
    name: 'LEGO Set 76440',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76440',
    hkPrice: 879,
    hkListPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76440',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76440_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76444',
    name: 'LEGO Set 76444',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76444',
    hkPrice: 1179,
    hkListPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76444',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76444_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76450',
    name: 'LEGO Set 76450',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76450',
    hkPrice: 699,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76450',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76450_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76459',
    name: 'LEGO Set 76459',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76459',
    hkPrice: 119,
    hkListPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76459',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76459_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76466',
    name: 'LEGO Set 76466',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76466',
    hkPrice: 999,
    hkListPrice: 1249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76466',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76466_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76473',
    name: 'LEGO Set 76473',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76473',
    hkPrice: 1799,
    hkListPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76473',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76473_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76475',
    name: 'LEGO Set 76475',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76475',
    hkPrice: 199,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76475',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76475_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76476',
    name: 'LEGO Set 76476',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76476',
    hkPrice: 3099,
    hkListPrice: 3499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76476',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76476_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76478',
    name: 'LEGO Set 76478',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76478',
    hkPrice: 899,
    hkListPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76478',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76478_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76784',
    name: 'LEGO Set 76784',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76784',
    hkPrice: 169,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76784',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76784_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76788',
    name: 'LEGO Set 76788',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76788',
    hkPrice: 419,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76788',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76788_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76895',
    name: 'LEGO Set 76895',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76895',
    hkPrice: 379,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76895',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76895_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76909',
    name: 'LEGO Set 76909',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76909',
    hkPrice: 399,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76909',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76909_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76917',
    name: 'LEGO Set 76917',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76917',
    hkPrice: 155,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76917',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76917_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76919',
    name: 'LEGO Set 76919',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76919',
    hkPrice: 199,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76919',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76919_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76925',
    name: 'LEGO Set 76925',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76925',
    hkPrice: 299,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76925',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76925_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#4a90d9',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '76968',
    name: 'LEGO Set 76968',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-76968',
    hkPrice: 399,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76968',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/76968_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77073',
    name: 'LEGO Set 77073',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77073',
    hkPrice: 649,
    hkListPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77073',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77073_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77076',
    name: 'LEGO Set 77076',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77076',
    hkPrice: 379,
    hkListPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77076',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77076_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77079',
    name: 'LEGO Set 77079',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77079',
    hkPrice: 85,
    hkListPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77079',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77079_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77080',
    name: 'LEGO Set 77080',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77080',
    hkPrice: 239,
    hkListPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77080',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77080_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77093',
    name: 'LEGO Set 77093',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77093',
    hkPrice: 799,
    hkListPrice: 929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77093',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77093_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77117',
    name: 'LEGO Set 77117',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77117',
    hkPrice: 75,
    hkListPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77117',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77117_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77119',
    name: 'LEGO Set 77119',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77119',
    hkPrice: 179,
    hkListPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77119',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77119_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77120',
    name: 'LEGO Set 77120',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77120',
    hkPrice: 299,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77120',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77120_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77237',
    name: 'LEGO Set 77237',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77237',
    hkPrice: 155,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77237',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77237_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77238',
    name: 'LEGO Set 77238',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77238',
    hkPrice: 309,
    hkListPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77238',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77238_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77239',
    name: 'LEGO Set 77239',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77239',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77239',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77239_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77240',
    name: 'LEGO Set 77240',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77240',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77240',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77240_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77241',
    name: 'LEGO Set 77241',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77241',
    hkPrice: 165,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77241',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77241_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77243',
    name: 'LEGO Set 77243',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77243',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77243',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77243_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77244',
    name: 'LEGO Set 77244',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77244',
    hkPrice: 169,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77244',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77244_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77245',
    name: 'LEGO Set 77245',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77245',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77245',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77245_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#9b6dc2',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77246',
    name: 'LEGO Set 77246',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77246',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77246',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77246_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77248',
    name: 'LEGO Set 77248',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77248',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77248',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77248_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77249',
    name: 'LEGO Set 77249',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77249',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77249',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77249_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77250',
    name: 'LEGO Set 77250',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77250',
    hkPrice: 149,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77250',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77250_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#8d65b8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77251',
    name: 'LEGO Set 77251',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77251',
    hkPrice: 169,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77251',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77251_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77252',
    name: 'LEGO Set 77252',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77252',
    hkPrice: 175,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77252',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77252_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77254',
    name: 'LEGO Set 77254',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77254',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77254',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77254_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77256',
    name: 'LEGO Set 77256',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77256',
    hkPrice: 175,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77256',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77256_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e07b39',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77257',
    name: 'LEGO Set 77257',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77257',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77257',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77257_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77259',
    name: 'LEGO Set 77259',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77259',
    hkPrice: 169,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77259',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77259_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#e8944d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77260',
    name: 'LEGO Set 77260',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77260',
    hkPrice: 155,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77260',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77260_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77261',
    name: 'LEGO Set 77261',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77261',
    hkPrice: 165,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77261',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77261_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#d7782f',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77262',
    name: 'LEGO Set 77262',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77262',
    hkPrice: 159,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77262',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77262_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#586572',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77263',
    name: 'LEGO Set 77263',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77263',
    hkPrice: 155,
    hkListPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77263',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77263_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#3b7dd8',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77977',
    name: 'LEGO Set 77977',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77977',
    hkPrice: 145,
    hkListPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77977',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77977_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77982',
    name: 'LEGO Set 77982',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77982',
    hkPrice: 415,
    hkListPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77982',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77982_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#1768e5',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77984',
    name: 'LEGO Set 77984',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77984',
    hkPrice: 1299,
    hkListPrice: 1549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77984',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77984_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#67a9a1',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '77985',
    name: 'LEGO Set 77985',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-77985',
    hkPrice: 649,
    hkListPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77985',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/77985_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80103',
    name: 'LEGO Set 80103',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80103',
    hkPrice: 429,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80103',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80103_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#7b4fa0',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80112',
    name: 'LEGO Set 80112',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80112',
    hkPrice: 949,
    hkListPrice: null,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80112',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80112_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80117',
    name: 'LEGO Set 80117',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80117',
    hkPrice: 439,
    hkListPrice: 619,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80117',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80117_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#2d8c5a',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80118',
    name: 'LEGO Set 80118',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80118',
    hkPrice: 419,
    hkListPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80118',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80118_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c94d6d',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80119',
    name: 'LEGO Set 80119',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80119',
    hkPrice: 629,
    hkListPrice: 769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80119',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80119_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#c74060',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
  {
    set: '80120',
    name: 'LEGO Set 80120',
    theme: 'Various',
    pieces: null,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'HobbyDigi',
    release: '2026',
    month: 'Current',
    status: 'HobbyDigi HK price',
    quality: 'Price verified',
    source: 'https://www.hobbydigi.com/en_us/legor-80120',
    hkPrice: 299,
    hkListPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80120',
    hkAvailability: 'In stock',
    image:
      'https://www.lego.com/cdn/cs/set/assets/bltplaceholder/80120_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    color: '#168c54',
    notes:
      'HobbyDigi Hong Kong listing. Official LEGO product details pending verification.',
  },
];

const hobbyDigi = 'https://www.hobbydigi.com/en_us/brands/lego';
const hkReference: Record<
  string,
  Pick<Product, 'hkPrice' | 'hkListPrice' | 'hkSource' | 'hkAvailability'>
> = {
  '10185': {
    hkPrice: 16999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10185',
    hkAvailability: 'Backorder',
  },
  '10190': {
    hkPrice: 39999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10190',
    hkAvailability: 'Backorder',
  },
  '10194': {
    hkPrice: 5699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10194',
    hkAvailability: 'Backorder',
  },
  '10211': {
    hkPrice: 3299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10211',
    hkAvailability: 'In stock',
    hkListPrice: 3999,
  },
  '10214': {
    hkPrice: 2099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10214',
    hkAvailability: 'Backorder',
    hkListPrice: 2900,
  },
  '10219': {
    hkPrice: 3599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10219',
    hkAvailability: 'Backorder',
  },
  '10220': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10220',
    hkAvailability: 'Backorder',
  },
  '10228': {
    hkPrice: 3799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10228',
    hkAvailability: 'Backorder',
  },
  '10233': {
    hkPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10233',
    hkAvailability: 'Backorder',
  },
  '10241': {
    hkPrice: 2699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10241',
    hkAvailability: 'Backorder',
  },
  '10243': {
    hkPrice: 2599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10243',
    hkAvailability: 'Backorder',
  },
  '10244': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10244',
    hkAvailability: 'Backorder',
    hkListPrice: 1499,
  },
  '10247': {
    hkPrice: 2799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10247',
    hkAvailability: 'Backorder',
  },
  '10252': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10252',
    hkAvailability: 'In stock',
  },
  '10254': {
    hkPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10254',
    hkAvailability: 'Backorder',
  },
  '10255': {
    hkPrice: 2499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10255',
    hkAvailability: 'In stock',
  },
  '10256': {
    hkPrice: 3299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10256',
    hkAvailability: 'Backorder',
  },
  '10257': {
    hkPrice: 3299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10257',
    hkAvailability: 'Backorder',
  },
  '10258': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10258',
    hkAvailability: 'In stock',
  },
  '10260': {
    hkPrice: 2599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10260',
    hkAvailability: 'Backorder',
  },
  '10262': {
    hkPrice: 1649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10262',
    hkAvailability: 'Backorder',
    hkListPrice: 1699,
  },
  '10264': {
    hkPrice: 2299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10264',
    hkAvailability: 'Backorder',
  },
  '10265': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10265',
    hkAvailability: 'In stock',
    hkListPrice: 1399,
  },
  '10267': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10267',
    hkAvailability: 'In stock',
  },
  '10269': {
    hkPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10269',
    hkAvailability: 'In stock',
  },
  '10275': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10275',
    hkAvailability: 'In stock',
  },
  '10311': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10311',
    hkAvailability: 'In stock',
    hkListPrice: 429,
  },
  '10315': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10315',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '10318': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10318',
    hkAvailability: 'In stock',
    hkListPrice: 1599,
  },
  '10321': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10321',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '10323': {
    hkPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10323',
    hkAvailability: 'Backorder',
    hkListPrice: 1959,
  },
  '10326': {
    hkPrice: 2149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10326',
    hkAvailability: 'In stock',
    hkListPrice: 2299,
  },
  '10328': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10328',
    hkAvailability: 'In stock',
    hkListPrice: 459,
  },
  '10329': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10329',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '10330': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10330',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '10334': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10334',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '10335': {
    hkPrice: 2049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10335',
    hkAvailability: 'In stock',
    hkListPrice: 2099,
  },
  '10340': {
    hkPrice: 195,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10340',
    hkAvailability: 'In stock',
    hkListPrice: 289,
  },
  '10341': {
    hkPrice: 1929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10341',
    hkAvailability: 'In stock',
    hkListPrice: 1999,
  },
  '10343': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10343',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '10344': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10344',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '10348': {
    hkPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10348',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '10349': {
    hkPrice: 125,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10349',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '10350': {
    hkPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10350',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '10352': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10352',
    hkAvailability: 'In stock',
  },
  '10353': {
    hkPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10353',
    hkAvailability: 'In stock',
    hkListPrice: 609,
  },
  '10355': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10355',
    hkAvailability: 'In stock',
    hkListPrice: 789,
  },
  '10360': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10360',
    hkAvailability: 'In stock',
    hkListPrice: 1799,
  },
  '10361': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10361',
    hkAvailability: 'In stock',
    hkListPrice: 969,
  },
  '10366': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10366',
    hkAvailability: 'In stock',
    hkListPrice: 509,
  },
  '10367': {
    hkPrice: 759,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10367',
    hkAvailability: 'In stock',
    hkListPrice: 969,
  },
  '10368': {
    hkPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10368',
    hkAvailability: 'In stock',
    hkListPrice: 249,
  },
  '10369': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10369',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '10371': {
    hkPrice: 125,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '10372': {
    hkPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10372',
    hkAvailability: 'In stock',
    hkListPrice: 579,
  },
  '10375': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10375',
    hkAvailability: 'In stock',
    hkListPrice: 609,
  },
  '10391': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10391',
    hkAvailability: 'In stock',
    hkListPrice: 899,
  },
  '10696': {
    hkPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10696',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '10698': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10698',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '10884': {
    hkPrice: 2,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10884',
    hkAvailability: 'In stock',
  },
  '10937': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-10937',
    hkAvailability: 'Backorder',
    hkListPrice: 1899,
  },
  '11036': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11036',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '11039': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11039',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '11040': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11040',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '11206': {
    hkPrice: 75,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11206',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '11207': {
    hkPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11207',
    hkAvailability: 'In stock',
    hkListPrice: 259,
  },
  '11209': {
    hkPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11209',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '11214': {
    hkPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11214',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '11370': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11370',
    hkAvailability: 'In stock',
    hkListPrice: 2149,
  },
  '11371': {
    hkPrice: 1649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11371',
    hkAvailability: 'In stock',
    hkListPrice: 1899,
  },
  '11372': {
    hkPrice: 659,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11372',
    hkAvailability: 'In stock',
    hkListPrice: 859,
  },
  '11373': {
    hkPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11373',
    hkAvailability: 'In stock',
    hkListPrice: 579,
  },
  '11375': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11375',
    hkAvailability: 'In stock',
    hkListPrice: 679,
  },
  '11378': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11378',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '11379': {
    hkPrice: 829,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11379',
    hkAvailability: 'In stock',
    hkListPrice: 1049,
  },
  '11380': {
    hkPrice: 879,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11380',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '11381': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11381',
    hkAvailability: 'In stock',
  },
  '11382': {
    hkPrice: 829,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11382',
    hkAvailability: 'In stock',
    hkListPrice: 1049,
  },
  '11383': {
    hkPrice: 689,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11383',
    hkAvailability: 'In stock',
    hkListPrice: 899,
  },
  '11384': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11384',
    hkAvailability: 'In stock',
    hkListPrice: 1099,
  },
  '11385': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11385',
    hkAvailability: 'In stock',
    hkListPrice: 1449,
  },
  '11386': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11386',
    hkAvailability: 'Pre-order',
    hkListPrice: 1699,
  },
  '11387': {
    hkPrice: 819,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11387',
    hkAvailability: 'In stock',
    hkListPrice: 899,
  },
  '11389': {
    hkPrice: 949,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11389',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '11502': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11502',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '11503': {
    hkPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11503',
    hkAvailability: 'In stock',
    hkListPrice: 679,
  },
  '11505': {
    hkPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11505',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '11506': {
    hkPrice: 135,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11506',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '11507': {
    hkPrice: 285,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11507',
    hkAvailability: 'In stock',
    hkListPrice: 369,
  },
  '11508': {
    hkPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11508',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '11509': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11509',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '11511': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11511',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '11512': {
    hkPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11512',
    hkAvailability: 'Pre-order',
    hkListPrice: 479,
  },
  '11513': {
    hkPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11513',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '11514': {
    hkPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-11514',
    hkAvailability: 'In stock',
    hkListPrice: 119,
  },
  '21006': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21006',
    hkAvailability: 'Backorder',
  },
  '21027': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21027',
    hkAvailability: 'In stock',
    hkListPrice: 1999,
  },
  '21028': {
    hkPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21028',
    hkAvailability: 'In stock',
    hkListPrice: 459,
  },
  '21035': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21035',
    hkAvailability: 'Backorder',
  },
  '21043': {
    hkPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21043',
    hkAvailability: 'In stock',
  },
  '21045': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21045',
    hkAvailability: 'In stock',
    hkListPrice: 759,
  },
  '21046': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21046',
    hkAvailability: 'In stock',
  },
  '21047': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21047',
    hkAvailability: 'In stock',
  },
  '21061': {
    hkPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21061',
    hkAvailability: 'In stock',
    hkListPrice: 1869,
  },
  '21062': {
    hkPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21062',
    hkAvailability: 'In stock',
    hkListPrice: 1289,
  },
  '21064': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21064',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '21067': {
    hkPrice: 1769,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21067',
    hkAvailability: 'In stock',
    hkListPrice: 2299,
  },
  '21272': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21272',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '21273': {
    hkPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21273',
    hkAvailability: 'In stock',
    hkListPrice: 559,
  },
  '21274': {
    hkPrice: 135,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21274',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '21276': {
    hkPrice: 269,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21276',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '21277': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21277',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '21302': {
    hkPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21302',
    hkAvailability: 'Backorder',
    hkListPrice: 1699,
  },
  '21316': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21316',
    hkAvailability: 'In stock',
  },
  '21317': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21317',
    hkAvailability: 'Backorder',
  },
  '21318': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21318',
    hkAvailability: 'In stock',
    hkListPrice: 1999,
  },
  '21320': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21320',
    hkAvailability: 'In stock',
  },
  '21322': {
    hkPrice: 2899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21322',
    hkAvailability: 'Backorder',
  },
  '21324': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21324',
    hkAvailability: 'Backorder',
  },
  '21327': {
    hkPrice: 2199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21327',
    hkAvailability: 'Backorder',
  },
  '21332': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21332',
    hkAvailability: 'Backorder',
  },
  '21343': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21343',
    hkAvailability: 'In stock',
    hkListPrice: 469,
  },
  '21345': {
    hkPrice: 489,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21345',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '21349': {
    hkPrice: 659,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21349',
    hkAvailability: 'In stock',
    hkListPrice: 829,
  },
  '21351': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21351',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '21357': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21357',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '21358': {
    hkPrice: 1149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21358',
    hkAvailability: 'In stock',
    hkListPrice: 1299,
  },
  '21359': {
    hkPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21359',
    hkAvailability: 'In stock',
    hkListPrice: 2199,
  },
  '21360': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21360',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '21361': {
    hkPrice: 639,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21361',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '21368': {
    hkPrice: 539,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21368',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '21370': {
    hkPrice: 839,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21370',
    hkAvailability: 'In stock',
    hkListPrice: 1049,
  },
  '21371': {
    hkPrice: 639,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '21373': {
    hkPrice: 2349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21373',
    hkAvailability: 'In stock',
    hkListPrice: 2499,
  },
  '21376': {
    hkPrice: 729,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21376',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '21582': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21582',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '21583': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21583',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '21584': {
    hkPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21584',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '21585': {
    hkPrice: 135,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21585',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '21589': {
    hkPrice: 339,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21589',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '21595': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21595',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '21598': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-21598',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '2417': {
    hkPrice: 2,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-2417',
    hkAvailability: 'In stock',
  },
  '2423': {
    hkPrice: 1,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-2423',
    hkAvailability: 'In stock',
  },
  '24866': {
    hkPrice: 1,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-24866',
    hkAvailability: 'In stock',
  },
  '30727': {
    hkPrice: 49,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-30727',
    hkAvailability: 'In stock',
  },
  '30729': {
    hkPrice: 79,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '30730': {
    hkPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-30730',
    hkAvailability: 'In stock',
  },
  '31145': {
    hkPrice: 69,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31145',
    hkAvailability: 'In stock',
    hkListPrice: 89,
  },
  '31147': {
    hkPrice: 139,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31147',
    hkAvailability: 'In stock',
    hkListPrice: 179,
  },
  '31161': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31161',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '31167': {
    hkPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31167',
    hkAvailability: 'In stock',
    hkListPrice: 729,
  },
  '31168': {
    hkPrice: 759,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31168',
    hkAvailability: 'In stock',
    hkListPrice: 969,
  },
  '31215': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31215',
    hkAvailability: 'In stock',
    hkListPrice: 1519,
  },
  '31218': {
    hkPrice: 829,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31218',
    hkAvailability: 'In stock',
    hkListPrice: 929,
  },
  '31220': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31220',
    hkAvailability: 'In stock',
    hkListPrice: 1549,
  },
  '31376': {
    hkPrice: 59,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31376',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '31377': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31377',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '31383': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31383',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '31385': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31385',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '31389': {
    hkPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31389',
    hkAvailability: 'In stock',
    hkListPrice: 699,
  },
  '31390': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31390',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '31394': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-31394',
    hkAvailability: 'Pre-order',
    hkListPrice: 229,
  },
  '32607': {
    hkPrice: 1,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-32607',
    hkAvailability: 'In stock',
  },
  '40335': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40335',
    hkAvailability: 'Backorder',
  },
  '40468': {
    hkPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40468',
    hkAvailability: 'In stock',
    hkListPrice: 89,
  },
  '40469': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40469',
    hkAvailability: 'In stock',
  },
  '40499': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40499',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '40524': {
    hkPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40524',
    hkAvailability: 'In stock',
    hkListPrice: 119,
  },
  '40594': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40594',
    hkAvailability: 'In stock',
    hkListPrice: 249,
  },
  '40613': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40613',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '40616': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40616',
    hkAvailability: 'In stock',
    hkListPrice: 299,
  },
  '40617': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40617',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '40622': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40622',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '40647': {
    hkPrice: 95,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40647',
    hkAvailability: 'In stock',
    hkListPrice: 129,
  },
  '40668': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40668',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '40669': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40669',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '40674': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40674',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '40676': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40676',
    hkAvailability: 'In stock',
    hkListPrice: 469,
  },
  '40687': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40687',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '40696': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40696',
    hkAvailability: 'Backorder',
    hkListPrice: 269,
  },
  '40705': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40705',
    hkAvailability: 'Backorder',
    hkListPrice: 279,
  },
  '40711': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40711',
    hkAvailability: 'In stock',
    hkListPrice: 129,
  },
  '40725': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40725',
    hkAvailability: 'In stock',
    hkListPrice: 129,
  },
  '40728': {
    hkPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40728',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '40747': {
    hkPrice: 95,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40747',
    hkAvailability: 'In stock',
    hkListPrice: 129,
  },
  '40748': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40748',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40762': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40762',
    hkAvailability: 'In stock',
  },
  '40767': {
    hkPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40767',
    hkAvailability: 'Backorder',
  },
  '40768': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40768',
    hkAvailability: 'In stock',
  },
  '40771': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40771',
    hkAvailability: 'In stock',
  },
  '40773': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40773',
    hkAvailability: 'In stock',
  },
  '40774': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40774',
    hkAvailability: 'In stock',
  },
  '40775': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40775',
    hkAvailability: 'In stock',
    hkListPrice: 239,
  },
  '40776': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40776',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '40791': {
    hkPrice: 409,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40791',
    hkAvailability: 'In stock',
    hkListPrice: 419,
  },
  '40796': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40796',
    hkAvailability: 'In stock',
    hkListPrice: 419,
  },
  '40798': {
    hkPrice: 79,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40798',
    hkAvailability: 'In stock',
    hkListPrice: 89,
  },
  '40799': {
    hkPrice: 259,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40799',
    hkAvailability: 'In stock',
  },
  '40800': {
    hkPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40800',
    hkAvailability: 'In stock',
  },
  '40801': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40801',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '40802': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40802',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40804': {
    hkPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40804',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40805': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40805',
    hkAvailability: 'In stock',
  },
  '40806': {
    hkPrice: 475,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40806',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '40808': {
    hkPrice: 109,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40808',
    hkAvailability: 'In stock',
    hkListPrice: 119,
  },
  '40809': {
    hkPrice: 289,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40809',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40812': {
    hkPrice: 89,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40812',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '40813': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40813',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '40814': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40814',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '40819': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40819',
    hkAvailability: 'In stock',
    hkListPrice: 489,
  },
  '40820': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40820',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '40822': {
    hkPrice: 105,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40822',
    hkAvailability: 'In stock',
    hkListPrice: 119,
  },
  '40825': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40825',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40860': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40860',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40867': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40867',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '40878': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40878',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40881': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40881',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40892': {
    hkPrice: 323,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40892',
    hkAvailability: 'In stock',
    hkListPrice: 359,
  },
  '40893': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40893',
    hkAvailability: 'In stock',
  },
  '40901': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40901',
    hkAvailability: 'In stock',
  },
  '40913': {
    hkPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40913',
    hkAvailability: 'In stock',
  },
  '40920': {
    hkPrice: 269,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40920',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40923': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40923',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40924': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40924',
    hkAvailability: 'In stock',
    hkListPrice: 209,
  },
  '40925': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40925',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '40953': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40953',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '40957': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40957',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '40958': {
    hkPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-40958',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '41620': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-41620',
    hkAvailability: 'In stock',
  },
  '42030': {
    hkPrice: 2599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42030',
    hkAvailability: 'Backorder',
    hkListPrice: 2799,
  },
  '42107': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42107',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '42115': {
    hkPrice: 2999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42115',
    hkAvailability: 'In stock',
    hkListPrice: 3399,
  },
  '42125': {
    hkPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42125',
    hkAvailability: 'In stock',
  },
  '42130': {
    hkPrice: 1899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42130',
    hkAvailability: 'In stock',
  },
  '42151': {
    hkPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42151',
    hkAvailability: 'In stock',
    hkListPrice: 439,
  },
  '42153': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42153',
    hkAvailability: 'In stock',
    hkListPrice: 439,
  },
  '42161': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42161',
    hkAvailability: 'In stock',
    hkListPrice: 239,
  },
  '42162': {
    hkPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42162',
    hkAvailability: 'In stock',
  },
  '42171': {
    hkPrice: 1559,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42171',
    hkAvailability: 'In stock',
    hkListPrice: 1599,
  },
  '42172': {
    hkPrice: 2799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42172',
    hkAvailability: 'In stock',
    hkListPrice: 3399,
  },
  '42176': {
    hkPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42176',
    hkAvailability: 'In stock',
    hkListPrice: 1299,
  },
  '42177': {
    hkPrice: 1549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42177',
    hkAvailability: 'In stock',
    hkListPrice: 1899,
  },
  '42179': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42179',
    hkAvailability: 'In stock',
    hkListPrice: 679,
  },
  '42197': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42197',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '42202': {
    hkPrice: 1119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42202',
    hkAvailability: 'In stock',
    hkListPrice: 1499,
  },
  '42203': {
    hkPrice: 289,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42203',
    hkAvailability: 'In stock',
    hkListPrice: 379,
  },
  '42204': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42204',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '42206': {
    hkPrice: 1349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42206',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '42207': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42207',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '42210': {
    hkPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42210',
    hkAvailability: 'In stock',
    hkListPrice: 1119,
  },
  '42212': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42212',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '42213': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42213',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '42215': {
    hkPrice: 2499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42215',
    hkAvailability: 'In stock',
    hkListPrice: 3199,
  },
  '42218': {
    hkPrice: 69,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42218',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '42221': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42221',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '42225': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42225',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '42228': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42228',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '42229': {
    hkPrice: 375,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42229',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '42231': {
    hkPrice: 949,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42231',
    hkAvailability: 'In stock',
    hkListPrice: 1249,
  },
  '42232': {
    hkPrice: 475,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42232',
    hkAvailability: 'Backorder',
  },
  '42233': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42233',
    hkAvailability: 'In stock',
    hkListPrice: 312,
  },
  '42235': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42235',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '42236': {
    hkPrice: 569,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42236',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '42238': {
    hkPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42238',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '42239': {
    hkPrice: 1379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42239',
    hkAvailability: 'In stock',
    hkListPrice: 1499,
  },
  '42240': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42240',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '42616': {
    hkPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42616',
    hkAvailability: 'In stock',
    hkListPrice: 569,
  },
  '42650': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42650',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '42664': {
    hkPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42664',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '42673': {
    hkPrice: 779,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42673',
    hkAvailability: 'In stock',
    hkListPrice: 1049,
  },
  '42679': {
    hkPrice: 145,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42679',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '42688': {
    hkPrice: 465,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42688',
    hkAvailability: 'In stock',
    hkListPrice: 619,
  },
  '42698': {
    hkPrice: 149,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '42702': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42702',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '42704': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-42704',
    hkAvailability: 'In stock',
    hkListPrice: 1249,
  },
  '43010': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43010',
    hkAvailability: 'In stock',
    hkListPrice: 559,
  },
  '43011': {
    hkPrice: 916,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43011',
    hkAvailability: 'In stock',
  },
  '43012': {
    hkPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43012',
    hkAvailability: 'In stock',
  },
  '43013': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43013',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '43014': {
    hkPrice: 679,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43014',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '43015': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43015',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '43016': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43016',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '43017': {
    hkPrice: 589,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43017',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '43019': {
    hkPrice: 739,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43019',
    hkAvailability: 'In stock',
    hkListPrice: 929,
  },
  '43020': {
    hkPrice: 1149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43020',
    hkAvailability: 'In stock',
    hkListPrice: 1399,
  },
  '43022': {
    hkPrice: 689,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43022',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '43023': {
    hkPrice: 629,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43023',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '43024': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43024',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '43026': {
    hkPrice: 679,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '43027': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43027',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '43028': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43028',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '43029': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43029',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '43030': {
    hkPrice: 489,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43030',
    hkAvailability: 'In stock',
    hkListPrice: 619,
  },
  '43031': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43031',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '43032': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43032',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '43033': {
    hkPrice: 165,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43033',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '43230': {
    hkPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43230',
    hkAvailability: 'In stock',
    hkListPrice: 849,
  },
  '43244': {
    hkPrice: 639,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43244',
    hkAvailability: 'In stock',
    hkListPrice: 849,
  },
  '43247': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43247',
    hkAvailability: 'In stock',
    hkListPrice: 1079,
  },
  '43249': {
    hkPrice: 409,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43249',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '43262': {
    hkPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43262',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '43269': {
    hkPrice: 839,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43269',
    hkAvailability: 'In stock',
    hkListPrice: 1119,
  },
  '43278': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43278',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '43279': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43279',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '43280': {
    hkPrice: 125,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43280',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '43281': {
    hkPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43281',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '43283': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43283',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '43285': {
    hkPrice: 125,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43285',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '43289': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43289',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '43290': {
    hkPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43290',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '43292': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43292',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '43294': {
    hkPrice: 125,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43294',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '43295': {
    hkPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43295',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '43296': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43296',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '43297': {
    hkPrice: 639,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43297',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '43298': {
    hkPrice: 215,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '43299': {
    hkPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43299',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '43301': {
    hkPrice: 929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43301',
    hkAvailability: 'In stock',
    hkListPrice: 1199,
  },
  '43302': {
    hkPrice: 2299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43302',
    hkAvailability: 'In stock',
    hkListPrice: 2699,
  },
  '43304': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43304',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '43305': {
    hkPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43305',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '43306': {
    hkPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43306',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '43307': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-43307',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '60056': {
    hkPrice: 55,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60056',
    hkAvailability: 'In stock',
    hkListPrice: 59,
  },
  '60205': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60205',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '60238': {
    hkPrice: 145,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60238',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '60337': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60337',
    hkAvailability: 'In stock',
    hkListPrice: 1349,
  },
  '60400': {
    hkPrice: 75,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60400',
    hkAvailability: 'In stock',
    hkListPrice: 89,
  },
  '60404': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60404',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '60407': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60407',
    hkAvailability: 'In stock',
    hkListPrice: 239,
  },
  '60419': {
    hkPrice: 679,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60419',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '60423': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60423',
    hkAvailability: 'In stock',
    hkListPrice: 729,
  },
  '60443': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60443',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '60444': {
    hkPrice: 459,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60444',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '60445': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60445',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '60451': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60451',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '60464': {
    hkPrice: 115,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60464',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '60480': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60480',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '60481': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60481',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '60482': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60482',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '60483': {
    hkPrice: 59,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60483',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '60484': {
    hkPrice: 59,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60484',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '60485': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60485',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '60488': {
    hkPrice: 125,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60488',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '60492': {
    hkPrice: 215,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60492',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '60502': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60502',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '60510': {
    hkPrice: 155,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '60511': {
    hkPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-60511',
    hkAvailability: 'In stock',
    hkListPrice: 699,
  },
  '71043': {
    hkPrice: 3099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71043',
    hkAvailability: 'In stock',
    hkListPrice: 3799,
  },
  '71051': {
    hkPrice: 989,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71051',
    hkAvailability: 'In stock',
    hkListPrice: 1152,
  },
  '71052': {
    hkPrice: 25,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71052',
    hkAvailability: 'In stock',
  },
  '71053': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71053',
    hkAvailability: 'In stock',
    hkListPrice: 384,
  },
  '71477': {
    hkPrice: 539,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71477',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '71481': {
    hkPrice: 269,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71481',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '71807': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71807',
    hkAvailability: 'In stock',
    hkListPrice: 169,
  },
  '71814': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71814',
    hkAvailability: 'In stock',
    hkListPrice: 1899,
  },
  '71837': {
    hkPrice: 1499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71837',
    hkAvailability: 'In stock',
    hkListPrice: 1899,
  },
  '71846': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71846',
    hkAvailability: 'In stock',
    hkListPrice: 969,
  },
  '71847': {
    hkPrice: 929,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71847',
    hkAvailability: 'In stock',
    hkListPrice: 1249,
  },
  '71851': {
    hkPrice: 65,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71851',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '71858': {
    hkPrice: 589,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71858',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '71860': {
    hkPrice: 859,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71860',
    hkAvailability: 'In stock',
    hkListPrice: 1019,
  },
  '71862': {
    hkPrice: 69,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71862',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '71863': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71863',
    hkAvailability: 'In stock',
  },
  '71866': {
    hkPrice: 269,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71866',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '71869': {
    hkPrice: 839,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71869',
    hkAvailability: 'In stock',
    hkListPrice: 1019,
  },
  '71870': {
    hkPrice: 1059,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71870',
    hkAvailability: 'In stock',
    hkListPrice: 1099,
  },
  '71871': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71871',
    hkAvailability: 'In stock',
    hkListPrice: 699,
  },
  '71872': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-71872',
    hkAvailability: 'In stock',
    hkListPrice: 1549,
  },
  '72037': {
    hkPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72037',
    hkAvailability: 'In stock',
    hkListPrice: 1299,
  },
  '72046': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72046',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '72051': {
    hkPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72051',
    hkAvailability: 'In stock',
    hkListPrice: 1299,
  },
  '72150': {
    hkPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72150',
    hkAvailability: 'Backorder',
  },
  '72151': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72151',
    hkAvailability: 'In stock',
  },
  '72152': {
    hkPrice: 1399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72152',
    hkAvailability: 'In stock',
    hkListPrice: 1699,
  },
  '72153': {
    hkPrice: 5899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72153',
    hkAvailability: 'In stock',
  },
  '72160': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72160',
    hkAvailability: 'In stock',
  },
  '72306': {
    hkPrice: 1249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72306',
    hkAvailability: 'In stock',
  },
  '72423': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72423',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '72537': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-72537',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '75078': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75078',
    hkAvailability: 'Backorder',
    hkListPrice: 279,
  },
  '75101': {
    hkPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75101',
    hkAvailability: 'Backorder',
  },
  '75137': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75137',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '75192': {
    hkPrice: 5999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75192',
    hkAvailability: 'In stock',
    hkListPrice: 6999,
  },
  '75317': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75317',
    hkAvailability: 'In stock',
  },
  '75367': {
    hkPrice: 4999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75367',
    hkAvailability: 'In stock',
  },
  '75372': {
    hkPrice: 229,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75372',
    hkAvailability: 'In stock',
    hkListPrice: 259,
  },
  '75380': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75380',
    hkAvailability: 'In stock',
    hkListPrice: 699,
  },
  '75384': {
    hkPrice: 329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75384',
    hkAvailability: 'In stock',
    hkListPrice: 459,
  },
  '75385': {
    hkPrice: 679,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75385',
    hkAvailability: 'In stock',
  },
  '75392': {
    hkPrice: 599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75392',
    hkAvailability: 'In stock',
    hkListPrice: 869,
  },
  '75394': {
    hkPrice: 1599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75394',
    hkAvailability: 'In stock',
  },
  '75412': {
    hkPrice: 139,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75412',
    hkAvailability: 'In stock',
    hkListPrice: 159,
  },
  '75431': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75431',
    hkAvailability: 'In stock',
    hkListPrice: 299,
  },
  '75432': {
    hkPrice: 499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75432',
    hkAvailability: 'In stock',
  },
  '75437': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75437',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '75438': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75438',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '75439': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75439',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '75440': {
    hkPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75440',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '75444': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75444',
    hkAvailability: 'In stock',
    hkListPrice: 369,
  },
  '75445': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75445',
    hkAvailability: 'In stock',
    hkListPrice: 579,
  },
  '75446': {
    hkPrice: 779,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75446',
    hkAvailability: 'In stock',
    hkListPrice: 1049,
  },
  '75447': {
    hkPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75447',
    hkAvailability: 'In stock',
    hkListPrice: 1199,
  },
  '75449': {
    hkPrice: 129,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75449',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '75451': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75451',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '75453': {
    hkPrice: 1329,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75453',
    hkAvailability: 'In stock',
    hkListPrice: 1599,
  },
  '75454': {
    hkPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75454',
    hkAvailability: 'In stock',
    hkListPrice: 1299,
  },
  '75455': {
    hkPrice: 1099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75455',
    hkAvailability: 'In stock',
    hkListPrice: 1349,
  },
  '75456': {
    hkPrice: 239,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '75457': {
    hkPrice: 5699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75457',
    hkAvailability: 'In stock',
    hkListPrice: 5999,
  },
  '75459': {
    hkPrice: 1049,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75459',
    hkAvailability: 'In stock',
    hkListPrice: 1199,
  },
  '75460': {
    hkPrice: 529,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75460',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '75461': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75461',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '75636': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75636',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '75637': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75637',
    hkAvailability: 'In stock',
    hkListPrice: 369,
  },
  '75638': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75638',
    hkAvailability: 'In stock',
    hkListPrice: 629,
  },
  '75639': {
    hkPrice: 839,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75639',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '75640': {
    hkPrice: 1999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75640',
    hkAvailability: 'In stock',
    hkListPrice: 2399,
  },
  '75641': {
    hkPrice: 185,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75641',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '75642': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75642',
    hkAvailability: 'In stock',
    hkListPrice: 449,
  },
  '75643': {
    hkPrice: 409,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75643',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '75644': {
    hkPrice: 489,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75644',
    hkAvailability: 'In stock',
    hkListPrice: 649,
  },
  '75645': {
    hkPrice: 589,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75645',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '75646': {
    hkPrice: 1029,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75646',
    hkAvailability: 'In stock',
    hkListPrice: 1349,
  },
  '75647': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75647',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '75688': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75688',
    hkAvailability: 'In stock',
    hkListPrice: 329,
  },
  '75872': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75872',
    hkAvailability: 'In stock',
  },
  '75873': {
    hkPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75873',
    hkAvailability: 'Backorder',
    hkListPrice: 599,
  },
  '75880': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75880',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '75888': {
    hkPrice: 479,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75888',
    hkAvailability: 'Backorder',
  },
  '75889': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75889',
    hkAvailability: 'Backorder',
  },
  '75890': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75890',
    hkAvailability: 'In stock',
  },
  '75891': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75891',
    hkAvailability: 'In stock',
  },
  '75892': {
    hkPrice: 249,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75892',
    hkAvailability: 'In stock',
  },
  '75893': {
    hkPrice: 1199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75893',
    hkAvailability: 'Backorder',
    hkListPrice: 1799,
  },
  '75895': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75895',
    hkAvailability: 'Backorder',
  },
  '75899': {
    hkPrice: 579,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75899',
    hkAvailability: 'Backorder',
  },
  '75909': {
    hkPrice: 549,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75909',
    hkAvailability: 'Backorder',
  },
  '75911': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-75911',
    hkAvailability: 'Backorder',
  },
  '76038': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76038',
    hkAvailability: 'In stock',
    hkListPrice: 1399,
  },
  '76102': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76102',
    hkAvailability: 'In stock',
    hkListPrice: 349,
  },
  '76125': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76125',
    hkAvailability: 'In stock',
  },
  '76139': {
    hkPrice: 3799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76139',
    hkAvailability: 'Backorder',
  },
  '76161': {
    hkPrice: 1699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76161',
    hkAvailability: 'In stock',
    hkListPrice: 1799,
  },
  '76199': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76199',
    hkAvailability: 'Backorder',
  },
  '76269': {
    hkPrice: 4199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76269',
    hkAvailability: 'In stock',
  },
  '76271': {
    hkPrice: 3799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76271',
    hkAvailability: 'In stock',
  },
  '76282': {
    hkPrice: 359,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76282',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '76294': {
    hkPrice: 279,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76294',
    hkAvailability: 'In stock',
    hkListPrice: 389,
  },
  '76300': {
    hkPrice: 2499,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76300',
    hkAvailability: 'In stock',
  },
  '76303': {
    hkPrice: 519,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76303',
    hkAvailability: 'In stock',
  },
  '76304': {
    hkPrice: 629,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76304',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '76307': {
    hkPrice: 115,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76307',
    hkAvailability: 'In stock',
    hkListPrice: 119,
  },
  '76313': {
    hkPrice: 829,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76313',
    hkAvailability: 'In stock',
  },
  '76315': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76315',
    hkAvailability: 'In stock',
    hkListPrice: 459,
  },
  '76317': {
    hkPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76317',
    hkAvailability: 'In stock',
  },
  '76321': {
    hkPrice: 449,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76321',
    hkAvailability: 'In stock',
  },
  '76323': {
    hkPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76323',
    hkAvailability: 'In stock',
  },
  '76324': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76324',
    hkAvailability: 'In stock',
    hkListPrice: 1099,
  },
  '76327': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76327',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '76331': {
    hkPrice: 209,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76331',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '76332': {
    hkPrice: 209,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '76334': {
    hkPrice: 189,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76334',
    hkAvailability: 'In stock',
  },
  '76335': {
    hkPrice: 69,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76335',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '76337': {
    hkPrice: 99,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76337',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '76338': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76338',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '76339': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76339',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '76340': {
    hkPrice: 219,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 279,
  },
  '76342': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76342',
    hkAvailability: 'In stock',
    hkListPrice: 859,
  },
  '76344': {
    hkPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76344',
    hkAvailability: 'In stock',
    hkListPrice: 1019,
  },
  '76345': {
    hkPrice: 369,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76345',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '76347': {
    hkPrice: 379,
    hkSource: 'None',
    hkAvailability: 'In stock',
    hkListPrice: 479,
  },
  '76348': {
    hkPrice: 749,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76348',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '76349': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76349',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '76350': {
    hkPrice: 719,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76350',
    hkAvailability: 'In stock',
    hkListPrice: 749,
  },
  '76352': {
    hkPrice: 849,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76352',
    hkAvailability: 'In stock',
    hkListPrice: 899,
  },
  '76354': {
    hkPrice: 2599,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76354',
    hkAvailability: 'In stock',
    hkListPrice: 2999,
  },
  '76355': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76355',
    hkAvailability: 'In stock',
  },
  '76356': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76356',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '76414': {
    hkPrice: 139,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76414',
    hkAvailability: 'In stock',
    hkListPrice: 219,
  },
  '76417': {
    hkPrice: 4199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76417',
    hkAvailability: 'In stock',
  },
  '76427': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76427',
    hkAvailability: 'In stock',
    hkListPrice: 529,
  },
  '76440': {
    hkPrice: 879,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76440',
    hkAvailability: 'In stock',
    hkListPrice: 1199,
  },
  '76444': {
    hkPrice: 1179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76444',
    hkAvailability: 'In stock',
    hkListPrice: 1499,
  },
  '76446': {
    hkPrice: 349,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76446',
    hkAvailability: 'In stock',
    hkListPrice: 419,
  },
  '76450': {
    hkPrice: 699,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76450',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '76459': {
    hkPrice: 119,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76459',
    hkAvailability: 'In stock',
    hkListPrice: 149,
  },
  '76466': {
    hkPrice: 999,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76466',
    hkAvailability: 'In stock',
    hkListPrice: 1249,
  },
  '76473': {
    hkPrice: 1799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76473',
    hkAvailability: 'In stock',
    hkListPrice: 1899,
  },
  '76475': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76475',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '76476': {
    hkPrice: 3099,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76476',
    hkAvailability: 'In stock',
    hkListPrice: 3499,
  },
  '76478': {
    hkPrice: 899,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76478',
    hkAvailability: 'In stock',
    hkListPrice: 999,
  },
  '76784': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76784',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '76787': {
    hkPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76787',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '76788': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76788',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '76895': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76895',
    hkAvailability: 'In stock',
  },
  '76909': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76909',
    hkAvailability: 'Backorder',
  },
  '76917': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76917',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '76919': {
    hkPrice: 199,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76919',
    hkAvailability: 'In stock',
  },
  '76925': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76925',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '76968': {
    hkPrice: 399,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-76968',
    hkAvailability: 'In stock',
  },
  '77073': {
    hkPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77073',
    hkAvailability: 'In stock',
    hkListPrice: 849,
  },
  '77076': {
    hkPrice: 379,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77076',
    hkAvailability: 'In stock',
    hkListPrice: 499,
  },
  '77079': {
    hkPrice: 85,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77079',
    hkAvailability: 'In stock',
    hkListPrice: 109,
  },
  '77080': {
    hkPrice: 239,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77080',
    hkAvailability: 'In stock',
    hkListPrice: 309,
  },
  '77093': {
    hkPrice: 799,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77093',
    hkAvailability: 'In stock',
    hkListPrice: 929,
  },
  '77117': {
    hkPrice: 75,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77117',
    hkAvailability: 'In stock',
    hkListPrice: 79,
  },
  '77119': {
    hkPrice: 179,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77119',
    hkAvailability: 'In stock',
    hkListPrice: 229,
  },
  '77120': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77120',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '77237': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77237',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77238': {
    hkPrice: 309,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77238',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '77239': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77239',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77240': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77240',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77241': {
    hkPrice: 165,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77241',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77243': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77243',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77244': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77244',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77245': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77245',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77246': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77246',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77248': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77248',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77249': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77249',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77250': {
    hkPrice: 149,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77250',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77251': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77251',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77252': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77252',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77254': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77254',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77256': {
    hkPrice: 175,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77256',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77257': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77257',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77259': {
    hkPrice: 169,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77259',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77260': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77260',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77261': {
    hkPrice: 165,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77261',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77262': {
    hkPrice: 159,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77262',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77263': {
    hkPrice: 155,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77263',
    hkAvailability: 'In stock',
    hkListPrice: 199,
  },
  '77264': {
    hkPrice: 319,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77264',
    hkAvailability: 'In stock',
    hkListPrice: 399,
  },
  '77977': {
    hkPrice: 145,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77977',
    hkAvailability: 'In stock',
    hkListPrice: 189,
  },
  '77982': {
    hkPrice: 415,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77982',
    hkAvailability: 'In stock',
    hkListPrice: 549,
  },
  '77984': {
    hkPrice: 1299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77984',
    hkAvailability: 'In stock',
    hkListPrice: 1549,
  },
  '77985': {
    hkPrice: 649,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-77985',
    hkAvailability: 'In stock',
    hkListPrice: 799,
  },
  '80103': {
    hkPrice: 429,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80103',
    hkAvailability: 'In stock',
  },
  '80112': {
    hkPrice: 949,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80112',
    hkAvailability: 'Backorder',
  },
  '80117': {
    hkPrice: 439,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80117',
    hkAvailability: 'In stock',
    hkListPrice: 619,
  },
  '80118': {
    hkPrice: 419,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80118',
    hkAvailability: 'In stock',
    hkListPrice: 599,
  },
  '80119': {
    hkPrice: 629,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80119',
    hkAvailability: 'In stock',
    hkListPrice: 769,
  },
  '80120': {
    hkPrice: 299,
    hkSource: 'https://www.hobbydigi.com/en_us/legor-80120',
    hkAvailability: 'In stock',
    hkListPrice: 379,
  },
};
const existingSetNumbers = new Set(baseProducts.map((p) => p.set));
const carousellProducts: Product[] = [
  {
    set: '11382',
    name: 'Hubble Space Telescope',
    theme: 'Icons',
    pieces: 1252,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'LEGO UK',
    release: 'Current',
    month: 'Current',
    status: 'Carousell listing',
    quality: 'Carousell listing observed',
    source: 'https://www.lego.com/en-us/product/hubble-space-telescope-11382',
    offers: [
      {
        retailer: 'nobrickdeal (Carousell)',
        country: 'HK',
        currency: 'HKD',
        price: 740,
        url: 'https://www.carousell.com.hk/p/lego-11382-hubble-space-telescope-icons-1455968384',
        checked: '7 Oct 2026',
        availability:
          'Listing page shows HK$740 fixed price and Brand new; confirm stock with seller',
      },
    ],
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt769181b9ea6d6f25/blt3b2030f0dc24971b-11382_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    checked: '7 Oct 2026',
    notes:
      'Carousell asking price from the nobrickdeal listing. Listing page showed Brand new and HK$740 fixed price when checked; availability may change. This is not a sold-price observation.',
    color: '#527a9c',
  },
  {
    set: '21372',
    name: 'La Catrina',
    theme: 'Ideas',
    pieces: 1212,
    age: '18+',
    rrp: null,
    price: null,
    retailer: 'LEGO UK',
    release: 'Current',
    month: 'Current',
    status: 'Carousell listing',
    quality: 'Carousell listing observed',
    source: 'https://www.lego.com/en-hk/product/la-catrina-21372',
    offers: [
      {
        retailer: 'nobrickdeal (Carousell)',
        country: 'HK',
        currency: 'HKD',
        price: 720,
        url: 'https://www.carousell.com.hk/p/❤️🎊全新現貨，平過爆買，快過代購❤️🎊-lego-21372-la-catrina-ideas-1455842705',
        checked: '7 Oct 2026',
        availability:
          'Listing page shows HK$720 fixed price and Brand new; confirm stock with seller',
      },
    ],
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt7a6fc4143082898d/bltcfca1e7974173b84-21372_Prod_en-gb.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    checked: '7 Oct 2026',
    notes:
      'Carousell asking price from the nobrickdeal listing. Listing page showed Brand new and HK$720 fixed price when checked; availability may change. This is not a sold-price observation.',
    color: '#8b715c',
  },
  {
    set: '72537',
    name: 'Derpy Tiger and Sussie Bird',
    theme: 'KPop Demon Hunters',
    pieces: 825,
    age: '9+',
    rrp: null,
    price: null,
    retailer: 'LEGO UK',
    release: 'Current',
    month: 'Current',
    status: 'Carousell listing',
    quality: 'Carousell listing observed',
    source:
      'https://www.lego.com/en-gb/product/derpy-tiger-and-sussie-bird-72537',
    offers: [
      {
        retailer: 'nobrickdeal (Carousell)',
        country: 'HK',
        currency: 'HKD',
        price: 370,
        url: 'https://www.carousell.com.hk/p/❤️🎊全新現貨，平過爆買，快過代購🎊❤️-lego-72537-derpy-tiger-and-sussie-bird-1454115677',
        checked: '7 Oct 2026',
        availability:
          'Listing page shows HK$370 fixed price and Brand new; confirm stock with seller',
      },
    ],
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt16c358a9df2aaaf6/blt69dcc92d7cf6a33f-72537_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    checked: '7 Oct 2026',
    notes:
      'Carousell asking price from the nobrickdeal listing. Listing page showed Brand new and HK$370 fixed price when checked; availability may change. This is not a sold-price observation.',
    color: '#8b5372',
  },
  {
    set: '40924',
    name: 'Megatron Robot & Vehicle',
    theme: 'BrickHeadz',
    pieces: 224,
    age: '10+',
    rrp: null,
    price: null,
    retailer: 'LEGO UK',
    release: 'Current',
    month: 'Current',
    status: 'Carousell listing',
    quality: 'Carousell listing observed',
    source: 'https://www.lego.com/en-us/product/megatron-robot-vehicle-40924',
    offers: [
      {
        retailer: 'toysdotcom (Carousell)',
        country: 'HK',
        currency: 'HKD',
        price: 180,
        url: 'https://www.carousell.com.hk/p/💯5-千好評-信心保證-lego-40924-megatron-機械人和交通工具-全新未開-正版正貨-正價-209-1447976942',
        checked: '7 Oct 2026',
        availability:
          'Carousell search result shows HK$180 and Brand new; direct listing details not fully retrievable, confirm stock with seller',
      },
    ],
    image:
      'https://www.lego.com/cdn/cs/set/assets/blt4a18d8d2577b78f9/40924_Prod.png?fit=crop&quality=80&width=800&height=800&dpr=1',
    checked: '7 Oct 2026',
    notes:
      'Carousell search index attributes this HK$180, Brand new listing to toysdotcom. Direct listing details were not fully retrievable during this check; confirm price and stock with the seller. This is not a sold-price observation.',
    color: '#586572',
  },
];
const twReference = Object.fromEntries(
  taiwanProducts.map((t) => [
    t.set,
    {
      twPrice: t.price,
      twListPrice: t.listPrice,
      twSource: t.source,
      twAvailability: t.status,
      image: t.image,
    },
  ]),
);
const twOnlyProducts: Product[] = taiwanProducts
  .filter((t) => !existingSetNumbers.has(t.set))
  .map((t, index) => ({
    set: t.set,
    name: t.name,
    theme: t.theme,
    pieces: null,
    age: '—',
    rrp: null,
    price: null,
    retailer: 'BidBuy4U',
    release: 'Taiwan catalogue',
    month: 'Taiwan catalogue',
    status: t.status,
    quality: 'Taiwan retailer',
    source: t.source,
    twPrice: t.price,
    twListPrice: t.listPrice,
    twSource: t.source,
    twAvailability: t.status,
    image: t.image,
    notes:
      'Taiwan retail listing from BidBuy4U. UK and Hong Kong prices are not yet verified.',
    color: ['#c74060', '#1768e5', '#18845d', '#8d65b8', '#d7782f'][index % 5],
  }));
const hkListingOffersBySet = new Map<string, PriceOffer[]>();
for (const record of hkListingSnapshot) {
  const offers = hkListingOffersBySet.get(record.set) || [];
  offers.push({
    retailer: "nobrickdeal (In's Point)",
    country: 'HK',
    currency: 'HKD',
    price: record.price,
    checked: hkListingSnapshotChecked,
    condition: record.condition,
    availability: `${record.condition} · current stock not independently verified`,
  });
  hkListingOffersBySet.set(record.set, offers);
}
const withHongKongSnapshot = (p: Product): Product => ({
  ...p,
  offers: [...(p.offers || []), ...(hkListingOffersBySet.get(p.set) || [])],
});
const carousellSetNumbers = new Set(carousellProducts.map((p) => p.set));
const twSetNumbers = new Set(Object.keys(twReference));
const hkOnlyProducts: Product[] = hkListingSnapshot
  .filter(
    (r) =>
      !existingSetNumbers.has(r.set) &&
      !carousellSetNumbers.has(r.set) &&
      !twSetNumbers.has(r.set),
  )
  .map((r, i) => ({
    set: r.set,
    name: r.name,
    theme: r.theme,
    pieces: null,
    age: '—',
    rrp: null,
    price: null,
    retailer: 'HK listing',
    release: 'HK listing',
    month: 'HK listing',
    status: r.condition,
    quality: 'User-provided listing snapshot',
    source: 'Carousell Hong Kong listing snapshot',
    offers: [
      {
        retailer: "nobrickdeal (In's Point)",
        country: 'HK' as const,
        currency: 'HKD' as const,
        price: r.price,
        checked: hkListingSnapshotChecked,
        condition: r.condition,
        availability: `${r.condition} · current stock not independently verified`,
      },
    ],
    image: `/product-images/${r.set}.jpg`,
    notes:
      'Hong Kong asking price from user-provided listing snapshot dated 7 Oct 2026. Stock not independently verified. This is not a sold-price observation.',
    color: [
      '#c74060',
      '#1768e5',
      '#18845d',
      '#8d65b8',
      '#d7782f',
      '#e67e22',
      '#9b59b6',
      '#2ecc71',
      '#e74c3c',
      '#3498db',
    ][i % 10],
  }));
const catalogueProducts: Product[] = [
  ...baseProducts.map((p) =>
    withHongKongSnapshot({
      ...p,
      ...hkReference[p.set],
      ...twReference[p.set],
    }),
  ),
  ...twOnlyProducts.map(withHongKongSnapshot),
  ...hkOnlyProducts,
];
const products: Product[] = [
  ...catalogueProducts.map((p) => {
    const carousell = carousellProducts.find((item) => item.set === p.set);
    return carousell
      ? {
          ...p,
          image: carousell.image || p.image,
          offers: [...(p.offers || []), ...(carousell.offers || [])],
          notes: carousell.notes || p.notes,
        }
      : p;
  }),
  ...carousellProducts.filter(
    (p) => !catalogueProducts.some((existing) => existing.set === p.set),
  ),
];
const hkVerified = products.filter(
  (p) => p.hkPrice != null || p.offers?.some((o) => o.country === 'HK'),
).length;
const twVerified = products.filter((p) => p.twPrice != null).length;
const octoberCount = products.filter((p) => p.month === 'October 2026').length;
const novemberProducts = products.filter((p) => p.month === 'November 2026');
const featuredProducts = ['11390', '71053', '11385', '42228']
  .map((set) => products.find((p) => p.set === set))
  .filter((p): p is Product => Boolean(p));
const retiringProducts: Product[] = retirementCandidates.map((p) => ({
  set: p.set,
  name: p.name,
  theme: p.theme,
  pieces: p.pieces,
  age: '—',
  rrp: p.rrp,
  price: null,
  retailer: 'LEGO UK',
  release: p.release,
  month: 'Retiring 2026',
  status: 'Reported retiring · 2026',
  quality: 'Secondary source · not LEGO-confirmed',
  source: p.source,
  official: false,
  checked: retirementChecked,
  image: p.image,
  notes: `Listed by Brick Fanatics in its 3 Aug 2026 retirement forecast. This is a third-party forecast, not official LEGO retirement confirmation. Official LEGO retirement category checked ${retirementChecked}; membership not individually verified.`,
  color: '#52657c',
}));
const ukPriceCount = products.filter((p) => p.price != null).length;

const themes = [
  'All themes',
  ...Array.from(new Set(products.map((p) => p.theme))),
];
const categoryCounts = Object.fromEntries(
  themes.slice(1).map((t) => [t, products.filter((p) => p.theme === t).length]),
);
const qualityClass = (q: string) =>
  q.includes('Official')
    ? 'official'
    : q.includes('Cross')
      ? 'cross'
      : q.includes('Mock')
        ? 'mock'
        : q.includes('only')
          ? 'retailer-only'
          : 'retailer';

export default function Home() {
  const [page, setPage] = useState<
    'catalogue' | 'detail' | 'watchlist' | 'retiring'
  >('catalogue');
  const [selected, setSelected] = useState(products[0]);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState('All themes');
  const [october, setOctober] = useState(false);
  const [country, setCountry] = useState<'UK' | 'HK' | 'TW'>('UK');
  const [sort, setSort] = useState('Newest release');
  const [filters, setFilters] = useState(false);
  const [watch, setWatch] = useState<string[]>(['21371']);
  const [alert, setAlert] = useState(false);
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>('ready');
  const [toast, setToast] = useState('');
  const notify = (x: string) => {
    setToast(x);
    setTimeout(() => setToast(''), 2200);
  };
  const open = (p: Product) => {
    setSelected(p);
    setPage('detail');
    window.scrollTo(0, 0);
  };
  const visible = useMemo(() => {
    let list = products.filter(
      (p) =>
        (!query ||
          `${p.set} ${p.name} ${p.theme}`
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        (theme === 'All themes' || p.theme === theme) &&
        (!october || p.month === 'October 2026'),
    );
    if (sort === 'Lowest current price') {
      const marketPrice = (p: Product) =>
        country === 'UK' ? p.price : country === 'HK' ? p.hkPrice : p.twPrice;
      list = [...list].sort(
        (a, b) => (marketPrice(a) ?? 999999) - (marketPrice(b) ?? 999999),
      );
    }
    if (sort === 'Highest discount')
      list = [...list].sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0));
    if (sort === 'Most pieces')
      list = [...list].sort((a, b) => (b.pieces ?? 0) - (a.pieces ?? 0));
    if (sort === 'Highest data confidence')
      list = [...list].sort(
        (a, b) =>
          (b.official ? 2 : b.quality === 'Cross-checked' ? 1 : 0) -
          (a.official ? 2 : a.quality === 'Cross-checked' ? 1 : 0),
      );
    return list;
  }, [query, theme, october, sort, country]);
  useEffect(() => {
    const c = (
      document as unknown as {
        modelContext?: {
          registerTool?: (t: unknown, o?: unknown) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!c?.registerTool) return;
    const a = new AbortController();
    void Promise.resolve(
      c.registerTool(
        {
          name: 'search_catalogue',
          title: 'Search catalogue',
          description:
            'Search the visible BrickScout LEGO catalogue by set number or name.',
          inputSchema: {
            type: 'object',
            properties: { query: { type: 'string' } },
            required: ['query'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: true, untrustedContentHint: false },
          execute(input: unknown) {
            const q = String((input as { query: string }).query || '');
            setQuery(q);
            setPage('catalogue');
            return {
              matches: products.filter((p) =>
                `${p.set} ${p.name}`.toLowerCase().includes(q.toLowerCase()),
              ).length,
            };
          },
        },
        { signal: a.signal },
      ),
    ).catch(() => undefined);
    return () => a.abort();
  }, []);
  const toggleWatch = (set: string) =>
    setWatch((w) =>
      w.includes(set) ? w.filter((x) => x !== set) : [...w, set],
    );
  return (
    <main className="catalogue-app">
      <header className="catalogue-header">
        <button
          className="cat-brand"
          onClick={() => setPage('catalogue')}
          aria-label="BrickScout home"
        >
          <img src="/brickscout-logo.svg" alt="" width="32" height="32" />
          <b>BrickScout</b>
        </button>
        <nav>
          <button
            className={page === 'catalogue' ? 'active' : ''}
            onClick={() => setPage('catalogue')}
          >
            New products
          </button>
          <button
            onClick={() => {
              setPage('catalogue');
              setOctober(true);
            }}
          >
            October 2026
          </button>
          <button
            className={page === 'retiring' ? 'active' : ''}
            onClick={() => setPage('retiring')}
          >
            Retiring soon <em>{retiringProducts.length}</em>
          </button>
          <button
            className={page === 'watchlist' ? 'active' : ''}
            onClick={() => setPage('watchlist')}
          >
            Watchlist <em>{watch.length}</em>
          </button>
        </nav>
        <div className="cat-actions">
          <div className="country-toggle">
            <button
              className={country === 'UK' ? 'active' : ''}
              onClick={() => setCountry('UK')}
            >
              UK
            </button>
            <button
              className={country === 'HK' ? 'active' : ''}
              onClick={() => setCountry('HK')}
            >
              HK
            </button>
            <button
              className={country === 'TW' ? 'active' : ''}
              onClick={() => setCountry('TW')}
            >
              TW
            </button>
          </div>
          <button className="icon">
            <Bell size={18} />
          </button>
          <button className="mobile-menu">
            <Menu size={19} />
          </button>
        </div>
      </header>
      <div className="research-banner">
        <Info size={15} />
        <span>
          <b>Research prototype</b> · Hong Kong listing prices are from a
          user-provided snapshot dated 7 Oct 2026; current stock has not been
          independently checked. Other retailer records may have earlier check
          dates.
        </span>
        <button
          onClick={() =>
            notify(
              'Prices are matched by exact LEGO set number. Hong Kong listing prices are asking prices, not completed sales, and are separate from official RRP.',
            )
          }
        >
          How we verify data
        </button>
      </div>
      {page === 'catalogue' && (
        <FeaturedCarousel
          products={featuredProducts}
          onOpen={open}
          onBrowse={() => {
            setQuery('');
            document
              .querySelector('.catalogue-shell')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}
      {page === 'catalogue' && (
        <>
          <section className="catalogue-hero">
            <div className="shell">
              <span className="cat-kicker">
                <Sparkles size={14} /> MARKET INTELLIGENCE
              </span>
              <h1>
                New LEGO products,
                <br />
                <em>with the evidence attached.</em>
              </h1>
              <p>
                Explore {products.length} researched sets across current and
                upcoming releases. Asking prices, official RRPs and sold
                evidence stay separate.
              </p>
              <form onSubmit={(e) => e.preventDefault()}>
                <Search size={20} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search set number, product or theme"
                  aria-label="Search catalogue"
                />
                <kbd>⌘ K</kbd>
              </form>
              <div className="catalogue-stats">
                <span>
                  <strong>{products.length}</strong> products tracked
                </span>
                <span>
                  <strong>{ukPriceCount}</strong> UK price records
                </span>
                <span>
                  <strong>{hkVerified}</strong> HK price-covered sets
                </span>
                <span>
                  <strong>{twVerified}</strong> verified TW prices
                </span>
              </div>
            </div>
          </section>
          <section className="category-directory shell">
            <div className="category-heading">
              <div>
                <span className="cat-kicker">SHOP BY LEGO SERIES</span>
                <h2>Browse categories</h2>
              </div>
              <a
                href="https://www.bidbuy4u.com.tw/pages/sets-category"
                target="_blank"
                rel="noreferrer"
              >
                BidBuy4U category source <ExternalLink size={14} />
              </a>
            </div>
            <div className="category-grid">
              <button
                className={theme === 'All themes' ? 'active' : ''}
                onClick={() => {
                  setTheme('All themes');
                  setOctober(false);
                }}
              >
                <span>All sets</span>
                <b>{products.length}</b>
              </button>
              {themes.slice(1).map((t) => (
                <button
                  key={t}
                  className={theme === t ? 'active' : ''}
                  onClick={() => {
                    setTheme(t);
                    setOctober(false);
                    document
                      .querySelector('.catalogue-shell')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>{t}</span>
                  <b>{categoryCounts[t]}</b>
                </button>
              ))}
            </div>
          </section>
          {novemberProducts.length > 0 && (
            <section className="october-strip shell">
              <div>
                <span>NOVEMBER 2026</span>
                <h2>New releases</h2>
                <p>
                  Confirmed on LEGO UK; release status and source links shown on
                  each set.
                </p>
              </div>
              <div className="october-mini">
                {novemberProducts.map((p) => (
                  <button key={p.set} onClick={() => open(p)}>
                    <ProductArt product={p} />
                    <span>
                      <small>
                        #{p.set} · {p.release}
                      </small>
                      <b>{p.name}</b>
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="view-oct"
                onClick={() => {
                  setOctober(false);
                  document
                    .querySelector('.catalogue-shell')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                View catalogue ↓
              </button>
            </section>
          )}

          <section className="catalogue-shell shell" id="catalogue">
            <div className="catalogue-top">
              <div>
                <span className="cat-kicker">CATALOGUE</span>
                <h2>
                  {october ? 'October 2026 releases' : 'New LEGO Products'}
                </h2>
                <p>{visible.length} products · English-first research view</p>
              </div>
              <div>
                <button
                  className="filters-button"
                  onClick={() => setFilters(!filters)}
                >
                  <SlidersHorizontal size={16} /> Filters {october && <i>1</i>}
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option>Newest release</option>
                  <option>Lowest current price</option>
                  <option>Lowest landed price</option>
                  <option>Highest discount</option>
                  <option>Most pieces</option>
                  <option>Best price per piece</option>
                  <option>Most recent sold price</option>
                  <option>Highest data confidence</option>
                </select>
              </div>
            </div>
            <div className="catalogue-body">
              <aside className={filters ? 'open' : ''}>
                <button
                  className="close-filters"
                  onClick={() => setFilters(false)}
                >
                  <X />
                </button>
                <h3>Filter catalogue</h3>
                <label>
                  Theme
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                  >
                    {themes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={october}
                    onChange={(e) => setOctober(e.target.checked)}
                  />
                  <span>October 2026 releases</span>
                </label>
                <FilterChecks
                  title="Availability"
                  labels={[
                    'Available today',
                    'Upcoming / pre-order',
                    'Official exclusive',
                  ]}
                />
                <FilterChecks
                  title="Data coverage"
                  labels={[
                    'Sold-price data available',
                    'UK price verified',
                    'Hong Kong price verified',
                  ]}
                />
                <FilterChecks
                  title="Price range"
                  labels={['Under £50', '£50–£149', '£150–£299', '£300+']}
                />
                <button
                  className="clear"
                  onClick={() => {
                    setTheme('All themes');
                    setOctober(false);
                    setQuery('');
                  }}
                >
                  Clear all filters
                </button>
              </aside>
              <div className="products-area">
                {status === 'loading' ? (
                  <LoadingState />
                ) : status === 'error' ? (
                  <ErrorState retry={() => setStatus('ready')} />
                ) : visible.length === 0 ? (
                  <EmptyState
                    clear={() => {
                      setQuery('');
                      setTheme('All themes');
                      setOctober(false);
                    }}
                  />
                ) : (
                  <div className="product-grid">
                    {visible.map((p) => (
                      <ProductCard
                        key={p.set}
                        p={p}
                        country={country}
                        watched={watch.includes(p.set)}
                        onWatch={() => toggleWatch(p.set)}
                        onOpen={() => open(p)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
          <section className="data-summary shell">
            <div>
              <span className="cat-kicker">DATA UPDATE SUMMARY</span>
              <h2>What this catalogue contains</h2>
              <p>
                Upcoming release intelligence comes from Jay&apos;s Brick Blog.
                Hong Kong records include HobbyDigi prices and
                set-number-matched prices from a user-provided listing snapshot;
                Taiwan categories, prices and product photography come from
                BidBuy4U.
              </p>
              <div className="source-links">
                <a
                  className="data-source-link"
                  href={jays2026}
                  target="_blank"
                  rel="noreferrer"
                >
                  2026 release source <ExternalLink size={14} />
                </a>
                <a
                  className="data-source-link"
                  href="https://www.bidbuy4u.com.tw/pages/sets-category"
                  target="_blank"
                  rel="noreferrer"
                >
                  Taiwan category directory <ExternalLink size={14} />
                </a>
              </div>
            </div>
            <div className="summary-grid">
              <Summary n={String(products.length)} label="Products tracked" />
              <Summary n={String(ukPriceCount)} label="UK price records" />
              <Summary n={String(hkVerified)} label="HK price records" />
              <Summary n={String(twVerified)} label="Verified TW prices" />
              <Summary
                n={String(taiwanProducts.length)}
                label="Taiwan set records"
              />
              <Summary n={String(themes.length - 1)} label="LEGO categories" />
            </div>
          </section>
        </>
      )}
      {page === 'retiring' && (
        <section className="shell watchlist-page">
          <div className="page-heading">
            <span className="cat-kicker">
              OFFICIAL LEGO UK LISTING · CHECKED{' '}
              {retirementChecked.toUpperCase()}
            </span>
            <h1>LEGO sets retiring soon</h1>
            <p>
              Every set below was present in the first four product pages
              checked on LEGO UK’s official “Last Chance to Buy” category, on{' '}
              {retirementChecked}. This is a verified sample, not the full
              listing of 329 products; LEGO’s product cards currently omit the
              sets from pages 1–4 whose exact product details are shown here.
            </p>
            <div className="source-links">
              <a
                className="data-source-link"
                href={legoRetiring}
                target="_blank"
                rel="noreferrer"
              >
                LEGO UK · Last Chance to Buy <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div className="retirement-notice">
            <b>Official category membership verified.</b> These products were
            listed by LEGO UK as “Retiring soon”. Availability and price may
            change; check each live LEGO product page. Selected sets are shown
            here, not all 329 category items.
            <span className="retirement-source-note">
              Source checked 7 Oct 2026 · GBP prices shown are from the category
              snapshot, not separately rechecked as live offers.
            </span>
          </div>
          <div className="product-grid">
            {legoOfficialRetiring.map((p) => (
              <ProductCard
                key={p.set}
                p={{
                  set: p.set,
                  name: p.name,
                  theme: p.theme,
                  pieces: p.pieces,
                  age: '—',
                  rrp: p.rrp,
                  price: null,
                  retailer: 'LEGO UK',
                  release: p.release,
                  month: 'Retiring soon',
                  status: 'Officially retiring soon',
                  quality: 'LEGO UK category verified',
                  source: p.officialSource,
                  official: false,
                  checked: retirementChecked,
                  image: p.image,
                  notes: `Listed in LEGO UK Last Chance to Buy category on ${retirementChecked}. Source category: ${legoRetiring}`,
                  color: '#52657c',
                }}
                country={country}
                watched={watch.includes(p.set)}
                onWatch={() => toggleWatch(p.set)}
                onOpen={() =>
                  open({
                    set: p.set,
                    name: p.name,
                    theme: p.theme,
                    pieces: p.pieces,
                    age: '—',
                    rrp: p.rrp,
                    price: null,
                    retailer: 'LEGO UK',
                    release: p.release,
                    month: 'Retiring soon',
                    status: 'Officially retiring soon',
                    quality: 'LEGO UK category verified',
                    source: p.officialSource,
                    checked: retirementChecked,
                    image: p.image,
                    notes: `Listed in LEGO UK Last Chance to Buy category on ${retirementChecked}. Source category: ${legoRetiring}`,
                    color: '#52657c',
                  })
                }
              />
            ))}
          </div>
          <div className="retirement-notice">
            <b>Third-party forecast · separate from LEGO confirmation.</b> These
            three sets are reported by Brick Fanatics as expected to retire in
            2026; they are not labelled officially retiring unless LEGO’s own
            category confirms them.
            <div className="product-grid" style={{ marginTop: 14 }}>
              {retiringProducts.map((p) => (
                <ProductCard
                  key={p.set}
                  p={p}
                  country={country}
                  watched={watch.includes(p.set)}
                  onWatch={() => toggleWatch(p.set)}
                  onOpen={() => open(p)}
                />
              ))}
            </div>
            <a
              className="data-source-link"
              href={brickFanaticsRetiring}
              target="_blank"
              rel="noreferrer"
            >
              Brick Fanatics · 3 August 2026 forecast <ExternalLink size={14} />
            </a>
          </div>
        </section>
      )}
      {page === 'detail' && (
        <ProductDetail
          p={selected}
          watched={watch.includes(selected.set)}
          onBack={() => setPage('catalogue')}
          onWatch={() => toggleWatch(selected.set)}
          alert={alert}
          setAlert={(v) => {
            setAlert(v);
            notify(v ? 'Demo alert created' : 'Demo alert removed');
          }}
        />
      )}
      {page === 'watchlist' && (
        <section className="shell watchlist-page">
          <div className="page-heading">
            <span className="cat-kicker">SAVED SETS</span>
            <h1>Your watchlist</h1>
            <p>{watch.length} sets with price movement and release status.</p>
          </div>
          <div className="product-grid">
            {products
              .filter((p) => watch.includes(p.set))
              .map((p) => (
                <ProductCard
                  key={p.set}
                  p={p}
                  country={country}
                  watched
                  onWatch={() => toggleWatch(p.set)}
                  onOpen={() => open(p)}
                />
              ))}
          </div>
          {watch.length === 0 && (
            <EmptyState clear={() => setPage('catalogue')} />
          )}
        </section>
      )}
      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
      <footer>
        <div className="shell">
          <b>BrickScout</b>
          <span>
            Independent research prototype · Not affiliated with the LEGO Group
            or any retailer.
          </span>
          <span>
            Release: Jay&apos;s Brick Blog · HK: HobbyDigi and user-provided
            listing snapshots · TW: BidBuy4U · Checked 7 Oct 2026
          </span>
        </div>
      </footer>
    </main>
  );
}

function ProductArt({ product }: { product: Product }) {
  return (
    <div
      className="product-art"
      style={{ '--theme': product.color } as React.CSSProperties}
    >
      <img
        src={product.image || `/product-images/${product.set}.jpg`}
        alt={`${product.name} product set`}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      <span className="photo-set">#{product.set}</span>
      {!product.image && (
        <span className="missing-art" aria-label="Product image unavailable">
          Image unavailable
        </span>
      )}
    </div>
  );
}
function FeaturedCarousel({
  products,
  onOpen,
  onBrowse,
}: {
  products: Product[];
  onOpen: (p: Product) => void;
  onBrowse: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (products.length < 2 || paused) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % products.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [products.length, paused]);
  if (!products.length) return null;
  const p = products[index];
  return (
    <section
      className="featured-hero"
      aria-label="Featured products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setPaused(false);
      }}
    >
      <div className="shell featured-inner">
        <div className="featured-copy">
          <span className="featured-kicker">
            <Sparkles size={14} /> THIS WEEK’S FEATURED PICK
          </span>
          <p className="featured-theme">
            {p.theme} · SET #{p.set}
          </p>
          <h2>{p.name}</h2>
          <p className="featured-subtitle">
            {p.set === '11390'
              ? 'LEGO Icons Dragon Ball: Shenron & Goku — official LEGO UK listing, £129.99 RRP, 1,764 pieces.'
              : `${p.theme} spotlight — browse this week’s selected LEGO sets and compare source-backed prices.`}
          </p>
          <div className="featured-price">
            <span>UK listed price</span>
            <strong>
              {p.rrp != null ? `£${p.rrp.toFixed(2)}` : 'Price unverified'}
            </strong>
          </div>
          <div className="featured-actions">
            <button className="featured-primary" onClick={() => onOpen(p)}>
              View product <ChevronRight size={16} />
            </button>
            <button className="featured-secondary" onClick={onBrowse}>
              Browse catalogue
            </button>
          </div>
          <div className="featured-controls">
            <button
              aria-label="Previous featured product"
              onClick={() =>
                setIndex((i) => (i - 1 + products.length) % products.length)
              }
            >
              <ChevronLeft size={17} />
            </button>
            <div
              className="featured-dots"
              aria-label={`Slide ${index + 1} of ${products.length}`}
            >
              {products.map((item, i) => (
                <button
                  key={item.set}
                  className={i === index ? 'active' : ''}
                  aria-label={`Show ${item.name}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              aria-label="Next featured product"
              onClick={() => setIndex((i) => (i + 1) % products.length)}
            >
              <ChevronRight size={17} />
            </button>
            <span>
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(products.length).padStart(2, '0')}
            </span>
          </div>
        </div>
        <button
          className="featured-art"
          onClick={() => onOpen(p)}
          aria-label={`View ${p.name}`}
        >
          <ProductArt product={p} />
          <span className="featured-art-label">
            FEATURED SET <b>#{p.set}</b>
          </span>
        </button>
      </div>
    </section>
  );
}
function ProductVideo({ p }: { p: Product }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <section className="detail-panel product-video">
      <div>
        <h2>Product video</h2>
        <p>LEGO official product video</p>
      </div>
      <div className="video-frame">
        <video
          ref={videoRef}
          controls
          preload="metadata"
          poster={p.image}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        >
          <source src={p.video} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        {!playing && (
          <button
            className="video-play"
            aria-label="Play LEGO product video"
            onClick={() => {
              void videoRef.current?.play();
            }}
          >
            <Play size={30} fill="currentColor" />
          </button>
        )}
      </div>
      <a href={p.source} target="_blank" rel="noreferrer">
        Source: LEGO official product page <ExternalLink size={13} />
      </a>
    </section>
  );
}
function ProductCard({
  p,
  country,
  watched,
  onWatch,
  onOpen,
}: {
  p: Product;
  country: 'UK' | 'HK' | 'TW';
  watched: boolean;
  onWatch: () => void;
  onOpen: () => void;
}) {
  const marketStatus =
    country === 'HK'
      ? p.hkAvailability ||
        (p.offers?.some((o) => o.country === 'HK')
          ? 'Hong Kong price recorded'
          : 'HK price unverified')
      : country === 'TW'
        ? p.twAvailability || 'TW price unverified'
        : p.status;
  return (
    <article className="product-card">
      <div className="product-media">
        <ProductArt product={p} />
        <span className={`quality ${qualityClass(p.quality)}`}>
          <ShieldCheck size={11} />
          {p.quality}
        </span>
        {p.discount && <em>−{p.discount}%</em>}
      </div>
      <div className="product-content">
        <div className="set-meta">
          <span>{p.theme}</span>
          <b>#{p.set}</b>
        </div>
        <h3>{p.name}</h3>
        <div className="specs">
          <span>
            {p.pieces ? p.pieces.toLocaleString() : '—'}
            <small>pieces</small>
          </span>
          <span>
            {p.age}
            <small>age</small>
          </span>
          <span>
            {p.release}
            <small>release</small>
          </span>
        </div>
        <div className="price-block">
          <div className="price-benchmark">
            <a href={p.source} target="_blank" rel="noreferrer">
              <span>
                <small>
                  {p.official ? 'LEGO.com official price' : 'RRP reference'}
                </small>
                <strong>
                  {p.rrp != null
                    ? `£${p.rrp.toFixed(2)}`
                    : p.price != null
                      ? `£${p.price.toFixed(2)}`
                      : 'Price unavailable'}
                </strong>
              </span>
            </a>
            {p.official && <b>UK</b>}
          </div>
          <ProductOfferList p={p} />
        </div>
        <div className="card-status">
          <span
            className={
              marketStatus.includes('Coming') || marketStatus.includes('Pre')
                ? 'upcoming'
                : ''
            }
          >
            {marketStatus}
          </span>
          <small>
            Checked{' '}
            {p.checked || (country === 'UK' ? '24' : '25') + ' Sep 2026'}
          </small>
        </div>
        <div className="card-actions">
          <button onClick={onOpen}>Compare prices</button>
          <button onClick={onOpen}>Details</button>
          <button
            className={watched ? 'watched' : ''}
            onClick={onWatch}
            aria-label={watched ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Heart size={16} fill={watched ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
}
function productOffers(p: Product): PriceOffer[] {
  const offers = [...(p.offers || [])];
  if (
    p.price != null &&
    !p.official &&
    p.retailer !== 'Reported UK RRP' &&
    p.retailer !== 'Example source' &&
    !offers.some((o) => o.retailer === p.retailer)
  )
    offers.push({
      retailer: p.retailer,
      country: 'UK',
      currency: 'GBP',
      price: p.price,
      url: p.source,
      checked: p.checked,
    });
  if (
    p.hkPrice != null &&
    p.hkSource &&
    !offers.some(
      (o) =>
        o.country === 'HK' && o.retailer.toLowerCase().includes('hobbydigi'),
    )
  )
    offers.push({
      retailer: 'HobbyDigi',
      country: 'HK',
      currency: 'HKD',
      price: p.hkPrice,
      url: p.hkSource,
      availability: p.hkAvailability,
    });
  if (
    p.twPrice != null &&
    p.twSource &&
    !offers.some(
      (o) =>
        o.country === 'TW' && o.retailer.toLowerCase().includes('bidbuy4u'),
    )
  )
    offers.push({
      retailer: 'BidBuy4U',
      country: 'TW',
      currency: 'TWD',
      price: p.twPrice,
      url: p.twSource,
      availability: p.twAvailability,
    });
  return offers.sort(
    (a, b) =>
      ['UK', 'HK', 'TW'].indexOf(a.country) -
        ['UK', 'HK', 'TW'].indexOf(b.country) || a.price - b.price,
  );
}
function ProductOfferList({ p }: { p: Product }) {
  const offers = productOffers(p);
  if (!offers.length)
    return (
      <div className="price-offers-empty">
        No additional retailer prices verified
      </div>
    );
  return (
    <div className="price-offers">
      {offers.map((o, index) => {
        const difference =
          p.official && p.rrp != null && o.currency === 'GBP'
            ? p.rrp - o.price
            : null;
        const fmt = new Intl.NumberFormat('en-GB', {
          style: 'currency',
          currency: o.currency,
          minimumFractionDigits: o.currency === 'HKD' ? 0 : 2,
          maximumFractionDigits: o.currency === 'HKD' ? 0 : 2,
        });
        const canLink =
          Boolean(o.url) && !o.retailer.toLowerCase().includes('carousell');
        const source = o.retailer;
        return (
          <div
            className="price-offer"
            key={`${o.country}-${o.retailer}-${o.price}-${index}`}
          >
            <span className="offer-source">
              <b>{source}</b>
              <small>
                {o.country} ·{' '}
                {o.checked ? `checked ${o.checked}` : 'check date not recorded'}
              </small>
            </span>
            <strong>{fmt.format(o.price)}</strong>
            <span className="offer-detail">
              {difference != null
                ? difference > 0
                  ? `${fmt.format(difference)} below LEGO`
                  : difference < 0
                    ? `${fmt.format(-difference)} above LEGO`
                    : 'Same as LEGO RRP'
                : o.availability || 'Asking price · not a completed sale'}
              {canLink && (
                <a
                  href={o.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${o.retailer} source`}
                >
                  <ExternalLink size={11} />
                </a>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
function ProductDetail({
  p,
  watched,
  onBack,
  onWatch,
  alert,
  setAlert,
}: {
  p: Product;
  watched: boolean;
  onBack: () => void;
  onWatch: () => void;
  alert: boolean;
  setAlert: (v: boolean) => void;
}) {
  const [condition, setCondition] = useState('New / sealed');
  return (
    <section className="detail-page shell">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={16} /> Back to catalogue
      </button>
      <div className="detail-top">
        <ProductArt product={p} />
        <div>
          <span className="cat-kicker">
            {p.theme} · SET {p.set}
          </span>
          <h1>{p.name}</h1>
          <p>
            {p.pieces ? p.pieces.toLocaleString() : 'Piece count not verified'}{' '}
            pieces · {p.age} ·{' '}
            {p.minifigs != null
              ? `${p.minifigs} figures`
              : 'Figure count not listed'}
          </p>
          <div className="detail-badges">
            <span className={`quality ${qualityClass(p.quality)}`}>
              <ShieldCheck size={12} />
              {p.quality}
            </span>
            <span>{p.status}</span>
            {p.checked && <span>Checked {p.checked}</span>}
          </div>
          <div className="detail-buttons">
            <button className={watched ? 'saved' : ''} onClick={onWatch}>
              <Bookmark size={17} fill={watched ? 'currentColor' : 'none'} />
              {watched ? 'Saved to watchlist' : 'Add to watchlist'}
            </button>
            <button onClick={() => setAlert(!alert)}>
              <Bell size={17} />
              {alert ? 'Demo alert active' : 'Create price alert'}
            </button>
          </div>
        </div>
        <div className="market-box">
          <small>FAIR-MARKET VALUE</small>
          <strong>Not verified</strong>
          <p>
            We need dated sold-price evidence before estimating value. Retailer
            asking prices and official RRP are not sold prices.
          </p>
          <span>
            <i /> No verified comparable sales recorded
          </span>
        </div>
      </div>
      {p.video && <ProductVideo p={p} />}
      <div className="detail-metrics">
        <Metric
          label="Official UK RRP"
          value={p.rrp ? `£${p.rrp.toFixed(2)}` : 'Not verified'}
          sub="VAT included where stated"
        />
        <Metric
          label="Current UK ask"
          value={p.price ? `£${p.price.toFixed(2)}` : 'Unavailable'}
          sub={`${p.retailer} · UK`}
        />
        <Metric
          label={
            p.hkPrice != null
              ? 'Hong Kong retail'
              : p.offers?.some((o) => o.country === 'HK')
                ? 'Hong Kong marketplace ask'
                : 'Hong Kong retail'
          }
          value={
            p.hkPrice != null
              ? `HK$${p.hkPrice.toLocaleString()}`
              : (() => {
                  const o = p.offers?.find((x) => x.country === 'HK');
                  return o
                    ? new Intl.NumberFormat('en-HK', {
                        style: 'currency',
                        currency: 'HKD',
                        maximumFractionDigits: 0,
                      }).format(o.price)
                    : 'Not verified';
                })()
          }
          sub={
            p.hkPrice != null
              ? `HobbyDigi · ${p.hkAvailability}`
              : p.offers?.find((o) => o.country === 'HK')
                ? `${p.offers.find((o) => o.country === 'HK')?.retailer} · seller asking price`
                : 'No currency conversion'
          }
          warn={p.hkPrice == null && !p.offers?.some((o) => o.country === 'HK')}
        />
        <Metric
          label="Taiwan retail"
          value={
            p.twPrice != null
              ? `NT$${p.twPrice.toLocaleString()}`
              : 'Not verified'
          }
          sub={
            p.twPrice != null
              ? `BidBuy4U · ${p.twAvailability}`
              : 'No currency conversion'
          }
          warn={p.twPrice == null}
        />
      </div>
      <div className="detail-grid">
        <div className="detail-panel wide">
          <div className="panel-title">
            <div>
              <h2>Price comparison</h2>
              <p>
                RRP and retailer asks remain separate. Local currencies are not
                converted.
              </p>
            </div>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option>New / sealed</option>
              <option>Open box / complete</option>
              <option>Used / complete</option>
            </select>
          </div>
          <div className="comparison-table">
            <div className="comp-head">
              <span>Price type</span>
              <span>Source</span>
              <span>Country</span>
              <span>Price</span>
              <span>Shipping / VAT</span>
              <span>Confidence</span>
            </div>
            {p.official && (
              <PriceRow
                type="Official RRP"
                source="LEGO UK"
                price={p.rrp}
                confidence="High"
                checked={p.checked}
              />
            )}
            {productOffers(p).map((o) => (
              <OfferPriceRow key={`${o.country}-${o.retailer}`} offer={o} />
            ))}
          </div>
        </div>
        <div className="detail-panel evidence">
          <h2>Source & evidence</h2>
          <div className="evidence-row">
            <ShieldCheck />
            <span>
              <b>{p.quality}</b>
              <small>Check dates are shown per source where available.</small>
            </span>
          </div>
          <a href={p.source} target="_blank" rel="noreferrer">
            Open primary source <ExternalLink size={14} />
          </a>
          {p.hkSource && (
            <a href={p.hkSource} target="_blank" rel="noreferrer">
              {p.hkPrice != null
                ? 'Open HobbyDigi listing'
                : 'Open Hong Kong product page'}{' '}
              <ExternalLink size={14} />
            </a>
          )}
          {p.twSource && p.twSource !== p.source && (
            <a href={p.twSource} target="_blank" rel="noreferrer">
              Open BidBuy4U listing <ExternalLink size={14} />
            </a>
          )}
          <dl>
            <div>
              <dt>Release date</dt>
              <dd>{p.release}</dd>
            </div>
            <div>
              <dt>HK availability</dt>
              <dd>
                {p.hkAvailability ||
                  (p.offers?.some((o) => o.country === 'HK')
                    ? 'Carousell asking price listed; confirm stock with seller'
                    : 'Price not verified')}
              </dd>
            </div>
            <div>
              <dt>TW availability</dt>
              <dd>{p.twAvailability || 'Price not verified'}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{p.notes || 'No source conflict observed.'}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="detail-grid">
        <div className="detail-panel chart-panel">
          <div className="panel-title">
            <div>
              <h2>Price history</h2>
              <p>Historical observations only</p>
            </div>
          </div>
          <div className="price-history-empty">
            <Info size={18} />
            <p>
              No verified historical price data yet. We’ll show a chart only
              when dated source observations are available.
            </p>
          </div>
        </div>
        <div className="detail-panel release-panel">
          <h2>Release intelligence</h2>
          <dl>
            <div>
              <dt>Release status</dt>
              <dd>{p.status}</dd>
            </div>
            <div>
              <dt>General release</dt>
              <dd>{p.release}</dd>
            </div>
            <div>
              <dt>Official exclusive</dt>
              <dd>{p.exclusive ? 'Yes' : 'Not confirmed'}</dd>
            </div>
            <div>
              <dt>UK availability</dt>
              <dd>{p.price ? 'Price verified' : 'Needs verification'}</dd>
            </div>
            <div>
              <dt>Hong Kong</dt>
              <dd>
                {p.hkPrice != null
                  ? `${p.hkAvailability} · HK$${p.hkPrice.toLocaleString()}`
                  : p.offers?.find((o) => o.country === 'HK')
                    ? `Marketplace ask recorded · ${p.offers.find((o) => o.country === 'HK')?.retailer}`
                    : 'Price not verified'}
              </dd>
            </div>
            <div>
              <dt>Taiwan</dt>
              <dd>
                {p.twPrice != null
                  ? `${p.twAvailability} · NT$${p.twPrice.toLocaleString()}`
                  : 'Price not verified'}
              </dd>
            </div>
          </dl>
          <span className="needs">
            <Info size={14} /> Retailer stock and prices can change after the
            check date.
          </span>
        </div>
      </div>
    </section>
  );
}
function PriceRow({
  type,
  source,
  price,
  confidence,
  checked,
}: {
  type: string;
  source: string;
  price: number | null;
  confidence: string;
  checked?: string;
}) {
  return (
    <div className="comp-row">
      <b>{type}</b>
      <span>
        {source}
        <small>
          {checked ? `Checked ${checked}` : 'Check date not recorded'}
        </small>
      </span>
      <span>🇬🇧 UK</span>
      <strong>
        {price != null ? `£${price.toFixed(2)}` : 'Not available'}
      </strong>
      <span>
        Shipping unconfirmed<small>VAT included where stated</small>
      </span>
      <span className={`confidence ${confidence === 'High' ? 'high' : ''}`}>
        {confidence}
      </span>
    </div>
  );
}
function OfferPriceRow({ offer }: { offer: PriceOffer }) {
  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: offer.currency,
    minimumFractionDigits: offer.currency === 'HKD' ? 0 : 2,
    maximumFractionDigits: offer.currency === 'HKD' ? 0 : 2,
  }).format(offer.price);
  const canLink =
    Boolean(offer.url) && !offer.retailer.toLowerCase().includes('carousell');
  const source = offer.retailer;
  return (
    <div className="comp-row">
      <b>
        {offer.country === 'HK' ? 'Hong Kong asking price' : 'Retailer asking'}
      </b>
      <span>
        {canLink ? (
          <a href={offer.url} target="_blank" rel="noreferrer">
            {source} <ExternalLink size={12} />
          </a>
        ) : (
          source
        )}
        <small>
          {offer.checked
            ? `Checked ${offer.checked}`
            : 'Check date not recorded'}
        </small>
      </span>
      <span>{offer.country}</span>
      <strong>{formatted}</strong>
      <span>
        {offer.availability || 'Shipping unconfirmed'}
        <small>Asking price · not a completed sale</small>
      </span>
      <span className="confidence">Medium</span>
    </div>
  );
}
function Metric({
  label,
  value,
  sub,
  warn,
}: {
  label: string;
  value: string;
  sub: string;
  warn?: boolean;
}) {
  return (
    <div className={`detail-metric ${warn ? 'warn' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  );
}
function FilterChecks({ title, labels }: { title: string; labels: string[] }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {labels.map((x) => (
        <label className="check" key={x}>
          <input type="checkbox" />
          <span>{x}</span>
        </label>
      ))}
    </fieldset>
  );
}
function Summary({
  n,
  label,
  warn,
}: {
  n: string;
  label: string;
  warn?: boolean;
}) {
  return (
    <div className={warn ? 'warn' : ''}>
      <strong>{n}</strong>
      <span>{label}</span>
    </div>
  );
}
function LoadingState() {
  return (
    <div className="state">
      <span className="spinner" />
      <h3>Checking catalogue data…</h3>
      <p>Matching retailer and official product records.</p>
    </div>
  );
}
function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div className="state">
      <Info />
      <h3>Retailer data is unavailable</h3>
      <p>
        The catalogue could not refresh. Existing research records are still
        safe.
      </p>
      <button onClick={retry}>Try again</button>
    </div>
  );
}
function EmptyState({ clear }: { clear: () => void }) {
  return (
    <div className="state">
      <PackageSearch />
      <h3>No products match these filters</h3>
      <p>Try another set number, theme or release month.</p>
      <button onClick={clear}>Clear filters</button>
    </div>
  );
}
