'use client';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { formatPrice } from '@/lib/format-price';
import { markets, historyForSet } from '@/lib/price-data';
export function PriceHistoryChart({ setNumber }: { setNumber: string }) {
  const history = historyForSet(setNumber);
  if (!history.length)
    return (
      <div className="price-history-empty">
        <p>
          No verified historical price data yet. We’ll show a chart only when
          dated source observations are available.
        </p>
      </div>
    );
  return (
    <div>
      <p>
        Latest dated observation per month and market; date ties use the last
        appended record. Separate currency scales.
      </p>
      {markets.map((market) => {
        if (!history.some((month) => month.observations.has(market.id)))
          return null;
        const data = history.map(({ month, observations }) => {
          const record = observations.get(market.id);
          return {
            month,
            amount: record?.amount,
            seller: record?.seller,
            checkedDate: record?.checkedDate,
          };
        });
        const label = `${market.name} (${market.currency})`;
        return (
          <figure key={market.id} style={{ margin: '16px 0' }}>
            <figcaption>{label}</figcaption>
            <ChartContainer
              config={{ amount: { label, color: '#19766b' } }}
              style={{ height: 210, width: '100%' }}
            >
              <BarChart
                accessibilityLayer
                data={data}
                margin={{ left: 16, right: 16 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 'auto']} width={70} />
                <Tooltip
                  formatter={(value) => [
                    formatPrice(Number(value), market.currency),
                    label,
                  ]}
                  labelFormatter={(_, payload) => {
                    const row = payload[0]?.payload;
                    return row
                      ? `${row.month} · ${row.seller} · ${row.checkedDate}`
                      : '';
                  }}
                />
                <Bar
                  dataKey="amount"
                  name={label}
                  fill="#19766b"
                  maxBarSize={64}
                />
              </BarChart>
            </ChartContainer>
          </figure>
        );
      })}
    </div>
  );
}
