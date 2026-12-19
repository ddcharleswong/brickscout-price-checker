import { writeFile } from 'node:fs/promises';
import { getSiteUrl } from '../lib/site-url.mjs';

process.env.NODE_ENV = 'production';
process.env.VINEXT_PRERENDER = '1';

// Match Vinext's Node prerenderer when loading the Cloudflare Worker bundle.
const vinext = import.meta.resolve('vinext');
const { registerPrerenderCloudflareLoader } = await import(
  new URL('./build/prerender-cloudflare-loader.js', vinext).href
);
registerPrerenderCloudflareLoader();

// Invoke the built App Router directly without Vinext's prerender listener.
const { default: app } = await import('../dist/server/index.js');
// Use the pinned Vinext version's prerender extractor so the navigation
// payload is the exact Flight stream embedded in the rendered document.
const { extractRscPayloadFromPrerenderedHtml } = await import(
  new URL('./build/prerender.js', vinext).href
);

for (const [route, file] of [['/', 'index'], ['/changelog', 'changelog']]) {
  const url = new URL(route, getSiteUrl());
  const response = await app.fetch(new Request(url, { headers: { Accept: 'text/html' } }), process.env);
  if (!response.ok || !response.headers.get('content-type')?.startsWith('text/html')) {
    throw new Error(`Could not render ${route}: HTTP ${response.status}`);
  }
  const html = await response.text();
  const rsc = extractRscPayloadFromPrerenderedHtml(html);
  if (!rsc?.length) throw new Error(`Missing embedded RSC payload for ${route}`);
  await writeFile(`dist/client/${file}.html`, html);
  await writeFile(`dist/client/${file}.rsc`, rsc);
}
