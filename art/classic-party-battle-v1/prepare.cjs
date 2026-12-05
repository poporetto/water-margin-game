const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const roster = require('./roster.json');
const weapons = require('./weapons.json');

async function prepare() {
  const referenceDir = process.argv[2];
  if (!referenceDir) throw Error('Usage: node prepare.cjs REFERENCE_DIRECTORY');
  await fs.mkdir(referenceDir, {recursive:true});
  for (const row of roster) {
    const img = sharp(path.join(__dirname, '../..', row.standing));
    const {width, height} = await img.metadata();
    const cell = {width: width / 3, height: height / 4};
    await img.extract({left:0, top:cell.height, ...cell}).ensureAlpha().png()
      .toFile(path.join(referenceDir, row.id + '.png'));
    const {weapon, artDirection} = weapons[row.id];
    const name = row.name + ' (' + row.zh + ')' + (row.outfit ? ', ' + row.outfit : '');
    const description = [
      'Create exactly one native single-frame pixel art game sprite for the original Water Margin RPG.',
      'Character: ' + name + '. The attached neutral is the exact existing game face, age, height, build, hairstyle, outfit, colors, trim and style to match.',
      'Keep that same compact head-to-body ratio, specific face, carefully shaded material colors, dark stepped contour and fine pixel clusters.',
      'Give them a readable battle-ready stance facing screen LEFT, with both boots firmly grounded and the full figure visible.',
      weapon + '. ' + artDirection,
      'Draw the identity and costume from the reference. Keep the whole figure and all held equipment inside generous transparent margins.',
      'Transparent PNG background. No scenery, floor, cast shadow, text, action strokes, glowing effects, montage, multiple poses, or separate objects.',
    ].join(' ');
    try {
      await fs.writeFile(path.join(__dirname, 'sources', row.id + '.prompt.txt'), description + '\n', {flag:'wx'});
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
}
prepare().catch(error => {console.error(error);process.exitCode = 1;});
