export function isSourceUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return false;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function isSellerPriceUrl(value: unknown): value is string {
  return isSourceUrl(value) && /^https:\/\//i.test(value);
}
