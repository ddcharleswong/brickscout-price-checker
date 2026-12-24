import { recordedRelease } from './monthly-releases.mjs';

const preReleaseStatuses = new Set(['Announced', 'Coming soon', 'Upcoming', 'Pre-order']);
const publicStatuses = new Set([
  ...preReleaseStatuses,
  'Unconfirmed',
  'Recently released',
  'Reported retiring · 2026',
  'Officially retiring soon',
  'Gift with purchase',
]);

function hasReleased(release: string, asOf: string) {
  const date = recordedRelease({ release, month: '' });
  if (!date) return false;
  // A release recorded only by month counts as out once that month has ended.
  return date.day === null ? date.month < asOf.slice(0, 7)
    : `${date.month}-${String(date.day).padStart(2, '0')}` <= asOf;
}

// Statuses are typed in by hand before launch, so check them against the release date.
export function publicSetStatus(status: string | undefined, release: string, asOf: string) {
  const label = status?.trim();
  if (!label || !publicStatuses.has(label)) return undefined;
  return preReleaseStatuses.has(label) && hasReleased(release, asOf) ? undefined : label;
}
