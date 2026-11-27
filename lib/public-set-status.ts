const publicStatuses = new Set([
  'Announced',
  'Coming soon',
  'Upcoming',
  'Pre-order',
  'Recently released',
  'Reported retiring · 2026',
  'Officially retiring soon',
  'Gift with purchase',
]);

export function publicSetStatus(status?: string) {
  const label = status?.trim();
  return label && publicStatuses.has(label) ? label : undefined;
}
