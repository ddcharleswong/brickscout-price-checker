import { displayBuildDate, isCurrentOffer } from './display-date';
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

const offerEndDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export function offerDetailLines(offer: PriceRecord, rrp?: PriceRecord, asOf = displayBuildDate) {
  const lines = [
    publicOfferAvailability(offer.availability),
    offer.condition && `Condition: ${offer.condition}`,
    offer.announcedLaunch && `Launch ${offer.announcedLaunch}`,
  ].filter((line): line is string => Boolean(line));
  if (offer.sourceType === 'marketplace-ask') lines.push('Asking price · not a completed sale');
  const discount = officialUkSaleDiscount(offer);
  if (discount !== undefined && offer.listAmount !== undefined) {
    lines.push(`Was ${formatPrice(offer.listAmount, offer.currency)} · ${discount}% off`);
  }
  if (offer.offerEnds) {
    const end = offerEndDate.format(new Date(offer.offerEnds));
    if (!isCurrentOffer(offer, asOf)) lines.unshift(offer.checkedDate > asOf ? 'Later observation' : 'Past deal');
    if (discount === undefined && offer.listAmount !== undefined) {
      lines.push(`RRP ${formatPrice(offer.listAmount, offer.currency)}`);
    }
    lines.push(offer.offerEndIsDisplayOnly
      ? `Display window through ${end}. Retailer end date unpublished.`
      : `Sale ends ${end}`);
    if (offer.note) lines.push(offer.note);
  }
  if (offer.sourceType !== 'official-rrp' && rrp?.currency === offer.currency) {
    const difference = rrp.amount - offer.amount;
    lines.push(difference === 0 ? 'Same as LEGO RRP' :
      `${formatOfferPrice(Math.abs(difference), offer.currency)} ${difference > 0 ? 'below' : 'above'} LEGO`);
  }
  return lines;
}
