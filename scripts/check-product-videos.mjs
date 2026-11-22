import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const source = fs.readFileSync('app/catalogue.tsx', 'utf8');
const data = fs.readFileSync('app/catalogue-data.ts', 'utf8');
const ast = ts.createSourceFile(
  'page.tsx',
  data,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const lists = [];
function visit(node) {
  if (ts.isPropertyAssignment(node) && node.name.getText(ast) === 'videos')
    lists.push(node.initializer.getText(ast));
  ts.forEachChild(node, visit);
}
visit(ast);
assert.equal(lists.length, 1, 'Only 11390 has videos');
const videos = vm.runInNewContext(`(${lists[0]})`);
assert.equal(videos.length, 2);
assert.equal(
  videos[0].mediaUrl,
  'https://www.lego.com/cdn/cs/set/assets/blt14b0e0ca91f02612/11390_AID261GLc1ed8164_ShopperVideo_30s_16x9_WoText.mp4',
);
assert.equal(videos[1].youtubeId, 'nMrz2_qU4gg');
assert.equal(videos[1].sourceName, 'Blocks magazine');
assert.equal(
  videos[1].sourcePageUrl,
  'https://www.youtube.com/watch?v=nMrz2_qU4gg',
);
const component = source.slice(
  source.indexOf('function imageSource('),
  source.indexOf('function ProductCard('),
);
const code = ts.transpile(component, {
  jsx: ts.JsxEmit.React,
  target: ts.ScriptTarget.ES2022,
});
for (let selected = 0; selected < 2; selected++) {
  let change;
  const context = vm.createContext({
    React,
    useState: () => [
      selected,
      (index) => {
        change = index;
      },
    ],
    SourceLink: 'a',
    assetVersion: '?v=20261122a',
    ExternalLink: () => null,
  });
  vm.runInContext(code, context);
  const element = context.ProductVideos({ p: { videos, image: 'poster.png' } });
  const html = renderToStaticMarkup(element);
  assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1);
  assert.ok(html.includes('Third-party designer interview'));
  assert.ok(html.includes('Source: Blocks magazine YouTube'));
  assert.ok(!/autoplay/i.test(html));
  if (selected === 0) {
    assert.ok(html.includes('<video'));
    assert.ok(html.includes(videos[0].mediaUrl));
    assert.ok(!html.includes('<iframe'));
  } else {
    assert.ok(
      html.includes('https://www.youtube-nocookie.com/embed/nMrz2_qU4gg'),
    );
    assert.ok(!html.includes('<video'));
  }
  const items = element.props.children[2].props.children;
  items[1 - selected].props.children[0].props.onClick();
  assert.equal(
    change,
    1 - selected,
    'Selection switches to the requested video',
  );
}
console.log(
  'PASS: exactly two verified records; both player states, labels, links, no autoplay and selection handlers',
);
