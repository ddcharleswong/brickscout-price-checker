import type { Metadata } from 'next';
import { getSiteUrl } from './site-url.mjs';

export const siteName = 'ZoeBrick';
export const siteUrl = getSiteUrl();

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteUrl);
  const image = new URL('/og-zoebrick.png?v=20261125c', siteUrl);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url, siteName, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
