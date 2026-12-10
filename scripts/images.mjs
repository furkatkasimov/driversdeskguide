// Turns the 2400 x 1256 source images in assets-source/ into responsive
// AVIF, WebP and JPEG files in src/assets/heroes/, plus a 1200 x 628 JPEG
// per image in public/og/ for social sharing. Run with: pnpm images
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const sourceDir = resolve(root, 'assets-source');
const heroDir = resolve(root, 'src/assets/heroes');
const ogDir = resolve(root, 'public/og');
const widths = [600, 900, 1200, 1800];

mkdirSync(heroDir, { recursive: true });
mkdirSync(ogDir, { recursive: true });

for (const file of readdirSync(sourceDir).filter((f) => extname(f) === '.png')) {
  const name = basename(file, '.png');
  const input = resolve(sourceDir, file);
  for (const width of widths) {
    const base = sharp(input).resize({ width });
    await base.clone().avif({ quality: 55, effort: 6 }).toFile(resolve(heroDir, `${name}-${width}.avif`));
    await base.clone().webp({ quality: 80 }).toFile(resolve(heroDir, `${name}-${width}.webp`));
    await base.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(resolve(heroDir, `${name}-${width}.jpg`));
  }
  await sharp(input).resize({ width: 1200 }).jpeg({ quality: 82, mozjpeg: true }).toFile(resolve(ogDir, `${name}.jpg`));
  console.log(`images: ${name}`);
}
