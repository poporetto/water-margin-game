const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const cellW = 192;
const cellH = 256;
const solid = 192;
const directions = ['front', 'left', 'right', 'back'];
const visibleHeights = [227, 226, 225, 226];
const groundedY = [254, 254, 254, 253];
const read = file => sharp(path.join(__dirname, 'sources', file)).ensureAlpha().raw().toBuffer({resolveWithObject: true});
const offset = (image, x, y) => (y * image.info.width + x) * 4;

function bounds(image, area) {
  let left = area.right, top = area.bottom, right = -1, bottom = -1;
  for (let y = area.top; y < area.bottom; y++) {
    for (let x = area.left; x < area.right; x++) {
      if (image.data[offset(image, x, y) + 3] < solid) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  assert.ok(right > left && bottom > top, 'Expected a full figure');
  return {left, top, right, bottom, height: bottom - top + 1, center: (left + right) / 2};
}

function headCenter(image, box) {
  return bounds(image, {...box, right: box.right + 1, bottom: box.top + Math.round(box.height * 0.22)}).center;
}

function isNearFigure(image, area, x, y, radius) {
  for (let sy = Math.max(area.top, y - radius); sy < Math.min(area.bottom, y + radius + 1); sy++) {
    for (let sx = Math.max(area.left, x - radius); sx < Math.min(area.right, x + radius + 1); sx++) {
      if (image.data[offset(image, sx, sy) + 3] >= solid) return true;
    }
  }
  return false;
}

function sourceCell(image, row, col, columns, separators) {
  const {width, height} = image.info;
  const area = {
    left: Math.round(col * width / columns), right: Math.round((col + 1) * width / columns),
    top: separators[row], bottom: separators[row + 1],
  };
  assert.equal(separators.at(-1), height);
  const box = bounds(image, area);
  assert.ok(box.left > area.left + 1 && box.right < area.right - 2 &&
    box.top > area.top + 1 && box.bottom < area.bottom - 2, 'Source figure crosses a cell boundary');
  return {area, box};
}

function sample(image, cell, scale, sourceX, targetX, ground) {
  const frame = {data: Buffer.alloc(cellW * cellH * 4), info: {width: cellW, height: cellH}};
  const radius = Math.ceil(1 / scale);
  for (let y = 0; y < cellH; y++) {
    const sy = Math.round(cell.box.bottom + (y - ground) / scale);
    if (sy < cell.area.top || sy >= cell.area.bottom) continue;
    for (let x = 0; x < cellW; x++) {
      const sx = Math.round(sourceX + (x - targetX) / scale);
      if (sx < cell.area.left || sx >= cell.area.right) continue;
      const from = offset(image, sx, sy);
      const alpha = image.data[from + 3];
      if (!alpha || (alpha < solid && !isNearFigure(image, cell.area, sx, sy, radius))) continue;
      assert.ok(x > 0 && x < cellW - 1, 'Frame cut off at the edge');
      image.data.copy(frame.data, offset(frame, x, y), from, from + 4);
    }
  }
  const box = bounds(frame, {left: 0, top: 0, right: cellW, bottom: cellH});
  assert.ok(Math.abs(box.bottom - ground) <= 1, 'Ground registration drifted');
  return {frame, box};
}

async function writeSheet(file, rows) {
  const width = cellW * rows[0].length;
  const height = cellH * rows.length;
  const pixels = Buffer.alloc(width * height * 4);
  rows.forEach((frames, row) => frames.forEach(({frame}, col) => {
    for (let y = 0; y < cellH; y++) {
      frame.data.copy(pixels, ((row * cellH + y) * width + col * cellW) * 4, y * cellW * 4, (y + 1) * cellW * 4);
    }
  }));
  const png = await sharp(pixels, {raw: {width, height, channels: 4}}).png().toBuffer();
  assert.ok((await sharp(png).raw().toBuffer()).equals(pixels), 'PNG did not preserve sampled RGBA');
  await fs.writeFile(path.join(__dirname, file), png);
}

async function pack() {
  const [standing, walking, axial] = await Promise.all(
    ['standing.native.png', 'walk.native.png', 'axial.native.png'].map(read));
  const standingRows = [0, 602, standing.info.height];
  const walkRows = [0, 370, 723, 1080, walking.info.height];
  const axialRows = [0, Math.floor(axial.info.height / 2), axial.info.height];
  const idle = directions.map((_, row) => {
    const cell = sourceCell(standing, row >> 1, row % 2, 2, standingRows);
    return sample(standing, cell, visibleHeights[row] / cell.box.height, cell.box.center, 95.5, groundedY[row]);
  });
  const atlas = directions.map((name, row) => {
    const variants = [0, 1, 2].map(col => sourceCell(walking, row, col, 3, walkRows));
    const height = Math.max(...variants.map(({box}) => box.height));
    const scale = visibleHeights[row] / height;
    const targetX = headCenter(idle[row].frame, idle[row].box);
    const steps = variants.map(cell => sample(walking, cell, scale, headCenter(walking, cell.box), targetX, groundedY[row]));
    if (row === 0 || row === 3) {
      const contacts = [0, 1].map(col => sourceCell(axial, row === 0 ? 0 : 1, col, 2, axialRows));
      const contactScale = visibleHeights[row] / Math.max(...contacts.map(({box}) => box.height));
      contacts.forEach((cell, col) => {
        steps[col] = sample(axial, cell, contactScale, headCenter(axial, cell.box), targetX, groundedY[row]);
      });
    }
    console.log(name, [idle[row], ...steps].map(({box}) => [box.height, box.bottom]));
    return [idle[row], ...steps];
  });
  await writeSheet('wangjin-standing.png', idle.map(frame => [frame, frame, frame]));
  await writeSheet('wangjin-walking.png', atlas);
}

pack().catch(error => { console.error(error); process.exitCode = 1; });
