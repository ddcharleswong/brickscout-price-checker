import { formatPrice } from '@/lib/format-price';
import { announcedRrpLabel, type PriceRecord } from '@/lib/price-types';
import { trendChartForSet } from '@/lib/price-trend';
import { isSellerPriceUrl } from '@/lib/source-url';
import exchangeRates from '@/data/exchange-rates.json';

type Trend = NonNullable<ReturnType<typeof trendChartForSet>>;
type Observation = Trend['points'][number];

const ink = '#1759a3';
const headingStyle = { margin: '0 0 8px', fontSize: 18 };
const metadataStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '4px 8px',
} as const;

function ObservationBadges({ point }: { point: Observation }) {
  const labels = [
    point.announcedLaunch && announcedRrpLabel,
    point.announcedLaunch && `Launch ${point.announcedLaunch}`,
    point.marketplace && 'Marketplace ask',
    point.soldOut && 'Sold out',
    point.comingSoon && 'Coming soon',
    point.availability === 'Member price' && point.availability,
  ];

  return labels.map((label) =>
    label ? (
      <span
        key={label}
        style={{
          background: '#edf2f8',
          color: '#344760',
          padding: '2px 7px',
          borderRadius: 'var(--radius-inset)',
          fontSize: 'var(--text-small)',
        }}
      >
        {label}
      </span>
    ) : null,
  );
}

function ObservationPrice({ point }: { point: Observation }) {
  const amount = formatPrice(point.amount, point.currency);
  return point.availability === 'Member price' && isSellerPriceUrl(point.sellerUrl)
    ? <a href={point.sellerUrl} target="_blank" rel="noreferrer">{amount}</a>
    : <>{amount}</>;
}

function Sparkline({ series }: { series: Trend['sparklines'][number] }) {
  const { seller, marketId, currency, points } = series;
  const first = points[0];
  const last = points[points.length - 1];
  const span = last.time - first.time;
  const amounts = points.map(({ amount }) => amount);
  const minimum = Math.min(...amounts);
  const range = Math.max(...amounts) - minimum;
  const coordinates = points.map(({ time, amount }) => ({
    x: 5 + ((time - first.time) / span) * 230,
    y: range ? 31 - ((amount - minimum) / range) * 26 : 18,
  }));

  return (
    <li>
      <strong>
        {seller} · {marketId}
      </strong>
      <svg
        viewBox="0 0 240 36"
        width="240"
        style={{
          display: 'block',
          maxWidth: '100%',
          height: 'auto',
          color: ink,
        }}
        role="img"
        aria-label={`Price history for ${seller} · ${marketId} in ${currency}`}
      >
        <polyline
          points={coordinates.map(({ x, y }) => `${x},${y}`).join(' ')}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        {coordinates.map(({ x, y }, index) => (
          <circle key={index} cx={x} cy={y} r="3" fill="currentColor">
            <title>{`${points[index].checkedDate} · ${formatPrice(points[index].amount, currency)}`}</title>
          </circle>
        ))}
      </svg>
    </li>
  );
}

export function PriceHistoryChart({ setNumber, records }: { setNumber: string; records: PriceRecord[] }) {
  const trend = trendChartForSet(
    records,
    setNumber,
    exchangeRates.rates,
  );
  if (!trend)
    return (
      <div className="price-history-empty">
        <p>No dated price observations yet.</p>
      </div>
    );

  const { comparison, sparklines, series, points } = trend;

  return (
    <div style={{ minWidth: 0, overflowWrap: 'anywhere', fontSize: 'var(--text-small)' }}>
      <section>
        <h3 style={headingStyle}>Price comparison</h3>
        <ol role="list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {comparison.map((point) => (
            <li
              key={point.key}
              style={{ borderBottom: '1px solid #e1e7ef', padding: '9px 0' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '2px 16px',
                }}
              >
                <strong>
                  {point.seller} · {point.marketId}
                </strong>
                <strong><ObservationPrice point={point} /></strong>
              </div>
              <div style={{ ...metadataStyle, marginTop: 3 }}>
                <time
                  dateTime={point.checkedDate}
                  style={{ color: '#475569', fontSize: 'var(--text-small)' }}
                >
                  {point.checkedDate}
                </time>
                <ObservationBadges point={point} />
              </div>
              {point.barRatio !== undefined && (
                <div
                  aria-hidden="true"
                  style={{
                    background: '#e9eff6',
                    marginTop: 7,
                    borderRadius: 'var(--radius-pill)',
                  }}
                >
                  <div
                    style={{
                      width: `${point.barRatio * 100}%`,
                      height: 7,
                      background: ink,
                      borderRadius: 'var(--radius-pill)',
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
      {sparklines.length > 0 && (
        <section style={{ marginTop: 16 }}>
          <h3 style={headingStyle}>History</h3>
          <ul
            role="list"
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'grid',
              gap: 12,
            }}
          >
            {sparklines.map((sellerSeries) => (
              <Sparkline key={sellerSeries.key} series={sellerSeries} />
            ))}
          </ul>
        </section>
      )}
      <details style={{ marginTop: 8 }}>
        <summary style={{ cursor: 'pointer', padding: '10px 0' }}>
          Observations ({points.length})
        </summary>
        <ul style={{ margin: 0, paddingInlineStart: 20 }}>
          {series.map(({ key, seller, marketId, currency, points }) => (
            <li key={key}>
              <strong>
                {seller} · {marketId}
              </strong>
              <ul style={{ paddingInlineStart: 20 }}>
                {points.map((point, index) => (
                  <li key={index}>
                    <div style={metadataStyle}>
                      <time dateTime={point.checkedDate}>
                        {point.checkedDate}
                      </time>
                      <span><ObservationPrice point={point} /></span>
                      <ObservationBadges point={point} />
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
