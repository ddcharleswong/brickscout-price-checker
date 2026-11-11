'use client';
import {
  markets,
  latestPricesForSet,
  type PriceRecord,
} from '@/lib/price-data';
import { isSourceUrl } from '@/lib/source-url';
export function MarketPricePanel({
  setNumber,
  fallback,
}: {
  setNumber: string;
  fallback: PriceRecord[];
}) {
  const prices = latestPricesForSet(setNumber, fallback);
  return (
    <section className="detail-panel" aria-label="Prices by market">
      <h2>Prices by market</h2>
      <p>Recorded prices in each market’s currency. No currency conversion.</p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginTop: 16,
        }}
      >
        {markets.map((market) => {
          const rows = prices.filter((r) => r.marketId === market.id);
          return (
            <article
              key={market.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: 12,
                padding: 16,
              }}
            >
              <h3>
                {market.name} · {market.currency}
              </h3>
              {!rows.length && <p>No price yet</p>}
              {rows.map((row) => (
                <div
                  key={row.seller}
                  style={{ marginTop: 16, overflowWrap: 'anywhere' }}
                >
                  <strong>
                    {new Intl.NumberFormat('en-GB', {
                      style: 'currency',
                      currency: row.currency,
                      currencyDisplay: 'code',
                    }).format(row.amount)}
                  </strong>
                  <p>{row.seller}</p>
                  <p>{row.source}</p>
                  <p>
                    {row.checkedDate
                      ? `Checked ${row.checkedDate}`
                      : 'Check date not recorded'}
                  </p>
                  {isSourceUrl(row.sellerUrl) &&
                    !/carousell/i.test(row.seller + ' ' + row.sellerUrl) && (
                      <a href={row.sellerUrl} target="_blank" rel="noreferrer">
                        Seller source
                      </a>
                    )}
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </section>
  );
}
