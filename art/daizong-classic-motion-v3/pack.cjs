const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const frameWidth = 192;
const frameHeight = 256;
const columns = 4;
const solid = 192;

const read = file => sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true});
const png = (data, width, height) => sharp(data, {raw: {width, height, channels: 4}}).png().toBuffer();

function crop(pixels, x, y, width, height) {
  const data = Buffer.alloc(width * height * 4);
  for (let row = 0; row < height; row++) {
    const offset = ((y + row) * pixels.info.width + x) * 4;
    pixels.data.copy(data, row * width * 4, offset, offset + width * 4);
  }
  return {data, info: {width, height}};
}

function bounds({data, info: {width, height}}, top = 0, bottom = height) {
  let left = width, right = -1, first = height, last = -1;
  for (let y = top; y < bottom; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < solid) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      first = Math.min(first, y);
      last = Math.max(last, y);
    }
  }
  assert.ok(right > left && last > first, 'Expected one visible figure');
  return {left, right, top: first, bottom: last, height: last - first + 1, center: (left + right) / 2};
}

function sampleFrame(source, neutral) {
  const box = bounds(source);
  const reference = bounds(neutral);
  assert.ok(box.top > 1 && box.left > 1 && box.right < source.info.width - 2 &&
    box.bottom < source.info.height - 2, 'Figure touches its input cell edge');
  const scale = reference.height / box.height;
  const referenceHead = bounds(neutral, reference.top, reference.top + Math.round(reference.height * 0.22));
  const sourceHead = bounds(source, box.top, box.top + Math.round(box.height * 0.22));
  const headWidthRatio = (sourceHead.right - sourceHead.left + 1) * scale /
    (referenceHead.right - referenceHead.left + 1);
  assert.ok(headWidthRatio > 0.80 && headWidthRatio < 1.18, `Head width drift: ${headWidthRatio.toFixed(2)}`);
  const output = Buffer.alloc(frameWidth * frameHeight * 4);
  const radius = Math.max(2, Math.ceil(1 / scale));
  for (let y = reference.top - 1; y <= reference.bottom; y++) {
    const sy = Math.round(box.bottom + (y - reference.bottom) / scale);
    if (sy < 0 || sy >= source.info.height) continue;
    for (let x = 0; x < frameWidth; x++) {
      const sx = Math.round(sourceHead.center + (x - referenceHead.center) / scale);
      if (sx < box.left - radius || sx > box.right + radius || sx < 0 || sx >= source.info.width) continue;
      const input = (sy * source.info.width + sx) * 4;
      const alpha = source.data[input + 3];
      if (alpha === 0) continue;
      if (alpha < solid && !hasSolidNeighbour(source, sx, sy, radius)) continue;
      assert.ok(x > 0 && x < frameWidth - 1, 'Walking frame clips at the side');
      source.data.copy(output, (y * frameWidth + x) * 4, input, input + 4);
    }
  }
  const result = bounds({data: output, info: neutral.info});
  assert.ok(Math.abs(result.bottom - reference.bottom) <= 1, 'Foot baseline drift');
  assert.ok(!output.equals(neutral.data), 'Walking frame repeats the neutral');
  return output;
}

function hasSolidNeighbour({data, info: {width, height}}, x, y, radius) {
  for (let yy = Math.max(0, y - radius); yy <= Math.min(height - 1, y + radius); yy++) {
    for (let xx = Math.max(0, x - radius); xx <= Math.min(width - 1, x + radius); xx++) {
      if (data[(yy * width + xx) * 4 + 3] >= solid) return true;
    }
  }
  return false;
}

async function pack() {
  const sourceDir = path.join(__dirname, 'sources');
  const [base, source, contacts] = await Promise.all([
    read(path.join(sourceDir, 'daizong-shipped.png')),
    read(path.join(sourceDir, 'daizong-passing.native.png')),
    read(path.join(sourceDir, 'daizong-contact.native.png')),
  ]);
  assert.equal(base.info.width, 3 * frameWidth);
  assert.equal(base.info.height, 4 * frameHeight);
  const splitX = Math.floor(source.info.width / 2);
  const splitY = Math.floor(source.info.height / 2);
  const width = columns * frameWidth;
  const output = Buffer.alloc(width * base.info.height * 4);
  for (let row = 0; row < 4; row++) {
    const offset = row * frameHeight;
    const neutral = crop(base, 0, offset, frameWidth, frameHeight);
    const x = row % 2 ? splitX : 0;
    const y = row >= 2 ? splitY : 0;
    const posed = crop(source, x, y, x ? source.info.width - splitX : splitX, y ? source.info.height - splitY : splitY);
    let passing, contact;
    try {
      passing = sampleFrame(posed, neutral);
      if (row === 1 || row === 2) {
        const center = Math.floor(contacts.info.width / 2);
        const right = row === 2;
        contact = sampleFrame(crop(contacts, right ? center : 0, 0,
          right ? contacts.info.width - center : center, contacts.info.height), neutral);
      }
    } catch (error) {
      throw new Error(`Dai Zong, ${['front', 'left', 'right', 'back'][row]}: ${error.message}`);
    }
    for (let line = 0; line < frameHeight; line++) {
      const input = (offset + line) * base.info.width * 4;
      const dest = (offset + line) * width * 4;
      base.data.copy(output, dest, input, input + base.info.width * 4);
      if (contact) contact.copy(output, dest + 2 * frameWidth * 4, line * frameWidth * 4, (line + 1) * frameWidth * 4);
      passing.copy(output, dest + base.info.width * 4, line * frameWidth * 4, (line + 1) * frameWidth * 4);
    }
  }
  const packed = await png(output, width, base.info.height);
  const roundTrip = await sharp(packed).raw().toBuffer();
  assert.ok(roundTrip.equals(output), 'RGBA changed during PNG encoding');
  fs.writeFileSync(path.join(__dirname, 'daizong-walking.png'), packed);
}

pack().catch(error => { console.error(error); process.exitCode = 1; });
