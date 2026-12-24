// Lists product photos that are not cropped and have a white or clear background.
// The home page uses one of these for its large deal. Run after adding photos;
// a photo missing from the list can still appear as a small deal.
import { readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// A static import changes how the linter types node:test in every test file.
const sharp = createRequire(import.meta.url)('sharp');

const folder = 'public/product-images/';
const size = 100;

async function isClean(file) {
  let marked = 0;
  const pixels = await sharp(folder + file).resize(size, size, { fit: 'fill' })
    .flatten({ background: '#fff' }).removeAlpha().toColourspace('srgb').raw().toBuffer();
  for (let i = 0; i < size; i++) {
    for (const [x, y] of [[i, 0], [i, size - 1], [0, i], [size - 1, i]]) {
      const start = (y * size + x) * 3;
      if (Math.min(...pixels.subarray(start, start + 3)) < 244) marked++;
    }
  }
  return marked <= 60;
}

const files = readdirSync(folder).filter((file) => file.endsWith('.webp')).sort((a, b) => a.localeCompare(b));
const clean = [];
for (const file of files) if (await isClean(file)) clean.push('/product-images/' + file);
writeFileSync('data/clean-photos.json', JSON.stringify(clean, null, 2) + '\n');
console.log(`${clean.length} of ${files.length} photos are clean.`);
