// Build the outdoor fence autotile from the existing front fence's wood and post.
'use strict';
const path = require('node:path');
const sharp = require('sharp');

const tiles = path.resolve(__dirname, '../assets/tiles/32');
const size = 32;
const columns = 4;
const center = size / 2;
const width = columns * size;
const grain = i => i === 0 || i === size - 1 ? 12 : 5 + i % 8;

async function build() {
  const front = await sharp(path.join(tiles, 'building-walls.png'))
    .extract({ left: size, top: 2 * size, width: size, height: size })
    .ensureAlpha().raw().toBuffer();
  const atlas = Buffer.alloc(width * width * 4);

  for (let mask = 0; mask < 16; mask++) {
    const ox = (mask % columns) * size;
    const oy = Math.floor(mask / columns) * size;
    const stamp = (x, y, sx, sy) => {
      const source = (sy * size + sx) * 4;
      if (!front[source + 3]) return;
      const dest = ((oy + y) * width + ox + x) * 4;
      front.copy(atlas, dest, source, source + 4);
    };
    // The north/south run shows the top and side of the rails in the game's overhead view.
    for (let y = mask & 1 ? 0 : center; y < (mask & 4 ? size : center); y++) {
      for (let x = 0; x < 4; x++) stamp(13 + x, y, grain(y), 5 + x);
      for (let x = 0; x < 3; x++) stamp(17 + x, y, grain(y), 11 + x);
    }
    // The east/west run keeps the three visible rails of the front-facing fence.
    for (let x = mask & 8 ? 0 : center; x < (mask & 2 ? size : center); x++) {
      for (let y = 5; y <= 18; y++) stamp(x, y, grain(x), y);
    }
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 5; x++) stamp(14 + x, y + 2, x, y);
    }
  }

  await sharp(atlas, { raw: { width, height: width, channels: 4 } })
    .png().toFile(path.join(tiles, 'wooden-fence.png'));
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
