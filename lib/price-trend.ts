import { hermesSourceType } from './hermes-prices.mjs';
import { isUnavailableEntertainerOffer } from './entertainer-awin.mjs';
import type { PriceRecord } from './price-data';

import { verifiedObservationDate } from './observation-date.mjs';

function httpsUrl(value?: string) {
  return !!value && /^https:\/\//i.test(value) && URL.canParse(value);
}

export function trendChartForSet(
  records: readonly PriceRecord[],
  setNumber: string,
  rates: Readonly<Partial<Record<string, number>>>,
) {
  const officialChecks = new Map<string, {
    availability?: string;
    soldOut: boolean;
    comingSoon: boolean;
  }>();
  const points = records
    .filter((row) => row.setNumber === setNumber &&
      !isUnavailableEntertainerOffer(row.seller, row.marketId, row.availability))
    // Keep the latest copy of an official check while preserving append order.
    .reverse()
    .flatMap((row) => {
      const official =
        row.sourceType === 'official-rrp' ||
        row.sourceType === 'official-store' ||
        (row.marketId === 'UK' && row.seller === 'LEGO UK' && row.sourceType !== hermesSourceType);
      const checkedDate = verifiedObservationDate(row);
      if (!checkedDate) return [];
      const time = Date.parse(checkedDate);
      const availability = row.availability?.trim() ?? '';

      const sellerUrl =
        (official || row.offerEnds) && !httpsUrl(row.sellerUrl) ? row.source : row.sellerUrl;
      if (official && !httpsUrl(sellerUrl)) return [];
      const point = {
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
      };
      if (official) {
        const key = JSON.stringify([
          row.seller,
          row.marketId,
          row.currency,
          checkedDate,
          row.amount,
        ]);
        const existing = officialChecks.get(key);
        if (existing) {
          // A duplicate from the store snapshot may carry the availability.
          if (!existing.availability?.trim() && availability) {
            existing.availability = row.availability;
            existing.soldOut = point.soldOut;
            existing.comingSoon = point.comingSoon;
          }
          return [];
        }
        officialChecks.set(key, point);
      }
      return [point];
    })
    .reverse()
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
