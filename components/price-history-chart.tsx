import { formatPrice } from '@/lib/format-price';
import { pricesForSet } from '@/lib/price-data';
import { trendChartForSet } from '@/lib/price-trend';

export function PriceHistoryChart({ setNumber }: { setNumber: string }) {
  const trend = trendChartForSet(pricesForSet(setNumber), setNumber);
  if (!trend)
    return (
      <div className="price-history-empty">
        <p>Price trends appear after two dated observations.</p>
      </div>
    );

  const { start, end, series } = trend;
  const span = end.time - start.time;
  const ink = '#19766b';
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        <span>● Retailer / official</span>
        <span>◆ Marketplace ask</span>
        <span>⊗ Sold out</span>
      </div>
      {series.map(({ seller, marketId, currency, points }) => {
        const amounts = points.map((point) => point.amount);
        const minimum = Math.min(...amounts);
        const maximum = Math.max(...amounts);
        const x = (time: number) =>
          span ? 42 + ((time - start.time) / span) * 236 : 160;
        const dates = [start];
        for (const point of points) {
          const position = x(point.time);
          if (
            position - x(dates[dates.length - 1].time) >= 78 &&
            x(end.time) - position >= 78
          )
            dates.push(point);
        }
        if (span) dates.push(end);
        const y = (amount: number) =>
          maximum === minimum
            ? 49
            : 76 - ((amount - minimum) / (maximum - minimum)) * 54;
        const price = (amount: number) => formatPrice(amount, currency);
        return (
          <figure
            key={JSON.stringify([seller, marketId, currency])}
            style={{ margin: '16px 0' }}
          >
            <figcaption style={{ overflowWrap: 'anywhere' }}>
              {seller} · {marketId} · {currency}
            </figcaption>
            <svg
              viewBox="0 0 320 116"
              width="100%"
              style={{ display: 'block', maxWidth: 560 }}
              role="img"
              aria-label={`Price trend for ${seller} in ${currency}. Exact values follow below.`}
            >
              {[...new Set([minimum, maximum])].map((amount) => (
                <g key={amount}>
                  <line
                    x1="0"
                    x2="320"
                    y1={y(amount)}
                    y2={y(amount)}
                    stroke="currentColor"
                    opacity=".17"
                  />
                  <text
                    x="2"
                    y={y(amount) - 7}
                    fontSize="12"
                    fill="currentColor"
                  >
                    {price(amount)}
                  </text>
                </g>
              ))}
              {points.length > 1 && (
                <polyline
                  points={points
                    .map((point) => `${x(point.time)},${y(point.amount)}`)
                    .join(' ')}
                  fill="none"
                  stroke={ink}
                  strokeWidth="2"
                />
              )}
              {points.map((point, index) => (
                <g
                  key={index}
                  transform={`translate(${x(point.time)},${y(point.amount)})`}
                >
                  <title>
                    {`${point.checkedDate} · ${price(point.amount)}${point.soldOut ? ' · Sold out' : ''}`}
                  </title>
                  {point.marketplace ? (
                    <path d="M0 -4 L4 0 L0 4 L-4 0 Z" fill={ink} />
                  ) : (
                    <circle r="4" fill={ink} />
                  )}
                  {point.soldOut && (
                    <path
                      d="M-5 -5 L5 5 M-5 5 L5 -5"
                      stroke="#b42318"
                      strokeWidth="2.5"
                    />
                  )}
                </g>
              ))}
              {dates.map((point) => (
                <text
                  key={point.checkedDate}
                  x={x(point.time)}
                  y="105"
                  textAnchor="middle"
                  fontSize="12"
                  fill="currentColor"
                >
                  {point.checkedDate}
                </text>
              ))}
            </svg>
            <details>
              <summary>Observations ({points.length})</summary>
              <ul>
                {points.map((point, index) => (
                  <li key={index}>
                    {point.checkedDate} · {price(point.amount)}
                    {point.marketplace ? ' · Marketplace ask' : ''}
                    {point.soldOut ? ' · Sold out' : ''}
                  </li>
                ))}
              </ul>
            </details>
          </figure>
        );
      })}
    </div>
  );
}
