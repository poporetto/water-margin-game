const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const roster = require('./roster.json');
const outfits = require('./poses.json');
const weapons = require('./weapons.json');

const density = 8;
const cellHeight = 256;
const padding = 8;
const solid = 192;
const root = path.join(__dirname, '../..');

async function read(file) {
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  return {pixels: data, width: info.width, height: info.height};
}

function solidBounds({pixels, width, height}) {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  let count = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] < solid) continue;
      count++;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (count < 1000 || minX < 2 || minY < 2 || maxX >= width - 2 || maxY >= height - 2) {
    throw Error('Expected a complete sprite with transparent margins');
  }
  return {minX, minY, maxX, maxY, count};
}

function nearSilhouette(image, x, y, radius) {
  for (let sy = Math.max(0, y - radius); sy <= Math.min(image.height - 1, y + radius); sy++) {
    for (let sx = Math.max(0, x - radius); sx <= Math.min(image.width - 1, x + radius); sx++) {
      if (image.pixels[(sy * image.width + sx) * 4 + 3] >= solid) return true;
    }
  }
  return false;
}

const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

async function pack(entry, pose) {
  const sourceFile = path.join(__dirname, 'sources', pose.source || entry.id + '.native.png');
  const [source, standing] = await Promise.all([read(sourceFile), read(path.join(root, entry.standing))]);
  const cellW = standing.width / 3, cellH = standing.height / 4;
  let head = cellH, foot = -1;
  for (let y = 0; y < cellH; y++) {
    for (let x = 0; x < cellW; x++) {
      if (standing.pixels[((y + cellH) * standing.width + x) * 4 + 3] < solid) continue;
      head = Math.min(head, y);
      foot = Math.max(foot, y);
    }
  }
  const neutralHeight = (foot - head + 1) * cellHeight / cellH;
  const {anchorX, crownY, footY, stance = 0.94} = pose;
  if (!Number.isFinite(anchorX) || !Number.isFinite(footY) || !(footY > crownY)) {
    throw Error('Expected reviewed torso center, crown and planted-foot coordinates');
  }
  const bounds = solidBounds(source);
  if (anchorX < bounds.minX || anchorX > bounds.maxX || Math.abs(footY - bounds.maxY) > source.height / 10) {
    throw Error('The body center or ground line falls outside the sprite');
  }
  const scale = neutralHeight * stance / (footY - crownY + 1);
  const radius = Math.max(2, Math.ceil(1.7 / scale));
  const extentX = Math.max(anchorX - bounds.minX, bounds.maxX - anchorX) * scale + padding;
  const width = Math.max(192, Math.ceil(2 * extentX / density) * density);
  const below = Math.max(0, Math.ceil((bounds.maxY - footY) * scale));
  const above = Math.ceil((footY - bounds.minY) * scale);
  const height = Math.max(cellHeight, Math.ceil((above + below + 2 * padding) / density) * density);
  const bottom = height - padding - below;
  const pixels = Buffer.alloc(width * height * 4);
  let copied = 0;
  let trimmed = 0;
  for (let y = 0; y < height; y++) {
    const sy = Math.round(footY + (y - bottom) / scale);
    if (sy < 0 || sy >= source.height) continue;
    for (let x = 0; x < width; x++) {
      const sx = Math.round(anchorX + (x - width / 2) / scale);
      if (sx < 0 || sx >= source.width) continue;
      const input = (sy * source.width + sx) * 4;
      const alpha = source.pixels[input + 3];
      if (!alpha) continue;
      if (alpha < solid && !nearSilhouette(source, sx, sy, radius)) {
        trimmed++;
        continue;
      }
      if (!x || !y || x === width - 1 || y === height - 1) throw Error('Export touches the cell edge');
      source.pixels.copy(pixels, (y * width + x) * 4, input, input + 4);
      copied++;
    }
  }
  solidBounds({pixels, width, height});
  const output = await sharp(pixels, {raw: {width, height, channels: 4}}).png().toBuffer();
  if (!(await sharp(output).raw().toBuffer()).equals(pixels)) throw Error('PNG RGBA changed in encoding');
  await fs.writeFile(path.join(__dirname, 'candidates', entry.id + '.png'), output);
  return {width, height, artScale: density, footY: bottom, neutralHeight, scale,
    source: path.relative(__dirname, sourceFile), sourceSha256: sha(await fs.readFile(sourceFile)),
    sha256: sha(output), copied, trimmed};
}

async function run() {
  const selected = new Set(process.argv.slice(2));
  const results = [];
  for (const entry of roster) {
    const pose = outfits[entry.id];
    if (!pose || (selected.size && !selected.has(entry.id))) continue;
    if (pose.status === 'hold') continue;
    const packed = await pack(entry, pose);
    const equipment = weapons[entry.id];
    const record = {...entry, weapon:equipment.weapon, chapter:equipment.source,
      evidence:equipment.evidence, status:pose.status, ...packed};
    results.push(record);
    console.log(entry.id, packed.width + '×' + packed.height, pose.status);
  }
  if (selected.size) {
    await fs.writeFile(path.join(root, 'art/field-sprite-repack-v1/battle-validation.json'),
      JSON.stringify(results, null, 2) + '\n');
    return;
  }
  const reviewed = results.filter(record => record.status === 'review');
  const files = new Set(await fs.readdir(path.join(__dirname, 'sources')));
  const progress = {total:roster.length, review:reviewed.map(entry => entry.id),
    held:roster.filter(entry => outfits[entry.id]?.status === 'hold')
      .map(entry => ({id:entry.id, reason:outfits[entry.id].reason})),
    pendingReview:roster.filter(entry => !outfits[entry.id]?.status && files.has(entry.id + '.native.png'))
      .map(entry => entry.id),
    pendingGeneration:roster.filter(entry => !files.has(entry.id + '.native.png'))
      .map(entry => entry.id)};
  await fs.writeFile(path.join(__dirname, 'catalog.js'), 'window.BATTLE_POSES = ' +
    JSON.stringify({total:roster.length, poses:reviewed}, null, 2) + ';\n');
  await fs.writeFile(path.join(__dirname, 'validation.json'), JSON.stringify(results, null, 2) + '\n');
  await fs.writeFile(path.join(__dirname, 'progress.json'), JSON.stringify(progress, null, 2) + '\n');
}

run().catch(error => {console.error(error);process.exitCode = 1;});
