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

export function carousellSellerProfile(seller: string) {
  if (seller === 'Brick Empire (Carousell)') return 'https://www.carousell.com.hk/u/brick-empire/';
  if (seller === 'toysdotcom (Carousell)') return 'https://www.carousell.com.hk/u/toysdotcom/';
  if (seller === 'BrickDeal (Carousell)') return 'https://www.carousell.com.hk/u/brickdeal_ins145_ins146/';
}

export function carousellSellerPriceUrl(seller: string, ...destinations: unknown[]) {
  const profile = carousellSellerProfile(seller);
  if (!profile) return undefined;
  return destinations.find((value): value is string => {
    if (!isSellerPriceUrl(value)) return false;
    const { hostname, pathname } = new URL(value);
    return /^(?:www\.)?carousell\.com(?:\.hk)?$/i.test(hostname) && /^\/p\/[^/]/.test(pathname);
  }) ?? profile;
}
