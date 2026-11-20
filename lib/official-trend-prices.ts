import {
  legoUkOfficialPrices,
  legoUkPriceChecked,
} from '../app/lego-uk-official-prices';
import {
  legoUkNewStoreChecked,
  legoUkNewStoreListings,
} from '../app/lego-uk-new-store-snapshot';
import type { PriceRecord } from './price-data';

export function officialUkPricesForSet(setNumber: string): PriceRecord[] {
  const officialPrice = legoUkOfficialPrices[setNumber];
  const listing = legoUkNewStoreListings[setNumber];
  const records: PriceRecord[] = [];

  function add(
    amount: number,
    url: string,
    checkedDate: string,
    availability?: string,
  ) {
    records.push({
      setNumber,
      seller: 'LEGO UK',
      marketId: 'UK',
      currency: 'GBP',
      amount,
      sellerUrl: url,
      checkedDate,
      availability,
      source: url,
      sourceType: 'official-rrp',
    });
  }

  if (listing)
    add(
      listing.price,
      listing.url,
      legoUkNewStoreChecked,
      listing.availability,
    );
  if (officialPrice)
    add(officialPrice.rrp, officialPrice.url, legoUkPriceChecked);

  return records;
}
