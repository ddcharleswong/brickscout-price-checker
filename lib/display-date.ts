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

export function isCurrentOffer(offer: PriceRecord, asOf = displayBuildDate) {
  return !offer.offerEnds || (offer.checkedDate <= asOf && asOf <= offer.offerEnds);
}
