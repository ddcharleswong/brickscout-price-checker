import exchangeRates from '../data/exchange-rates.json';
import type { Product } from '../app/catalogue-types';
import { memberShops } from './best-deals';
import { productPrices } from './catalogue-price-observations';
import { cheapestOffer } from './cheapest-offer';
import { currentPriceRows } from './display-date';
import { displayCheapest } from './display-cheapest';
import { isReleased, recordedRelease } from './monthly-releases.mjs';
import type { PriceRecord } from './price-types';

const markets = ['UK', 'HK', 'TW'] as const;
// LEGO’s full price stays listed after its last check, but an old one is not proof the set is still sold.
const maxAgeDays = 30;

export type Market = typeof markets[number];

export type MarketPrice = { amount: number; currency: string; gbp: number; seller: string; checked: string };
export type MarketComparison<P = Product> = {
  product: P;
  prices: Record<Market, MarketPrice>;
  cheapest: Market;
  // The difference between the cheapest and dearest market, in pounds.
  gap: number;
};

// Each market's lowest current shop price. Marketplace asks are left out because one
// seller's asking price does not say what a set costs in that market.
function lowest(product: Product, rows: readonly PriceRecord[], market: Market, asOf: string): MarketPrice | undefined {
  const inMarket = rows.filter(({ marketId }) => marketId === market);
  // Amazon's price is only part of the UK comparison.
  const winner = market === 'UK'
    ? displayCheapest(product.set, inMarket, asOf)
    : cheapestOffer(inMarket, exchangeRates.rates, asOf, 0);
  if (!winner?.current) return undefined;
  const { amount, currency, seller, checkedDate } = winner.offer;
  return { amount, currency, gbp: winner.amountGbp, seller, checked: checkedDate };
}

// Sets with a current price in the UK, Hong Kong and Taiwan, biggest gap in pounds first.
export function marketComparisons(products: readonly Product[], asOf: string): MarketComparison[] {
  return products.flatMap((product) => {
    if (product.status === 'Unconfirmed' || product.status === 'Gift with purchase') return [];
    if (recordedRelease(product) && !isReleased(product, asOf)) return [];
    const rows = currentPriceRows(productPrices(product, asOf), asOf)
      .filter(({ sourceType, seller, checkedDate }) => sourceType !== 'marketplace-ask' && !memberShops.has(seller) &&
        (Date.parse(asOf) - Date.parse(checkedDate)) / 86_400_000 <= maxAgeDays);
    const [UK, HK, TW] = markets.map((market) => lowest(product, rows, market, asOf));
    if (!UK || !HK || !TW) return [];
    const prices = { UK, HK, TW };
    const ranked = [...markets].sort((a, b) => prices[a].gbp - prices[b].gbp);
    return [{ product, prices, cheapest: ranked[0], gap: prices[ranked[2]].gbp - prices[ranked[0]].gbp }];
  }).sort((a, b) => b.gap - a.gap || a.product.set.localeCompare(b.product.set));
}

// How much less or more a typical set costs than in the UK: the median, as a whole percentage.
export function typicalDifference(comparisons: readonly MarketComparison[], market: Market) {
  const ratios = comparisons.map(({ prices }) => prices[market].gbp / prices.UK.gbp).sort((a, b) => a - b);
  if (!ratios.length) return 0;
  const middle = ratios.length >> 1;
  const median = ratios.length % 2 ? ratios[middle] : (ratios[middle - 1] + ratios[middle]) / 2;
  return Math.round((median - 1) * 100);
}
