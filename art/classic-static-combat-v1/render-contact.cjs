const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const roster = new Map(require('./roster.json').map(entry => [entry.id, entry]));
const root = path.resolve(__dirname, '../..');

async function renderCard(id) {
  const entry = roster.get(id);
  const file = path.join(__dirname, 'candidates', id, entry.filename);
  const bg = path.join(root, 'assets/backgrounds-web', entry.background + '.webp');
  const packing = JSON.parse(await fs.readFile(path.join(path.dirname(file), 'packing.json')));
  const sprite = await sharp(file).resize(packing.width / 2, 128, { kernel: 'nearest' }).png().toBuffer();
  const card = { width: 340, height: 190 };
  return sharp(bg).resize(card.width, card.height).composite([{
    input: sprite, left: Math.floor((card.width - packing.width / 2) / 2), top: 35,
  }]).png().toBuffer();
}

async function render(ids) {
  const images = await Promise.all(ids.map(renderCard));
  const cols = Math.min(2, ids.length);
  const rows = Math.ceil(ids.length / cols);
  const cards = images.map((input, i) => ({ input, left: (i % cols) * 340, top: Math.floor(i / cols) * 190 }));
  const output = path.join(__dirname, 'contact-' + ids.join('-') + '.png');
  await sharp({ create: { width: 340 * cols, height: 190 * rows, channels: 4, background: '#12100e' } })
    .composite(cards).png().toFile(output);
  console.log(output);
}

const ids = process.argv.slice(2);
if (!ids.length) throw Error('Pass the sprite IDs to review');
render(ids);
