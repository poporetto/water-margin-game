const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const roster = new Map(require('./roster.json').map(entry => [entry.id, entry]));

const creatureHeight = {
  wolf: 142, boar: 133, snake: 84, eagle: 146, bear: 205, monkey: 154,
  bat: 96, spirit: 151, crocodile: 97, toad: 85, tiger: 160,
  horse: 199, oxboy: 213, demonqi: 180, golem: 239,
};
const sizes = { dog: 96, tiger_cub: 94, snake2: 108 };
const solidAlpha = 200;
const edgeMargin = 2;

function findBounds(pixels, stride, region) {
  let left = region.right, right = -1, top = region.bottom, bottom = -1;
  let opaque = 0;
  for (let y = region.top; y < region.bottom; y++) {
    for (let x = region.left; x < region.right; x++) {
      const alpha = pixels[(y * stride + x) * 4 + 3];
      if (alpha < solidAlpha) continue;
      opaque++;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (opaque < 1000) throw Error('Too few opaque pixels for a sprite');
  if (left < region.left + edgeMargin || top < region.top + edgeMargin ||
      right >= region.right - edgeMargin || bottom >= region.bottom - edgeMargin) {
    throw Error('The silhouette reaches the source cell edge');
  }
  return {
    left: left - edgeMargin, top: top - edgeMargin,
    width: right - left + 1 + edgeMargin * 2, height: bottom - top + 1 + edgeMargin * 2,
  };
}

function keepPixel(pixels, stride, x, y, region) {
  const alpha = pixels[(y * stride + x) * 4 + 3];
  if (alpha === 0 || alpha >= solidAlpha) return alpha > 0;
  for (let sy = Math.max(region.top, y - edgeMargin); sy < Math.min(region.bottom, y + edgeMargin + 1); sy++) {
    for (let sx = Math.max(region.left, x - edgeMargin); sx < Math.min(region.right, x + edgeMargin + 1); sx++) {
      if (pixels[(sy * stride + sx) * 4 + 3] >= solidAlpha) return true;
    }
  }
  return false;
}

function findGutter(pixels, stride, region, axis) {
  const start = axis === 'x' ? region.left : region.top;
  const end = axis === 'x' ? region.right : region.bottom;
  const length = end - start;
  const blocked = new Uint8Array(length);
  for (let y = region.top; y < region.bottom; y++) {
    for (let x = region.left; x < region.right; x++) {
      if (pixels[(y * stride + x) * 4 + 3] >= solidAlpha) blocked[(axis === 'x' ? x : y) - start] = 1;
    }
  }
  const middle = Math.floor(length / 2);
  const radius = Math.floor(length / 6);
  for (let delta = 0; delta <= radius; delta++) {
    for (const cut of [middle - delta, middle + delta]) {
      const gutter = blocked.subarray(cut - edgeMargin, cut + edgeMargin);
      if (gutter.every(value => !value)) return start + cut;
    }
  }
  return start + middle;
}

async function pack(sourceFile, ids) {
  const source = await sharp(sourceFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: stride, height: sourceHeight } = source.info;
  const cols = ids.length === 1 ? 1 : 2;
  const rows = Math.ceil(ids.length / cols);
  const full = { left: 0, top: 0, right: stride, bottom: sourceHeight };
  const middle = rows === 2 ? findGutter(source.data, stride, full, 'y') : sourceHeight;
  const bands = rows === 2 ? [{ ...full, bottom: middle }, { ...full, top: middle }] : [full];
  const boundaries = bands.map(band => cols === 2 ? findGutter(source.data, stride, band, 'x') : stride);
  for (const [i, id] of ids.entries()) {
    const entry = roster.get(id);
    if (!entry) throw Error('Unknown sprite ' + id);
    const row = Math.floor(i / cols);
    const region = { ...bands[row] };
    if (i % cols === 0) region.right = boundaries[row];
    else region.left = boundaries[row];
    try {
      const bounds = findBounds(source.data, stride, region);
      const target = sizes[id] ?? creatureHeight[entry.sprite.art] ?? ({ small: 170, big: 228 }[entry.sprite.look?.build] ?? 211);
      const scale = target / bounds.height;
      const spriteWidth = Math.round(bounds.width * scale);
      const width = Math.max(192, Math.ceil((spriteWidth + 16) / 8) * 8);
      const height = 256;
      const left = Math.floor((width - spriteWidth) / 2);
      const top = height - target - 4;
      const result = Buffer.alloc(width * height * 4);
      for (let y = 0; y < target; y++) {
        const sy = bounds.top + Math.floor((y + 0.5) * bounds.height / target);
        for (let x = 0; x < spriteWidth; x++) {
          const sx = bounds.left + Math.floor((x + 0.5) * bounds.width / spriteWidth);
          const offset = (sy * stride + sx) * 4;
          if (!keepPixel(source.data, stride, sx, sy, region)) continue;
          source.data.copy(result, ((top + y) * width + left + x) * 4, offset, offset + 4);
        }
      }
      const output = await sharp(result, { raw: { width, height, channels: 4 } }).png().toBuffer();
      const roundTrip = await sharp(output).raw().toBuffer();
      if (!roundTrip.equals(result)) throw Error('PNG altered RGBA values');
      const directory = path.join(__dirname, 'candidates', id);
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(path.join(directory, entry.filename), output);
      await fs.writeFile(path.join(directory, 'packing.json'), JSON.stringify({
        source: path.relative(__dirname, sourceFile), region, bounds, width, height, scale,
        solidAlpha, edgeMargin, sampler: 'Nearest source RGBA, with background speckles outside the silhouette edge removed',
      }, null, 2) + '\n');
      console.log(id + ' ' + width + 'x' + height);
    } catch (err) {
      console.error(id + ' held: ' + err.message);
      process.exitCode = 1;
    }
  }
}

const [source, ...ids] = process.argv.slice(2);
if (!source || ids.length < 1 || ids.length > 4) throw Error('Usage: node pack-static.cjs SOURCE ID…');
pack(path.resolve(source), ids);
