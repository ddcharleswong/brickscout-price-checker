'use client';
import {
  announcedRrpLabel,
  markets,
  type PriceRecord,
} from '@/lib/price-types';
import { formatPrice } from '@/lib/format-price';
export function MarketPricePanel({
  prices,
}: {
  prices: PriceRecord[];
}) {
  return (
    <section className="detail-panel" aria-label="Prices by market">
      <h2>Prices by market</h2>
      <p>Recorded prices in each market’s currency. No currency conversion.</p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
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
                borderRadius: 'var(--radius-panel)',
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
                  <strong>{formatPrice(row.amount, row.currency)}</strong>
                  <p>
                    {row.announcedLaunch ? announcedRrpLabel : row.seller}
                    {row.sourceType === 'marketplace-ask' && ' · Asking price'}
                  </p>
                  {row.announcedLaunch && <p>Launch {row.announcedLaunch}</p>}
                  {row.availability && <p>{row.availability}</p>}
                  <p>{row.source}</p>
                  <p>
                    {row.checkedDate
                      ? `Checked ${row.checkedDate}`
                      : 'Check date not recorded'}
                  </p>
                  <a href={row.sellerUrl} target="_blank" rel="noreferrer">
                    {row.announcedLaunch ? 'RRP source' : 'Seller source'}
                  </a>
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </section>
  );
}
