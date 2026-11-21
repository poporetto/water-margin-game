const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const dir = path.resolve(process.argv[2] || '');
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'source.json')));
const directions = ['front', 'left', 'right', 'back'];
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const rgba = file => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const color = (bytes, offset) => bytes.readUInt32BE(offset);

(async () => {
  const sheet = await rgba(path.join(dir, `${cfg.character}-walking.png`));
  assert.equal(sheet.info.width, 576);
  assert.equal(sheet.info.height, 1024);
  const checks = [];
  for (let row = 0; row < directions.length; row++) {
    const direction = directions[row];
    const native = await rgba(path.join(dir, `${direction}-raw.png`));
    const nativeColors = new Set();
    for (let offset = 0; offset < native.data.length; offset += 4) {
      if (native.data[offset + 3]) nativeColors.add(color(native.data, offset));
    }
    const frames = [];
    const stats = [];
    for (let column = 0; column < 3; column++) {
      const file = path.join(dir, `${direction}-${column}.png`);
      const frame = await rgba(file);
      assert.equal(frame.info.width, 192);
      assert.equal(frame.info.height, 256);
      let left = 192, right = -1, top = 256, bottom = -1, visible = 0, sourceColors = true;
      for (let y = 0; y < 256; y++) {
        const local = y * 192 * 4;
        const atlas = ((row * 256 + y) * 576 + column * 192) * 4;
        assert(frame.data.subarray(local, local + 768).equals(sheet.data.subarray(atlas, atlas + 768)), `${direction}-${column} atlas bytes differ`);
        for (let x = 0; x < 192; x++) {
          const offset = local + x * 4;
          if (frame.data[offset + 3] >= 200) {
            visible++;
            left = Math.min(left, x); right = Math.max(right, x);
            top = Math.min(top, y); bottom = Math.max(bottom, y);
          }
          if (column > 0 || direction === 'right') {
            if (frame.data[offset + 3] && !nativeColors.has(color(frame.data, offset))) sourceColors = false;
          }
        }
      }
      assert(visible > 1500, `${direction}-${column} is too small`);
      assert(left > 0 && right < 191 && top > 0 && bottom < 256, `${direction}-${column} clips an edge`);
      assert(sourceColors, `${direction}-${column} changed native RGBA colors`);
      frames.push(frame.data);
      stats.push({ bounds: { left, right, top, bottom }, visible, sourceColors });
    }
    if (direction !== 'right') {
      const original = path.resolve(dir, cfg.approved, `${cfg.standingPrefix}-${direction}.png`);
      assert.equal(digest(fs.readFileSync(path.join(dir, `${direction}-0.png`))), digest(fs.readFileSync(original)), `${direction} neutral changed`);
      assert.equal(digest(fs.readFileSync(original)), cfg.standingNeutralSHA256[direction], `${direction} standing source changed`);
    }
    assert(!frames[0].equals(frames[1]) && !frames[0].equals(frames[2]) && !frames[1].equals(frames[2]), `${direction} duplicate cells`);
    checks.push({ direction, exactApprovedNeutral: direction !== 'right', distinctFrames: true, noClipping: true, stats });
  }
  const report = { frame: [192, 256], sheet: [576, 1024], losslessPacking: true, nativeRGBAColors: true, checks,
    manualReview: ['Facing and alternating gait', 'Head/body proportions', 'Transparency and game-background appearance'] };
  fs.writeFileSync(path.join(dir, 'validation.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${cfg.character} PASS: 12 unique cells, 3 exact neutrals, native RGBA colors, lossless atlas`);
})().catch(error => { console.error(error); process.exitCode = 1; });
