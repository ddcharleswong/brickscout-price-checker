import {
  legoOfficialRetiring, products, retiringProducts, serializeProduct,
} from './catalogue-data';
import { legoRetiring, retirementChecked } from './catalogue-config';
import { catalogueThemes, categoryLabel, matchesCategory } from './catalogue-categories';
import { taiwanProducts } from './taiwan-products';
import categoryImages from '@/data/category-images.json';
import type { Product } from './catalogue-types';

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
    retiringCount: retiringProducts.length,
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
    officialRetiring: legoOfficialRetiring.map((p) => {
      const detail: Product = serializeProduct({
        set: p.set,
        name: p.name,
        theme: p.theme,
        pieces: p.pieces,
        age: '—',
        rrp: p.rrp,
        price: null,
        retailer: 'LEGO UK',
        release: p.release,
        month: 'Retiring soon',
        status: 'Officially retiring soon',
        quality: 'LEGO UK category verified',
        source: p.officialSource,
        checked: retirementChecked,
        image: p.image,
        notes: `Listed in LEGO UK Last Chance to Buy category on ${retirementChecked}. Source category: ${legoRetiring}`,
        color: '#52657c',
      });
      return {
        detail,
        card: { ...detail, officialRrpSource: p.officialSource, officialRrpChecked: retirementChecked, official: false },
      };
    }),
    retiringProducts: retiringProducts.map(serializeProduct),
  };
}

export type FullCatalogue = ReturnType<typeof fullCatalogue>;
