'use client';

import { analyticsSnippet } from '@/lib/analytics-snippet.mjs';

export function AnalyticsConsent() {
  return <div dangerouslySetInnerHTML={{ __html: analyticsSnippet }} />;
}
