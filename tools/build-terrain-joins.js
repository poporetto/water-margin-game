// Build repeating textures and alpha masks for ground that meets another material.
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const tiles = 'assets/tiles/32';
const size = 32, period = size * 3;
const sides = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]];
const corners = [[1, -1, 16, 3], [1, 1, 32, 6], [-1, 1, 64, 12], [-1, -1, 128, 9]];
const masks = [...new Set(Array.from({ length: 256 }, (_, mask) => {
  for (const [, , corner, edges] of corners) if ((mask & edges) !== edges) mask &= ~corner;
  return mask;
}))];
const clamp = (value, maximum = 1) => Math.max(0, Math.min(maximum, value));
const smooth = t => t * t * (3 - 2 * t);

const themes = [
  { grass: 'ground', count: 4, road: [174, 142, 98] },
  { grass: 'seasonal-ground', count: 2, road: [148, 113, 75] },
  { grass: 'seasonal-ground', row: 1, count: 2, road: [147, 133, 120] },
  { grass: 'regional-dusk', count: 4, road: [147, 123, 90] },
  { grass: 'regional-marsh', count: 4, road: [148, 121, 91] },
  { grass: 'regional-south', count: 4, road: null },
  { grass: 'ground', count: 4, tint: [127, 130, 75], road: [157, 133, 96] },
  { grass: 'seasonal-ground', row: 2, count: 3, road: [174, 137, 87] }
];

async function write(data, width, height, name) {
  const png = await sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
  for (const directory of [tiles, 'docs/' + tiles]) {
    await fs.writeFile(path.join(root, directory, name + '.png'), png);
  }
}

async function read(file, column, row) {
  return sharp(path.join(root, tiles, file + '.png')).extract({
    left: column * size, top: row * size, width: size, height: size
  }).ensureAlpha().raw().toBuffer();
}

function mean(image) {
  const sum = [0, 0, 0];
  for (let offset = 0; offset < image.length; offset += 4) {
    for (let channel = 0; channel < 3; channel++) sum[channel] += image[offset + channel];
  }
  return sum.map(value => value / (image.length / 4));
}

function tone(image, target, contrast = 1) {
  const center = mean(image), pixels = Buffer.from(image);
  for (let offset = 0; offset < image.length; offset += 4) {
    for (let channel = 0; channel < 3; channel++) {
      pixels[offset + channel] = Math.round(clamp(target[channel] + contrast * (image[offset + channel] - center[channel]), 255));
    }
  }
  return pixels;
}

function roadWeather(image, snow) {
  // Broad patches add wear across tile boundaries. Smaller mottles let the
  // winter surface read as packed snow and exposed earth.
  const wave = (x, y) => Math.cos((x + y) * 2 * Math.PI / period);
  for (let y = 0; y < period; y++) for (let x = 0; x < period; x++) {
    const offset = (y * period + x) * 4;
    const wear = wave(x, y * 2) * 3 + wave(x * 3, -y) * 2;
    const frost = snow ? Math.max(0, wave(x * 5, y * 4) + wave(-x * 2, y * 5) - 0.95) * 6 : 0;
    for (let channel = 0; channel < 3; channel++) {
      image[offset + channel] = Math.round(clamp(image[offset + channel] + wear + frost * (channel === 2 ? 1.3 : 1), 255));
    }
  }
  return image;
}

function quilt(sources) {
  const center = mean(Buffer.concat(sources));
  const patches = sources.map(source => tone(source, center));
  const output = Buffer.alloc(period * period * 4);
  const step = 24, overlap = size - step, repeats = period / step;
  const samples = coord => {
    const index = Math.floor(coord / step), local = coord % step;
    if (local >= overlap) return [[index, local, 1]];
    const amount = smooth((local + 0.5) / overlap);
    return [[index, local, amount], [(index + repeats - 1) % repeats, local + step, 1 - amount]];
  };
  const axis = Array.from({length: period}, (_, i) => samples(i));
  for (let y = 0; y < period; y++) for (let x = 0; x < period; x++) {
    const rgb = [0, 0, 0];
    for (const [row, sy, wy] of axis[y]) for (const [col, sx, wx] of axis[x]) {
      const patch = patches[(row * 7 + col * 11 + row * col * 3) % patches.length];
      for (let channel = 0; channel < 3; channel++) {
        rgb[channel] += patch[(sy * size + sx) * 4 + channel] * wx * wy;
      }
    }
    const offset = (y * period + x) * 4;
    for (let channel = 0; channel < 3; channel++) output[offset + channel] = Math.round(rgb[channel]);
    output[offset + 3] = 255;
  }
  return output;
}

function place(atlas, width, pixels, x, y) {
  for (let row = 0; row < period; row++) {
    pixels.copy(atlas, ((y + row) * width + x) * 4, row * period * 4, (row + 1) * period * 4);
  }
}

async function roadSource() {
  // Full-neighbour cells from the approved southern road sheet already form one continuous period.
  const { data, info } = await sharp(path.join(root, tiles, 'road-south.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const output = Buffer.alloc(period * period * 4);
  const first = masks.indexOf(255) * 9;
  for (let phase = 0; phase < 9; phase++) {
    const cell = first + phase;
    for (let row = 0; row < size; row++) {
      const from = ((Math.floor(cell / 16) * size + row) * info.width + (cell % 16) * size) * 4;
      const to = ((Math.floor(phase / 3) * size + row) * period + (phase % 3) * size) * 4;
      data.copy(output, to, from, from + size * 4);
    }
  }
  return output;
}

async function buildTextures() {
  const width = themes.length * period, height = 3 * period;
  const atlas = Buffer.alloc(width * height * 4);
  const earth = await roadSource();
  for (const [i, theme] of themes.entries()) {
    const variants = await Promise.all(Array.from({ length: theme.count }, (_, column) => read(theme.grass, column, theme.row || 0)));
    const grass = quilt(variants), painting = theme.tint ? tone(grass, theme.tint, 0.82) : grass;
    const dark = tone(painting, mean(painting).map(value => value * 0.92), 1);
    const road = i === themes.length - 1 ? quilt([await read('seasonal-ground', 3, 2)]) : earth;
    place(atlas, width, painting, i * period, 0);
    place(atlas, width, dark, i * period, period);
    place(atlas, width, roadWeather(tone(road, theme.road || mean(road), i === 2 ? 0.78 : 1.08), i === 2), i * period, 2 * period);
  }
  // Sand and scorched soil use shared textures at the same scale as the regional terrain.
  const common = Buffer.alloc(width * period * 4);
  const sand = quilt(await Promise.all([read('surfaces', 0, 0), read('surfaces', 1, 0)]));
  place(common, width, sand, 0, 0);
  place(common, width, quilt(await Promise.all([read('surfaces', 0, 1), read('surfaces', 1, 1)])), period, 0);
  const wood = await Promise.all([0, 1, 2].map(col => read('surfaces', col, 2)));
  const stone = await Promise.all([0, 1].map(col => read('surfaces', col, 3)));
  place(common, width, floorPeriod(wood), period * 2, 0);
  place(common, width, floorPeriod(stone), period * 3, 0);
  place(common, width, tone(sand, [146, 111, 76], 0.92), period * 4, 0);
  await write(Buffer.concat([atlas, common]), width, height + period, 'terrain-textures');
}

function floorPeriod(variants) {
  // Keep full plank courses and flagstone joints. Avoid doubling the single
  // shared row and column already drawn at the opposite end of every source.
  const output = Buffer.alloc(period * period * 4);
  for (let y = 0; y < period; y++) for (let x = 0; x < period; x++) {
    const variant = variants[(Math.floor(y / size) * 2 + Math.floor(x / size)) % variants.length];
    const sx = Math.floor(((x % size) + 0.5) * (size - 1) / size);
    const sy = Math.floor(((y % size) + 0.5) * (size - 1) / size);
    const from = (sy * size + sx) * 4;
    variant.copy(output, (y * period + x) * 4, from, from + 4);
  }
  return output;
}

function distance(mask, x, y, radius) {
  let nearest = Infinity;
  for (const [dx, dy, edge] of sides) {
    if (mask & edge) continue;
    const distance = dx < 0 ? x : dx > 0 ? size - x : dy < 0 ? y : size - y;
    nearest = Math.min(nearest, distance);
  }
  for (const [dx, dy, corner, edges] of corners) {
    const horizontal = dx < 0 ? x : size - x, vertical = dy < 0 ? y : size - y;
    if (!(mask & edges) && horizontal < radius && vertical < radius) {
      nearest = Math.min(nearest, radius - Math.hypot(radius - horizontal, radius - vertical));
    } else if (!(mask & corner) && (mask & edges) === edges) {
      nearest = Math.min(nearest, Math.hypot(horizontal, vertical) - radius * 0.25);
    }
  }
  return nearest;
}

async function buildMasks() {
  const styles = [
    { inset: 2.4, fade: 4.5, radius: 15, grit: 2.4 }, // Trail and loose ground.
    { inset: 0.7, fade: 2.2, radius: 7, grit: 1.3 }, // Stone curbs, garden borders.
    { inset: 0.8, fade: 3.8, radius: 17, grit: 3.0 } // Cliff stone and scree.
  ];
  const width = size * 8, height = size * 6 * styles.length;
  const atlas = Buffer.alloc(width * height * 4, 255);
  for (const [style, rule] of styles.entries()) for (const [cell, mask] of masks.entries()) {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const d = distance(mask, x + 0.5, y + 0.5, rule.radius);
      const grit = Math.sin(x * 1.8 + y * 3.1) * Math.cos(x * 2.7 - y * 0.7) * rule.grit;
      const alpha = smooth(clamp((d - rule.inset + grit) / rule.fade));
      const column = (cell % 8) * size + x;
      const row = (style * 6 + Math.floor(cell / 8)) * size + y;
      atlas[(row * width + column) * 4 + 3] = Math.round(alpha * 4) * 255 / 4;
    }
  }
  await write(atlas, width, height, 'terrain-joins');
}

Promise.all([buildTextures(), buildMasks()]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
