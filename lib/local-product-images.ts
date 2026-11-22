import localJpgs from '@/data/product-image-jpg-conversions.json';

export function localWebp(path: string) {
  return (localJpgs as Readonly<Record<string, string | undefined>>)[path];
}
