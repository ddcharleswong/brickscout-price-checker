import { hermesSourceType } from './hermes-prices.mjs';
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
  if (offer.endedOn && asOf >= offer.endedOn) return false;
  if (offer.offerEnds) return offer.checkedDate <= asOf && asOf <= offer.offerEnds;
  // A Smyths shelf check expires even when the photo has no readable RRP.
  const shelfCheck = offer.marketId === 'UK' && offer.seller === 'Smyths Toys' &&
    offer.source?.startsWith('Smyths Toys UK in-store shelf label');
  if (!shelfCheck && (offer.listAmount === undefined || offer.listAmount <= offer.amount)) return true;
  const daysSinceCheck = (Date.parse(asOf) - Date.parse(offer.checkedDate)) / 86_400_000;
  return daysSinceCheck <= STALE_SALE_DAYS;
}

export function currentPriceRows(prices: PriceRecord[], asOf = displayBuildDate) {
  const current = prices.filter((price) => isCurrentOffer(price, asOf));
  const isLegoUk = (row: PriceRecord) => row.marketId === 'UK' && row.seller === 'LEGO UK';
  const hermesSets = new Set(current.filter((row) => isLegoUk(row) &&
    row.sourceType === hermesSourceType).map((row) => row.setNumber));
  if (!hermesSets.size) return current;

  // Keep the latest LEGO UK price when Hermes data is present. The price
  // history pipeline continues to use the full set of observations.
  const latest = new Map<string, PriceRecord>();
  for (const row of current) {
    if (!isLegoUk(row) || !hermesSets.has(row.setNumber)) continue;
    const previous = latest.get(row.setNumber);
    if (!previous || row.checkedDate > previous.checkedDate ||
        (row.checkedDate === previous.checkedDate && row.sourceType === hermesSourceType)) {
      latest.set(row.setNumber, row);
    }
  }
  return current.filter((row) => !isLegoUk(row) || !latest.has(row.setNumber) || latest.get(row.setNumber) === row);
}
