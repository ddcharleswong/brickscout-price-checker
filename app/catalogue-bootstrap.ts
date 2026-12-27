import { inSeason, seasonalCollections, seasonalPath, seasonalProducts } from '@/lib/seasonal.mjs';
import { retirementLists, retirementStatus } from '@/lib/retirement-status';
import { currentPriceRows, displayBuildDate, isCurrentOffer } from '@/lib/display-date';
import { countPriceRanges, deriveShopGroups } from '@/lib/shop-filter';
import { shopBestBuys } from '@/lib/shop-best-buys';
import { productFullPrice, productPrices } from '@/lib/catalogue-price-observations';
import { markets, type PriceRecord } from '@/lib/price-types';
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

// UK shops a visitor can walk into, with how many sets each one sells for the lowest UK price and its biggest discount.
function bestBuyShops(asOf: string) {
  return shopGroups.filter(({ market }) => market.id === 'UK').flatMap(({ shops }) => shops)
    .filter(({ name }) => name !== 'Amazon UK')
    .flatMap(({ id, name }) => {
      const buys = shopBestBuys(serializedProducts, id, asOf);
      return buys.length ? [{ id, name, count: buys.length, discount: buys[0].discount }] : [];
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en-GB'));
}

const themes = catalogueThemes(products);
const serializedProducts = products.map(serializeProduct);
// The listing is a build-date snapshot: retain current rows (and at most one
// ended UK row needed by the offer-card reference rule), not the raw history.
function listingPriceRow({ note: _note, ...row }: PriceRecord): PriceRecord {
  const source = !row.sellerUrl || row.source.startsWith('Smyths Toys UK in-store shelf label')
    ? row.source : '';
  return { ...row, source };
}
export function listingProduct(product: Product, asOf = displayBuildDate): Product {
  const recorded = productPrices(product, asOf);
  const prices = currentPriceRows(recorded, asOf);
  const expiredUk = recorded.find((row) => row.marketId === 'UK' && row.checkedDate <= asOf &&
    !isCurrentOffer(row, asOf));
  const fullPrices: NonNullable<Product['priceSnapshot']>['fullPrices'] = {};
  for (const { id, currency } of markets) {
    const fullPrice = productFullPrice(product, id, currency, asOf);
    if (fullPrice !== undefined) fullPrices[id as 'UK' | 'HK' | 'TW'] = fullPrice;
  }
  const { set, name, theme, pieces, age, rrp, price, retailer, release, month, status,
    quality, source, official, discount, checked, color, image } = product;
  return { set, name, theme, pieces, age, rrp, price, retailer, release, month, status,
    quality, source: status === 'Unconfirmed' ? source : '', official, discount, checked, color, image,
    priceSnapshot: { asOf, prices: [...prices, ...(expiredUk ? [expiredUk] : [])].map(listingPriceRow), fullPrices } };
}

const listingByProduct = new WeakMap<Product, Product>();
function indexedProduct(product: Product, asOf = displayBuildDate) {
  let compact = listingByProduct.get(product);
  if (!compact || compact.priceSnapshot?.asOf !== asOf) {
    compact = listingProduct(product, asOf);
    listingByProduct.set(product, compact);
  }
  return compact;
}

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
  const allReleases = homepageReleases(asOf);
  return {
    products: serializedProducts.slice(0, 24).map((product) => indexedProduct(product, asOf)),
    total: products.length,
    themes,
    categoryCounts,
    shopGroups,
    priceRangeCounts,
    popularCategories,
    categoryImages: categoryImages as Record<string, { path: string; name: string; width: number; height: number }>,
    asOf,
    releases: allReleases.slice(0, 12).map((product) => indexedProduct(product, asOf)),
    releaseCount: allReleases.length,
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
        products: featured.map((product) => indexedProduct(serializedProducts.find(({ set }) => set === product.set)!, asOf)),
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

export function catalogueIndex(asOf = process.env.ZOEBRICK_BUILD_DATE || displayBuildDate) {
  return { products: serializedProducts.map((product) => indexedProduct(product, asOf)) };
}

export type CatalogueIndex = ReturnType<typeof catalogueIndex>;

export function retirementIndex() {
  const indexCards = (matches: typeof bricksetUpcoming) => matches.map(({ product, exitDate, ukLastAvailable }) => ({
    set: product.set,
    exitDate,
    noLongerSoldByLegoUk: Boolean(ukLastAvailable && bricksetRetiringData.fetchedAt &&
      ukLastAvailable < bricksetRetiringData.fetchedAt),
  }));
  return {
    uniqueSetCount: new Set([...bricksetUpcoming, ...bricksetPast].map(({ product }) => product.set)).size,
    sourceUrl: bricksetRetiringData.sourceUrl,
    fetchedAt: bricksetRetiringData.fetchedAt as string | null,
    retiringSoon: indexCards(bricksetUpcoming),
    alreadyRetired: indexCards(bricksetPast),
  };
}

export type RetirementIndex = ReturnType<typeof retirementIndex>;
