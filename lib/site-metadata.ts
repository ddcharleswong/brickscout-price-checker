import { assetVersion } from '../app/catalogue-config';
import type { Metadata } from 'next';
import { getSiteUrl } from './site-url.mjs';

export const siteName = 'ZoeBrick';
export const siteUrl = getSiteUrl();

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteUrl);
  const image = new URL('/og-zoebrick.png' + assetVersion, siteUrl);
  return {
    title,
    description,
    alternates: { canonical: url.href },
    openGraph: { type: 'website', title, description, url, siteName, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
