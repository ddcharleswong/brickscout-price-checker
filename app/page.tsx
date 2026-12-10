import { seasonalClockScript, seasonalGateCss } from '@/lib/seasonal.mjs';
import { version } from '@/package.json';
import Catalogue from './catalogue';
import { catalogueBootstrap } from './catalogue-bootstrap';
import { pageMetadata, siteName, siteUrl } from '@/lib/site-metadata';

const description =
  'Compare LEGO set prices across countries and retailers. Find the cheapest seller, track price history and see which sets are retiring soon.';

export const metadata = pageMetadata(
  '/',
  'ZoeBrick — LEGO Price Comparison',
  description,
);

export default function Home() {
  const organizationId = new URL('#organization', siteUrl).href;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      // Add owned social profile URLs via sameAs when they exist.
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: siteName,
        url: siteUrl.href,
        logo: new URL('/zoebrick-icon-512.png', siteUrl).href,
        description,
      },
      {
        '@type': 'WebSite',
        '@id': new URL('#website', siteUrl).href,
        name: siteName,
        url: siteUrl.href,
        description,
        publisher: { '@id': organizationId },
      },
    ],
  };

  const initial = catalogueBootstrap();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll('<', '\\u003c') }}
      />
      {initial.seasonal.length > 0 && (
        <>
          <style>{seasonalGateCss(initial.seasonal)}</style>
          <script dangerouslySetInnerHTML={{ __html: seasonalClockScript(initial.seasonal) }} />
        </>
      )}
      <Catalogue initial={initial} version={version} />
    </>
  );
}
