import verifiedProductLinks from '@/data/verified-product-links.json';
import { hermesRetailerHomepages } from './hermes-prices.mjs';
import { legoUkOfficialPrices } from '../app/lego-uk-official-prices';
import type { PriceRecord } from './price-types';
import { carousellSellerProfile, isSellerPriceUrl } from './source-url';

import { isEntertainerAwinUrl } from './entertainer-awin.mjs';

const retailerHomepages = new Map([
  ...hermesRetailerHomepages,
  ['Amazon UK', 'https://www.amazon.co.uk/'],
  ['BidBuy4U', 'https://www.bidbuy4u.com.tw/'],
  ['Brick Empire (Carousell)', 'https://www.carousell.com.hk/'],
  ['BrickDeal', 'https://www.carousell.com.hk/'],
  ['BrickDeal (Carousell)', 'https://www.carousell.com.hk/'],
  // Coupang Taiwan prices as listed by Yellow Brick DB, which links on to each Coupang product.
  ['Coupang Taiwan (Yellow Brick DB)', 'https://www.yellowbrickdb.com/'],
  ['HobbyDigi', 'https://www.hobbydigi.com/'],
  ['Joybuy UK', 'https://www.joybuy.co.uk/'],
  ['LEGO Authorized Store Taiwan (LCSTW)', 'https://www.lcstw.com.tw/'],
  ['LEGO Certified Store HK (Kidsland)', 'https://lego.kidslandgroup.com/'],
  ['toysdotcom (Carousell)', 'https://www.carousell.com.hk/'],
]);

const domain = (url: string) => new URL(url).hostname.replace(/^www\./, '');
const retailerDomains = new Map([...retailerHomepages].map(([seller, url]) => [seller, domain(url)]));

export function isRetailerPriceUrl(seller: string, url: unknown): url is string {
  return isSellerPriceUrl(url) && (retailerDomains.get(seller) === domain(url) ||
    (seller === 'The Entertainer' && isEntertainerAwinUrl(url)));
}

// The user's dated asking prices and seller URLs are evidence; do not overwrite
// them in data/prices.json. This separate, auditable product-link map is only
// used for matching current offers that otherwise lead to a general shop page.
type VerifiedLinks = Record<string, {
  marketId: string;
  currency: string;
  checkedDate: string;
  links: Record<string, { amount: number; url: string; sourceUrl: string; title: string }>;
}>;
const discovered = verifiedProductLinks as VerifiedLinks;

function linkKind(seller: string, url: string) {
  const { pathname } = new URL(url);
  if (carousellSellerProfile(seller)) return /^\/p\/[^/]/.test(pathname) ? 'product' : 'seller';
  if (seller === 'Argos') return /^\/product\/\d+\/?$/.test(pathname) ? 'product' : 'catalogue';
  if (seller === 'Smyths Toys') return /\/p\/[^/]+\/?$/.test(pathname) ? 'product' : 'catalogue';
  if (/\/catalogsearch\/|\/search(?:\/|$)/i.test(pathname)) return 'search';
  return /^(?:\/|\/en-gb\/?|\/zh_hant_hk\/lego\/?|\/products\/?)$|\/(?:categories?|browse|list|brands?|by-brand)\//i.test(pathname)
    ? 'catalogue' : 'product';
}

export function retailerLinkGuide(seller: string, url: unknown, setNumber: string) {
  if (!isRetailerPriceUrl(seller, url) || !/^\d{4,7}$/.test(setNumber)) return undefined;
  switch (linkKind(seller, url)) {
    case 'seller': return `Seller profile · Search for LEGO ${setNumber}`;
    case 'catalogue': return `Shop catalogue · Search for LEGO ${setNumber}`;
    case 'search': return `Shop search · Check LEGO ${setNumber}`;
  }
  return undefined;
}

type RetailerLinkRecord = Pick<PriceRecord, 'setNumber' | 'seller' | 'sellerUrl' | 'source'> &
  Partial<Pick<PriceRecord, 'amount' | 'marketId' | 'currency' | 'checkedDate' | 'endedOn'>>;

function verifiedProductUrl(record: RetailerLinkRecord, destination: string) {
  // Direct links already recorded by the daily source win over a discovered link.
  if (linkKind(record.seller, destination) === 'product' || record.endedOn) return undefined;
  const batch = discovered[record.seller];
  const link = batch?.links[record.setNumber];
  if (!link || batch.marketId !== record.marketId || batch.currency !== record.currency ||
      link.amount !== record.amount || !record.checkedDate ||
      !isRetailerPriceUrl(record.seller, link.url) || linkKind(record.seller, link.url) !== 'product') return undefined;
  // A same-price check within 30 days of discovery can reuse this verified
  // product identity. Don't relabel historical checks or carry stale guesses.
  const age = (Date.parse(record.checkedDate) - Date.parse(batch.checkedDate)) / 86_400_000;
  return age >= 0 && age <= 30 ? link.url : undefined;
}

export function retailerPriceUrl(record: RetailerLinkRecord) {
  const { setNumber, seller, sellerUrl, source } = record;
  const homepage = retailerHomepages.get(seller);
  if (!homepage) throw new Error(`Unknown price retailer: ${seller}`);
  const destination = [sellerUrl, source].find((url) => isRetailerPriceUrl(seller, url)) ??
    (seller === 'LEGO UK' ? legoUkOfficialPrices[setNumber]?.url : carousellSellerProfile(seller)) ??
    homepage;
  return verifiedProductUrl(record, destination) ?? destination;
}

// Resolve retailer destinations for the UI while keeping the evidence source on the record.
export function retailerPriceRows(records: PriceRecord[]): PriceRecord[] {
  return records.map((record) => {
    const sellerUrl = retailerPriceUrl(record);
    return sellerUrl === record.sellerUrl ? record : { ...record, sellerUrl };
  });
}
