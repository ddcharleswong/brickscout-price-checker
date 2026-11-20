import type { PriceRecord } from './price-data';

const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

function observationDate(value: string) {
  let iso = value;
  const humanDate = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/.exec(value);
  if (humanDate) {
    const [, day, monthName, year] = humanDate;
    const month =
      months.findIndex(
        (name) => name === monthName || name.slice(0, 3) === monthName,
      ) + 1;
    if (!month) return '';
    iso = `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const time = Date.parse(iso);
  return Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === iso
    ? iso
    : '';
}

function httpsUrl(value: string) {
  return /^https:\/\//i.test(value) && URL.canParse(value);
}

export function trendChartForSet(
  records: readonly PriceRecord[],
  setNumber: string,
  rates: Readonly<Partial<Record<string, number>>>,
) {
  const officialKeys = new Set<string>();
  const points = records
    .filter((row) => row.setNumber === setNumber && row.checkedDate)
    .flatMap((row) => {
      const official =
        row.sourceType === 'official-rrp' ||
        row.sourceType === 'official-store' ||
        (row.marketId === 'UK' && row.seller === 'LEGO UK');
      const checkedDate = observationDate(row.checkedDate);
      if (!checkedDate) return [];
      const time = Date.parse(checkedDate);
      const availability = row.availability?.trim() ?? '';

      const sellerUrl =
        official && !httpsUrl(row.sellerUrl) ? row.source : row.sellerUrl;
      if (official) {
        if (!httpsUrl(sellerUrl)) return [];
        const key = JSON.stringify([
          row.seller,
          row.marketId,
          row.currency,
          checkedDate,
          row.amount,
        ]);
        if (officialKeys.has(key)) return [];
        officialKeys.add(key);
      }

      return [
        {
          ...row,
          sellerUrl,
          checkedDate,
          time,
          marketplace: row.sourceType === 'marketplace-ask',
          soldOut:
            /^sold out(?: \(store listing\)| on the exact product page)?$/i.test(
              availability,
            ),
          comingSoon: /\bcoming soon\b/i.test(availability),
        },
      ];
    })
    .sort((a, b) => a.time - b.time);
  if (!points.length) return null;

  const series = new Map<
    string,
    {
      key: string;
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
    else series.set(key, { key, seller, marketId, currency, points: [point] });
  }

  const sellerSeries = [...series.values()];
  const latest = sellerSeries
    .map(({ key, points }) => {
      const point = points[points.length - 1];
      const rate = rates[point.currency];
      const converted =
        rate !== undefined && Number.isFinite(rate) && rate > 0
          ? point.amount / rate
          : NaN;

      return {
        key,
        ...point,
        amountGbp: Number.isFinite(converted) ? converted : undefined,
      };
    })
    .sort((a, b) => {
      if (a.amountGbp === undefined) return b.amountGbp === undefined ? 0 : 1;
      if (b.amountGbp === undefined) return -1;
      return a.amountGbp - b.amountGbp;
    });
  const maxAmountGbp = latest.reduce(
    (max, { amountGbp }) => Math.max(max, amountGbp ?? 0),
    0,
  );
  const comparison = latest.map((point) => ({
    ...point,
    barRatio:
      point.amountGbp === undefined
        ? undefined
        : maxAmountGbp > 0
          ? point.amountGbp / maxAmountGbp
          : 0,
  }));
  const sparklines = sellerSeries.filter(
    ({ points }) => points[0].time !== points[points.length - 1].time,
  );

  return { comparison, maxAmountGbp, sparklines, series: sellerSeries, points };
}
