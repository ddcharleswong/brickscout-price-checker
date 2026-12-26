import { inSeason, seasonalCollections, seasonalPath, seasonalProducts } from '@/lib/seasonal.mjs';
import { retirementLists, retirementStatus } from '@/lib/retirement-status';
import { displayBuildDate } from '@/lib/display-date';
import { countPriceRanges, deriveShopGroups } from '@/lib/shop-filter';
import { shopBestBuys } from '@/lib/shop-best-buys';
import { productPrices } from '@/lib/catalogue-price-observations';
import { newReleases } from '@/lib/monthly-releases.mjs';
import type { Product } from './catalogue-types';
import { products, serializeProduct } from './catalogue-data';
import { catalogueThemes, categoryLabel, matchesCategory } from './catalogue-categories';
import { bestDeals } from '@/lib/best-deals';
import cleanPhotos from '@/data/clean-photos.json';
import categoryImages from '@/data/category-images.json';
import bricksetRetiringData from '@/data/retiring-soon.json';

function matchBricksetDates(dates: { set: string; exitDate: string; ukLastAvailable?: string | null }[]) {
  return dates.flatMap(({ set, exitDate, ukLastAvailable }) => {
    const product = products.find((p) => p.set === set);
    return product ? [{ product, exitDate, ukLastAvailable }] : [];
  });
}

const bricksetUpcoming = matchBricksetDates(retirementLists.retiringSoon);
const bricksetPast = matchBricksetDates(retirementLists.alreadyRetired);

function serializeBricksetCards(matches: typeof bricksetUpcoming) {
  return matches.map(({ product, exitDate, ukLastAvailable }) => ({
    product: serializeProduct(product),
    exitDate,
    noLongerSoldByLegoUk: Boolean(ukLastAvailable && bricksetRetiringData.fetchedAt &&
      ukLastAvailable < bricksetRetiringData.fetchedAt),
  }));
}

export function isSeasonallyRetired(product: { set: string; status?: string }) {
  return product.status === 'Retired' || retirementStatus(product.set) === 'Retired';
}

export function collectionProducts(
  catalogue: Product[], collection: (typeof seasonalCollections)[number],
): Product[] {
  return seasonalProducts(catalogue, collection, (product: Product) => matchesCategory(product, 'Seasonal'), isSeasonallyRetired);
}

const cleanPhotoPaths = new Set(cleanPhotos);

// The card needs only the photo and names, so leave the price records out of the page.
function homepageDeals(asOf: string) {
  return bestDeals(serializedProducts, asOf, (product) => cleanPhotoPaths.has(product.image ?? ''))
    .map(({ product: { set, name, theme, color, image: photo }, ...deal }) => (
      { ...deal, product: { set, name, theme, color, image: photo } }));
}

// UK shops a visitor can walk into, with how many sets each one sells for the lowest UK price,
// its biggest discount and a photo of the best one that has a clean photo.
function bestBuyShops(asOf: string) {
  return shopGroups.filter(({ market }) => market.id === 'UK').flatMap(({ shops }) => shops)
    .filter(({ name }) => name !== 'Amazon UK')
    .flatMap(({ id, name }) => {
      const buys = shopBestBuys(serializedProducts, id, asOf);
      if (!buys.length) return [];
      const { product } = buys.find((buy) => cleanPhotoPaths.has(buy.product.image ?? '')) ?? buys[0];
      return [{ id, name, count: buys.length, discount: buys[0].discount, image: product.image }];
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en-GB'));
}

const themes = catalogueThemes(products);
const serializedProducts = products.map(serializeProduct);
const shopGroups = deriveShopGroups(serializedProducts);
const priceRangeCounts = countPriceRanges(serializedProducts);
const categoryCounts = Object.fromEntries(
  themes.map((t) => [t, products.filter((p) => matchesCategory(p, t)).length]),
);

const popularCategories = ['All themes', ...themes.filter((theme) => theme !== 'All themes')
  .sort((a, b) => categoryCounts[b] - categoryCounts[a] ||
    categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB'))
  .slice(0, 6)];

// The homepage and /new-releases/ share this list.
export function homepageReleases(asOf: string) {
  // Sets with a price come first among those that share a release date.
  const hasPrice = (product: Product) => Number(productPrices(product, asOf).length > 0);
  return newReleases(serializedProducts.filter(({ status }) => status !== 'Unconfirmed')
    .sort((a, b) => hasPrice(b) - hasPrice(a) || a.set.localeCompare(b.set, 'en-GB', { numeric: true })), asOf);
}

export function catalogueBootstrap(asOf = process.env.ZOEBRICK_BUILD_DATE || displayBuildDate) {
  return {
    products: products.slice(0, 60).map(serializeProduct),
    total: products.length,
    themes,
    categoryCounts,
    shopGroups,
    priceRangeCounts,
    popularCategories,
    categoryImages: categoryImages as Record<string, { path: string; name: string; width: number; height: number }>,
    asOf,
    releases: homepageReleases(asOf),
    seasonal: seasonalCollections.flatMap((collection) => {
      if (!collection.enabled || !collection.homepage || !collection.window) return [];
      const matched = collectionProducts(products, collection);
      if (!matched.length) return [];
      const bySet = new Map(matched.map((product) => [product.set, product]));
      const featured = [...new Set([...collection.homepage.featured, ...bySet.keys()])]
        .flatMap((set) => {
          const product = bySet.get(set);
          return product ? [product] : [];
        }).slice(0, 6);
      return [{
        id: collection.id, title: collection.title, window: collection.window,
        path: seasonalPath(collection), active: inSeason(collection.window, asOf),
        accents: collection.accents, copy: collection.homepage, count: matched.length,
        products: featured.map(serializeProduct),
      }];
    }),
    deals: homepageDeals(asOf),
    bestBuyShops: bestBuyShops(asOf),
  };
}

export type CatalogueBootstrap = ReturnType<typeof catalogueBootstrap>;

export function fullCatalogue() {
  return {
    products: products.map(serializeProduct),
    bricksetRetiring: {
      uniqueSetCount: new Set(
        [...bricksetUpcoming, ...bricksetPast].map(({ product }) => product.set),
      ).size,
      sourceUrl: bricksetRetiringData.sourceUrl,
      fetchedAt: bricksetRetiringData.fetchedAt as string | null,
      retiringSoon: serializeBricksetCards(bricksetUpcoming),
      alreadyRetired: serializeBricksetCards(bricksetPast),
    },
  };
}

export type FullCatalogue = ReturnType<typeof fullCatalogue>;
