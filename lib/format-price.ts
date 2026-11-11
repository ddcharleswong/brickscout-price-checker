export function formatPrice(amount: number, currency: string): string {
  if (currency === 'GBP') return `£${amount.toFixed(2)}`;
  const symbol =
    currency === 'HKD' ? 'HK$' : currency === 'TWD' ? 'NT$' : `${currency} `;
  return `${symbol}${amount.toLocaleString('en-GB')}`;
}
