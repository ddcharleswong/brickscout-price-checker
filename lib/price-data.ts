import { observationDate, verifiedObservationDate } from './observation-date.mjs';
import priceData from '@/data/prices.json';
import priceChecks from '@/data/price-checks.json';
import confirmedOfferEndings from '@/data/confirmed-offer-endings.json';
import { addPriceChecks, fullListDates, markEndedOffers } from './price-checks.mjs';
import { hiddenSellers } from './hermes-prices.mjs';
import { markets, selectLatestPrices, latestLinkedPrices, type PriceRecord } from './price-types';
export { markets, announcedRrpLabel, type Market, type PriceRecord } from './price-types';
const records: PriceRecord[] = priceData;
const ids = new Set<string>();
for (const market of markets) {
  if (
    !market.id ||
    ids.has(market.id) ||
    !market.name ||
    !/^[A-Z]{3}$/.test(market.currency)
  )
    throw new Error(`Invalid market: ${market.id}`);
  ids.add(market.id);
}
for (const record of records) {
  const market = markets.find((m) => m.id === record.marketId);
  if (
    !market ||
    market.currency !== record.currency ||
    !record.setNumber ||
    !record.seller ||
    !record.source ||
    !Number.isFinite(record.amount) ||
    record.amount < 0 ||
    (record.offerEnds !== undefined && (observationDate(record.offerEnds) !== record.offerEnds ||
      record.offerEnds < record.checkedDate))
  ) {
    throw new Error(
      `Invalid price: ${record.setNumber}/${record.marketId}/${record.seller}`,
    );
  }
}
const listDates = fullListDates(records, priceChecks);
// Owner-confirmed withdrawal of a specific dated offer, not a new price check.
// The original price observation stays in prices.json with its original date.
const endingKey = ({ setNumber, marketId, seller, checkedDate }: Pick<PriceRecord, 'setNumber' | 'marketId' | 'seller' | 'checkedDate'>) =>
  JSON.stringify([setNumber, marketId, seller, checkedDate]);
const explicitEndings = new Map(confirmedOfferEndings.map((row) => {
  if (observationDate(row.checkedDate) !== row.checkedDate || observationDate(row.endedOn) !== row.endedOn ||
      row.endedOn < row.checkedDate || !records.some((record) => endingKey(record) === endingKey(row))) {
    throw new Error(`Invalid confirmed offer ending: ${row.setNumber}/${row.seller}`);
  }
  return [endingKey(row), row.endedOn];
}));
export function pricesForSet(setNumber: string): PriceRecord[] {
  const rows = records.flatMap((record) => {
    if (record.setNumber !== setNumber || hiddenSellers.has(record.seller)) return [];
    const checkedDate = verifiedObservationDate(record);
    if (!checkedDate) return [];
    return [checkedDate === record.checkedDate ? record : { ...record, checkedDate }];
  });
  return (markEndedOffers(addPriceChecks(rows, setNumber, priceChecks), listDates) as PriceRecord[]).map((row) => {
    const endedOn = explicitEndings.get(endingKey(row));
    return endedOn && (!row.endedOn || endedOn < row.endedOn) ? { ...row, endedOn } : row;
  });
}
export function latestPricesForSet(
  setNumber: string,
  fallback: PriceRecord[] = [],
): PriceRecord[] {
  return selectLatestPrices([...fallback, ...pricesForSet(setNumber)]);
}

export function latestLinkedPricesForSet(
  setNumber: string,
  fallback: PriceRecord[] = [],
): PriceRecord[] {
  return latestLinkedPrices([...fallback, ...pricesForSet(setNumber)]);
}
// Latest check date in each month/market; last appended row breaks date ties.
export function historyForSet(setNumber: string) {
  const monthly = new Map<string, Map<string, PriceRecord>>();
  for (const record of pricesForSet(setNumber)) {
    const month = record.checkedDate.slice(0, 7);
    const observations = monthly.get(month) ?? new Map<string, PriceRecord>();
    const previous = observations.get(record.marketId);
    if (!previous || record.checkedDate >= previous.checkedDate)
      observations.set(record.marketId, record);
    monthly.set(month, observations);
  }
  return [...monthly]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, observations]) => ({ month, observations }));
}

// Select a real dated observation for one seller; undated rows do not erase dates.
export function latestDatedPrice(
  setNumber: string,
  marketId: string,
  seller: string,
) {
  return pricesForSet(setNumber)
    .filter(
      (r) =>
        r.marketId === marketId &&
        r.seller.trim().toLowerCase() === seller.trim().toLowerCase(),
    )
    .reduce<PriceRecord | undefined>(
      (latest, r) =>
        !latest || r.checkedDate >= latest.checkedDate ? r : latest,
      undefined,
    );
}
