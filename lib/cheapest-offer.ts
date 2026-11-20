import type { PriceRecord } from './price-data';
import { isSellerPriceUrl } from './source-url';

type Rates = Readonly<Record<string, number | undefined>>;
const marketOrder = ['UK', 'HK', 'TW'];

function isCurrentRetail(offer: PriceRecord): boolean {
  return offer.sourceType !== 'marketplace-ask' &&
    /^(?:in stock|available)(?:[.;]|$)/i.test(offer.availability?.trim() ?? '');
}

// Use the linked display rows only. An official RRP is a reference and can win
// only if there is no linked non-RRP offer. Skip currencies without a rate.
// Within 1% of the minimum GBP amount, prefer confirmed current retail over
// sold-out and marketplace asks. Then compare amounts, UK/HK/TW market order,
// and finally preserve the caller's seller order for identical ties.
export function cheapestOffer(offers: readonly PriceRecord[], rates: Rates) {
  const linked = offers.filter((offer) => isSellerPriceUrl(offer.sellerUrl));
  const retail = linked.filter((offer) => offer.sourceType !== 'official-rrp');
  const ranked = (retail.length ? retail : linked).flatMap((offer) => {
    const rate = rates[offer.currency];
    if (rate == null || !Number.isFinite(rate) || rate <= 0) return [];
    return [{ offer, amountGbp: offer.amount / rate }];
  });
  const minimum = Math.min(...ranked.map(({ amountGbp }) => amountGbp));
  const marketIndex = (market: string) => {
    const index = marketOrder.indexOf(market);
    return index < 0 ? marketOrder.length : index;
  };
  return ranked
    .filter(({ amountGbp }) => amountGbp <= minimum * 1.01)
    .sort((a, b) =>
      Number(isCurrentRetail(b.offer)) - Number(isCurrentRetail(a.offer)) ||
      a.amountGbp - b.amountGbp ||
      marketIndex(a.offer.marketId) - marketIndex(b.offer.marketId),
    )[0];
}
