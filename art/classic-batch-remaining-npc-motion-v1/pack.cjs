const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const sharp = require('sharp');
const art = path.dirname(__dirname);
const batchDirectory = process.env.WM_WALK_BATCH ? path.resolve(process.env.WM_WALK_BATCH) : __dirname;
const roster = batchDirectory === __dirname
  ? require('../classic-batch-remaining-npcs-v1/roster.json')
  : require(path.join(batchDirectory, 'batch.json'));
const existingPipeline = path.join(art, 'classic-batch-story-npc-motion-v1');
const directions = ['front', 'left', 'right', 'back'];
const id = process.argv[2];
const entry = roster.find(character => character.id === id);
if (!entry || entry.walking === false) throw Error('Pass one walking roster ID');
const dir = path.join(batchDirectory, 'candidates', id);
const standing = path.join(art, entry.folder);
const load = file => JSON.parse(fs.readFileSync(file));

function rowBands(raw) {
  const heights = [];
  const { width, height } = raw.info;
  for (let y = 0; y < height; y++) {
    let foreground = 0;
    for (let x = 0; x < width; x++) if (raw.data[(y * width + x) * 4 + 3] >= 200) foreground++;
    heights.push(foreground);
  }
  const periods = [];
  let start = 0;
  while (start < heights.length) {
    if (heights[start]) {
      start++;
      continue;
    }
    let end = start + 1;
    while (end < heights.length && heights[end] === 0) end++;
    if (end - start >= 5) periods.push((start + end) >> 1);
    start = end;
  }
  const cuts = [0];
  for (let row = 1; row < directions.length; row++) {
    const center = height * row / directions.length;
    const candidates = periods.filter(cut => Math.abs(cut - center) < height / 12);
    const closest = candidates.sort((a, b) => Math.abs(a - center) - Math.abs(b - center))[0];
    if (closest === undefined) throw Error('No transparent gutter before ' + directions[row] + ' row');
    cuts.push(closest);
  }
  cuts.push(height);
  return directions.map((_, i) => ({ left: 0, width, top: cuts[i], height: cuts[i + 1] - cuts[i] }));
}

function sourceRecord() {
  const packed = load(path.join(standing, 'packing.json')).records.find(record => record.character === entry.npcId);
  const verified = load(path.join(standing, 'asset-checks.json'));
  const approved = path.relative(dir, standing);
  return {
    character: id,
    standingPrefix: entry.npcId,
    approved,
    native: Object.fromEntries(['front', 'left', 'back'].map((direction, index) => [
      direction, { source: path.join(approved, packed.source), bounds: packed.bounds[index] },
    ])),
    standingNeutralSHA256: entry.standingNeutralSHA256
      ?? Object.fromEntries(verified.frames.map(frame => [frame.facing, frame.sha256])),
    standingSheetSHA256: entry.standingSheetSHA256 ?? verified.sheetSha256,
  };
}

function run(script, ...args) {
  const child = spawnSync(process.execPath, [path.join(existingPipeline, script), ...args], { stdio: 'inherit' });
  if (child.status !== 0) throw Error(script + ' failed for ' + id);
}

async function pack() {
  const rawFile = process.argv[3] ?? 'walk-original.png';
  const overrides = Object.fromEntries(process.argv.slice(4).map(argument => argument.split('=')));
  const sprite = await sharp(path.join(dir, rawFile)).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const bands = rowBands(sprite);
  for (const [i, direction] of directions.entries()) {
    const target = path.join(dir, direction + '-raw.png');
    if (overrides[direction]) fs.copyFileSync(path.join(dir, overrides[direction]), target);
    else await sharp(sprite.data, { raw: sprite.info }).extract(bands[i]).png().toFile(target);
  }
  const source = { ...sourceRecord(), generatedAtlas: rawFile, directionRevisions: overrides };
  fs.writeFileSync(path.join(dir, 'source.json'), JSON.stringify(source, null, 2) + '\n');
  run('pack-motion.cjs', dir);
  run('validate-motion.cjs', dir);
  run('render-game-contact.cjs', id, dir);
}

pack().catch(error => {
  console.error(id + ': ' + error.message);
  process.exitCode = 1;
});
