const insidersWeekend =
  'https://brickset.com/article/136311/lego-insiders-weekend-gifts-with-purchase-revealed';

const promotionUpdateSource =
  'https://www.thebrickfan.com/last-day-for-lego-black-friday-2026-deals-more-4x-sets-added/';
const promotionUpdate = ' The Brick Fan reported on 29 November 2026 that both promotions were still available through 29 November while supplies lasted. The $170 Snow Globe and $250 Jukebox offers stacked on a qualifying $250 purchase.';

const announcementDefaults = {
  image: null,
  rrp: null,
  price: null,
  retailer: 'LEGO UK',
  quality: 'Announcement sourced',
  checked: '2026-11-21',
  color: '#52657c',
};

const giftWithPurchase = {
  ...announcementDefaults,
  retailer: '',
  status: 'Gift with purchase',
  month: 'November 2026',
};

const unconfirmedWatch = {
  ...announcementDefaults,
  retailer: '',
  status: 'Unconfirmed',
  quality: 'Unconfirmed',
  checked: '2026-11-29',
};
const reportNote = 'Unconfirmed. Posted 29 Nov 2026. No confirmation from the LEGO Group or Brickset was recorded that day.';
const bespinReport = 'https://x.com/lgmbricks/status/2126995218314498510';
const friezaReport = 'https://x.com/lgmbricks/status/2126992223929512173';

export const announcedSets = [
  {
    ...announcementDefaults,
    set: '71054',
    name: 'Lego 71054 Minifigures Series 30',
    // Group press render from https://images.brickset.com/news/136765_71054_WEB_SEC01_NOBG_VZy2C8QFtBdY.jpg
    image: '/product-images/71054-series-30.webp',
    theme: 'Collectible Minifigures',
    pieces: null,
    age: '5+',
    checked: '2026-12-02',
    release: '1 January 2027',
    month: 'January 2027',
    status: 'Announced',
    source: 'https://brickset.com/sets/71054-0',
    announcementSource: 'https://brickset.com/article/136765/lego-collectable-minifigures-series-30-revealed!',
    notes: 'Each blind box contains one of 12 collectible minifigures. Brickset reports announced prices of $4.99 USD and €3.99 EUR per box and lists the random pack as ages 5+. As of 2 December 2026, the LEGO shop page was unpublished. Character names vary across reveal reports and await confirmation on LEGO.com.',
  },
  {
    ...unconfirmedWatch,
    set: '75480',
    name: 'Lego 75480 Duel on Bespin',
    theme: 'Star Wars',
    pieces: 718,
    age: '—',
    release: '1 January 2027',
    month: 'January 2027',
    source: bespinReport,
    announcementSource: bespinReport,
    notes: reportNote + ' The post reported 718 pieces, a 1 January 2027 release, $79.99, and Luke Skywalker, Darth Vader and an exclusive Concept Art Darth Vader minifigure.',
  },
  {
    ...unconfirmedWatch,
    set: '72365',
    name: "Lego 72365 Frieza's Spaceship",
    theme: 'Dragon Ball',
    pieces: 1409,
    age: '9+',
    release: 'April 2027',
    month: 'April 2027',
    source: friezaReport,
    announcementSource: friezaReport,
    notes: reportNote + ' The post reported 1,409 pieces, age 9+, an April 2027 release and €129.99.',
  },
  {
    ...giftWithPurchase,
    set: '40888',
    name: 'Lego 40888 Godzilla Logo & Footprint',
    theme: 'Ideas',
    pieces: 359,
    age: '18+',
    release: 'Black Friday 2026 shopping event',
    source: 'https://brickset.com/sets/40888-1',
    announcementSource: 'https://www.thebrickfan.com/lego-ideas-godzilla-21375-officially-announced/',
    notes: 'Available with purchase of 21375 Godzilla during the Black Friday 2026 shopping event.',
  },
  {
    ...giftWithPurchase,
    set: '40914',
    name: 'Lego 40914 Retro Jukebox',
    theme: 'Promotional',
    pieces: 287,
    age: '18+',
    release: '21–29 Nov 2026',
    source: 'https://brickset.com/sets/40914-1',
    announcementSource: insidersWeekend,
    promotionUpdateSource,
    notes: 'Available from 21 November over LEGO Insiders Weekend with a qualifying purchase of £225, $250 or €250. Brickset lists 21–29 November 2026 for the promotion.' + promotionUpdate,
  },
  {
    ...giftWithPurchase,
    set: '40918',
    name: 'Lego 40918 Winter Snow Globe',
    theme: 'Promotional',
    pieces: 231,
    age: '10+',
    release: '21–29 Nov 2026',
    source: 'https://brickset.com/sets/40918-1',
    announcementSource: insidersWeekend,
    promotionUpdateSource,
    notes: 'Available from 21 November over LEGO Insiders Weekend with a qualifying purchase of £155, $170 or €170. Brickset lists 21–29 November 2026 for the promotion.' + promotionUpdate,
  },
  {
    ...announcementDefaults,
    set: '40976',
    name: 'Lego 40976 Prosperity Lion',
    theme: 'Seasonal',
    pieces: 411,
    age: '9+',
    release: '1 January 2027',
    month: 'January 2027',
    status: 'Announced',
    exclusive: true,
    source: 'https://brickset.com/sets/40976-1',
    announcementSource: 'https://brickset.com/article/135948/lego-prosperity-lion-gift-with-purchase-announced!',
    notes: 'Brickset first reported Prosperity Lion as a gift with purchase and later said LEGO.com appeared to list it for sale. Gift-with-purchase availability remains unconfirmed. The threshold was not published.',
  },
  {
    ...announcementDefaults,
    set: '71888',
    name: "Lego 71888 Ivo's Ninja Dojo",
    theme: 'Ninjago',
    pieces: 3495,
    age: '14+',
    release: '1 January 2027',
    month: 'January 2027',
    status: 'Announced',
    source: 'https://brickset.com/sets/71888-1',
    announcementSource: 'https://brickset.com/article/135947/lego-ninjago-71888-ivo-s-ninja-dojo-revealed!',
  },
  {
    ...announcementDefaults,
    set: '11227',
    name: "Lego 11227 Gabby's Dollhouse and Doozie's Doghouse",
    theme: "Gabby's Dollhouse",
    pieces: 133,
    age: '4+',
    release: 'January 2027',
    month: 'January 2027',
    status: 'Announced',
    source: 'https://brickset.com/sets/11227-1',
    announcementSource: 'https://www.thebrickfan.com/lego-gabbys-dollhouse-and-doozies-doghouse-11227-revealed/',
  },
];
