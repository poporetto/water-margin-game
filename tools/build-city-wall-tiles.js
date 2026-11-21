// Assemble the Northern Song wall texture into connected rampart pieces.
'use strict';
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const tile = 32, height = 48, columns = 4;
const atlasWidth = columns * tile, atlasHeight = 8 * height;
const left = 349, sourceWidth = 328;
const winterLight = [220, 229, 232];

async function buildWalls() {
  const original = sharp(path.join(root, 'art/song-city-walls-v2/wall-original.png'));
  const band = (top, bottom, h) => original.clone()
    .extract({ left, top, width: sourceWidth, height: bottom - top })
    .resize(tile, h, { fit: 'fill', kernel: 'nearest' }).ensureAlpha().raw().toBuffer();
  const [merlons, walkway, coping, face] = await Promise.all([
    band(163, 260, 12), band(318, 516, 24), band(261, 295, 12), band(305, 555, 24)
  ]);
  const atlas = Buffer.alloc(atlasWidth * atlasHeight * 4);

  for (const snow of [false, true]) for (let mask = 0; mask < 16; mask++) {
    const ox = (mask % columns) * tile;
    const oy = (Math.floor(mask / columns) + (snow ? 4 : 0)) * height;
    const capNorth = !(mask & 1), faceSouth = !(mask & 4);
    const capWest = !(mask & 8), capEast = !(mask & 2);
    const walkwayDepth = faceSouth ? 24 : tile;
    const copy = (x, y, material, sx, sy, shade, frost) => {
      const src = (sy * tile + sx) * 4;
      if (material[src + 3] < 128) return;
      const dest = ((oy + y) * atlasWidth + ox + x) * 4;
      const mix = snow ? frost : 0;
      for (let i = 0; i < 3; i++) {
        atlas[dest + i] = Math.round(material[src + i] * shade * (1 - mix) + winterLight[i] * mix);
      }
      atlas[dest + 3] = 255;
    };
    for (let x = 0; x < tile; x++) {
      const sx = x === tile - 1 ? 0 : x;
      for (let y = capNorth ? 7 : 0; y < walkwayDepth; y++) {
        const shade = faceSouth && y === 23 ? 0.76 : 1;
        copy(x, y, walkway, sx, y === tile - 1 ? 0 : y % 24, shade, 0.55);
      }
      if (faceSouth) {
        for (let y = 0; y < 24; y++) copy(x, y + 24, face, sx, y, 1, y >= 21 ? 0.22 : 0.08);
      }
    }
    // Reserve an exterior masonry slope before the raised coping on each exposed side.
    // The strip belongs to the wall's flank and continues through the corners.
    for (let y = capNorth ? 5 : 0; y < walkwayDepth; y++) {
      const sy = y === tile - 1 ? 0 : y;
      const batter = 5;
      for (let inset = 0; inset < batter; inset++) {
        const shade = 0.66 + inset * 0.048;
        if (capWest) copy(inset, y, face, sy, 12 + inset, shade, 0.08);
        if (capEast) copy(tile - 1 - inset, y, face, sy, 12 + inset, shade * 0.87, 0.08);
      }
      const tooth = merlons[(3 * tile + sy) * 4 + 3] >= 128;
      const depth = tooth ? 6 : 3;
      for (let inset = 0; inset < depth; inset++) {
        const shade = inset === depth - 1 ? 0.64 : 1.03;
        if (capWest) copy(batter + inset, y, coping, sy, 4 + inset, shade, 0.45);
        if (capEast) copy(tile - 1 - batter - inset, y, coping, sy, 4 + inset, shade * 0.89, 0.45);
      }
    }
    if (capNorth) {
      for (let y = 0; y < 12; y++) for (let x = 0; x < tile; x++) {
        copy(x, y, merlons, x === tile - 1 ? 0 : x, y, 1, y < 3 ? 0.65 : 0.2);
      }
    }
  }
  await sharp(atlas, { raw: { width: atlasWidth, height: atlasHeight, channels: 4 } })
    .png().toFile(path.join(root, 'assets/tiles/32/song-city-walls-v3.png'));
}

async function buildGateRoof() {
  const original = sharp(path.join(root, 'art/song-city-walls-v3/side-gate-original.png'));
  const bands = [[54, 347, 28], [347, 1450, 32], [1450, 1720, 36]];
  const roof = Buffer.concat(await Promise.all(bands.map(([top, bottom, h]) => original.clone()
    .extract({ left: 114, top, width: 659, height: bottom - top })
    .resize(64, h, { fit: 'fill', kernel: 'nearest' })
    .ensureAlpha().raw().toBuffer())));
  for (let i = 0; i < roof.length; i += 4) {
    if (roof[i + 3] >= 128) roof[i + 3] = 255;
    else roof.fill(0, i, i + 4);
  }
  await sharp(roof, { raw: { width: 64, height: 96, channels: 4 } })
    .png().toFile(path.join(root, 'assets/tiles/32/song-side-gate-roof.png'));
}

Promise.all([buildWalls(), buildGateRoof()]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
