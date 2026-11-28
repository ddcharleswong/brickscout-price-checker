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

export function marketPriceHistory(observations, marketIds, rates, amountInGbp) {
  const markets = new Map(marketIds.map((marketId) => [marketId, new Map()]));
  for (const point of observations) {
    const days = markets.get(point.marketId);
    const gbp = amountInGbp(point, rates);
    if (!days || !Number.isFinite(gbp)) continue;
    const previous = days.get(point.checkedDate);
    if (!previous || gbp < previous.gbp ||
      (gbp === previous.gbp && previous.marketplace && !point.marketplace)) {
      days.set(point.checkedDate, { ...point, gbp });
    }
  }
  return [...markets].filter(([, days]) => days.size).map(([marketId, days]) => ({
    marketId,
    points: [...days.values()].sort((a, b) => a.time - b.time),
  }));
}
