const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const frameWidth = 192;
const frameHeight = 256;
const alphaCutoff = 192;
const read = filename => sharp(path.join(__dirname, filename)).ensureAlpha()
  .raw().toBuffer({resolveWithObject: true});

function cell(image, row, column) {
  const {width, height} = image.info;
  return {
    left: Math.round(column * width / 4),
    right: Math.round((column + 1) * width / 4),
    top: Math.round(row * height / 4),
    bottom: Math.round((row + 1) * height / 4),
  };
}

function offset(image, x, y) {
  return (y * image.info.width + x) * 4;
}

function measure(image, area) {
  let left = area.right, right = area.left, top = area.bottom, bottom = area.top;
  for (let y = area.top; y < area.bottom; y++) {
    for (let x = area.left; x < area.right; x++) {
      if (image.data[offset(image, x, y) + 3] < alphaCutoff) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  assert.ok(right > left && bottom > top, 'Expected a visible sprite');
  return {left, right, top, bottom, height: bottom - top + 1, center: (left + right) / 2, width: right - left + 1};
}

function head(image, box) {
  return measure(image, {...box, right: box.right + 1, bottom: box.top + Math.round(box.height * 0.22)});
}

function touchesSilhouette(image, area, x, y) {
  for (let yy = Math.max(area.top, y - 2); yy <= Math.min(area.bottom - 1, y + 2); yy++) {
    for (let xx = Math.max(area.left, x - 2); xx <= Math.min(area.right - 1, x + 2); xx++) {
      if (image.data[offset(image, xx, yy) + 3] >= alphaCutoff) return true;
    }
  }
  return false;
}

function replaceFrame(original, corrected, sourceCell, output, row, column, size = 1) {
  const targetCell = cell(original, row, column);
  const target = measure(original, targetCell);
  const source = measure(corrected, sourceCell);
  const targetHead = head(original, target);
  const sourceHead = head(corrected, source);
  const scale = target.height * size / source.height;

  for (let y = targetCell.top; y < targetCell.bottom; y++) {
    for (let x = targetCell.left; x < targetCell.right; x++) {
      const dest = offset(original, x, y);
      output.fill(0, dest, dest + 4);
      const sx = Math.round(sourceHead.center + (x - targetHead.center) / scale);
      const sy = Math.round(source.bottom + (y - target.bottom) / scale);
      if (sx < sourceCell.left || sx >= sourceCell.right || sy < sourceCell.top || sy >= sourceCell.bottom) continue;
      const at = offset(corrected, sx, sy);
      const alpha = corrected.data[at + 3];
      if (alpha === 0 || (alpha < alphaCutoff && !touchesSilhouette(corrected, sourceCell, sx, sy))) continue;
      corrected.data.copy(output, dest, at, at + 4);
    }
  }

  const composed = {...original, data: output};
  const packed = measure(composed, targetCell);
  assert.ok(Math.abs(packed.bottom - target.bottom) <= 1, 'Foot anchor moved');
  assert.ok(packed.left > targetCell.left && packed.right < targetCell.right - 1, 'Frame clips horizontally');
  console.log({row, column, height: [target.height, packed.height],
    headWidth: [targetHead.width, head(composed, packed).width]});
}

async function pack() {
  const [original, corrected, front] = await Promise.all([
    read('../daizong-classic-motion-v3/daizong-walking.png'),
    read('sources/daizong-tone.native.png'),
    read('sources/daizong-front-tone.native.png'),
  ]);
  assert.equal(original.info.width, frameWidth * 4);
  assert.equal(original.info.height, frameHeight * 4);
  const output = Buffer.from(original.data);
  replaceFrame(original, front, {
    left: Math.floor(front.info.width / 2), right: front.info.width, top: 0, bottom: front.info.height,
  }, output, 0, 3);
  for (const row of [1, 2, 3]) replaceFrame(original, corrected, cell(corrected, row, 3), output, row, 3);
  for (const row of [1, 2]) replaceFrame(original, corrected, cell(corrected, row, 2), output, row, 2, 0.96);

  const packed = await sharp(output, {raw: original.info}).png().toBuffer();
  assert.deepEqual(await sharp(packed).raw().toBuffer(), output);
  fs.writeFileSync(path.join(__dirname, 'daizong-walking.png'), packed);
}

pack().catch(error => { console.error(error); process.exitCode = 1; });
