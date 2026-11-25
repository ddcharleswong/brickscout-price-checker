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

export function recordedStats(points) {
  const first = points[0];
  const current = points.at(-1);
  if (points.length === 1) return { first, current };
  let lowest = first;
  let highest = first;
  let total = 0;
  for (const point of points) {
    if (point.amount < lowest.amount) lowest = point;
    if (point.amount > highest.amount) highest = point;
    total += point.amount;
  }
  return { first, current, lowest, highest, average: total / points.length };
}
