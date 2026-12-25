// data/price-checks.json lists prices the daily CSV found unchanged, as
// { seller: { set: [amount, date of the latest check] } }. prices.json gets a row only
// when a price or its stock changes, so without these checks an unchanged price looks old.
export function addPriceChecks(rows, setNumber, checks) {
  const added = [];
  for (const [seller, sets] of Object.entries(checks)) {
    const check = sets[setNumber];
    if (!check) continue;
    const [amount, date] = check;
    const latest = rows.filter((row) => row.seller === seller && !row.offerEnds && row.sourceType !== 'official-rrp')
      .reduce((last, row) => (!last || row.checkedDate >= last.checkedDate ? row : last), undefined);
    // A different amount means the price has changed since the check.
    if (latest?.amount === amount && latest.checkedDate < date) added.push({ ...latest, checkedDate: date });
  }
  return added.length ? [...rows, ...added] : rows;
}
