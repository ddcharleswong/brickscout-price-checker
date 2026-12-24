import exchangeRates from '../data/exchange-rates.json';
import { amazonUkOffer } from './amazon-uk-offer.mjs';
import { cheapestOffer } from './cheapest-offer';
import type { PriceRecord } from './price-types';

import { displayBuildDate } from './display-date';
export { displayBuildDate, londonDate } from './display-date';

export function freshAmazonPrice(amazon: ReturnType<typeof amazonUkOffer>, asOf = displayBuildDate) {
  const price = amazon.price;
  const age = price ? (Date.parse(asOf) - Date.parse(price.checkedDate)) / 86_400_000 : NaN;
  return price && price.currency === 'GBP' &&
    Number.isFinite(price.amount) && price.amount > 0 && age >= 0 && age <= 14
    ? price
    : undefined;
}

// An Amazon price over 14 days old cannot win, but it keeps its place by amount.
// It has no place if it would look cheaper than the current cheapest price.
export function amazonSortGbp(
  amazon: ReturnType<typeof amazonUkOffer>, cheapest: { amountGbp: number; current: boolean } | undefined, asOf = displayBuildDate,
) {
  const fresh = freshAmazonPrice(amazon, asOf);
  if (fresh) return fresh.amount;
  const amount = amazon.price?.currency === 'GBP' ? amazon.price.amount : undefined;
  return amount !== undefined && cheapest?.current && amount >= cheapest.amountGbp ? amount : undefined;
}

export function displayCheapest(set: string, prices: readonly PriceRecord[], asOf = displayBuildDate, retailTolerance?: number) {
  const amazon = amazonUkOffer(set);
  const price = freshAmazonPrice(amazon, asOf);
  const amazonRecord: PriceRecord | undefined = price
    ? { ...price, setNumber: set, marketId: 'UK', seller: 'Amazon UK', sellerUrl: amazon.href,
        source: amazon.href, sourceType: 'retailer-ask' }
    : undefined;
  const winner = cheapestOffer(amazonRecord ? [...prices, amazonRecord] : prices, exchangeRates.rates, asOf, retailTolerance);
  return winner && { ...winner, amazon: winner.offer === amazonRecord ? amazon : undefined };
}
