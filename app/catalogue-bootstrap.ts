import { products, serializeProduct } from './catalogue-data';
import { catalogueThemes, categoryLabel, matchesCategory } from './catalogue-categories';
import { taiwanProducts } from './taiwan-products';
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

const themes = catalogueThemes(products);
const categoryCounts = Object.fromEntries(
  themes.map((t) => [t, products.filter((p) => matchesCategory(p, t)).length]),
);

const popularCategories = ['All themes', ...themes.filter((theme) => theme !== 'All themes')
  .sort((a, b) => categoryCounts[b] - categoryCounts[a] ||
    categoryLabel(a).localeCompare(categoryLabel(b), 'en-GB'))
  .slice(0, 6)];

export function catalogueBootstrap() {
  return {
    products: products.slice(0, 60).map(serializeProduct),
    total: products.length,
    themes,
    categoryCounts,
    popularCategories,
    categoryImages: categoryImages as Record<string, { path: string; name: string; width: number; height: number }>,
    hkVerified: products.filter((p) => p.hkPrice != null || p.offers?.some((o) => o.country === 'HK')).length,
    twVerified: products.filter((p) => p.twPrice != null).length,
    taiwanCount: taiwanProducts.length,
    retiringCount: new Set([
      ...bricksetUpcoming.map(({ product }) => product),
      ...bricksetPast.map(({ product }) => product),
    ].map(({ set }) => set)).size,
    ukPriceCount: products.filter((p) => p.price != null).length,
    novemberProducts: products.filter((p) => p.month === 'November 2026').map(serializeProduct),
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
      sourceUrl: bricksetRetiringData.sourceUrl,
      fetchedAt: bricksetRetiringData.fetchedAt as string | null,
      retiringSoon: serializeBricksetCards(bricksetUpcoming),
      alreadyRetired: serializeBricksetCards(bricksetPast),
    },
  };
}

export type FullCatalogue = ReturnType<typeof fullCatalogue>;
