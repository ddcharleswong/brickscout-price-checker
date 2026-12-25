import type { PriceRecord } from './price-data';
import { isUnavailableEntertainerOffer } from './entertainer-awin.mjs';
import { displayBuildDate, isCurrentOffer } from './display-date';
import { retirementStatus } from './retirement-status';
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

export function isSoldOut(offer: PriceRecord) {
  return /^(?:sold out|out of stock|(?:currently )?unavailable)\b/i.test(offer.availability?.trim() ?? '');
}

const maxPriceAgeDays = 30;

// A price can be called the cheapest only if it is not marked sold out and was checked recently.
// LEGO’s official RRP stays valid until the set retires.
export function canBeCheapest(offer: PriceRecord, asOf = displayBuildDate) {
  const age = (Date.parse(asOf) - Date.parse(offer.checkedDate)) / 86_400_000;
  const standingRrp = offer.sourceType === 'official-rrp' && age >= 0 && retirementStatus(offer.setNumber) !== 'Retired';
  return !isSoldOut(offer) && (standingRrp || age <= maxPriceAgeDays);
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

function isAnnouncedRrp(offer: PriceRecord) {
  return offer.sourceType === 'official-rrp' && Boolean(offer.announcedLaunch);
}

function linkedOfferGbp(offer: PriceRecord, rates: Rates, asOf: string) {
  if (isUnavailableEntertainerOffer(offer.seller, offer.marketId, offer.availability) ||
      !isCurrentOffer(offer, asOf) ||
      !(isSellerPriceUrl(offer.sellerUrl) || (offer.offerEnds && isSourceUrl(offer.source)))) return undefined;
  return amountInGbp(offer, rates);
}

export function comparableOfferGbp(offer: PriceRecord, rates: Rates, asOf = displayBuildDate) {
  return isAnnouncedRrp(offer) ? undefined : linkedOfferGbp(offer, rates, asOf);
}

// Announced RRPs take their place by amount in price lists.
export function displayOfferGbp(offer: PriceRecord, rates: Rates, asOf = displayBuildDate) {
  if (isUnavailableEntertainerOffer(offer.seller, offer.marketId, offer.availability)) {
    return amountInGbp(offer, rates);
  }
  return linkedOfferGbp(offer, rates, asOf);
}

// Compare current linked prices, including current official RRPs. Skip
// currencies without a rate. An announced-launch RRP wins only when another
// shop already has a price and the RRP is lower.
// Sold-out offers and out-of-date prices win only when a set
// has nothing better. `current` is then false and no Cheapest badge is shown.
// Within 1% of the minimum GBP amount, prefer confirmed current retail over
// marketplace asks. Then compare amounts, UK/HK/TW market order,
// and finally preserve the caller's seller order for identical ties.
export function cheapestOffer(
  offers: readonly PriceRecord[], rates: Rates, asOf = displayBuildDate, retailTolerance = 0.01,
) {
  const ranked = offers.flatMap((offer) => {
    const amountGbp = comparableOfferGbp(offer, rates, asOf);
    return amountGbp === undefined ? [] : [{ offer, amountGbp, current: canBeCheapest(offer, asOf) }];
  });
  const current = ranked.filter((row) => row.current);
  const candidates = current.length ? current : ranked;
  const minimum = Math.min(...candidates.map(({ amountGbp }) => amountGbp));
  const winner = candidates
    .filter(({ amountGbp }) => amountGbp <= minimum * (1 + retailTolerance))
    .sort((a, b) =>
      compareCurrentRetail(a.offer, b.offer) ||
      a.amountGbp - b.amountGbp ||
      marketIndex(a.offer.marketId) - marketIndex(b.offer.marketId),
    )[0];
  const announced = winner && offers.find((offer) => isAnnouncedRrp(offer) &&
    (linkedOfferGbp(offer, rates, asOf) ?? Infinity) < winner.amountGbp);
  return announced
    ? { offer: announced, amountGbp: linkedOfferGbp(announced, rates, asOf)!, current: true }
    : winner;
}
