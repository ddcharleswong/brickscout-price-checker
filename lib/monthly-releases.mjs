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

export const recentReleaseDays = 30;

// The first day a set counts as out. A release recorded only by month counts once that month has ended.
function outFrom({ month, day }) {
  if (day) return month + '-' + String(day).padStart(2, '0');
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 10);
}

export function isReleased(product, asOf) {
  const release = recordedRelease(product);
  return release ? outFrom(release) <= asOf : false;
}

// Every set still to come, soonest first, then the sets released in the last 30 days, newest first.
// Sets that share a date keep the order they were given in.
/** @template {{ set: string, release: string, month: string }} T
 * @param {readonly T[]} products
 * @param {string} asOf
 * @returns {T[]}
 */
export function newReleases(products, asOf) {
  const oldest = new Date(Date.parse(asOf) - recentReleaseDays * 86_400_000).toISOString().slice(0, 10);
  const coming = [];
  const recent = [];
  for (const product of products) {
    const release = recordedRelease(product);
    if (!release) continue;
    const date = outFrom(release);
    if (date > asOf) coming.push({ product, date });
    else if (date >= oldest) recent.push({ product, date });
  }
  coming.sort((a, b) => a.date.localeCompare(b.date));
  recent.sort((a, b) => b.date.localeCompare(a.date));
  return [...coming, ...recent].map(({ product }) => product);
}
