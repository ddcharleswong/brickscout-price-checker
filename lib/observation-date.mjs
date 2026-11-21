const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

export function observationDate(value) {
  if (typeof value !== 'string') return '';
  let iso = value;
  const humanDate = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/.exec(value);
  if (humanDate) {
    const [, day, monthName, year] = humanDate;
    const month =
      months.findIndex(
        (name) => name === monthName || name.slice(0, 3) === monthName,
      ) + 1;
    if (!month) return '';
    iso = `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const time = Date.parse(iso);
  return Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === iso
    ? iso
    : '';
}

export function verifiedObservationDate(record) {
  return record.dateUnverified ? '' : observationDate(record.checkedDate);
}
