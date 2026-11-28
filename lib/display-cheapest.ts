import exchangeRates from '../data/exchange-rates.json';
import { amazonUkOffer } from './amazon-uk-offer.mjs';
import { cheapestOffer } from './cheapest-offer';
import type { PriceRecord } from './price-types';

declare const __ZOEBRICK_BUILD_DATE__: string;

export function londonDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export const displayBuildDate = typeof __ZOEBRICK_BUILD_DATE__ === 'string'
  ? __ZOEBRICK_BUILD_DATE__
  : londonDate();

export function freshAmazonPrice(amazon: ReturnType<typeof amazonUkOffer>, asOf = displayBuildDate) {
  const price = amazon.price;
  const age = price ? (Date.parse(asOf) - Date.parse(price.checkedDate)) / 86_400_000 : NaN;
  return price && price.currency === 'GBP' &&
    Number.isFinite(price.amount) && price.amount > 0 && age >= 0 && age <= 14
    ? price
    : undefined;
}

export function displayCheapest(set: string, prices: readonly PriceRecord[], asOf = displayBuildDate) {
  const amazon = amazonUkOffer(set);
  const price = freshAmazonPrice(amazon, asOf);
  const amazonRecord: PriceRecord | undefined = price
    ? { ...price, setNumber: set, marketId: 'UK', seller: 'Amazon UK', sellerUrl: amazon.href,
        source: amazon.href, sourceType: 'retailer-ask' }
    : undefined;
  const winner = cheapestOffer(amazonRecord ? [...prices, amazonRecord] : prices, exchangeRates.rates);
  return winner && { ...winner, amazon: winner.offer === amazonRecord ? amazon : undefined };
}
