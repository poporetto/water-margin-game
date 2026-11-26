'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const CELL_W = 192, CELL_H = 256, COLS = 3, ROWS = 4;
const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * ROWS;
const root = path.resolve(__dirname, '../..');
const rgba = file => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const png = (data, width, height) => sharp(data, { raw: { width, height, channels: 4 } }).png();

function slot(info, row, col) {
 const x = Math.round(info.width * col / COLS);
 const y = Math.round(info.height * row / ROWS);
 return {
  x, y,
  right: Math.round(info.width * (col + 1) / COLS),
  bottom: Math.round(info.height * (row + 1) / ROWS)
 };
}

function bounds({ data, info }, region) {
 let x = region.right, y = region.bottom, right = region.x, bottom = region.y;
 for (let sy = region.y; sy < region.bottom; sy++) {
  for (let sx = region.x; sx < region.right; sx++) {
   if (data[(sy * info.width + sx) * 4 + 3] < 128) continue;
   x = Math.min(x, sx); y = Math.min(y, sy);
   right = Math.max(right, sx + 1); bottom = Math.max(bottom, sy + 1);
  }
 }
 assert(right > x && bottom > y, 'Sprite slot has no opaque figure');
 return { x, y, right, bottom };
}

function separators(source, axis, parts, start, end) {
 const horizontal = axis === 'x';
 const length = horizontal ? source.info.width : source.info.height;
 const margin = Math.round(length / parts * 0.15);
 const matches = [0];
 for (let part = 1; part < parts; part++) {
  const expected = Math.round(length * part / parts);
  const clear = [];
  for (let position = expected - margin; position <= expected + margin; position++) {
   let opaque = 0;
   for (let cross = start; cross < end; cross++) {
    const x = horizontal ? position : cross, y = horizontal ? cross : position;
    if (source.data[(y * source.info.width + x) * 4 + 3] >= 128) opaque++;
   }
   if (opaque === 0) clear.push(position);
  }
  assert(clear.length, `No transparent separator near ${axis}=${expected}`);
  // Choose the middle of the longest empty run, clear of the adjacent silhouettes.
  const runs = [];
  for (const position of clear) {
   const previous = runs.at(-1);
   if (previous && previous.end === position - 1) previous.end = position;
   else runs.push({ start: position, end: position });
  }
  const gap = runs.reduce((a, b) => b.end - b.start > a.end - a.start ? b : a);
  matches.push(Math.round((gap.start + gap.end) / 2));
 }
 return matches.concat(length);
}

function register(source, box) {
 const h = box.bottom - box.y;
 const waist = bounds(source, { ...box, y: Math.round(box.y + h * 0.46), bottom: Math.round(box.y + h * 0.58) });
 return (waist.x + waist.right) / 2;
}

function copyCell(source, out, row, col) {
 const { x, y } = slot(source.info, row, col);
 for (let dy = y; dy < y + CELL_H; dy++) {
  const offset = (dy * SHEET_W + x) * 4;
  source.data.copy(out, offset, offset, offset + CELL_W * 4);
 }
}

function sampleCell(source, input, out, output, box, target, scale) {
 const margin = 2;
 const left = Math.max(input.x, box.x - margin), top = Math.max(input.y, box.y - margin);
 const right = Math.min(input.right, box.right + margin), bottom = Math.min(input.bottom, box.bottom + margin);
 const w = Math.round((right - left) * scale), h = Math.round((bottom - top) * scale);
 assert(w <= CELL_W && h <= CELL_H, 'Sprite larger than its target cell');
 const targetX = target.anchor - (register(source, box) - left) * scale;
 const targetY = target.bottom - (box.bottom - top) * scale;
 const x = Math.max(output.x, Math.min(output.right - w, Math.round(targetX)));
 const y = Math.max(output.y, Math.min(output.bottom - h, Math.round(targetY)));
 for (let dy = 0; dy < h; dy++) {
  const sy = top + Math.floor(dy * (bottom - top) / h);
  for (let dx = 0; dx < w; dx++) {
   const sx = left + Math.floor(dx * (right - left) / w);
   const from = (sy * source.info.width + sx) * 4;
   const to = ((y + dy) * SHEET_W + x + dx) * 4;
   source.data.copy(out, to, from, from + 4);
  }
 }
 return { scale, width: w, height: h, x: x - output.x, y: y - output.y };
}

function sourceSlots(source, row, rows) {
 const yCuts = separators(source, 'y', rows, 0, source.info.width);
 const y = yCuts[row], bottom = yCuts[row + 1];
 const xCuts = separators(source, 'x', COLS, y, bottom);
 return Array.from({ length: COLS }, (_, col) => ({ x: xCuts[col], y, right: xCuts[col + 1], bottom }));
}

async function pack(directory, id, referenceFile, inputFile, keepCells = [], rowSources = {}) {
 const loadSource = file => rgba(path.join(directory, 'sources', file));
 const [reference, atlas] = await Promise.all([rgba(path.resolve(root, referenceFile)), loadSource(inputFile)]);
 assert.equal(reference.info.width, SHEET_W);
 assert.equal(reference.info.height, SHEET_H);
 const out = Buffer.alloc(SHEET_W * SHEET_H * 4);
 const placements = [];
 for (let row = 0; row < ROWS; row++) {
  if ([0, 1, 2].every(col => keepCells.includes(row * COLS + col))) {
   for (let col = 0; col < COLS; col++) {
    copyCell(reference, out, row, col);
    placements.push({ row, col, original: true });
   }
   continue;
  }
  const replacement = rowSources[row];
  const source = replacement ? await loadSource(replacement) : atlas;
  const inputs = sourceSlots(source, replacement ? 0 : row, replacement ? 1 : ROWS);
  const outputs = Array.from({ length: COLS }, (_, col) => slot(reference.info, row, col));
  const boxes = inputs.map(input => bounds(source, input));
  boxes.forEach((box, col) => {
   const cell = inputs[col];
   assert(box.x >= cell.x + 2 && box.right <= cell.right - 2, `${id} row ${row} crosses a column boundary`);
   assert(box.y >= cell.y + 2 && box.bottom <= cell.bottom - 1, `${id} row ${row} crosses a row boundary`);
  });
  const refs = outputs.map(output => bounds(reference, output));
  const targetHeight = refs[0].bottom - refs[0].y;
  const scale = Math.min(
   targetHeight / (boxes[0].bottom - boxes[0].y),
   ...boxes.map(box => (CELL_W - 2) / (box.right - box.x + 4)),
   ...boxes.map(box => (CELL_H - 2) / (box.bottom - box.y + 4))
  );
  for (let col = 0; col < COLS; col++) {
   if (keepCells.includes(row * COLS + col)) {
    copyCell(reference, out, row, col);
    placements.push({ row, col, original: true });
    continue;
   }
   const target = { anchor: register(reference, refs[col]), bottom: refs[col].bottom };
   placements.push({ row, col, input: replacement || inputFile,
    ...sampleCell(source, inputs[col], out, outputs[col], boxes[col], target, scale) });
  }
 }
 const file = path.join(directory, id + '-walking.png');
 await png(out, SHEET_W, SHEET_H).toFile(file);
 return { id, reference: referenceFile, generated: inputFile, placements };
}

async function portraits() {
 const before = path.join(__dirname, 'sources/wusong-before-portraits.png');
 const original = path.join(root, 'assets/portraits/chaijin-expressions.png');
 const output = path.join(__dirname, 'chaijin-expressions.png');
 const [base, edited] = await Promise.all([rgba(original), rgba(path.join(__dirname, 'sources/chaijin-shock.png'))]);
 assert.deepEqual(edited.info, base.info);
 const width = base.info.width, height = base.info.height;
 const x = width / 3, y = height / 2;
 assert(Number.isInteger(x) && Number.isInteger(y));
 for (let row = y; row < height; row++) {
  const start = (row * width + x) * 4;
  edited.data.copy(base.data, start, start, start + x * 4);
 }
 await png(base.data, width, height).toFile(output);
 await fs.copyFile(before, path.join(__dirname, 'wusong-traveler-expressions.png'));
}

async function main(directory) {
 const records = JSON.parse(await fs.readFile(path.join(directory, 'batch.json'), 'utf8'));
 const results = [];
 for (const { id, reference, input, keep, rows } of records) {
  try {
   results.push(await pack(directory, id, reference, input, keep, rows));
  } catch (error) {
   results.push({ id, error: error.message });
   console.error(id, error.message);
  }
 }
 if (directory === __dirname) await portraits();
 await fs.writeFile(path.join(directory, 'packing.json'), JSON.stringify(results, null, 2) + '\n');
 if (results.some(result => result.error)) process.exitCode = 1;
}

main(process.argv[2] ? path.resolve(process.argv[2]) : __dirname).catch(error => { console.error(error); process.exitCode = 1; });
