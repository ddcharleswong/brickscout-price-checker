import { displayBuildDate } from './build-date';
import { retirementStatus } from './retirement-status';
import { hermesSourceType } from './hermes-prices.mjs';
import type { PriceRecord } from './price-types';

export { displayBuildDate, londonDate } from './build-date';

// Both current lists and Cheapest include day 30.
const maxPriceAgeDays = 30;

export function isFreshPrice(offer: PriceRecord, asOf: string) {
  const age = (Date.parse(asOf) - Date.parse(offer.checkedDate)) / 86_400_000;
  return age <= maxPriceAgeDays ||
    (offer.sourceType === 'official-rrp' && age >= 0 && retirementStatus(offer.setNumber) !== 'Retired');
}

export function isCurrentOffer(offer: PriceRecord, asOf = displayBuildDate) {
  if (offer.endedOn && asOf >= offer.endedOn) return false;
  // LEGO no longer sells a retired set, so its old official price is only history.
  if (offer.sourceType === 'official-rrp' && retirementStatus(offer.setNumber) === 'Retired') return false;
  if (offer.offerEnds) return offer.checkedDate <= asOf && asOf <= offer.offerEnds;
  // A Smyths shelf check expires even when the photo has no readable RRP.
  const shelfCheck = offer.marketId === 'UK' && offer.seller === 'Smyths Toys' &&
    offer.source?.startsWith('Smyths Toys UK in-store shelf label');
  if (!shelfCheck && (offer.listAmount === undefined || offer.listAmount <= offer.amount)) return true;
  const daysSinceCheck = (Date.parse(asOf) - Date.parse(offer.checkedDate)) / 86_400_000;
  return daysSinceCheck <= maxPriceAgeDays;
}

export function currentPriceRows(prices: PriceRecord[], asOf = displayBuildDate) {
  const current = prices.filter((price) => isCurrentOffer(price, asOf) &&
    (price.sourceType === 'official-rrp' || isFreshPrice(price, asOf)));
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
