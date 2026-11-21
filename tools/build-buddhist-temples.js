// Fit the Buddhist temple artwork to the field map tiles.
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'art/buddhist-temples-v1');
const output = path.join(root, 'assets/tiles/32/buddhist');
const tile = 32;

// Source height fractions mark the lower edge of the eaves and the top of the stone plinth.
// Each hall reserves two full tiles for the facade between these two bands.
const halls = [
  { name: 'wutai', columns: 14, rows: 5, eaves: 0.46, plinth: 0.87 },
  { name: 'waguan', columns: 12, rows: 4, eaves: 0.42, plinth: 0.84 },
  { name: 'xiangguo', columns: 12, rows: 5, eaves: 0.48, plinth: 0.87 },
  { name: 'xiangguo-city', source: 'xiangguo', columns: 9, rows: 4, eaves: 0.48, plinth: 0.87 },
  { name: 'baozhu', columns: 14, rows: 5, eaves: 0.47, plinth: 0.87 },
  { name: 'regional', columns: 12, rows: 5, eaves: 0.45, plinth: 0.87 },
  { name: 'fahua', source: 'chapel', columns: 8, rows: 4, eaves: 0.47, plinth: 0.87 },
  { name: 'songfarm', source: 'chapel', columns: 6, rows: 4, eaves: 0.47, plinth: 0.87 },
  { name: 'liuhe-pagoda', source: 'pagoda', columns: 3, rows: 6 }
];

function alphaBounds(data, width, height) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] < 192) continue;
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
  if (right < left || bottom < top) throw new Error('Source has no opaque artwork');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function build(variant) {
  const input = sharp(path.join(source, (variant.source || variant.name) + '-original.png'));
  const { data, info } = await input.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bounds = alphaBounds(data, info.width, info.height);
  const width = variant.columns * tile, height = variant.rows * tile;
  const eaves = Math.round(bounds.height * variant.eaves);
  const plinth = Math.round(bounds.height * variant.plinth);
  const platformHeight = tile / 2;
  const bands = variant.eaves ? [
    { offset: 0, sourceHeight: eaves, height: height - 2 * tile - platformHeight },
    { offset: eaves, sourceHeight: plinth - eaves, height: 2 * tile },
    { offset: plinth, sourceHeight: bounds.height - plinth, height: platformHeight }
  ] : [{ offset: 0, sourceHeight: bounds.height, height }];

  const art = Buffer.concat(await Promise.all(bands.map(band => input.clone()
    .extract({ ...bounds, top: bounds.top + band.offset, height: band.sourceHeight })
    .resize(width, band.height, { fit: 'fill', kernel: 'nearest' })
    .ensureAlpha().raw().toBuffer())));
  for (let pixel = 0; pixel < art.length; pixel += 4) {
    if (art[pixel + 3] >= 128) art[pixel + 3] = 255;
    else art.fill(0, pixel, pixel + 4);
  }
  await sharp(art, { raw: { width, height, channels: 4 } }).png()
    .toFile(path.join(output, variant.name + '.png'));
}

fs.mkdir(output, { recursive: true }).then(() => Promise.all(halls.map(build))).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
