import type { Product } from '../app/catalogue-types';
import { legoFullPrice } from '../scripts/price-history.mjs';
import { dealMaxAgeDays, memberShops } from './best-deals';
import { historicalProductPrices, productPrices } from './catalogue-price-observations';
import { canBeCheapest, comparableOfferGbp, isSoldOut } from './cheapest-offer';
import exchangeRates from '../data/exchange-rates.json';
import { amazonUkOffer } from './amazon-uk-offer.mjs';
import { currentPriceRows, displayBuildDate } from './display-date';
import { freshAmazonPrice } from './display-cheapest';
import { discountPercent } from './deal-discount';
import { isReleased, recordedRelease } from './monthly-releases.mjs';
import { verifiedObservationDate } from './observation-date.mjs';
import { shopIdentity } from './shop-filter';

export type ShopBestBuy<P = Product> = {
  product: P;
  amount: number;
  currency: string;
  fullPrice: number;
  discount: number;
  checked: string;
  // The lowest price at any other shop in the same market.
  next?: { seller: string; amount: number; currency: string };
};

function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

function bestBuyAt(product: Product, shopId: string, asOf: string, today: string): ShopBestBuy | undefined {
  if (product.status === 'Unconfirmed' || product.status === 'Gift with purchase') return undefined;
  if (recordedRelease(product) && !isReleased(product, asOf)) return undefined;
  const rows = currentPriceRows(productPrices(product, asOf), asOf);
  const own = rows.filter((row) => shopIdentity(row).id === shopId && !isSoldOut(row) &&
    row.sourceType !== 'official-rrp' && daysBetween(row.checkedDate, today) <= dealMaxAgeDays)
    .sort((a, b) => a.amount - b.amount)[0];
  const checked = own && verifiedObservationDate(own);
  if (!own || !checked) return undefined;
  // Amounts are compared within one market, so they share a currency.
  const others = rows.filter((row) => row.marketId === own.marketId && row.currency === own.currency &&
    shopIdentity(row).id !== shopId && row.sourceType !== 'marketplace-ask' && !memberShops.has(row.seller) &&
    !row.announcedLaunch && canBeCheapest(row, asOf) &&
    comparableOfferGbp(row, exchangeRates.rates, asOf) !== undefined)
    .map(({ seller, amount, currency }) => ({ seller, amount, currency }));
  const amazon = own.marketId === 'UK' && own.seller !== 'Amazon UK' ? freshAmazonPrice(amazonUkOffer(product.set), asOf) : undefined;
  if (amazon) others.push({ seller: 'Amazon UK', amount: amazon.amount, currency: amazon.currency });
  const next = others.sort((a, b) => a.amount - b.amount)[0];
  if (next && next.amount < own.amount) return undefined;
  const history = historicalProductPrices(product).flatMap((row) => {
    const checkedDate = verifiedObservationDate(row);
    return checkedDate ? [{ ...row, checkedDate }] : [];
  });
  const fullPrice = legoFullPrice(history, own.marketId, own.currency, asOf);
  if (!fullPrice || own.amount >= fullPrice) return undefined;
  const discount = discountPercent({ amount: own.amount, fullPrice });
  return discount > 0 ? { product, amount: own.amount, currency: own.currency, fullPrice, discount, checked, next } : undefined;
}

// Sets below LEGO's full price where no other shop in the same market has a lower current
// price, biggest discount first. A tie counts, because the shopper is already in the shop.
export function shopBestBuys(
  products: readonly Product[], shopId: string, asOf = displayBuildDate, today = asOf,
): ShopBestBuy[] {
  return products.flatMap((product) => bestBuyAt(product, shopId, asOf, today) ?? [])
    .sort((a, b) => b.discount - a.discount || (b.fullPrice - b.amount) - (a.fullPrice - a.amount) ||
      a.product.set.localeCompare(b.product.set));
}

export function shopBestBuysHash(name: string) {
  return '#best-at-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
