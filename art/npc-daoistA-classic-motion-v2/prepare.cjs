const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const sharp = require('sharp');

const id = 'npc-daoistA';
const folder = __dirname;
const previous = '../npc-daoistA-classic-motion-v1';
const approval = '../npc-daoistA-alpha-repair-proposal-v1';
const approved = 'approved-neutrals';
const local = file => path.resolve(folder, file);
const digest = file => createHash('sha256').update(fs.readFileSync(local(file))).digest('hex');
const readRGBA = file => sharp(local(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

function alphaBounds({ data, info }) {
  let left = info.width, right = -1, top = info.height, bottom = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] < 16) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left) throw Error('Stride source is empty');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function replaceStride(direction, { cut, x, baseline, strideHeight }) {
  const earlierStrip = `${previous}/${direction}-raw.png`;
  const authoredPose = `${direction}-stride-b-raw.png`;
  const original = await readRGBA(earlierStrip);
  const authored = await readRGBA(authoredPose);
  const bounds = alphaBounds(authored);
  const { width, height } = original.info;
  const strideWidth = Math.round(bounds.width * strideHeight / bounds.height);
  const top = baseline - strideHeight;
  if (x + strideWidth > width || top < 0 || baseline > height) throw Error(`${direction} stride does not fit`);
  const packed = Buffer.alloc(width * height * 4);
  for (let row = 0; row < height; row++) {
    original.data.copy(packed, row * width * 4, row * width * 4, (row * width + cut) * 4);
  }
  for (let row = 0; row < strideHeight; row++) {
    for (let column = 0; column < strideWidth; column++) {
      const sx = bounds.left + Math.floor((column + 0.5) * bounds.width / strideWidth);
      const sy = bounds.top + Math.floor((row + 0.5) * bounds.height / strideHeight);
      const from = (sy * authored.info.width + sx) * 4;
      const to = ((top + row) * width + x + column) * 4;
      authored.data.copy(packed, to, from, from + 4);
    }
  }
  await sharp(packed, { raw: { width, height, channels: 4 } }).png().toFile(local(`${direction}-raw.png`));
  return {
    earlierStrip,
    editReference: `${direction}-stride-b-reference.png`,
    prompt: `${direction}-stride-b-prompt.txt`,
    authoredPose,
    sourceBounds: bounds,
    placement: { left: x, top, width: strideWidth, height: strideHeight },
  };
}

async function prepare() {
  const proposal = JSON.parse(fs.readFileSync(local(`${approval}/proposal.json`)));
  const frozen = JSON.parse(fs.readFileSync(local(`${previous}/source.json`)));
  const source = {
    character: id,
    standingPrefix: id,
    approved,
    standingApproval: `${approval}/proposal.json`,
    supersedes: previous,
    native: {},
    standingNeutralSHA256: {},
  };
  fs.mkdirSync(local(approved), { recursive: true });
  for (const view of proposal.directions) {
    const direction = view.direction;
    const neutral = `${approved}/${id}-${direction}.png`;
    fs.copyFileSync(local(`${approval}/${view.proposalFile}`), local(neutral));
    source.native[direction] = { source: `${approval}/${view.rawFile}`, bounds: view.rawBounds };
    source.standingNeutralSHA256[direction] = digest(neutral);
    if (digest(`${approval}/${view.originalFile}`) !== frozen.standingNeutralSHA256[direction]) {
      throw Error(`Frozen ${direction} source changed`);
    }
  }
  for (const direction of ['front', 'left']) {
    fs.copyFileSync(local(`${previous}/${direction}-raw.png`), local(`${direction}-raw.png`));
  }
  for (const direction of ['front', 'left', 'right', 'back']) {
    fs.copyFileSync(local(`${previous}/${direction}-prompt.txt`), local(`${direction}-prompt.txt`));
  }

  // Retain the original first phase and independently authored right neutral.
  source.strideCorrections = {
    right: await replaceStride('right', { cut: 1180, x: 1280, baseline: 787, strideHeight: 631 }),
    back: await replaceStride('back', { cut: 970, x: 1035, baseline: 910, strideHeight: 790 }),
  };
  fs.writeFileSync(local('source.json'), JSON.stringify(source, null, 2) + '\n');
}

prepare().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
