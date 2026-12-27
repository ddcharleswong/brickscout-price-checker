export function fxRateAgeDays(rateDate, asOf) {
  return (Date.parse(asOf) - Date.parse(rateDate)) / 86_400_000;
}

export function fxRateWarning(rateDate, asOf) {
  return fxRateAgeDays(rateDate, asOf) > 7
    ? 'Exchange rates are more than 7 days old; GBP estimates and cross-market rankings may have changed.'
    : '';
}
