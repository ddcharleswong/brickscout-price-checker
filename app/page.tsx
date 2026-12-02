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
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      description,
      url: siteUrl.href,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteName,
      url: siteUrl.href,
      logo: new URL('/zoebrick-logo.png', siteUrl).href,
    },
  ];

  const initial = catalogueBootstrap();
  return (
    <>
      {structuredData.map((entry) => (
        <script
          key={entry['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry).replaceAll('<', '\\u003c') }}
        />
      ))}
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
