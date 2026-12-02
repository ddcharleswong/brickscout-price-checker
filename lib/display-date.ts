import type { PriceRecord } from './price-types';

// Unscheduled sale observations stay current through day 30.
export const STALE_SALE_DAYS = 30;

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

export function isCurrentOffer(offer: PriceRecord, asOf = displayBuildDate) {
  if (offer.offerEnds) return offer.checkedDate <= asOf && asOf <= offer.offerEnds;
  if (offer.listAmount === undefined || offer.listAmount <= offer.amount) return true;
  const daysSinceCheck = (Date.parse(asOf) - Date.parse(offer.checkedDate)) / 86_400_000;
  return daysSinceCheck <= STALE_SALE_DAYS;
}

export function currentPriceRows(prices: PriceRecord[], asOf = displayBuildDate) {
  return prices.filter((price) => isCurrentOffer(price, asOf));
}
