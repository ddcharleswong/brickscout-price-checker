import type { Product } from '@/app/catalogue-types';
import { cardShopSellers } from '@/components/product-card';
import { markets } from './price-types';

function shopIdentity(seller: { marketId: string; seller: string }) {
  const name = seller.seller.trim().replace(/\s+/g, ' ');
  return { id: JSON.stringify([seller.marketId, name.toLowerCase()]), name };
}

export function deriveShopGroups(products: readonly Product[]) {
  const entries = new Map<string, { id: string; name: string; marketId: string; sets: Set<string> }>();
  for (const product of products) {
    for (const seller of cardShopSellers(product)) {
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

export function matchesShopFilter(product: Product, selected: readonly string[]) {
  return !selected.length || cardShopSellers(product).some((seller) => selected.includes(shopIdentity(seller).id));
}
