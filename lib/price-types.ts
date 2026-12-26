import { hermesSourceType } from './hermes-prices.mjs';
import { verifiedObservationDate } from './observation-date.mjs';
import marketData from '@/data/markets.json';
import { carousellSellerPriceUrl, isSellerPriceUrl, isSourceUrl } from './source-url';
export type Market = { id: string; name: string; currency: string };
export const announcedRrpLabel = 'Official RRP (announced)';
export type PriceRecord = {
  setNumber: string;
  marketId: string;
  seller: string;
  sellerUrl?: string;
  offerEnds?: string;
  // The first day the shop's full list no longer had this price.
  endedOn?: string;
  offerEndIsDisplayOnly?: boolean;
  amount: number;
  currency: string;
  checkedDate: string;
  dateUnverified?: boolean;
  note?: string;
  source: string;
  listAmount?: number;
  availability?: string;
  condition?: string;
  sourceType?: string;
  announcedLaunch?: string;
};
const sourceLabels = new Map([
  ['official-rrp', 'Official RRP'],
  ['official-store', 'Official store'],
  ['retailer-ask', 'Retailer asking price'],
  [hermesSourceType, 'Retailer asking price'],
  ['marketplace-ask', 'Marketplace asking price'],
]);

export function offerSourceLabel(sourceType?: string) {
  return sourceLabels.get(sourceType ?? '') ?? 'Source type not recorded';
}

export const markets: Market[] = marketData;
// Dated file observations win over catalogue fallbacks and undated rows.
// Latest check date wins; append order breaks same-day ties.
export function selectLatestPrices(records: PriceRecord[]): PriceRecord[] {
  const latest = new Map<string, PriceRecord>();
  for (const record of records) {
    const checkedDate = verifiedObservationDate(record);
    if (!checkedDate || markets.find((m) => m.id === record.marketId)?.currency !== record.currency)
      continue;
    const key = JSON.stringify([record.marketId, record.seller.trim().toLowerCase(), record.offerEnds ?? null]);
    const previous = latest.get(key);
    if (!previous || checkedDate >= previous.checkedDate) {
      latest.set(key, checkedDate === record.checkedDate ? record : { ...record, checkedDate });
    }
  }
  return [...latest.values()];
}

export function linkedPriceObservations(records: PriceRecord[]): PriceRecord[] {
  return records.flatMap((record) => {
    const carousellUrl = carousellSellerPriceUrl(record.seller, record.sellerUrl, record.source);
    if (carousellUrl && carousellUrl !== record.sellerUrl) return [{ ...record, sellerUrl: carousellUrl }];
    if (isSellerPriceUrl(record.sellerUrl)) return [record];
    if (record.offerEnds && isSourceUrl(record.source)) return [record];
    return isSellerPriceUrl(record.source) ? [{ ...record, sellerUrl: record.source }] : [];
  });
}

export function latestLinkedPrices(records: PriceRecord[]): PriceRecord[] {
  return selectLatestPrices(linkedPriceObservations(records));
}
