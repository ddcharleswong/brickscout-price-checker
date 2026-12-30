// data/price-checks.json lists prices the daily CSV found unchanged, as
// { seller: { set: [amount, date of the latest check, 'In stock' when the file says so] } }. prices.json gets a row only
// when a price, stock or product link changes, so without these checks an unchanged price looks old.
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

// Shops whose offers we read from one full list. A price that leaves the list has ended.
const yellowBrick = 'Coupang Taiwan (Yellow Brick DB)';
// Earlier observations for the other sellers came from partial lists.
const fullListSellers = [
  yellowBrick, 'BidBuy4U', 'HobbyDigi', 'LEGO Authorized Store Taiwan (LCSTW)',
  'Hamleys', 'Smyths Toys', 'Argos', 'LEGO Certified Store HK (Kidsland)',
];

export function fullListDates(records, checks) {
  return new Map(fullListSellers.map((seller) => [seller, [...new Set([
    ...records.filter((row) => row.seller === seller).map(({ checkedDate }) => checkedDate),
    ...Object.values(checks[seller] ?? {}).map(([, date]) => date),
  ])]
    .filter((date) => seller === yellowBrick || date >= '2026-12-27')
    // Only four new offers were imported from the Hamleys afternoon rescan.
    .filter((date) => seller !== 'Hamleys' || date !== '2026-12-29')
    .sort((a, b) => a.localeCompare(b))]));
}

// Mark a set's latest price as ended from the first later list that no longer has it.
// The row stays, so the price history still shows it.
export function markEndedOffers(rows, listDates) {
  const ended = new Map();
  for (const [seller, dates] of listDates) {
    const latest = rows.filter((row) => row.seller === seller)
      .reduce((last, row) => (!last || row.checkedDate >= last.checkedDate ? row : last), undefined);
    const endedOn = latest && dates.find((date) => date > latest.checkedDate);
    if (endedOn) ended.set(latest, { ...latest, endedOn });
  }
  return ended.size ? rows.map((row) => ended.get(row) ?? row) : rows;
}

// The file's stock column is only kept for shops where it tells in-stock and sold-out
// prices apart. It counts for a week, for the same price.
export function confirmedInStock({ seller, amount }, setNumber, asOf, checks) {
  const [checkedAmount, date, stock] = checks[seller]?.[setNumber] ?? [];
  return stock === 'In stock' && checkedAmount === amount && date <= asOf &&
    Date.parse(asOf) - Date.parse(date) <= 7 * 86_400_000;
}

// The last date a shop's price or stock changed. A repeat check of the same price does
// not change what a page says, so it does not count as an update.
export function lastPriceChange(rows, asOf) {
  const latest = new Map();
  let changed;
  for (const row of rows.filter(({ checkedDate }) => checkedDate && checkedDate <= asOf)
    .sort((a, b) => a.checkedDate.localeCompare(b.checkedDate))) {
    const previous = latest.get(row.seller);
    if (!previous || previous.amount !== row.amount || previous.availability !== row.availability) changed = row.checkedDate;
    latest.set(row.seller, row);
  }
  return changed;
}
