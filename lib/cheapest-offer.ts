import type { PriceRecord } from './price-data';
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

// Use the linked display rows only. An official RRP is a reference and can win
// only if there is no linked non-RRP offer. Skip currencies without a rate.
// Within 1% of the minimum GBP amount, prefer confirmed current retail over
// sold-out and marketplace asks. Then compare amounts, UK/HK/TW market order,
// and finally preserve the caller's seller order for identical ties.
export function cheapestOffer(offers: readonly PriceRecord[], rates: Rates, asOf = displayBuildDate) {
  const linked = offers.filter((offer) => isCurrentOffer(offer, asOf) &&
    (isSellerPriceUrl(offer.sellerUrl) || (offer.offerEnds && isSourceUrl(offer.source))) &&
    !(offer.sourceType === 'official-rrp' && offer.announcedLaunch));
  const retail = linked.filter((offer) => offer.sourceType !== 'official-rrp');
  const ranked = (retail.length ? retail : linked).flatMap((offer) => {
    const amountGbp = amountInGbp(offer, rates);
    return amountGbp === undefined ? [] : [{ offer, amountGbp }];
  });
  const minimum = Math.min(...ranked.map(({ amountGbp }) => amountGbp));
  return ranked
    .filter(({ amountGbp }) => amountGbp <= minimum * 1.01)
    .sort((a, b) =>
      compareCurrentRetail(a.offer, b.offer) ||
      a.amountGbp - b.amountGbp ||
      marketIndex(a.offer.marketId) - marketIndex(b.offer.marketId),
    )[0];
}
