// Native-pixel art for the remaining tile-art brief. Run with node tools/build-part3-tiles.js.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/tiles/32/part3');
const DOCS = path.join(ROOT, 'docs/assets/tiles/32/part3');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(DOCS, { recursive: true });

function rgba(hex) {
  if (Array.isArray(hex)) return hex;
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
}
class Art {
  constructor(w, h, data) { this.w = w; this.h = h; this.data = data ? Buffer.from(data) : Buffer.alloc(w * h * 4); }
  clone() { return new Art(this.w, this.h, this.data); }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return [0, 0, 0, 0]; const k = (y * this.w + x) * 4; return [...this.data.subarray(k, k + 4)]; }
  dot(x, y, color) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const k = (y * this.w + x) * 4; this.data.set(rgba(color), k); return this; }
  rect(x, y, w, h, color) { for (let yy = Math.max(0, y | 0); yy < Math.min(this.h, y + h); yy++) for (let xx = Math.max(0, x | 0); xx < Math.min(this.w, x + w); xx++) this.dot(xx, yy, color); return this; }
  line(x0, y0, x1, y1, color) { let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy; for (;;) { this.dot(x0, y0, color); if (x0 === x1 && y0 === y1) break; const e = err * 2; if (e >= dy) { err += dy; x0 += sx; } if (e <= dx) { err += dx; y0 += sy; } } return this; }
  ellipse(cx, cy, rx, ry, color) { for (let y = Math.max(0, cy - ry); y <= Math.min(this.h - 1, cy + ry); y++) for (let x = Math.max(0, cx - rx); x <= Math.min(this.w - 1, cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.dot(x, y, color); return this; }
  blit(src, dx, dy, dw = src.w, dh = src.h, sx = 0, sy = 0, sw = src.w, sh = src.h) { for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { const p = src.get(sx + Math.floor(x * sw / dw), sy + Math.floor(y * sh / dh)); if (p[3]) this.dot(dx + x, dy + y, p); } return this; }
  tint(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const p = this.get(x, y); if (p[3]) this.dot(x, y, fn(p, x, y)); } return this; }
}
function load(name) {
  const file = path.join(ROOT, 'assets/tiles/32', name);
  const dims = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', file], { encoding: 'utf8' }).trim().split('x').map(Number);
  const data = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 80 * 1024 * 1024 });
  return new Art(dims[0], dims[1], data);
}
const table = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(b) { let c = -1; for (const byte of b) c = table[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(tag, data) { const t = Buffer.from(tag), len = Buffer.alloc(4), sum = Buffer.alloc(4); len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, sum]); }
function png(art) { const ih = Buffer.alloc(13); ih.writeUInt32BE(art.w, 0); ih.writeUInt32BE(art.h, 4); ih[8] = 8; ih[9] = 6; const raw = Buffer.alloc(art.h * (art.w * 4 + 1)); for (let y = 0; y < art.h; y++) art.data.copy(raw, y * (art.w * 4 + 1) + 1, y * art.w * 4, (y + 1) * art.w * 4); return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); }
function save(name, art) { const bytes = png(art); fs.writeFileSync(path.join(OUT, name + '.png'), bytes); fs.writeFileSync(path.join(DOCS, name + '.png'), bytes); console.log(name, art.w + 'x' + art.h); }
function hash(x, y, seed = 0) { let a = (x * 73856093 ^ y * 19349663 ^ seed * 83492791) >>> 0; a ^= a >>> 13; a = Math.imul(a, 1274126177); return (a >>> 0) / 4294967295; }
function snow(src, seed = 1) {
  const out = src.clone();
  out.tint(p => [Math.min(255, p[0] * 0.77 + 36) | 0, Math.min(255, p[1] * 0.84 + 30) | 0, Math.min(255, p[2] * 0.93 + 28) | 0, p[3]]);
  for (let y = 1; y < src.h - 1; y++) for (let x = 1; x < src.w - 1; x++) {
    const p = src.get(x, y), above = src.get(x, y - 1);
    if (p[3] < 200 || above[3] > 70 || hash(x, y, seed) < 0.19) continue;
    const depth = hash(x, y, seed + 3) > 0.66 ? 3 : 2;
    for (let d = 0; d < depth; d++) if (src.get(x, y + d)[3] > 100) out.dot(x, y + d, d ? '#d5dfdf' : '#f3f3e9');
    if (hash(x, y, seed + 5) > 0.7) out.dot(x, y - 1, '#eef2ed');
  }
  return out;
}
function texture(art, colors, seed = 1, rate = 0.25) { for (let y = 0; y < art.h; y++) for (let x = 0; x < art.w; x++) if (art.get(x, y)[3] && hash(x, y, seed) < rate) art.dot(x, y, colors[Math.floor(hash(x, y, seed + 1) * colors.length)]); return art; }

// Winter copies keep every silhouette and anchor from the running game.
const winter = {
  'city-walls-snow': 'song-city-walls-v3.png', 'city-gates-snow': 'song-city-gates-v2.png',
  'side-gates-snow': 'song-city-side-gates-v2.png', 'wattle-fence-snow': 'wooden-fence.png',
  'tent-snow': 'objects/tent.png', 'banner-snow': 'objects/banner-yellow.png',
  'notice-snow': 'objects/town-noticeboard-v2.png', 'wine-flag-snow': 'objects/wine-flag.png',
  'grave-snow': 'objects/grave.png', 'stall-snow': 'objects/stall-vegetables.png',
  'stele-snow': 'objects/stele.png'
};
Object.entries(winter).forEach(([name, source], i) => save(name, snow(load(source), i + 1)));
const buildingWalls = load('building-walls.png');
const winterWell = new Art(32, 32).blit(buildingWalls, 0, 0, 32, 32, 0, 96, 32, 32);
save('well-snow', snow(winterWell, 21));

function cave(isSnow) {
  const src = load('cliff-faces.png'), out = new Art(64, 48), sy = isSnow ? 64 : 0;
  out.blit(src, 0, 0, 64, 48, 16, sy + 4, 64, 48);
  out.ellipse(32, 32, 25, 18, '#433f3b').ellipse(32, 34, 21, 16, '#171a1c').ellipse(32, 38, 17, 12, '#090c11');
  out.line(6, 32, 16, 17, isSnow ? '#cad3d4' : '#9e9276').line(48, 18, 58, 33, isSnow ? '#c4cbd0' : '#938772');
  for (let i = 0; i < 30; i++) { const x = Math.floor(hash(i, 2) * 64), y = Math.floor(hash(i, 3) * 21); out.rect(x, y, 2 + (i % 3), 1, isSnow ? '#c4cdd1' : '#b4a58a'); }
  if (isSnow) for (let x = 7; x < 57; x++) { const y = Math.round(22 - 11 * Math.sin((x - 7) / 50 * Math.PI)); if (hash(x, 0) > 0.18) out.rect(x, y, 1, 2, '#ebeeeb'); }
  return out;
}
save('cave-mouth', cave(false)); save('cave-mouth-snow', cave(true));
const cliff = load('cliff-faces.png');
const caveWall = new Art(32, 32).blit(cliff, 0, 0, 32, 32, 2, 2, 32, 32).tint(p => [p[0] * 0.62 | 0, p[1] * 0.58 | 0, p[2] * 0.52 | 0, 255]);
save('cave-wall', caveWall);
const earth = new Art(32, 32).rect(0, 0, 32, 32, '#51483e');
texture(earth, ['#66594a', '#3e3b37', '#756551', '#4a514c'], 31, 0.45);
for (let y = 4; y < 32; y += 10) for (let x = y % 3; x < 32; x += 14) earth.line(x, y, x + 4, y - 1, '#3b3833');
save('cave-earth', earth);

function plank(art, x, y, w, h) { art.rect(x, y, w, h, '#4b2d20').rect(x + 2, y + 2, w - 4, h - 4, '#865737'); for (let yy = y + 5; yy < y + h - 2; yy += 5) art.line(x + 2, yy, x + w - 3, yy, '#a27448'); for (let xx = x + 14; xx < x + w - 3; xx += 26) art.line(xx, y + 3, xx, y + h - 4, '#67402b'); }
const bed = new Art(96, 48); plank(bed, 1, 18, 94, 25); bed.rect(2, 39, 92, 5, '#3c241c');
for (const x of [14, 48, 80]) { bed.rect(x - 9, 20, 20, 12, '#b8a78d').rect(x - 8, 21, 18, 3, '#d5c5a7').rect(x - 5, 30, 13, 6, '#aa744c').line(x - 5, 30, x + 7, 30, '#d4a270'); bed.rect(x - 7, 21, 3, 2, '#e2d8bf'); }
save('monk-platform', bed);

function hay(isSnow) {
  const a = new Art(64, 56); a.ellipse(32, 40, 29, 15, '#775331').ellipse(32, 33, 24, 18, '#b78b4f');
  for (let i = 0; i < 180; i++) { const x = Math.floor(hash(i, 4) * 58) + 3, y = Math.floor(hash(i, 5) * 30) + 21; if (a.get(x, y)[3]) a.line(x, y, x + (i % 3) - 1, y + 3, i % 3 ? '#d1a762' : '#76502e'); }
  a.line(4, 44, 59, 44, '#5e402b').line(12, 26, 48, 22, '#dbb76e');
  if (isSnow) {
    for (let x = 10; x < 55; x++) {
      const top = Math.round(21 - 7 * Math.sin((x - 10) / 45 * Math.PI));
      const depth = 5 + (x % 9 === 0 ? 3 : x % 7 === 0 ? 2 : 0);
      a.rect(x, top, 1, depth, x % 6 ? '#e4e9e7' : '#c2d0d6');
      a.dot(x, top, '#f4f5ef');
    }
    a.line(5, 39, 10, 37, '#eff2ed');
  }
  return a;
}
save('hay-rick', hay(false)); save('hay-rick-snow', hay(true));

const liuhe = load('buddhist/liuhe-pagoda.png');
function pagoda(w, h, grey, snowy) {
  const a = new Art(w, h).blit(liuhe, 0, 0, w, h);
  if (grey) a.tint(p => { const v = (p[0] * 0.28 + p[1] * 0.56 + p[2] * 0.16) | 0; return [v, v + 2, v + 1, p[3]]; });
  return snowy ? snow(a, 72) : a;
}
save('stone-pagoda', pagoda(32, 64, true, false));
save('stone-pagoda-snow', pagoda(32, 64, true, true));
save('temple-pagoda', pagoda(64, 128, false, false));
save('temple-pagoda-snow', pagoda(64, 128, false, true));
save('liuhe-pagoda-snow', snow(liuhe, 83));

const wrestling = new Art(384, 160); plank(wrestling, 0, 5, 384, 145);
for (let y = 16; y < 145; y += 32) wrestling.line(2, y, 381, y, '#422b22');
wrestling.rect(0, 140, 384, 13, '#523222').rect(0, 140, 384, 2, '#b78654');
for (let x = 8; x < 384; x += 32) wrestling.rect(x, 148, 4, 11, '#372219');
for (let s = 0; s < 3; s++) { const w = 54 - s * 8, x = 192 - w / 2; wrestling.rect(x, 149 + s * 3, w, 4, s % 2 ? '#835332' : '#b18458'); }
save('wrestling-platform', wrestling);

const shrine = new Art(64, 56); plank(shrine, 2, 16, 60, 39);
shrine.rect(8, 20, 48, 29, '#8e3024').rect(12, 23, 40, 23, '#362720');
for (const x of [19, 32, 45]) { shrine.rect(x - 4, 27, 8, 17, '#151414').rect(x - 3, 26, 6, 2, '#b38c4c').rect(x - 1, 32, 2, 6, '#d4b87a'); }
shrine.rect(5, 9, 54, 8, '#4b4742').rect(2, 14, 60, 4, '#282c31');
for (let x = 5; x < 59; x += 4) shrine.line(x, 10, x + 2, 14, '#8c8981');
shrine.rect(8, 45, 48, 5, '#a16334').rect(25, 47, 14, 5, '#c19855');
save('ancestral-shrine', shrine);

const roadside = new Art(32, 48); roadside.rect(4, 13, 24, 34, '#766957').rect(7, 17, 18, 26, '#342e29');
roadside.rect(2, 11, 28, 5, '#383a3b').rect(5, 7, 22, 5, '#6b665d');
for (let x = 4; x < 29; x += 4) roadside.line(x, 9, x + 2, 12, '#a5a19a');
roadside.ellipse(16, 27, 6, 7, '#bd9363').rect(14, 33, 4, 5, '#b5895d').rect(11, 38, 10, 2, '#b68b49');
roadside.dot(14, 26, '#352b25').dot(18, 26, '#352b25').rect(3, 44, 26, 4, '#554b3e');
save('roadside-shrine', roadside);

const chair = new Art(32, 32); chair.rect(6, 2, 20, 18, '#4e2e1e').rect(8, 4, 16, 11, '#9b653c');
chair.rect(9, 7, 14, 2, '#c48a50').rect(5, 17, 22, 8, '#5c351f').rect(8, 19, 16, 3, '#a57142');
chair.rect(7, 25, 4, 7, '#3d2419').rect(21, 25, 4, 7, '#3d2419'); save('plain-chair', chair);

const gateFloor = new Art(32, 96), shut = new Art(32, 96);
for (let y = 0; y < 96; y++) for (let x = 0; x < 32; x++) { gateFloor.dot(x, y, (Math.floor(y / 7) + Math.floor(x / 14)) % 2 ? '#8b887f' : '#77756e'); if (y % 7 === 0) gateFloor.dot(x, y, '#5b5a54'); }
gateFloor.rect(0, 0, 32, 4, '#463c32').rect(0, 92, 32, 4, '#463c32');
for (let y = 0; y < 96; y++) { shut.rect(0, y, 5, 1, '#4b2d20').rect(27, y, 5, 1, '#4b2d20'); if (y % 7 === 0) shut.rect(0, y, 32, 1, '#9d6337'); }
shut.rect(5, 5, 22, 86, '#6f341e'); for (let x = 9; x < 27; x += 5) shut.rect(x, 7, 2, 82, '#a2522d');
shut.rect(5, 42, 22, 5, '#3b241c').rect(5, 47, 22, 2, '#ad7440').rect(12, 41, 8, 8, '#a79c7f');
save('side-gate-floor', gateFloor); save('side-gate-shut', shut);

const grating = new Art(32, 64); grating.rect(1, 0, 30, 64, '#5f5c55').rect(4, 3, 24, 58, '#203d46');
for (let x = 5; x < 28; x += 5) grating.rect(x, 2, 2, 60, '#45433c');
for (let y = 5; y < 62; y += 8) grating.rect(4, y, 24, 2, '#8a806c');
grating.rect(14, 7, 1, 16, '#b6a771').ellipse(14, 27, 4, 4, '#a88147').rect(12, 30, 4, 2, '#6b512e');
save('water-grating', grating);
// The overturned hull has its keel above the water and no visible thwarts.
const capsized = new Art(96, 24);
for (let x = 5; x < 91; x++) {
  const bow = Math.min(1, (x - 5) / 14, (90 - x) / 14);
  const top = Math.round(3 + 6 * (1 - bow));
  const bottom = Math.round(15 + 4 * bow);
  capsized.rect(x, top, 1, bottom - top, '#5c3423');
  capsized.dot(x, top, '#b9854c');
  capsized.dot(x, bottom - 1, '#2f2928');
  if (x % 13 === 0) capsized.line(x, top + 2, x + 2, bottom - 3, '#35291f');
}
capsized.line(17, 8, 78, 8, '#ca985c').line(13, 13, 84, 13, '#9a683c');
for (let x = 7; x < 91; x += 7) capsized.rect(x, 18 + (x % 3), 3, 1, '#85b4bc');
save('capsized-sampan', capsized);
const cell = new Art(32, 32);
cell.rect(0, 3, 4, 28, '#4b3124').rect(27, 3, 5, 28, '#4b3124');
cell.rect(0, 2, 32, 3, '#937351').rect(0, 29, 32, 3, '#76593f');
// Door leaf folded toward the right jamb, leaving the passage clear.
cell.rect(23, 6, 4, 21, '#34251e').rect(19, 7, 3, 20, '#644630');
for (let y = 8; y < 26; y += 5) cell.line(20, y, 27, y - 2, '#ac875e');
cell.rect(21, 16, 3, 3, '#b59b6d').dot(5, 7, '#c1a77d').dot(5, 25, '#c1a77d');
save('open-cell-door', cell);
