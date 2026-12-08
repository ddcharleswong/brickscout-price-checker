export const entertainerAwinRel = 'sponsored nofollow noopener';

export function isEntertainerAwinUrl(value) {
  if (typeof value !== 'string') return false;
  const prefix = 'https://www.awin1.com/pclick.php?';
  if (!value.startsWith(prefix) || /\s/.test(value)) return false;
  const params = value.slice(prefix.length).split('&').sort();
  return params.length === 3 && params[0] === 'a=3170632' &&
    params[1] === 'm=1736' && /^p=\d+$/.test(params[2]);
}

export function isUnavailableEntertainerOffer(seller, marketId, availability) {
  return seller === 'The Entertainer' && marketId === 'UK' && availability === 'Out of stock';
}
