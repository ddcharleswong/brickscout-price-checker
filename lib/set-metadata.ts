import type { Product } from '@/app/catalogue-types';
import { setName } from '@/app/set-path';
import { amountInGbp, sortOffersByPrice } from './cheapest-offer';
import { formatPrice } from './format-price';
import type { PriceRecord } from './price-types';

const month = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
const releaseDate = new RegExp(`^(?:(?:[1-9]|[12]\\d|3[01]) )?(?:${month}) (?:19|20)\\d{2}$`, 'i');

export function recordedFact(value: string) {
  const text = value?.trim();
  return text && !/^(?:—|unverified|not verified)$/i.test(text) ? text : undefined;
}

export function recordedRelease(value: string) {
  return /^(?:19|20)\d{2}$/.test(value) || releaseDate.test(value) ? value : undefined;
}

function shorten(value: string, limit: number) {
  const characters = Array.from(value);
  if (characters.length <= limit) return value;
  const prefix = characters.slice(0, limit - 1).join('');
  const boundary = prefix.lastIndexOf(' ');
  return (boundary > prefix.length * 0.7 ? prefix.slice(0, boundary) : prefix.trimEnd()) + '…';
}

export function setMetadata(
  product: Product,
  prices: readonly PriceRecord[],
  rates: Readonly<Record<string, number | undefined>>,
  historicalPrices: readonly PriceRecord[],
) {
  const name = setName(product);
  const identity = `LEGO ${product.set}${name ? ' ' + name : ''}`;
  const title = shorten(identity, 60 - ' | ZoeBrick'.length);
  if (product.status === 'Unconfirmed') {
    return { title: shorten(`${identity} (Unconfirmed)`, 60 - ' | ZoeBrick'.length),
      description: `Unconfirmed watch entry for ${identity}. Reported ${product.checked}.` };
  }
  const release = recordedRelease(product.release);
  const pieces = product.pieces && `${product.pieces.toLocaleString('en-GB')} pieces`;
  const facts = [product.theme, pieces, release].filter(Boolean).join(' · ');
  const lowest = sortOffersByPrice(historicalPrices.filter((row) => amountInGbp(row, rates) !== undefined), rates)[0];
  const marketNames = { UK: 'UK', HK: 'Hong Kong', TW: 'Taiwan' } as const;
  const observed = [...new Set(prices.map(({ marketId }) => marketId))];
  const markets = Object.entries(marketNames).filter(([id]) => observed.some((market) => market === id))
    .map(([, label]) => label);
  const price = lowest && `${lowest.sourceType === 'official-rrp' ? 'Lowest recorded list price' : 'Lowest recorded price'} ${formatPrice(lowest.amount, lowest.currency)} ${lowest.currency}.`;
  const coverage = markets.length ? `Recorded in ${markets.join(', ')}.` : '';
  const details = [facts && facts + '.', price, coverage].filter(Boolean).join(' ');
  return { title, lowest, description: `${shorten(identity, 158 - Array.from(details).length)}. ${details}`.trim() };
}
