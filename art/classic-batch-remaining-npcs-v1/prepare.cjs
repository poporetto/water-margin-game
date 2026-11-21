const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const hub = __dirname;
const art = path.dirname(hub);
const root = path.dirname(art);
const brief = fs.readFileSync(path.join(art, 'character-sprites-brief.md'), 'utf8');
const named = require('../classic-batch-story02-v1/remaining-story-roster.json');
const generic = [...brief.split('## 3.')[1].split('## 4.')[0].matchAll(/^\| `(npc-[^\x60]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/gm)]
  .map(([, id, name, build, ref]) => ({
    id, name: name.trim(), build: build.trim(),
    portrait: /\(\.\.\/([^)]*)\)/.exec(ref)?.[1] ?? null,
    folder: id + '-classic-v1', npcId: id.slice(4),
    targetHeight: /short/.test(build) ? 170 : /big/.test(build) ? 226 : 216,
  }));
const story = path.join(root, 'js/data/story');
const declarations = new Map();
for (const relative of ['js/data/npcs.js', ...fs.readdirSync(story).filter(f => f.endsWith('.js')).map(f => 'js/data/story/' + f)]) {
  fs.readFileSync(path.join(root, relative), 'utf8').split('\n').forEach((line, index) => {
    const match = /WM\.npc\(('[^']+'|"[^"]+"),/.exec(line);
    if (match) declarations.set(match[1].slice(1, -1), { file: relative, line: index + 1, look: line.trim() });
  });
}
const entries = [...named.map(x => ({ ...x, category: 'named' })), ...generic.map(x => ({ ...x, category: 'generic' }))];
const classic = 'art/songjiang-style-variations-v8/variant-a-original.png';
const neutral = 'art/classic-batch-remaining-npcs-v1/songjiang-neutral.png';

async function prepare() {
  if (entries.length !== 143 || new Set(entries.map(x => x.id)).size !== entries.length) throw Error('Incomplete or duplicate roster');
  await sharp(path.join(root, 'assets/sprites/songjiang.png'))
    .extract({ left: 0, top: 0, width: 192, height: 256 })
    .png().toFile(path.join(root, neutral));
  const roster = entries.map(entry => {
    const portrait = entry.portrait && fs.existsSync(path.join(root, entry.portrait)) ? entry.portrait : null;
    const refs = portrait ? [portrait, classic, neutral] : [classic, neutral];
    const declaration = declarations.get(entry.npcId);
    const targetHeight = /short/.test(entry.build) ? 170 : entry.targetHeight ?? 216;
    const prompt = [
      'Use case: stylized-concept. Asset: Water Margin Classic RPG static standing sprite turnaround.',
      `Draw ${entry.name}, a Northern Song Chinese ${entry.category === 'named' ? 'story character' : 'town or garrison character'}. Build, hairstyle and carried equipment: ${entry.build}.`,
      portrait ? 'Image 1 supplies this character’s face, age, hair, clothing and colors. Use its normal expression for the standing sprite.' : 'Use the story look and dress the character for their role and period.',
      declaration ? `Game costume and appearance reference: ${declaration.look}` : '',
      `Image ${portrait ? 2 : 1} is the approved Song Jiang Original Classic pixel rendering. Image ${portrait ? 3 : 2} is its actual packed front frame for adult head, torso and leg proportions. Use these for style and scale only. Keep this character’s own identity and posture.`,
      'Exactly three distinct full-body figures in a single horizontal row, clearly separated: straight FRONT, strict screen-LEFT profile with one eye, and straight BACK. All have the same costume, figure scale and foot baseline. All stand still. Keep listed carried equipment on a consistent anatomical side and leave the full item visible.',
      'Crisp irregular pixel clusters, dark hand-placed outlines, readable features, muted garment tones. Preserve the original Classic head size and substantial torso and legs. True transparent RGBA with alpha zero outside all silhouettes and between views. No floor, shadow, haze, glow, scene, labels, stamps, extra figures, clipped anatomy or motion.',
      `Target packed character height ${targetHeight} within a 192×256 frame. This is a three-view standing turnaround.`,
      'Image references in order: ' + refs.join('; ') + '.',
    ].filter(Boolean).join('\n\n') + '\n';
    return { ...entry, targetHeight, portrait, declaration, refs, prompt };
  });
  fs.writeFileSync(path.join(hub, 'roster.json'), JSON.stringify(roster, null, 2) + '\n');
  console.log(`Prepared ${roster.length} NPC prompts, ${roster.filter(x=>x.portrait).length} with portraits`);
}
prepare().catch(error => { console.error(error); process.exitCode = 1; });
