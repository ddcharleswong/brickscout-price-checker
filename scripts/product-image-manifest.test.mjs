import assert from 'node:assert/strict';
import test from 'node:test';
import { createProductImageLookup } from '../lib/product-image-manifest.mjs';

test('maps an exact set and source URL only when its downloaded WebP exists', () => {
  const source = 'https://example.com/image.jpg';
  const image = { setNumber: '12345', sourceUrl: source, localPath: '/product-images/12345.webp', status: 'downloaded' };
  const lookup = createProductImageLookup([
    image,
    { ...image, setNumber: '12346', localPath: '/product-images/12346.webp' },
    { ...image, setNumber: '12347', status: 'robots-disallowed' },
  ], (path) => path === image.localPath);

  assert.equal(lookup('12345', source), image.localPath);
  assert.equal(lookup('12345', source + '?different'), source + '?different');
  assert.equal(lookup('12346', source), source);
  assert.equal(lookup('12347', source), source);
  assert.equal(lookup('12345', null), null);
});

test('uses a repository JPG conversion only for the matching blocked image', () => {
  const sourceUrl = 'https://example.com/blocked.jpg';
  const conversion = {
    setNumber: '12345',
    sourceUrl,
    sourceLocalPath: '/product-images/12345.jpg',
    localPath: '/product-images/12345-abc.webp',
    externalStatus: 'robots-disallowed',
    status: 'local-jpg',
  };
  const lookup = createProductImageLookup([
    conversion,
    { ...conversion, setNumber: '12346' },
    { ...conversion, sourceUrl: 'https://example.com/allowed.jpg', externalStatus: 'too-large' },
  ], () => true);

  assert.equal(lookup('12345', sourceUrl), conversion.localPath);
  assert.equal(lookup('12346', sourceUrl), sourceUrl);
  assert.equal(lookup('12345', 'https://example.com/allowed.jpg'), 'https://example.com/allowed.jpg');
  assert.equal(createProductImageLookup([conversion], () => false)('12345', sourceUrl), sourceUrl);
});
