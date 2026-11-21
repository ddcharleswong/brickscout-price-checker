export const defaultSite = 'https://zoebrick.com';

export function getSiteUrl() {
  const site = new URL(process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || defaultSite);
  if (!['https:', 'http:'].includes(site.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)) {
    throw new Error('SITE_URL must be an absolute public HTTP(S) URL');
  }
  return new URL(site.origin);
}
