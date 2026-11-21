const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const dir = __dirname;
const root = path.resolve(dir, '../..');
const directions = ['front', 'left', 'back'];
const cellW = 192, cellH = 256;

async function readRGBA(file) {
  return sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function boundsOver(data, width, height, threshold) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] <= threshold) continue;
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  if (right < left) throw Error('Empty cutout');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function writeRGBA(buffer, width, height, file) {
  await sharp(buffer, { raw: { width, height, channels: 4 } }).png().toFile(file);
}

async function main() {
  const reports = [];
  const backgrounds = await sharp(path.join(root, 'art/luda-classic-motion-v1/game-liangshan.png'))
    .extract({ left: 180, top: 30, width: 220, height: 260 }).ensureAlpha().raw().toBuffer();
  const game = Buffer.alloc(660 * 520 * 4);
  const detail = Buffer.alloc(576 * 512 * 4);
  for (const [index, direction] of directions.entries()) {
    const rawFile = path.join(dir, `${direction}-cutout-raw.png`);
    const originalFile = path.join(root, `art/npc-daoistA-classic-v1/npc-daoistA-${direction}.png`);
    const raw = await readRGBA(rawFile);
    const original = await readRGBA(originalFile);
    const b = boundsOver(raw.data, raw.info.width, raw.info.height, 16);
    const targetHeight = 215;
    const targetWidth = Math.round(b.width * targetHeight / b.height);
    if (targetWidth > cellW) throw Error(`${direction} too wide`);
    const left = Math.floor((cellW - targetWidth) / 2), top = 40;
    const out = Buffer.alloc(cellW * cellH * 4);
    for (let y = 0; y < targetHeight; y++) for (let x = 0; x < targetWidth; x++) {
      const sx = b.left + Math.min(b.width - 1, Math.floor((x + 0.5) * b.width / targetWidth));
      const sy = b.top + Math.min(b.height - 1, Math.floor((y + 0.5) * b.height / targetHeight));
      const si = (sy * raw.info.width + sx) * 4;
      const di = ((top + y) * cellW + left + x) * 4;
      raw.data.copy(out, di, si, si + 4);
    }
    await writeRGBA(out, cellW, cellH, path.join(dir, `${direction}-proposal.png`));
    reports.push({ direction, promptFile: `${direction}-cutout-prompt.txt`, rawFile: path.basename(rawFile), rawSize: [raw.info.width, raw.info.height], rawBounds: b,
      proposalFile: `${direction}-proposal.png`, proposalSize: [cellW, cellH], figureSize: [targetWidth, targetHeight],
      figureOrigin: [left, top], originalFile: path.relative(dir, originalFile), originalUnchanged: true });
    for (const [row, img] of [original.data, out].entries()) {
      const dx = index * cellW, dy = row * cellH;
      for (let y = 0; y < cellH; y++) img.copy(detail, ((dy + y) * 576 + dx) * 4, y * cellW * 4, (y + 1) * cellW * 4);
      const gx = index * 220, gy = row * 260;
      for (let y = 0; y < 260; y++) backgrounds.copy(game, ((gy + y) * 660 + gx) * 4, y * 220 * 4, (y + 1) * 220 * 4);
      const layer = await sharp(img, { raw: { width: cellW, height: cellH, channels: 4 } })
        .resize(96, 128, { kernel: 'nearest' }).ensureAlpha().raw().toBuffer();
      for (let y = 0; y < 128; y++) for (let x = 0; x < 96; x++) {
        const si = (y * 96 + x) * 4;
        const a = layer[si + 3] / 255;
        const di = ((gy + 102 + y) * 660 + gx + 62 + x) * 4;
        for (let c = 0; c < 3; c++) game[di + c] = Math.round(layer[si + c] * a + game[di + c] * (1 - a));
        game[di + 3] = 255;
      }
    }
  }
  await writeRGBA(game, 660, 520, path.join(dir, 'game-comparison.png'));
  await writeRGBA(detail, 576, 512, path.join(dir, 'detail-comparison.png'));
  fs.writeFileSync(path.join(dir, 'proposal.json'), JSON.stringify({
    character: 'npc-daoistA', status: 'user-approved-standing-views',
    comparisonRows: ['unchanged approved original', 'new imagegen transparent cutout proposal'],
    columns: directions, standingSourcesUnchanged: true,
    walkingReview: '../npc-daoistA-classic-motion-v2/npc-daoistA-walking.png',
    rejectedFirstAttempt: { prompt: 'prompt.txt', raw: 'triptych-raw.png', reason: 'Full-triptych edit retained the tinted alpha haze.' },
    comparisonFiles: ['game-comparison.png', 'detail-comparison.png'],
    processing: 'Nearest sample from new native imagegen cutouts into 192x256 RGBA; no palette reduction; no edits to approved assets',
    directions: reports,
  }, null, 2) + '\n');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
