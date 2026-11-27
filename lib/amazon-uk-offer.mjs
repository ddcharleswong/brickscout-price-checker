import amazonUkAsins from '../data/amazon-uk-asins.json' with { type: 'json' };
import amazonUkOwnerPrices from '../data/amazon-uk-owner-prices.json' with { type: 'json' };

/** @type {Record<string, string>} */
const asinBySet = amazonUkAsins;
/** @type {Record<string, {amount: number, currency: string, checkedDate: string}>} */
const ownerPricesBySet = amazonUkOwnerPrices;

/** @param {string} set */
export function amazonUkOffer(set) {
  const override = Object.hasOwn(amazonUkAsins, set) ? asinBySet[set] : null;
  const asin = typeof override === 'string'
    ? /^(?:https:\/\/www\.amazon\.co\.uk\/dp\/)?([A-Z0-9]{10})(?=[?#]|$)/.exec(override)?.[1]
    : null;
  const url = new URL(asin ? `/dp/${asin}` : '/s', 'https://www.amazon.co.uk');
  if (!asin) url.searchParams.set('k', `LEGO ${set}`);
  url.searchParams.set('tag', 'zoebrick-21');
  return {
    price: Object.hasOwn(ownerPricesBySet, set) ? ownerPricesBySet[set] : undefined,
    label: 'UK · Amazon UK',
    rel: 'sponsored nofollow noopener',
    target: '_blank',
    href: url.href,
    linkLabel: asin ? 'Buy on Amazon' : 'View on Amazon.co.uk',
  };
}
