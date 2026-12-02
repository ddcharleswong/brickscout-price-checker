import { seasonalClockScript, seasonalGateCss } from '@/lib/seasonal.mjs';
import { version } from '@/package.json';
import Catalogue from './catalogue';
import { catalogueBootstrap } from './catalogue-bootstrap';
import { pageMetadata, siteName, siteUrl } from '@/lib/site-metadata';

const description =
  'Compare prices for LEGO sets on ZoeBrick with verified UK sources, Hong Kong price coverage and gaps, and market context.';

export const metadata = pageMetadata(
  '/',
  'ZoeBrick — LEGO Price Comparison',
  description,
);

export default function Home() {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    description,
    url: siteUrl.href,
  }).replaceAll('<', '\\u003c');

  const initial = catalogueBootstrap();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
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
