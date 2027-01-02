import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { loadCatalogueData } from './catalogue-assets.mjs';

const root = process.cwd();
const profileUrl = 'https://www.carousell.com.hk/u/brickdeal_ins145_ins146/';
const prices = JSON.parse(
  fs.readFileSync(path.join(root, 'data/prices.json'), 'utf8'),
);

function setIdsFromArrays(relativePath, names) {
  const filePath = path.join(root, relativePath);
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const source = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const found = new Set();
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      names.includes(node.name.text)
    ) {
      let initializer = node.initializer;
      while (
        initializer &&
        (ts.isAsExpression(initializer) ||
          ts.isSatisfiesExpression(initializer))
      ) {
        initializer = initializer.expression;
      }
      if (initializer && ts.isArrayLiteralExpression(initializer)) {
        for (const entry of initializer.elements) {
          if (!ts.isObjectLiteralExpression(entry)) continue;
          const setProperty = entry.properties.find(
            (property) =>
              ts.isPropertyAssignment(property) &&
              property.name &&
              ((ts.isIdentifier(property.name) &&
                property.name.text === 'set') ||
                (ts.isStringLiteral(property.name) &&
                  property.name.text === 'set')),
          );
          if (setProperty && ts.isStringLiteral(setProperty.initializer)) {
            found.add(setProperty.initializer.text);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return found;
}

const snapshotRows = prices.filter(
  (row) =>
    row.seller === 'BrickDeal (Carousell)' &&
    row.checkedDate === '2026-11-15' &&
    row.source === profileUrl,
);
const brickDealRows = prices.filter(
  (row) => row.seller === 'BrickDeal (Carousell)',
);

test('BrickDeal profile snapshot rows stay dated and explicitly unverified', () => {
  assert.equal(snapshotRows.length, 978);
  assert.equal(new Set(snapshotRows.map((row) => row.setNumber)).size, 978);
  for (const row of snapshotRows) {
    assert.equal(row.marketId, 'HK');
    assert.equal(row.currency, 'HKD');
    assert.equal(row.sourceType, 'marketplace-ask');
    assert.equal(row.sellerUrl, profileUrl);
    assert.ok(Number.isFinite(row.amount) && row.amount > 0);
    assert.match(
      row.availability,
      /direct-page status and current stock are not independently verified/,
    );
    assert.match(row.availability, /profile capture is partial/);
    assert.ok(row.condition);
  }
  assert.equal(brickDealRows.length, 1688);
  const original = brickDealRows.filter((row) => row.checkedDate < '2026-12-22');
  assert.equal(original.length, 1021);
  assert.equal(new Set(original.map((row) => row.setNumber)).size, 1011);
  for (const row of brickDealRows) {
    if (row.checkedDate >= '2026-12-22') {
      assert.equal(row.source, ['2026-12-27', '2026-12-31', '2027-01-02'].includes(row.checkedDate) ? 'Muse HK price CSV' : 'Hermes HK price CSV');
      assert.equal(row.sourceType, 'marketplace-ask');
      assert.match(row.availability, /stock not independently confirmed/);
      if (['2026-12-22', '2026-12-31', '2027-01-02'].includes(row.checkedDate)) assert.ok(row.sellerUrl.startsWith('https://www.carousell.com.hk/p/'));
    } else assert.equal(row.sellerUrl, row.source);
    assert.ok(row.sellerUrl === profileUrl || row.sellerUrl.startsWith('https://www.carousell.com.hk/p/'));
  }
  assert.equal(new Set(brickDealRows.map((row) => row.setNumber)).size, 1015);
});

test('BrickDeal catalogue additions have recorded offers and every BrickDeal set is catalogued', async () => {
  const snapshotProductsText = fs.readFileSync(
    path.join(root, 'app/brickdeal-snapshot-products.ts'),
    'utf8',
  );
  const snapshotProductsSource = ts.createSourceFile(
    'brickdeal-snapshot-products.ts',
    snapshotProductsText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  let productsArray;
  function visitProducts(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'brickdealSnapshotProducts'
    ) {
      let initializer = node.initializer;
      while (
        initializer &&
        (ts.isAsExpression(initializer) ||
          ts.isSatisfiesExpression(initializer))
      ) {
        initializer = initializer.expression;
      }
      if (initializer && ts.isArrayLiteralExpression(initializer)) {
        productsArray = initializer;
      }
    }
    ts.forEachChild(node, visitProducts);
  }
  visitProducts(snapshotProductsSource);
  assert.ok(productsArray);
  const newProductIds = new Set(
    productsArray.elements.map((entry) => {
      assert.ok(ts.isObjectLiteralExpression(entry));
      const setProperty = entry.properties.find(
        (property) =>
          ts.isPropertyAssignment(property) &&
          ts.isIdentifier(property.name) &&
          property.name.text === 'set',
      );
      assert.ok(setProperty && ts.isStringLiteral(setProperty.initializer));
      return setProperty.initializer.text;
    }),
  );
  assert.equal(newProductIds.size, 259);

  const catalogueIds = new Set([
    ...setIdsFromArrays('app/catalogue-data.ts', ['baseProducts', 'carousellProducts']),
    ...setIdsFromArrays('app/taiwan-products.ts', ['taiwanProducts']),
    ...newProductIds,
  ]);
  const { products } = await loadCatalogueData();
  for (const product of products) catalogueIds.add(product.set);
  const allBrickDealIds = new Set(brickDealRows.map((row) => row.setNumber));
  for (const setId of newProductIds) {
    assert.ok(allBrickDealIds.has(setId), `Missing BrickDeal offer for ${setId}`);
  }
  assert.deepEqual([...allBrickDealIds].filter((setId) => !catalogueIds.has(setId)), []);
  assert.match(
    fs.readFileSync(path.join(root, 'app/catalogue-data.ts'), 'utf8'),
    /\.\.\.brickdealSnapshotProducts/,
  );
});
