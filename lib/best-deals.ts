import type { Product } from '../app/catalogue-types';
import { legoFullPrice } from '../scripts/price-history.mjs';
import { historicalProductPrices, productPrices } from './catalogue-price-observations';
import { currentPriceRows } from './display-date';
import { displayCheapest } from './display-cheapest';
import { discountPercent } from './deal-discount';
import { isReleased, recordedRelease } from './monthly-releases.mjs';
import { verifiedObservationDate } from './observation-date.mjs';

export const dealMaxAgeDays = 7;
const dealCount = 4;
const minimumDiscount = 0.2;
// Percentages on small sets are large but save little.
const minimumFullPrice = 50;
// Costco's prices are for members only.
export const memberShops = new Set(['Costco UK']);

export type Deal<P = Product> = {
  product: P;
  amount: number;
  fullPrice: number;
  seller: string;
  checked: string;
  // Last day the deal may be shown.
  until: string;
};

function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}

// The cheapest current UK price against LEGO's full price.
function ukSaving(product: Product, asOf: string) {
  if (product.status === 'Unconfirmed' || product.status === 'Gift with purchase') return undefined;
  if (recordedRelease(product) && !isReleased(product, asOf)) return undefined;
  const prices = currentPriceRows(productPrices(product, asOf), asOf).filter(({ marketId }) => marketId === 'UK');
  const cheapest = displayCheapest(product.set, prices, asOf, 0);
  if (!cheapest?.current || memberShops.has(cheapest.offer.seller)) return undefined;
  const { amount, seller, offerEnds } = cheapest.offer;
  const checked = verifiedObservationDate(cheapest.offer);
  if (!checked || checked > asOf) return undefined;
  const history = historicalProductPrices(product).flatMap((row) => {
    const checkedDate = verifiedObservationDate(row);
    return checkedDate ? [{ ...row, checkedDate }] : [];
  });
  const fullPrice = legoFullPrice(history, 'UK', 'GBP', asOf);
  if (!fullPrice || amount >= fullPrice) return undefined;
  return { amount, seller, offerEnds, checked, fullPrice };
}

export function ukDiscount(product: Product, asOf: string) {
  const saving = ukSaving(product, asOf);
  return saving ? discountPercent(saving) : 0;
}

function ukDeal(product: Product, asOf: string, minimumPrice = minimumFullPrice): Deal | undefined {
  const saving = ukSaving(product, asOf);
  if (!saving) return undefined;
  const { amount, seller, offerEnds, checked, fullPrice } = saving;
  if (fullPrice < minimumPrice || amount > fullPrice * (1 - minimumDiscount)) return undefined;
  const until = [addDays(checked, dealMaxAgeDays), offerEnds ?? '9999-12-31'].sort((a, b) => a.localeCompare(b))[0];
  return until < asOf ? undefined : { product, amount, fullPrice, seller, checked, until };
}

// Every set at least 20% below LEGO's full price in the UK, biggest discount first.
export function ukDeals(products: readonly Product[], asOf: string, minimumPrice = 0): Deal[] {
  return products.flatMap((product) => ukDeal(product, asOf, minimumPrice) ?? [])
    .sort((a, b) => discountPercent(b) - discountPercent(a) ||
      (b.fullPrice - b.amount) - (a.fullPrice - a.amount) || a.product.set.localeCompare(b.product.set));
}

// The biggest UK savings on LEGO's full price, one set per theme. The first deal
// is shown large, so it is the best one whose photo has a clean background.
export function bestDeals(products: readonly Product[], asOf: string, hasCleanPhoto: (product: Product) => boolean): Deal[] {
  const ranked = ukDeals(products, asOf, minimumFullPrice);
  const lead = ranked.find(({ product }) => hasCleanPhoto(product)) ?? ranked[0];
  const deals: Deal[] = [];
  const themes = new Set<string>();
  for (const deal of lead ? [lead, ...ranked] : []) {
    if (themes.has(deal.product.theme)) continue;
    themes.add(deal.product.theme);
    deals.push(deal);
    if (deals.length === dealCount) break;
  }
  return deals;
}
