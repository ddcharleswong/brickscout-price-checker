import type { Product } from '@/app/catalogue-types';
import { cardPriceSortValue, cardShopPrices } from '@/components/product-card';
import { markets } from './price-types';

export function shopIdentity(seller: { marketId: string; seller: string }) {
  const name = seller.seller.trim().replace(/\s+/g, ' ');
  return { id: JSON.stringify([seller.marketId, name.toLowerCase()]), name };
}

export const priceRanges = [
  { label: 'Under £50', min: 0, max: 50 },
  { label: '£50–£149', min: 50, max: 150 },
  { label: '£150–£299', min: 150, max: 300 },
  { label: '£300+', min: 300, max: Infinity },
] as const;

function inPriceRanges(gbp: number | undefined, selected: readonly string[]) {
  if (!selected.length) return true;
  return gbp !== undefined && Number.isFinite(gbp) &&
    priceRanges.some(({ label, min, max }) => selected.includes(label) && gbp >= min && gbp < max);
}

export type ShopFilterOption = { id: string; name: string; count: number };
export type ShopGroup = {
  market: (typeof markets)[number];
  shops: ShopFilterOption[];
};

// With price ranges selected, a shop counts only the sets it sells within them.
export function deriveShopGroups(products: readonly Product[], ranges: readonly string[] = []): ShopGroup[] {
  const entries = new Map<string, { id: string; name: string; marketId: string; sets: Set<string> }>();
  for (const product of products) {
    for (const seller of cardShopPrices(product)) {
      if (!inPriceRanges(seller.gbp, ranges)) continue;
      const { id, name } = shopIdentity(seller);
      const entry = entries.get(id) ?? { id, name, marketId: seller.marketId, sets: new Set<string>() };
      entry.sets.add(product.set);
      entries.set(id, entry);
    }
  }

  return ['UK', 'HK', 'TW'].flatMap((marketId) => {
    const market = markets.find(({ id }) => id === marketId);
    const shops = [...entries.values()]
      .filter((entry) => entry.marketId === marketId)
      .map(({ id, name, sets }) => ({ id, name, count: sets.size }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en-GB'));
    return market && shops.length ? [{ market, shops }] : [];
  });
}

export function facetedShopGroups(
  baseGroups: readonly ShopGroup[],
  products: readonly Product[],
  ranges: readonly string[] = [],
): ShopGroup[] {
  const liveGroups = deriveShopGroups(products, ranges);
  const liveByMarket = new Map(liveGroups.map((group) => [group.market.id, group]));
  const seenMarkets = new Set<string>();
  const merged: ShopGroup[] = [];

  for (const baseGroup of baseGroups) {
    seenMarkets.add(baseGroup.market.id);
    const live = liveByMarket.get(baseGroup.market.id);
    const liveCounts = new Map((live?.shops ?? []).map((shop) => [shop.id, shop]));
    const seenShops = new Set<string>();
    const shops: ShopFilterOption[] = [];

    for (const shop of baseGroup.shops) {
      seenShops.add(shop.id);
      const liveShop = liveCounts.get(shop.id);
      shops.push({ ...shop, count: liveShop?.count ?? 0 });
    }
    for (const liveShop of live?.shops ?? []) {
      if (!seenShops.has(liveShop.id)) shops.push(liveShop);
    }

    shops.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en-GB'));
    merged.push({ market: baseGroup.market, shops });
  }

  for (const liveGroup of liveGroups) {
    if (!seenMarkets.has(liveGroup.market.id)) merged.push(liveGroup);
  }
  return merged;
}

// Selected shops are matched on their own prices. Without a shop, use the cheapest current price.
export function matchesShopFilter(product: Product, selected: readonly string[], ranges: readonly string[] = []) {
  if (!selected.length) return !ranges.length || inPriceRanges(cardPriceSortValue(product), ranges);
  return cardShopPrices(product).some((seller) =>
    selected.includes(shopIdentity(seller).id) && inPriceRanges(seller.gbp, ranges));
}

export function countPriceRanges(products: readonly Product[], shops: readonly string[] = []) {
  return priceRanges.map(({ label }) => ({
    label, count: products.filter((product) => matchesShopFilter(product, shops, [label])).length,
  }));
}
