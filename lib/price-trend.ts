import type { PriceRecord } from './price-data';

export function trendChartForSet(
  records: readonly PriceRecord[],
  setNumber: string,
) {
  const dated = records
    .filter((row) => row.setNumber === setNumber && row.checkedDate)
    .sort((a, b) => a.checkedDate.localeCompare(b.checkedDate));
  if (dated.length < 2) return null;

  const points = dated.map((row) => ({
    ...row,
    time: Date.parse(row.checkedDate),
    marketplace: row.sourceType === 'marketplace-ask',
    soldOut:
      /^sold out(?: \(store listing\)| on the exact product page)?$/i.test(
        row.availability?.trim() ?? '',
      ),
  }));
  const panels = new Map<
    string,
    {
      seller: string;
      marketId: string;
      currency: string;
      points: typeof points;
    }
  >();
  for (const point of points) {
    const { seller, marketId, currency } = point;
    const key = JSON.stringify([seller, marketId, currency]);
    const panel = panels.get(key);
    if (panel) panel.points.push(point);
    else panels.set(key, { seller, marketId, currency, points: [point] });
  }

  return {
    start: points[0],
    end: points[points.length - 1],
    series: [...panels.values()],
  };
}
