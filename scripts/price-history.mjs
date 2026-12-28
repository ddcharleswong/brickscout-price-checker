import { hermesSourceType } from '../lib/hermes-prices.mjs';

// Use the last copy of a dated amount. Reinsert it so same-day ordering
// still reflects append order when a repeated amount follows a different one.
export function recordedPriceGroups(series, isSellerPriceUrl) {
  const currencies = new Map();
  for (const { seller, marketId, currency, points } of series) {
    const groups = [new Map(), new Map()];
    for (const point of points) {
      if (!isSellerPriceUrl(point.sellerUrl)) continue;
      const checks = groups[point.marketplace ? 1 : 0];
      const key = JSON.stringify([point.checkedDate, point.amount]);
      checks.delete(key);
      checks.set(key, point);
    }
    for (const [index, checks] of groups.entries()) {
      if (!checks.size) continue;
      if (!currencies.has(currency)) currencies.set(currency, [[], []]);
      currencies.get(currency)[index].push({ seller, marketId, points: [...checks.values()] });
    }
  }
  return currencies;
}

const maxPriceAgeDays = 30;
const byDate = (a, b) => a.localeCompare(b);
const isAsk = ({ point }) => point.sourceType === 'marketplace-ask';
const addDays = (date, days) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

const legoStores = new Map([
  ['UK', 'LEGO UK'],
  ['HK', 'LEGO Certified Store HK (Kidsland)'],
  ['TW', 'LEGO Authorized Store Taiwan (LCSTW)'],
]);

// LEGO's full price in a market, from LEGO's own store there. Some sale checks do
// not record the full price, so the highest recorded one is used, not the latest.
// Returns undefined when the recorded prices could all be sale prices: the daily UK
// file does not mark sales, Kidsland charges 5% less than the full price on most sets
// and the daily Hong Kong file has only that price, and another shop may list a clearly higher full price.
export function legoFullPrice(observations, marketId, currency, asOf) {
  const market = observations.filter((row) => row.marketId === marketId && row.currency === currency && row.checkedDate <= asOf);
  const lego = market.filter(({ seller }) => seller === legoStores.get(marketId));
  const known = ({ listAmount, sourceType }) => listAmount || (marketId !== 'HK' && sourceType !== hermesSourceType);
  if (!lego.some(known)) return undefined;
  const full = Math.max(...lego.map(({ amount, listAmount }) => Math.max(amount, listAmount ?? 0)));
  return market.some(({ listAmount }) => listAmount > full * 1.03) ? undefined : full;
}

// The lowest price a buyer could find in each market, as steps.
// A shop's price holds until its next check, so checking different shops on
// different days does not look like a price change. A last check older than 30 days
// counts only when the market has nothing newer.
// Sold-out prices, ended offers and announced prices are left out, as on the price list.
// LEGO's old official price for a retired set also stops counting after 30 days.
export function marketLowHistory(observations, currencies, asOf, { isSoldOut, isRetired }) {
  return Object.entries(currencies).flatMap(([marketId, currency]) => {
    const shops = new Map();
    for (const point of observations) {
      if (point.marketId !== marketId || point.currency !== currency || point.checkedDate > asOf) continue;
      const key = JSON.stringify([point.seller.trim().toLowerCase(), point.offerEnds ?? null]);
      if (!shops.has(key)) shops.set(key, new Map());
      shops.get(key).set(point.checkedDate, point);
    }
    const spans = [];
    for (const days of shops.values()) {
      const checks = [...days.values()].sort((a, b) => a.checkedDate.localeCompare(b.checkedDate));
      for (const [index, point] of checks.entries()) {
        if (isSoldOut(point) || point.announcedLaunch) continue;
        const next = checks[index + 1]?.checkedDate;
        const standingRrp = point.sourceType === 'official-rrp' && !isRetired;
        const old = addDays(point.checkedDate, maxPriceAgeDays + 1);
        const { offerEnds, endedOn, listAmount } = point;
        const end = [next, endedOn, offerEnds && addDays(offerEnds, 1), !next && (listAmount > point.amount || (isRetired && !endedOn && point.sourceType === 'official-rrp')) && old]
          .filter(Boolean).sort(byDate)[0] ?? addDays(asOf, 1);
        spans.push({ point, start: point.checkedDate, end, fresh: next || standingRrp ? end : old });
      }
    }
    const dates = [...new Set(spans.flatMap(({ start, end, fresh }) => [start, end, fresh]))].filter((date) => date <= asOf).sort(byDate);
    const steps = [];
    let checked;
    for (const date of dates) {
      const previous = steps.at(-1);
      const active = spans.filter(({ start, end }) => start <= date && date < end);
      const fresh = active.filter((span) => date < span.fresh);
      const sameShop = ({ point }) => point.seller === previous?.seller;
      // With nothing newer, keep the shop already shown.
      const candidates = fresh.length ? fresh : active.some(sameShop) ? active.filter(sameShop) : active;
      const lowest = candidates.sort((a, b) => a.point.amount - b.point.amount ||
        Number(sameShop(b)) - Number(sameShop(a)) ||
        Number(isAsk(a)) - Number(isAsk(b)))[0]?.point;
      checked = fresh.length ? undefined : lowest?.checkedDate;
      if (previous && previous.amount === (lowest?.amount ?? null) && previous.seller === lowest?.seller) continue;
      steps.push({ date, amount: lowest?.amount ?? null, seller: lowest?.seller });
    }
    // A set that is only announced has no price to follow yet.
    const announced = steps.at(-1)?.amount === null &&
      [...shops.values()].some((days) => [...days.values()].some(({ announcedLaunch }) => announcedLaunch));
    return steps.length && !announced ? [{ marketId, currency, steps, lastChecked: checked }] : [];
  });
}
