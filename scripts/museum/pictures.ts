/**
 * Makes the museum's own copies of every picture: a WebP at the size it hangs (public/museum/wall), and one sheet
 * with a thumbnail of each, which the frames show while the real ones are on their way.
 *
 *   npm run museum:pictures    after adding or swapping a picture
 */
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import sharp, { type OverlayOptions } from 'sharp';
import { COLUMNS, CELL, PICTURES, wallFile } from '../../src/components/museum/pictures';

const OUT = 'public/museum/wall';
const main = async () => {
  mkdirSync(OUT, { recursive: true });
  for (const old of readdirSync(OUT)) if (old.endsWith('.webp')) rmSync(`${OUT}/${old}`);
  const thumbs: OverlayOptions[] = [];
  for (const [i, src] of PICTURES.entries()) {
    const from = sharp(`public${src}`);
    await from.clone().resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public${wallFile(src)}`);
    thumbs.push({ input: await from.clone().resize(CELL, CELL, { fit: 'fill' }).png().toBuffer(), left: (i % COLUMNS) * CELL, top: Math.floor(i / COLUMNS) * CELL });
  }
  await sharp({ create: { width: COLUMNS * CELL, height: Math.ceil(PICTURES.length / COLUMNS) * CELL, channels: 3, background: '#888' } })
    .composite(thumbs)
    .webp({ quality: 60 })
    .toFile(`${OUT}/thumbs.webp`);
  console.log(`${PICTURES.length} pictures`);
};
void main();
