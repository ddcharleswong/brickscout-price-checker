import { formatPrice } from '@/lib/format-price';
import { officialUkPricesForSet } from '@/lib/official-trend-prices';
import { pricesForSet } from '@/lib/price-data';
import { trendChartForSet } from '@/lib/price-trend';
import exchangeRates from '@/data/exchange-rates.json';

const seriesColours = [
  '#0072b2',
  '#d55e00',
  '#007a59',
  '#a54d83',
  '#8c6000',
  '#386d82',
  '#353535',
];

export function PriceHistoryChart({ setNumber }: { setNumber: string }) {
  const trend = trendChartForSet(
    [...pricesForSet(setNumber), ...officialUkPricesForSet(setNumber)],
    setNumber,
    exchangeRates.rates,
  );
  if (!trend)
    return (
      <div className="price-history-empty">
        <p>
          Price trends appear after two dated observations with usable exchange
          rates.
        </p>
      </div>
    );

  const { start, end, series } = trend;
  const span = end.time - start.time;
  const amounts = series.flatMap(({ points }) =>
    points.map(({ amountGbp }) => amountGbp),
  );
  const minimum = Math.min(...amounts);
  const maximum = Math.max(...amounts);
  const x = (time: number) =>
    span ? 42 + ((time - start.time) / span) * 276 : 180;
  const y = (amountGbp: number) =>
    maximum === minimum
      ? 88
      : 150 - ((amountGbp - minimum) / (maximum - minimum)) * 124;

  const lines = series.map(({ seller, marketId, currency, points }, index) => ({
    key: JSON.stringify([seller, marketId, currency]),
    name: `${seller} · ${marketId}`,
    colour: seriesColours[index % seriesColours.length],
    dash: index >= seriesColours.length ? '5 3' : undefined,
    points: points.map((point) => ({
      ...point,
      x: x(point.time),
      y: y(point.amountGbp),
      price: formatPrice(point.amount, currency),
    })),
  }));

  const allPoints = lines.flatMap(({ points }) => points);
  const labels: { x: number; y: number; width: number; price: string }[] = [];
  for (const point of allPoints) {
    // Leave crowded values available in point titles and the observations list.
    const width = point.price.length * 7;
    if (point.x - width / 2 < 0 || point.x + width / 2 > 360) continue;

    const baseline = [point.y - 10, point.y + 19].find(
      (labelY) =>
        labelY <= 157 &&
        !labels.some(
          (other) =>
            Math.abs(labelY - other.y) < 13 &&
            Math.abs(point.x - other.x) < (width + other.width) / 2 + 4,
        ) &&
        !allPoints.some(
          (other) =>
            Math.abs(labelY - 4 - other.y) < 11 &&
            Math.abs(point.x - other.x) < width / 2 + 6,
        ),
    );
    if (baseline !== undefined)
      labels.push({ x: point.x, y: baseline, width, price: point.price });
  }

  const dates = [start];
  for (const point of [...allPoints].sort((a, b) => a.time - b.time)) {
    if (
      x(point.time) - x(dates[dates.length - 1].time) >= 82 &&
      x(end.time) - x(point.time) >= 82
    )
      dates.push(point);
  }
  if (span) dates.push(end);

  return (
    <figure style={{ margin: 0, minWidth: 0 }}>
      <figcaption>
        Relative price. Original currency shown on points.
      </figcaption>
      <svg
        viewBox="0 0 360 184"
        width="100%"
        style={{
          display: 'block',
          height: 'auto',
          fontFamily: 'system-ui, sans-serif',
        }}
        role="img"
        aria-label="Price history by seller and market. Exact observations follow below."
      >
        {[26, 57, 88, 119, 150].map((gridY) => (
          <line
            key={gridY}
            x1="42"
            x2="318"
            y1={gridY}
            y2={gridY}
            stroke="currentColor"
            opacity=".17"
          />
        ))}
        {lines.map(
          ({ key, colour, dash, points }) =>
            points.length > 1 && (
              <polyline
                key={key}
                points={points
                  .map((point) => `${point.x},${point.y}`)
                  .join(' ')}
                fill="none"
                stroke={colour}
                strokeWidth="2"
                strokeDasharray={dash}
              />
            ),
        )}
        {lines.map(({ key, name, colour, points }) => (
          <g key={key}>
            {points.map((point, index) => (
              <g key={index} transform={`translate(${point.x},${point.y})`}>
                <title>
                  {`${name} · ${point.checkedDate} · ${point.price}${point.marketplace ? ' · Marketplace ask' : ''}${point.soldOut ? ' · Sold out' : ''}`}
                </title>
                {point.marketplace ? (
                  <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={colour} />
                ) : (
                  <circle r="4.5" fill={colour} />
                )}
                {point.soldOut && (
                  <path
                    d="M-3 -3 L3 3 M-3 3 L3 -3"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            ))}
          </g>
        ))}
        {labels.map((label, index) => (
          <text
            key={index}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            fontSize="13"
            fill="currentColor"
          >
            {label.price}
          </text>
        ))}
        {dates.map((point) => (
          <text
            key={point.checkedDate}
            x={x(point.time)}
            y="174"
            textAnchor="middle"
            fontSize="12"
            fill="currentColor"
          >
            {point.checkedDate}
          </text>
        ))}
      </svg>
      <ul
        aria-label="Series legend"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px 20px',
          listStyle: 'none',
          margin: '4px 0 12px',
          padding: 0,
          overflowWrap: 'anywhere',
        }}
      >
        {lines.map(({ key, name, colour, dash, points }) => {
          const latest = points[points.length - 1];
          return (
            <li key={key}>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: 16,
                  marginRight: 6,
                  verticalAlign: 'middle',
                  borderTop: `3px ${dash ? 'dashed' : 'solid'} ${colour}`,
                }}
              />
              <strong>{name}</strong>
              <div>
                Latest {latest.price} · {latest.checkedDate}
              </div>
            </li>
          );
        })}
      </ul>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        <span>● Retailer / official</span>
        <span>◆ Marketplace ask</span>
        <span>⊗ Sold out</span>
      </div>
      <details>
        <summary>Observations ({allPoints.length})</summary>
        <ul style={{ overflowWrap: 'anywhere' }}>
          {lines.map(({ key, name, points }) => (
            <li key={key}>
              {name}
              <ul>
                {points.map((point, index) => (
                  <li key={index}>
                    {point.checkedDate} · {point.price}
                    {point.marketplace ? ' · Marketplace ask' : ''}
                    {point.soldOut ? ' · Sold out' : ''}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>
    </figure>
  );
}
