import assert from 'node:assert/strict';
import test from 'node:test';
import { createProductImageLookup } from '../lib/product-image-manifest.mjs';

test('uses a verified alternate source only for a missing or remote image of the same set', () => {
  const replacement = {
    setNumber: '10182',
    sourceUrl: 'https://cdn.rebrickable.com/media/sets/10182-1.jpg',
    localPath: '/product-images/10182-abc.webp',
    status: 'downloaded',
    replacesMissingOrRemote: true,
  };
  const exact = {
    setNumber: replacement.setNumber,
    sourceUrl: 'https://example.com/original.jpg',
    localPath: '/product-images/10182-def.webp',
    status: 'downloaded',
  };
  const lookup = createProductImageLookup([
    replacement,
    exact,
    { ...replacement, setNumber: '10197' },
  ], () => true);

  for (const image of [undefined, null, '', 'http://example.com/art.jpg', 'https://example.com/art.jpg']) {
    assert.equal(lookup('10182', image), replacement.localPath);
  }
  assert.equal(lookup('10182', exact.sourceUrl), exact.localPath);
  assert.equal(lookup('10182', '/product-images/10182.webp'), '/product-images/10182.webp');
  assert.equal(lookup('10197', null), null);
  assert.equal(createProductImageLookup([replacement], () => false)('10182', null), null);
});

test('fills an empty catalogue image with a verified JPG conversion for the exact set', () => {
  const conversion = {
    setNumber: '42179',
    sourceUrl: null,
    sourceLocalPath: '/product-images/42179.jpg',
    localPath: '/product-images/42179-8ac0200d5ed0.webp',
    status: 'local-jpg',
  };
  const lookup = createProductImageLookup([
    conversion,
    { ...conversion, setNumber: '42170' },
  ], (path) => path === conversion.localPath);

  for (const empty of [null, undefined, '']) {
    assert.equal(lookup('42179', empty), conversion.localPath);
  }
  assert.equal(lookup('42170', null), null);
  assert.equal(lookup('42179', '/product-images/42179.jpg'), '/product-images/42179.jpg');
  assert.equal(createProductImageLookup([conversion], () => false)('42179', null), null);
});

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
