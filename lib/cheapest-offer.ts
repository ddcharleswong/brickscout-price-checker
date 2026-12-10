import type { PriceRecord } from './price-data';
import { isUnavailableEntertainerOffer } from './entertainer-awin.mjs';
import { displayBuildDate, isCurrentOffer } from './display-date';
import { isSourceUrl, isSellerPriceUrl } from './source-url';

type Rates = Readonly<Record<string, number | undefined>>;
const marketOrder = ['UK', 'HK', 'TW'];

function isCurrentRetail(offer: PriceRecord): boolean {
  return offer.sourceType !== 'marketplace-ask' &&
    /^(?:in stock|available(?: now)?)(?:[.;]|$)/i.test(offer.availability?.trim() ?? '');
}

export function amountInGbp(offer: PriceRecord, rates: Rates) {
  const rate = rates[offer.currency];
  if (rate == null || !Number.isFinite(rate) || rate <= 0) return undefined;
  return offer.amount / rate;
}

function marketIndex(market: string) {
  const index = marketOrder.indexOf(market);
  return index < 0 ? marketOrder.length : index;
}

function compareCurrentRetail(a: PriceRecord, b: PriceRecord) {
  return Number(isCurrentRetail(b)) - Number(isCurrentRetail(a));
}

export function sortOffersByPrice(offers: readonly PriceRecord[], rates: Rates) {
  return offers
    .map((offer) => ({ offer, amountGbp: amountInGbp(offer, rates) }))
    .sort((a, b) => {
      if (a.amountGbp === undefined) return b.amountGbp === undefined ? 0 : 1;
      if (b.amountGbp === undefined) return -1;
      return a.amountGbp - b.amountGbp ||
        compareCurrentRetail(a.offer, b.offer) ||
        marketIndex(a.offer.marketId) - marketIndex(b.offer.marketId);
    })
    .map(({ offer }) => offer);
}

export function comparableOfferGbp(offer: PriceRecord, rates: Rates, asOf = displayBuildDate) {
  if (isUnavailableEntertainerOffer(offer.seller, offer.marketId, offer.availability) ||
      !isCurrentOffer(offer, asOf) ||
      !(isSellerPriceUrl(offer.sellerUrl) || (offer.offerEnds && isSourceUrl(offer.source))) ||
      (offer.sourceType === 'official-rrp' && offer.announcedLaunch)) return undefined;
  return amountInGbp(offer, rates);
}

export function displayOfferGbp(offer: PriceRecord, rates: Rates, asOf = displayBuildDate) {
  if (isUnavailableEntertainerOffer(offer.seller, offer.marketId, offer.availability)) {
    return amountInGbp(offer, rates);
  }
  return comparableOfferGbp(offer, rates, asOf);
}

// Compare current linked prices, including current official RRPs. Skip
// announced-launch RRPs and currencies without a rate.
// Within 1% of the minimum GBP amount, prefer confirmed current retail over
// sold-out and marketplace asks. Then compare amounts, UK/HK/TW market order,
// and finally preserve the caller's seller order for identical ties.
export function cheapestOffer(
  offers: readonly PriceRecord[], rates: Rates, asOf = displayBuildDate, retailTolerance = 0.01,
) {
  const ranked = offers.flatMap((offer) => {
    const amountGbp = comparableOfferGbp(offer, rates, asOf);
    return amountGbp === undefined ? [] : [{ offer, amountGbp }];
  });
  const minimum = Math.min(...ranked.map(({ amountGbp }) => amountGbp));
  return ranked
    .filter(({ amountGbp }) => amountGbp <= minimum * (1 + retailTolerance))
    .sort((a, b) =>
      compareCurrentRetail(a.offer, b.offer) ||
      a.amountGbp - b.amountGbp ||
      marketIndex(a.offer.marketId) - marketIndex(b.offer.marketId),
    )[0];
}
