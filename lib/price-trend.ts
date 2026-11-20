import type { PriceRecord } from './price-data';

export function trendChartForSet(
  records: readonly PriceRecord[],
  setNumber: string,
  rates: Readonly<Partial<Record<string, number>>>,
) {
  const points = records
    .filter((row) => row.setNumber === setNumber && row.checkedDate)
    .flatMap((row) => {
      const time = Date.parse(row.checkedDate);
      const rate = rates[row.currency];
      if (
        !Number.isFinite(time) ||
        rate === undefined ||
        !Number.isFinite(rate) ||
        rate <= 0
      )
        return [];

      const amountGbp = row.amount / rate;
      if (!Number.isFinite(amountGbp)) return [];

      return [
        {
          ...row,
          time,
          amountGbp,
          marketplace: row.sourceType === 'marketplace-ask',
          soldOut:
            /^sold out(?: \(store listing\)| on the exact product page)?$/i.test(
              row.availability?.trim() ?? '',
            ),
        },
      ];
    })
    .sort((a, b) => a.time - b.time);
  if (points.length < 2) return null;

  const series = new Map<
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
    const existing = series.get(key);
    if (existing) existing.points.push(point);
    else series.set(key, { seller, marketId, currency, points: [point] });
  }

  return {
    start: points[0],
    end: points[points.length - 1],
    series: [...series.values()],
  };
}
