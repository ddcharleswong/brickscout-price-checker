import Catalogue from './catalogue';
import { catalogueBootstrap } from './catalogue-bootstrap';
import { pageMetadata, siteName, siteUrl } from '@/lib/site-metadata';

export const metadata = pageMetadata(
  '/',
  'ZoeBrick — New LEGO Product Intelligence',
  'Research new and upcoming LEGO sets on ZoeBrick with verified UK sources, honest Hong Kong data gaps, price evidence and market context.',
);

export default function Home() {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl.href,
  }).replaceAll('<', '\\u003c');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Catalogue initial={catalogueBootstrap()} />
    </>
  );
}
