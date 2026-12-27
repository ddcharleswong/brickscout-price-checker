import { displayBuildDate } from './display-date';
import { legoFullPrice } from '../scripts/price-history.mjs';
import { hermesSourceType } from './hermes-prices.mjs';
import { isUnavailableEntertainerOffer } from './entertainer-awin.mjs';
import type { Product as CatalogueProduct } from '../app/catalogue-types';
import { verifiedObservationDate } from './observation-date.mjs';
import { latestLinkedPrices, linkedPriceObservations, markets, type PriceRecord } from './price-types';
import { retailerPriceRows } from './retailer-price-url';
import { isSellerPriceUrl } from './source-url';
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
// Map legacy catalogue offers to the shared observation format.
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

// Dated observations supply current sources, availability and reference prices.
// The pay-today amount is primary in every market; list figures stay secondary.
function productPriceRecords(p: CatalogueProduct): PriceRecord[] {
  const offers = [...(p.offers || [])];
  if (
    p.price != null &&
    !p.official &&
    !(p.retailer === 'LEGO UK' && p.officialRrpSource) &&
    p.retailer !== 'Reported UK RRP' &&
    p.retailer !== 'Example source' &&
    !offers.some(
      (o) => o.country === 'UK' && o.retailer === p.retailer && isSellerPriceUrl(o.url),
    )
  )
    offers.push({
      retailer: p.retailer,
      country: 'UK',
      currency: 'GBP',
      price: p.price,
      url: p.source,
      checked: p.priceChecked ?? p.checked,
    });
  return [...cataloguePriceObservations(p, offers), ...(p.observations ?? [])];
}

export function historicalProductPrices(product: CatalogueProduct) {
  const records = productPriceRecords(product);
  // The official snapshot can repeat the original RRP. A verified ending
  // recorded later must win the same-day tie while the old amount remains.
  const ended = records.filter((row) => row.endedOn && row.sourceType === 'official-rrp');
  return retailerPriceRows(linkedPriceObservations([...records, ...(product.officialHistory ?? []), ...ended]))
    .filter((row) => !isUnavailableEntertainerOffer(row.seller, row.marketId, row.availability) &&
      verifiedObservationDate(row) && Number.isFinite(row.amount) && row.amount > 0 &&
      markets.some(({ id, currency }) => id === row.marketId && currency === row.currency));
}

export function productPrices(product: CatalogueProduct, asOf = displayBuildDate) {
  if (product.priceSnapshot) return product.priceSnapshot.prices;
  const records = productPriceRecords(product).filter((row) =>
    row.checkedDate <= asOf || (row.sourceType !== hermesSourceType && !/^(Hermes|Muse) /.test(row.source)));
  const prices = latestLinkedPrices(records);
  const timedDates = new Map<string, string>();
  const sellerKey = (row: PriceRecord) => JSON.stringify([row.marketId, row.seller.trim().toLowerCase()]);
  for (const row of prices) {
    if (!row.offerEnds) continue;
    const key = sellerKey(row);
    if (row.checkedDate > (timedDates.get(key) ?? '')) timedDates.set(key, row.checkedDate);
  }
  if (!timedDates.size) return retailerPriceRows(prices);
  // A timed promotion supersedes earlier prices from the same seller. Retain
  // its separate official benchmark and any newer observations.
  const display = prices.filter((row) => row.offerEnds || row.sourceType === 'official-rrp' ||
    row.checkedDate > (timedDates.get(sellerKey(row)) ?? ''));
  for (const rrp of latestLinkedPrices(records.filter((row) => row.sourceType === 'official-rrp'))) {
    if (timedDates.has(sellerKey(rrp)) && !display.some((row) =>
      row.sourceType === 'official-rrp' && sellerKey(row) === sellerKey(rrp))) display.push(rrp);
  }
  return retailerPriceRows(display);
}

// Listing payloads carry the same benchmark calculated on the full history at
// build time; set pages still read the original observations.
export function productFullPrice(product: CatalogueProduct, marketId: string, currency: string, asOf: string) {
  if (product.priceSnapshot) {
    return markets.some((market) => market.id === marketId && market.currency === currency)
      ? product.priceSnapshot.fullPrices[marketId as 'UK' | 'HK' | 'TW']
      : undefined;
  }
  const history = historicalProductPrices(product).flatMap((row) => {
    const checkedDate = verifiedObservationDate(row);
    return checkedDate ? [{ ...row, checkedDate }] : [];
  });
  return legoFullPrice(history, marketId, currency, asOf);
}
