import type { PriceRecord } from './price-types';

export function formatPrice(amount: number, currency: string): string {
  if (currency === 'GBP') return `£${amount.toFixed(2)}`;
  const symbol =
    currency === 'HKD' ? 'HK$' : currency === 'TWD' ? 'NT$' : `${currency} `;
  return `${symbol}${amount.toLocaleString('en-GB')}`;
}

export function formatOfferPrice(amount: number, currency: string) {
  const fractionDigits = currency === 'HKD' ? 0 : 2;
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

const availabilityLabels: [RegExp, string][] = [
  [/^(?:in stock(?:\s*·.*)?|add to bag)$/i, 'In stock'],
  [/^available now$/i, 'Available now'],
  [/^available(?: to order\b.*)?$/i, 'Available to order'],
  [/^pre-order(?:\s*:.*)?$/i, 'Pre-order'],
  [/^back\s?order(?:\s*:.*)?$/i, 'Backorder'],
  [/^coming soon$/i, 'Coming soon'],
  [/^sold out(?: \(store listing\)| on the exact product page)?$/i, 'Sold out'],
];

export function publicOfferAvailability(availability?: string) {
  const recorded = availability?.trim();
  return recorded && availabilityLabels.find(([pattern]) => pattern.test(recorded))?.[1] || undefined;
}

export function officialUkSaleDiscount(record: PriceRecord) {
  const { marketId, seller, sourceType, amount, listAmount } = record;
  if (marketId === 'UK' && seller === 'LEGO UK' && sourceType === 'official-store' &&
      listAmount !== undefined && listAmount > amount) {
    return Math.round(100 * (listAmount - amount) / listAmount);
  }
  return undefined;
}

export function offerDetailLines(offer: Pick<PriceRecord, 'availability' | 'condition' | 'announcedLaunch' | 'sourceType'>) {
  return [
    publicOfferAvailability(offer.availability),
    offer.condition && `Condition: ${offer.condition}`,
    offer.announcedLaunch && `Launch ${offer.announcedLaunch}`,
    offer.sourceType === 'marketplace-ask' && 'Marketplace asking price · not a completed sale',
  ].filter((line): line is string => Boolean(line));
}
