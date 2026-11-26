// Pack the Shangqing Temple halls and the 16 directional courtyard wall tiles.
'use strict';
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'art/shangqing-temple-v2');
const output = path.join(root, 'assets/tiles/32');
const size = 32;
const atlasWidth = 4 * size;

function write(name, data, width, height) {
  return sharp(data, { raw: { width, height, channels: 4 } })
    .png().toFile(path.join(output, name));
}

async function packBuilding(original, crop, width, bands) {
  const sprite = Buffer.concat(await Promise.all(bands.map(band => original.clone()
    .extract({ ...crop, top: band.top, height: band.bottom - band.top })
    .resize(width, band.height, { fit: 'fill', kernel: 'nearest' })
    .ensureAlpha().raw().toBuffer())));
  for (let pixel = 0; pixel < sprite.length; pixel += 4) {
    if (sprite[pixel + 3] >= 128) sprite[pixel + 3] = 255;
    else sprite.fill(0, pixel, pixel + 4);
  }
  return sprite;
}

async function buildHall() {
  const width = 12 * size;
  const roofHeight = 2.5 * size;
  const wallHeight = 2 * size;
  const plinthHeight = size / 2;
  const height = roofHeight + wallHeight + plinthHeight;
  const original = sharp(path.join(source, 'hall-original.png'));
  // Resize the roof, facade and stone plinth independently so the doors and columns gain the height.
  const bands = [
    { top: 11, bottom: 433, height: roofHeight },
    { top: 433, bottom: 641, height: wallHeight },
    { top: 641, bottom: 714, height: plinthHeight }
  ];
  const hall = await packBuilding(original, { left: 7, width: 2159 }, width, bands);
  await write('shangqing-hall.png', hall, width, height);
}

async function buildSubduedDemonsHall() {
  const source = path.join(root, 'art/hall-of-subdued-demons-v2');
  const doorway = { left: 397, top: 773, width: 292, height: 454 };
  const [sealed, doorwayArt] = await Promise.all([
    sharp(path.join(source, 'sealed-original.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
    sharp(path.join(source, 'open-original.png')).extract(doorway).ensureAlpha().raw().toBuffer()
  ]);
  const raw = { width: sealed.info.width, height: sealed.info.height, channels: 4 };
  const unsealed = Buffer.from(sealed.data);
  // Import only the generated doorway so the entire rest of the building stays pixel identical.
  const doorStride = doorway.width * 4;
  for (let y = 0; y < doorway.height; y++) {
    const dest = ((doorway.top + y) * raw.width + doorway.left) * 4;
    doorwayArt.copy(unsealed, dest, y * doorStride, (y + 1) * doorStride);
  }

  const width = 4 * size;
  const height = 4 * size;
  const crop = { left: 21, width: 1043 };
  const bands = [
    { top: 36, bottom: 722, height: 52 },
    { top: 722, bottom: 1227, height: 2 * size },
    { top: 1227, bottom: 1355, height: 12 }
  ];
  const frames = await Promise.all([sealed.data, unsealed].map(data =>
    packBuilding(sharp(data, { raw }), crop, width, bands)));
  const rowBytes = width * 4;
  const atlas = Buffer.alloc(rowBytes * height * frames.length);
  frames.forEach((frame, i) => {
    for (let y = 0; y < height; y++) {
      frame.copy(atlas, (y * frames.length + i) * rowBytes, y * rowBytes, (y + 1) * rowBytes);
    }
  });
  await write('subdued-demons-hall-v2.png', atlas, width * frames.length, height);
}

async function buildWalls() {
  // The center of the original strip gives one run of coping, plaster, and stone.
  const wall = await sharp(path.join(source, 'wall-original.png'))
    .extract({ left: 482, top: 181, width: 540, height: 364 })
    .resize(size, 25, { fit: 'fill', kernel: 'nearest' })
    .removeAlpha().raw().toBuffer();
  const atlas = Buffer.alloc(atlasWidth * atlasWidth * 4);
  const wallTop = 5;
  const sideLeft = 8;
  // Across a side wall we see the sloped cap on both sides of the ridge
  // and a narrow face of plaster and footing under the near eave.
  const sideProfile = [24, 10, 8, 6, 4, 2, 0, 2, 4, 6, 8, 10, 13, 18, 22, 23, 24];
  const sideRight = sideLeft + sideProfile.length;
  const grain = i => i === 0 || i === size - 1 ? 0 : i;

  for (let mask = 0; mask < 16; mask++) {
    const ox = (mask % 4) * size;
    const oy = Math.floor(mask / 4) * size;
    const copy = (x, y, sx, sy) => {
      const from = (sy * size + sx) * 3;
      const to = ((oy + y) * atlasWidth + ox + x) * 4;
      wall.copy(atlas, to, from, from + 3);
      atlas[to + 3] = 255;
    };
    const side = (start, end) => {
      for (let y = start; y < end; y++) {
        sideProfile.forEach((sy, dx) => copy(sideLeft + dx, y, grain(y), sy));
      }
    };
    const eastOrWest = mask & (2 | 8);
    if (mask & 1) side(0, eastOrWest ? wallTop : 16);
    if (eastOrWest || mask === 0) {
      for (let x = mask & 8 ? 0 : sideLeft; x < (mask & 2 ? size : sideRight); x++) {
        for (let sy = 0; sy < 25; sy++) copy(x, wallTop + sy, grain(x), sy);
      }
    }
    if (mask & 4) side(eastOrWest ? wallTop + 3 : 16, size);
  }
  // Keep the roof cap and footing intact while extending the plaster face.
  // The 56-pixel source draws 28 logical pixels high, with more than 24 visible.
  const raisedHeight = 56;
  const raised = Buffer.alloc(atlasWidth * raisedHeight * 4);
  for (let mask = 0; mask < 16; mask++) {
    const ox = (mask % 4) * size, oy = Math.floor(mask / 4) * size;
    const ry = Math.floor(mask / 4) * raisedHeight;
    for (let y = 0; y < raisedHeight; y++) {
      const sy = y < 24 ? y : y < 48 ? 23 : y - 24;
      const src = ((oy + sy) * atlasWidth + ox) * 4;
      const dst = ((ry + y) * atlasWidth + ox) * 4;
      atlas.copy(raised, dst, src, src + size * 4);
    }
  }
  await write('temple-wall.png', raised, atlasWidth, raisedHeight * 4);
}

Promise.all([buildHall(), buildWalls(), buildSubduedDemonsHall()]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
