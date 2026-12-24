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

export function retailerPriceUrl({ setNumber, seller, sellerUrl, source }: {
  setNumber: string;
  seller: string;
  sellerUrl?: string;
  source: string;
}) {
  const homepage = retailerHomepages.get(seller);
  if (!homepage) throw new Error(`Unknown price retailer: ${seller}`);
  return [sellerUrl, source].find((url) => isRetailerPriceUrl(seller, url)) ??
    (seller === 'LEGO UK' ? legoUkOfficialPrices[setNumber]?.url : carousellSellerProfile(seller)) ??
    homepage;
}

// Resolve retailer destinations for the UI while keeping the evidence source on the record.
export function retailerPriceRows(records: PriceRecord[]): PriceRecord[] {
  return records.map((record) => {
    const sellerUrl = retailerPriceUrl(record);
    return sellerUrl === record.sellerUrl ? record : { ...record, sellerUrl };
  });
}
