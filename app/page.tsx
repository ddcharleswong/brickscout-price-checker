import { version } from '@/package.json';
import Catalogue from './catalogue';
import { catalogueBootstrap } from './catalogue-bootstrap';
import { pageMetadata, siteName, siteUrl } from '@/lib/site-metadata';

const description =
  'Compare prices for new and upcoming LEGO sets on ZoeBrick with verified UK sources, Hong Kong price coverage and gaps, and market context.';

export const metadata = pageMetadata(
  '/',
  'ZoeBrick — New LEGO Product Intelligence',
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Catalogue initial={catalogueBootstrap()} version={version} />
    </>
  );
}
