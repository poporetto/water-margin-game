const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const roster = require('./roster.json');

const art = path.dirname(__dirname);
const selected = process.argv.slice(2);
const tileWidth = 144;
const tileHeight = 148;

async function render() {
  const entries = selected.map(id => {
    const entry = roster.find(candidate => candidate.id === id);
    if (!entry) throw Error(`Unknown NPC: ${id}`);
    return entry;
  });
  if (!entries.length) throw Error('Select at least one NPC');
  const bg = await sharp(path.join(art, 'luda-classic-motion-v1/game-liangshan.png'))
    .extract({ left: 208, top: 98, width: tileWidth, height: tileHeight }).png().toBuffer();
  const directionNames = ['front', 'left', 'back'];
  const layers = [];
  for (let row = 0; row < entries.length; row++) {
    const { folder, npcId } = entries[row];
    for (let col = 0; col < directionNames.length; col++) {
      const left = col * tileWidth;
      const top = row * tileHeight;
      const sprite = path.join(art, folder, `${npcId}-${directionNames[col]}.png`);
      const frame = await sharp(sprite).resize(96, 128, { kernel: 'nearest' }).png().toBuffer();
      layers.push({ input: bg, left, top }, { input: frame, left: left + 24, top: top + 8 });
    }
  }
  const output = path.join(__dirname, `contact-${entries[0].npcId}-${entries.at(-1).npcId}.png`);
  await sharp({ create: { width: tileWidth * 3, height: tileHeight * entries.length, channels: 4, background: '#0000' } })
    .composite(layers).png().toFile(output);
  fs.writeFileSync(output.replace(/\.png$/, '.json'), JSON.stringify({ columns: directionNames, rows: entries.map(x => x.id) }, null, 2) + '\n');
  console.log(output);
}
render().catch(error => { console.error(error); process.exitCode = 1; });
