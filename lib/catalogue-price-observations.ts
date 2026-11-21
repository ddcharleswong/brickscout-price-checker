import type { PriceRecord } from './price-data';
type Offer = {
  retailer: string;
  country: string;
  currency: string;
  price: number;
  url?: string;
  availability?: string;
  condition?: string;
  checked?: string;
};
type Product = {
  set: string;
  rrp: number | null;
  official?: boolean;
  officialRrpSource?: string;
  priceChecked?: string;
  officialRrpChecked?: string;
  officialAvailability?: string;
  source: string;
  checked?: string;
};
// Only this adapter knows legacy market ids. Fallbacks never enter history.
export function cataloguePriceObservations(
  p: Product,
  offers: Offer[],
): PriceRecord[] {
  const records = offers.map(
    (o): PriceRecord => ({
      setNumber: p.set,
      marketId: o.country,
      seller: o.retailer,
      sellerUrl: o.url || '',
      amount: o.price,
      currency: o.currency,
      checkedDate: o.checked || '',
      availability: o.availability,
      condition: o.condition,
      sourceType: /carousell/i.test(o.retailer) ? 'marketplace-ask' : 'retailer-ask',
      source: o.url || `${o.retailer} asking price (catalogue snapshot)`,
    }),
  );
  if (p.rrp != null && (p.officialRrpSource || p.official))
    records.push({
      setNumber: p.set,
      marketId: 'UK',
      seller: 'LEGO UK',
      sellerUrl: p.officialRrpSource || p.source,
      amount: p.rrp,
      currency: 'GBP',
      checkedDate: p.officialRrpChecked || (p.official ? p.priceChecked ?? p.checked : '') || '',
      availability: p.officialAvailability,
      source: 'LEGO UK official product page',
      sourceType: 'official-rrp',
    });
  return records;
}
