// Measure every field walking sheet (576x1024, 3 cols x 4 rows, cell 192x256).
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const DIR = process.argv[2];
const OUT = process.argv[3];
const ROWS = ['down', 'left', 'right', 'up'];

function cellStats(data, W, x0, y0, cw, ch) {
  let top = ch, bot = -1, left = cw, right = -1, n = 0;
  let lumSum = 0, satSum = 0, dark = 0;
  const colors = new Set();
  const widths = new Array(ch).fill(0);
  const rowL = new Array(ch).fill(-1), rowR = new Array(ch).fill(-1);
  const hist = new Float64Array(64);
  let cx = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((y0 + y) * W + x0 + x) * 4;
    const a = data[i + 3];
    if (a < 128) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    n++; cx += x;
    if (y < top) top = y; if (y > bot) bot = y;
    if (x < left) left = x; if (x > right) right = x;
    if (rowL[y] < 0) rowL[y] = x; rowR[y] = x;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    lumSum += lum; satSum += mx ? (mx - mn) / mx : 0;
    if (lum < 45) dark++;
    colors.add((r >> 3) << 10 | (g >> 3) << 5 | (b >> 3));
    hist[(r >> 6) * 16 + (g >> 6) * 4 + (b >> 6)]++;
  }
  if (!n) return null;
  for (let y = 0; y < ch; y++) widths[y] = rowL[y] < 0 ? 0 : rowR[y] - rowL[y] + 1;
  const h = bot - top + 1;
  // neck: narrowest row between 12% and 45% of the figure height, below the widest head row
  let headW = 0, headWy = top;
  for (let y = top; y < top + h * 0.3; y++) if (widths[y] > headW) { headW = widths[y]; headWy = y; }
  let neck = -1, neckW = 1e9;
  for (let y = Math.max(headWy, top + Math.floor(h * 0.15)); y < top + h * 0.45; y++) {
    if (widths[y] > 0 && widths[y] < neckW) { neckW = widths[y]; neck = y; }
  }
  let shoulderW = 0;
  for (let y = neck; y < neck + h * 0.15 && y <= bot; y++) shoulderW = Math.max(shoulderW, widths[y]);
  // pixel-grid check: how many 8x8 blocks (aligned on the 8px grid) are flat colour
  let blocks = 0, flat = 0;
  for (let by = 0; by < ch; by += 8) for (let bx = 0; bx < cw; bx += 8) {
    const i0 = ((y0 + by) * W + x0 + bx) * 4;
    if (data[i0 + 3] < 128) continue;
    blocks++;
    let ok = true;
    for (let y = 0; y < 8 && ok; y++) for (let x = 0; x < 8; x++) {
      const i = ((y0 + by + y) * W + x0 + bx + x) * 4;
      if (Math.abs(data[i] - data[i0]) > 6 || Math.abs(data[i + 1] - data[i0 + 1]) > 6 || Math.abs(data[i + 2] - data[i0 + 2]) > 6 || Math.abs(data[i + 3] - data[i0 + 3]) > 20) { ok = false; break; }
    }
    if (ok) flat++;
  }
  // outline: share of contour pixels that are dark
  let edge = 0, edgeDark = 0;
  for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
    const i = ((y0 + y) * W + x0 + x) * 4;
    if (data[i + 3] < 128) continue;
    const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => data[((y0 + y + dy) * W + x0 + x + dx) * 4 + 3] < 128);
    if (!nb) continue;
    edge++;
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum < 70) edgeDark++;
  }
  let s = 0; for (const v of hist) s += v; for (let k = 0; k < 64; k++) hist[k] /= s;
  return {
    top, bot, left, right, h, w: right - left + 1, n,
    cx: cx / n, headW, neck: neck - top, neckRatio: (neck - top) / h, shoulderW,
    lum: lumSum / n, sat: satSum / n, darkShare: dark / n, colors: colors.size,
    gridFlat: blocks ? flat / blocks : 0, outlineDark: edge ? edgeDark / edge : 0,
    hist: Array.from(hist),
  };
}

function histDist(a, b) { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / 2; }

function pixelDiff(data, W, a, b, mirror) {
  // a, b: [x0,y0]; share of differing opaque-union pixels
  let diff = 0, uni = 0;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 192; x++) {
    const xb = mirror ? 191 - x : x;
    const i = ((a[1] + y) * W + a[0] + x) * 4, j = ((b[1] + y) * W + b[0] + xb) * 4;
    const oa = data[i + 3] >= 128, ob = data[j + 3] >= 128;
    if (!oa && !ob) continue;
    uni++;
    if (oa !== ob || Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) > 30) diff++;
  }
  return uni ? diff / uni : 0;
}

(async () => {
  const files = fs.readdirSync(DIR).filter(f => f.endsWith('.png') && !f.endsWith('-battle.png'));
  const out = [];
  for (const f of files) {
    const img = sharp(path.join(DIR, f)).ensureAlpha();
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height;
    const rec = { id: f.replace(/\.png$/, ''), W, H, cells: {} };
    if (W !== 576 || H !== 1024) { rec.odd = true; out.push(rec); continue; }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const st = cellStats(data, W, c * 192, r * 256, 192, 256);
      rec.cells[ROWS[r] + c] = st;
    }
    // walking checks
    const d = {};
    for (let r = 0; r < 4; r++) {
      d[ROWS[r] + '_c1'] = pixelDiff(data, W, [0, r * 256], [192, r * 256]);
      d[ROWS[r] + '_c2'] = pixelDiff(data, W, [0, r * 256], [384, r * 256]);
    }
    d.leftVsRightMirror = pixelDiff(data, W, [0, 256], [0, 512], true);
    d.downVsUp = pixelDiff(data, W, [0, 0], [0, 768]);
    rec.diff = d;
    // colour identity drift between views and strides
    const n0 = rec.cells.down0;
    rec.hist = {};
    for (const k of Object.keys(rec.cells)) if (rec.cells[k] && n0) rec.hist[k] = histDist(n0.hist, rec.cells[k].hist);
    for (const k of Object.keys(rec.cells)) if (rec.cells[k]) delete rec.cells[k].hist;
    out.push(rec);
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log('measured', out.length);
})();
