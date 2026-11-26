// Pack one continuous dirt surface and smooth shore/depth joins into the tile grid.
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'assets/tiles/32');
const size = 32;
const directions = [[0,-1,1], [1,0,2], [0,1,4], [-1,0,8],
  [1,-1,16], [1,1,32], [-1,1,64], [-1,-1,128]];
const corners = [[16,3], [32,6], [64,12], [128,9]];
const masks = [...new Set(Array.from({ length: 256 }, (_, mask) => {
  for (const [corner, sides] of corners) if ((mask & sides) !== sides) mask &= ~corner;
  return mask;
}))];
const full = masks.indexOf(255);
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);

function distance(mask, x, y) {
  let nearest = Infinity;
  for (const [dx, dy, bit] of directions) {
    if (mask & bit) continue;
    const horizontal = dx < 0 ? x + 0.5 : dx > 0 ? size - x - 0.5 : 0;
    const vertical = dy < 0 ? y + 0.5 : dy > 0 ? size - y - 0.5 : 0;
    nearest = Math.min(nearest, Math.hypot(horizontal, vertical));
  }
  return nearest;
}

function shoreDistance(mask, x, y, radius) {
  let edge = distance(mask, x, y);
  for (const [dx, dy, corner] of directions.slice(4)) {
    const fromX = dx < 0 ? x + 0.5 : size - x - 0.5;
    const fromY = dy < 0 ? y + 0.5 : size - y - 0.5;
    const horizontal = dx < 0 ? 8 : 2, vertical = dy < 0 ? 1 : 4;
    if (!(mask & horizontal) && !(mask & vertical) && fromX < radius && fromY < radius) {
      edge = Math.min(edge, radius - Math.hypot(radius - fromX, radius - fromY));
    } else if (!(mask & corner) && (mask & horizontal) && (mask & vertical)) {
      edge = Math.min(edge, Math.hypot(fromX, fromY) - radius * 0.27);
    }
  }
  return edge;
}

function atlasOffset(cell, x, y, columns) {
  return ((Math.floor(cell / columns) * size + y) * columns * size + (cell % columns) * size + x) * 4;
}

async function writePixels(data, width, height, filename) {
  const png = await sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
  await Promise.all([
    fs.writeFile(path.join(assets, filename), png),
    fs.writeFile(path.join(root, 'docs/assets/tiles/32', filename), png)
  ]);
}

function write(data, columns, rows, filename) {
  return writePixels(data, columns * size, rows * size, filename);
}

async function roadTexture(period) {
  const margin = 10, width = period + 2 * margin;
  const source = await sharp(path.join(root, 'art/river-tiles-v1/road-original.png'))
    .resize(width, width, { fit: 'cover', kernel: 'nearest' }).removeAlpha().raw().toBuffer();
  const texture = Buffer.alloc(period * period * 3);
  const samples = coord => {
    const here = coord + margin;
    const edge = Math.min(coord + 0.5, period - coord - 0.5);
    if (edge >= margin) return [[here, 1]];
    const other = here + (coord < margin ? period : -period);
    const blend = 0.5 * smooth(1 - edge / margin);
    return [[here, 1 - blend], [other, blend]];
  };
  for (let y = 0; y < period; y++) for (let x = 0; x < period; x++) {
    const rgb = [0, 0, 0];
    for (const [sy, wy] of samples(y)) for (const [sx, wx] of samples(x)) {
      const from = (sy * width + sx) * 3;
      for (let channel = 0; channel < 3; channel++) rgb[channel] += source[from + channel] * wy * wx;
    }
    const dest = (y * period + x) * 3;
    for (let channel = 0; channel < 3; channel++) texture[dest + channel] = Math.round(rgb[channel]);
  }
  return texture;
}

async function buildRoad() {
  const repeat = 3, period = size * repeat, phases = repeat * repeat, columns = 16;
  const rows = Math.ceil(masks.length * phases / columns);
  const texture = await roadTexture(period);
  const atlas = Buffer.alloc(columns * rows * size * size * 4);
  for (const [maskIndex, mask] of masks.entries()) for (let phase = 0; phase < phases; phase++) {
    const cell = maskIndex * phases + phase;
    const startX = (phase % repeat) * size, startY = Math.floor(phase / repeat) * size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const from = ((startY + y) * period + startX + x) * 3;
      const dest = atlasOffset(cell, x, y, columns);
      const mottling = (texture[from + 1] - 133) * 0.065;
      const edge = clamp((distance(mask, x, y) - 1.45 + mottling) / 2.25);
      texture.copy(atlas, dest, from, from + 3);
      atlas[dest + 3] = Math.round(edge * 3) * 85;
    }
  }
  await write(atlas, columns, rows, 'road-south.png');
}

async function readWater(filename, frame) {
  const at = { left: (full % 8) * size, top: (Math.floor(full / 8) + frame * 6) * size,
    width: size, height: size };
  return sharp(path.join(assets, filename)).extract(at).ensureAlpha().raw().toBuffer();
}

function winterRipples(source) {
  // The source repeats its first row and column at the far edges. Remove the
  // duplicate and vary the horizontal phase to break up the visible tile grid.
  const period = size - 1, texture = Buffer.alloc(source.length);
  for (let y = 0; y < size; y++) {
    const sourceY = Math.floor((y + 0.5) * period / size);
    const shift = Math.round(3 * Math.sin(y * 2 * Math.PI / size));
    for (let x = 0; x < size; x++) {
      const sourceX = (Math.floor((x + 0.5) * period / size) + shift + period) % period;
      const from = (sourceY * size + sourceX) * 4;
      source.copy(texture, (y * size + x) * 4, from, from + 4);
    }
  }
  return texture;
}

function worldRipples(source) {
  // Warp the painted waves over a two-tile repeat so the coast doesn't show a
  // row of identical wave crests. Both depths follow the same phase.
  const span = size * 2, unique = size - 1;
  const texture = Buffer.alloc(span * span * 4);
  const wave = coord => Math.sin(coord * 2 * Math.PI / span);
  for (let y = 0; y < span; y++) for (let x = 0; x < span; x++) {
    const sx = (Math.round(x * unique / size + 5 * wave(y) + 2 * wave(x)) + unique) % unique;
    const sy = (Math.round(y * unique / size + 3 * wave(x + 10)) + unique) % unique;
    const from = (sy * size + sx) * 4;
    source.copy(texture, (y * span + x) * 4, from, from + 4);
  }
  return texture;
}

function paintMuddyShore(atlas, dest, shallow, from, edge, ripple) {
  // Silt tints the shallowest water while the sand shows through the waterline.
  const silt = (1 - smooth(clamp((edge - 2) / 16))) * 0.53;
  const sediment = [151, 122, 86];
  for (let channel = 0; channel < 3; channel++) {
    atlas[dest + channel] = Math.round(shallow[from + channel] * (1 - silt) + sediment[channel] * silt);
  }
  atlas[dest + 3] = Math.round(smooth(clamp((edge - 0.8 + ripple) / 7)) * 255);
}

async function buildWater(theme, shallowFile, deepFile, frames) {
  const world = theme === 'world', repeat = world ? 2 : 1, phases = repeat * repeat;
  const columns = 8 * phases, rows = 6 * frames;
  const atlas = Buffer.alloc(columns * rows * size * size * 4);
  const shore = Buffer.alloc(atlas.length);
  const muddyShore = theme === 'autumn' ? Buffer.alloc(atlas.length) : null;
  for (let frame = 0; frame < frames; frame++) {
    const sources = await Promise.all([readWater(shallowFile, frame), readWater(deepFile, frame)]);
    const [shallow, deep] = world ? sources.map(worldRipples) : theme === 'snow' ? sources.map(winterRipples) : sources;
    for (const [index, mask] of masks.entries()) for (let phase = 0; phase < phases; phase++) {
      const cell = (frame * 6 + Math.floor(index / 8)) * columns + phase * 8 + index % 8;
      const startX = (phase % repeat) * size, startY = Math.floor(phase / repeat) * size;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const from = ((startY + y) * size * repeat + startX + x) * 4;
        const dest = atlasOffset(cell, x, y, columns);
        const edge = distance(mask, x, y);
        const deepAmount = smooth(clamp((edge - 1.5) / (world ? 30 : 24)));
        for (let channel = 0; channel < 3; channel++) {
          atlas[dest + channel] = Math.round(shallow[from + channel] * (1 - deepAmount) + deep[from + channel] * deepAmount);
        }
        atlas[dest + 3] = 255;
        shallow.copy(shore, dest, from, from + 3);
        const ripple = (shallow[from + 1] - 122) * 0.055;
        shore[dest + 3] = Math.round(clamp((shoreDistance(mask, x, y, world ? 21 : 15) - 0.8 + ripple) / 3.4) * 255);
        if (muddyShore) paintMuddyShore(muddyShore, dest, shallow, from, shoreDistance(mask, x, y, 21), ripple);
      }
    }
  }
  await write(atlas, columns, rows, 'water-depth-' + theme + '.png');
  await write(shore, columns, rows, 'water-shore-' + theme + '.png');
  if (muddyShore) await write(muddyShore, columns, rows, 'water-shore-armycamp.png');
}

async function buildBoat(name, width, height) {
  const source = sharp(path.join(root, 'art/river-tiles-v1', name + '-original.png'));
  const { data, info } = await source.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let left = info.width, right = 0, top = info.height, bottom = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] < 128) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  const sprite = await source.extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .resize(width, height, { fit: 'fill', kernel: 'nearest' }).ensureAlpha().raw().toBuffer();
  for (let pixel = 0; pixel < sprite.length; pixel += 4) {
    if (sprite[pixel + 3] >= 128) sprite[pixel + 3] = 255;
    else sprite.fill(0, pixel, pixel + 4);
  }
  await writePixels(sprite, width, height, 'boat-' + name + '-side.png');
}

Promise.all([
  buildRoad(),
  buildBoat('skiff', 64, 24),
  buildBoat('ferry', 160, 36),
  buildBoat('sampan', 128, 56),
  buildWater('spring', 'water.png', 'deep-water.png', 3),
  ...['marsh', 'south', 'dusk', 'autumn', 'snow', 'world'].map(theme =>
    buildWater(theme, 'water-' + theme + '.png', 'water-' + theme + '-deep.png', theme === 'world' ? 2 : 3))
]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
