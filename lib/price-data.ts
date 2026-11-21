import marketData from '@/data/markets.json';
import priceData from '@/data/prices.json';
import { isSellerPriceUrl } from './source-url';
export type Market = { id: string; name: string; currency: string };
export const announcedRrpLabel = 'Official RRP (announced)';
export type PriceRecord = {
  setNumber: string;
  marketId: string;
  seller: string;
  sellerUrl: string;
  amount: number;
  currency: string;
  checkedDate: string;
  source: string;
  listAmount?: number;
  availability?: string;
  condition?: string;
  sourceType?: string;
  announcedLaunch?: string;
};
export const markets: Market[] = marketData;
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
  const date = record.checkedDate;
  if (
    !market ||
    market.currency !== record.currency ||
    !record.setNumber ||
    !record.seller ||
    !record.source ||
    !Number.isFinite(record.amount) ||
    record.amount < 0 ||
    (date !== '' &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date))
  ) {
    throw new Error(
      `Invalid price: ${record.setNumber}/${record.marketId}/${record.seller}`,
    );
  }
}
export function pricesForSet(setNumber: string): PriceRecord[] {
  return records.filter((r) => r.setNumber === setNumber);
}
// Dated file observations win over catalogue fallbacks and undated rows.
// Latest check date wins; append order breaks same-day ties.
function selectLatestPrices(records: PriceRecord[]): PriceRecord[] {
  const latest = new Map<string, PriceRecord>();
  for (const record of records) {
    if (markets.find((m) => m.id === record.marketId)?.currency !== record.currency)
      continue;
    const key = JSON.stringify([record.marketId, record.seller.trim().toLowerCase()]);
    const previous = latest.get(key);
    if (!previous || !previous.checkedDate ||
        (record.checkedDate && record.checkedDate >= previous.checkedDate)) {
      latest.set(key, record);
    }
  }
  return [...latest.values()];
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
  const linked = [...fallback, ...pricesForSet(setNumber)].flatMap((record) => {
    if (isSellerPriceUrl(record.sellerUrl)) return [record];
    return isSellerPriceUrl(record.source) ? [{ ...record, sellerUrl: record.source }] : [];
  });
  return selectLatestPrices(linked);
}
// Latest check date in each month/market; last appended row breaks date ties.
export function historyForSet(setNumber: string) {
  const monthly = new Map<string, Map<string, PriceRecord>>();
  for (const record of pricesForSet(setNumber)) {
    if (!record.checkedDate) continue;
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
        r.seller.trim().toLowerCase() === seller.trim().toLowerCase() &&
        r.checkedDate,
    )
    .reduce<PriceRecord | undefined>(
      (latest, r) =>
        !latest || r.checkedDate >= latest.checkedDate ? r : latest,
      undefined,
    );
}
