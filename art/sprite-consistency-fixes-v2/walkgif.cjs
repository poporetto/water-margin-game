// Animated now-vs-new walk previews (needs ffmpeg). Usage: NODE_PATH=<sharp> node walkgif.cjs <group> <out.gif>
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const R = require('./results.json').results;
const groups = {
  exp: r => r.task.includes('D') || r.task.includes('B'),
  heroes: r => r.task.includes('C'),
  walk: r => r.task.includes('A') && !['B','C','D'].some(t => r.task.includes(t)),
};
const [group, out] = process.argv.slice(2);
const ids = R.filter(groups[group]).map(r => r.id);
const CW = 192, CH = 256, S = 0.5, W = CW * S, H = CH * S, LAB = 16, PER = 2;
const cols = PER * 4, rows = Math.ceil(ids.length / PER);
const SEQ = [0, 1, 0, 2];
(async () => {
  const cell = async (file, row, col) => sharp(file).extract({ left: col * CW, top: row * CH, width: CW, height: CH }).resize(W, H).png().toBuffer();
  const frames = [];
  for (const f of SEQ) {
    const comps = [];
    let svg = `<svg width="${cols * W}" height="${rows * (H + LAB)}" xmlns="http://www.w3.org/2000/svg">`;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], gx = (i % PER) * 4 * W, gy = Math.floor(i / PER) * (H + LAB);
      const files = [path.join(root, 'assets/sprites', id + '.png'), path.join(__dirname, id, id + '.png')];
      let k = 0;
      for (const [fi, file] of files.entries()) for (const dir of [0, 1]) {
        comps.push({ input: await cell(file, dir, f), left: gx + k * W, top: gy + LAB });
        k++;
      }
      svg += `<rect x="${gx + 2 * W}" y="${gy + LAB}" width="${2 * W}" height="${H}" fill="#d6dcc2"/>`;
      svg += `<text x="${gx + 4}" y="${gy + 12}" font-family="Helvetica" font-size="12" fill="#2b2418">${id}: now | new</text>`;
      svg += `<line x1="${gx + 4 * W - 1}" y1="${gy}" x2="${gx + 4 * W - 1}" y2="${gy + H + LAB}" stroke="#7a6a4c"/>`;
    }
    svg += '</svg>';
    const bg = sharp({ create: { width: cols * W, height: rows * (H + LAB), channels: 4, background: '#e9e2d0' } })
      .composite([{ input: Buffer.from(svg), left: 0, top: 0 }, ...comps]);
    frames.push(await bg.raw().toBuffer({ resolveWithObject: true }));
  }
  const { info } = frames[0];
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'walkgif-'));
  for (const [i, fr] of frames.entries())
    await sharp(fr.data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(path.join(tmp, `f${i}.png`));
  require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '6', '-i', path.join(tmp, 'f%d.png'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=256[p];[b][p]paletteuse=dither=none', '-loop', '0', out]);
  fs.rmSync(tmp, { recursive: true });
  console.log(out, info.width + 'x' + info.height, fs.statSync(out).size);
})();
