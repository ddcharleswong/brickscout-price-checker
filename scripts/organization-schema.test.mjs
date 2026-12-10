import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

test('the built homepage links its WebSite to the ZoeBrick Organization', () => {
  const html = readFileSync(new URL('../dist/client/index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map(([, contents]) => JSON.parse(contents));
  assert.equal(scripts.length, 1);

  const schema = scripts[0];
  assert.equal(schema['@context'], 'https://schema.org');
  const graph = schema['@graph'];
  assert.ok(Array.isArray(graph));
  assert.equal(graph.length, 2);

  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1];
  assert.ok(description, 'The homepage must have a meta description');
  const siteUrl = 'https://zoebrick.com/';

  const organization = graph.find((node) => node['@type'] === 'Organization');
  assert.ok(organization);
  assert.equal(organization['@id'], siteUrl + '#organization');
  assert.equal(organization.name, 'ZoeBrick');
  assert.equal(organization.url, siteUrl);
  assert.equal(organization.description, description);
  const logo = new URL(organization.logo);
  assert.equal(logo.origin + '/', siteUrl);
  assert.ok(statSync(new URL('../public' + logo.pathname, import.meta.url)).isFile());

  const website = graph.find((node) => node['@type'] === 'WebSite');
  assert.ok(website);
  assert.equal(website['@id'], siteUrl + '#website');
  assert.equal(website.name, 'ZoeBrick');
  assert.equal(website.url, siteUrl);
  assert.equal(website.description, description);
  assert.deepEqual(website.publisher, { '@id': organization['@id'] });

  assert.doesNotMatch(JSON.stringify(schema), /"sameAs"\s*:|"SearchAction"/);
});
