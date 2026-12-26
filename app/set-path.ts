import { categorySlug } from './catalogue-categories';
import type { Product } from './catalogue-types';

type SetIdentity = Pick<Product, 'set' | 'name' | 'theme'>;
const reserved = new Map(
  ['category', 'categories', 'privacy', 'about', 'contact', 'affiliate-disclosure', 'changelog', 'set']
    .map((path) => [categorySlug(path), path]),
);

export function setName({ name, set }: Pick<Product, 'name' | 'set'>) {
  const prefix = new RegExp(
    `^\\s*(?:lego[®™]?\\s*)?(?:set\\s*)?#?${set}(?![a-z0-9])(?:\\s|[:.–—-])*`, 'i',
  );
  return name.replace(prefix, '').trim();
}

export function setRoute(product: SetIdentity) {
  const category = categorySlug(product.theme);
  // Category slugs are alphanumeric, leaving this hyphenated prefix available.
  const reservedPath = reserved.get(category);
  const segment = reservedPath ? `lego-${reservedPath}` : category;
  const name = setName(product).normalize('NFKD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { path: `/${segment}/${product.set}${name ? '-' + name : ''}/`, category, name };
}

export function setPath(product: SetIdentity) {
  return setRoute(product).path;
}
