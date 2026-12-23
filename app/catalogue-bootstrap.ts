import { inSeason, seasonalCollections, seasonalPath, seasonalProducts } from '@/lib/seasonal.mjs';
import { retirementStatus } from '@/lib/retirement-status';
import { displayBuildDate } from '@/lib/display-date';
import { countPriceRanges, deriveShopGroups } from '@/lib/shop-filter';
import { upcomingReleaseGroups } from '@/lib/monthly-releases.mjs';
import type { Product } from './catalogue-types';
import { products, serializeProduct } from './catalogue-data';
import { catalogueThemes, categoryLabel, matchesCategory } from './catalogue-categories';
import categoryImages from '@/data/category-images.json';
import bricksetRetiringData from '@/data/retiring-soon.json';

function matchBricksetDates(dates: { set: string; exitDate: string; ukLastAvailable?: string | null }[]) {
  return dates.flatMap(({ set, exitDate, ukLastAvailable }) => {
    const product = products.find((p) => p.set === set);
    return product ? [{ product, exitDate, ukLastAvailable }] : [];
  });
}

const bricksetUpcoming = matchBricksetDates(bricksetRetiringData.retiringSoon);
const bricksetPast = matchBricksetDates(bricksetRetiringData.alreadyRetired);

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

export function catalogueBootstrap(asOf = process.env.ZOEBRICK_BUILD_DATE || displayBuildDate) {
  const newReleaseMonths = upcomingReleaseGroups(products.filter(({ status }) => status !== 'Unconfirmed'), asOf.slice(0, 7)).map((group) => ({
    ...group, products: group.products.map(serializeProduct),
  }));
  return {
    products: products.slice(0, 60).map(serializeProduct),
    total: products.length,
    themes,
    categoryCounts,
    shopGroups,
    priceRangeCounts,
    popularCategories,
    categoryImages: categoryImages as Record<string, { path: string; name: string; width: number; height: number }>,
    newReleaseMonths,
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
    featuredProducts: ['11390', '10307', '21323', '21375', '67006'].flatMap((set) => {
      const product = products.find((p) => p.set === set);
      return product ? [serializeProduct(product)] : [];
    }),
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
