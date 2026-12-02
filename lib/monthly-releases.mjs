const londonDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' });
const monthFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', month: 'long', year: 'numeric',
});
const monthNames = Array.from({ length: 12 }, (_, month) =>
  monthFormat.format(new Date(Date.UTC(2000, month, 1))).split(' ')[0].toLowerCase(),
);

export function londonCalendarDate(now = new Date()) {
  return londonDate.format(now);
}

export function isCalendarDay(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function releaseMonthHeading(month) {
  return monthFormat.format(new Date(month + '-01'));
}

function parseRelease(value) {
  if (typeof value !== 'string') return null;
  const date = value.trim().replace(/^Ships by\s+/i, '');
  if (isCalendarDay(date)) return { month: date.slice(0, 7), day: Number(date.slice(-2)) };
  const parts = /^(?:(\d{1,2})\s+)?([a-z]+)\s+(\d{4})$/i.exec(date);
  if (!parts) return null;
  const [, day, name, year] = parts;
  const monthIndex = monthNames.findIndex((month) =>
    month === name.toLowerCase() || month.slice(0, 3) === name.toLowerCase());
  if (monthIndex < 0) return null;
  const month = year + '-' + String(monthIndex + 1).padStart(2, '0');
  if (day && !isCalendarDay(month + '-' + day.padStart(2, '0'))) return null;
  return { month, day: day ? Number(day) : null };
}

export function recordedRelease(product) {
  const release = parseRelease(product.release);
  if (release) return release;
  const fallback = parseRelease(product.month);
  return fallback?.day === null ? fallback : null;
}

/** @template {{ set: string, release: string, month: string }} T
 * @param {T[]} products
 * @param {string} fromMonth
 */
export function upcomingReleaseGroups(products, fromMonth) {
  const dated = products.flatMap((product) => {
    const release = recordedRelease(product);
    return release && release.month >= fromMonth ? [{ product, ...release }] : [];
  });
  dated.sort((a, b) => a.month.localeCompare(b.month) ||
    (a.day ?? 32) - (b.day ?? 32) || a.product.set.localeCompare(b.product.set, 'en-GB', { numeric: true }));
  const groups = new Map();
  for (const { month, product } of dated) {
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(product);
  }
  return Array.from(groups, ([month, items]) => ({ month, heading: releaseMonthHeading(month), products: items }));
}
