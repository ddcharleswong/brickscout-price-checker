import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = {
  ...pageMetadata(
    '/changelog/',
    'Price changelog | ZoeBrick',
    'Dated, source-backed updates to ZoeBrick LEGO prices across the UK, Hong Kong and Taiwan.',
  ),
  robots: { index: false, follow: true },
};

export default function ChangelogLayout({ children }: { children: ReactNode }) {
  return children;
}
