const fs = require('node:fs');
const path = require('node:path');
const { beasts, humanEnemies } = require('../classic-batch-remaining-npcs-v1/static-combat-roster.json');

const art = path.resolve(__dirname, '..');
const root = path.dirname(art);
const classic = 'art/classic-batch-remaining-npcs-v1/songjiang-neutral.png';
const aliases = {
  liji_boss: 'liji', duty_boss: 'dutyA', ximen_boss: 'ximenqing',
  jiang_boss: 'jiangmenshen', zhangdu_boss: 'zhangdujian', zhangtuan_boss: 'zhangtuanlian',
  daoist_boss: 'daoistwang', huang_boss: 'huangwenbing', qiao_foe: 'qiaodaoqing',
  cui_boss: 'cuidaocheng', qiu_boss: 'qiuxiaoyi', yin_boss: 'yintianxi',
  xiang_foe: 'xiangchong', wutai_monk: 'wutaimonk',
};
const weapons = {
  dao: 'one curved single-edged dao', saber: 'one military saber', sword: 'one straight jian sword',
  fists: 'bare fists', none: 'bare fists', axes: 'a matching pair of short axes',
  bow: 'a traditional recurved bow held with an arrow', staff: 'a long two-handed staff',
  spear: 'a long wood-shafted spear', fork: 'a long, three-pronged hunting fork',
  halberd: 'a Chinese ji halberd', shield: 'a wooden shield', stones: 'a small throwing stone in one hand',
};
const creatures = {
  wolf: 'a lean grey wolf with pointed ears, grey guard hair, narrow muzzle and bushy low tail',
  boar: 'a stocky dark-brown wild boar with coarse dorsal bristles, two ivory tusks, wide muddy snout and hooves',
  snake: 'a green snake with a long visible serpentine body, olive patterned scales and cream belly, head slightly raised',
  eagle: 'a mountain hawk with brown spread wings, a pale head, hooked yellow beak and visible talons, seen from the side as it banks',
  bear: 'an Asian black bear with brown-black shaggy fur, small round ears, pale muzzle and subdued cream chest chevron',
  monkey: 'a slim brown gibbon with a peach face and very long arms, with no tail, crouching alertly',
  bat: 'a brown-violet cave bat with two raised scalloped membrane wings, pointed ears and dark red eyes',
  spirit: 'a single compact blue ghost-fire creature with a cyan flame silhouette, pale core and dark eye markings; crisp solid pixel clusters',
  crocodile: 'a river crocodile, dark olive armored back, amber eye, long low snout, four short legs and full tapering tail',
  toad: 'a squat marsh toad with mottled olive warty skin, golden throat, staring eyes and wide folded hind legs',
  tiger: 'a southern Chinese tiger with orange fur, black stripes, pale cheek and belly, four paws and a full curved tail',
  horse: 'a dark bay Song-dynasty riding horse with simple saddle, bridle, black mane, four hooves and no rider',
  oxboy: 'a dark-brown horned ox with the small green-robed Herd-Boy seated backwards on its back with a short iron flute',
  demonqi: 'a compact opaque, stepped silhouette of violet-black demon vapour with two tiny ember-red eyes and short downward tendrils',
  golem: 'a broad yellow-scarf warrior, a sorcerous giant in ochre lamellar armor with scarlet-brown boots and a straight sword',
};
const specific = {
  wolf2: 'charcoal mountain coat', n_wolf: 'light ash-gray winter coat', snake2: 'a thick muscular python with rounded head',
  tiger_cub: 'clearly juvenile cub, round ears and small paws', yi_tiger: 'deep burnt orange adult with conspicuous white brow stripes',
  dog: 'a small domesticated tan dog with soft ears and a curved tail, never wolf-like',
  tigress: 'an adult female with golden orange fur and a lean build', white_snake: 'a white snake with pale ivory scales and dark eyes',
};
const field = [
  ['horse', 'Riding Horse', 'horse'],
  ['oxboy', 'Herd-Boy and Ox', 'oxboy'],
  ['dog', 'Guard Dog', 'wolf', '#c8a050'],
  ['tigress', 'Tigress', 'tiger', '#d8a050'],
  ['white_snake', 'White Serpent', 'snake', '#e8e8e0'],
  ['demonqi', 'Demon Vapour', 'demonqi'],
  ['golem', 'Yellow-Scarf Warrior', 'golem'],
];

function findReference(character) {
  for (const directory of [character, 'npc-' + character]) {
    for (const revision of [2, 1]) {
      for (const prefix of [character, directory]) {
        const file = `art/${directory}-classic-v${revision}/${prefix}-front.png`;
        if (fs.existsSync(path.join(root, file))) return file;
      }
    }
  }
  const portrait = `assets/portraits/${character}-expressions.png`;
  return fs.existsSync(path.join(root, portrait)) ? portrait : null;
}

function collect(enemies, category) {
  const unique = new Map();
  for (const { id, name, sprite } of enemies) {
    const key = JSON.stringify(sprite);
    let entry = unique.get(key);
    if (entry) {
      entry.aliases.push({ id, name });
      continue;
    }
    entry = { id, name, category, sprite, aliases: [{ id, name }] };
    unique.set(key, entry);
  }
  return [...unique.values()];
}

const animals = collect(beasts, 'beast');
for (const [id, name, kind, body] of field) {
  animals.push({ id, name, category: 'field', sprite: { art: kind, params: body ? { body } : {} }, aliases: [] });
}
const human = collect(humanEnemies, 'enemy');
for (const entry of animals) {
  const { art: kind, params } = entry.sprite;
  entry.description = (specific[entry.id] && ['dog', 'white_snake'].includes(entry.id) ? specific[entry.id] : creatures[kind])
    + (specific[entry.id] && !['dog', 'white_snake'].includes(entry.id) ? '; ' + specific[entry.id] : '')
    + (params?.body ? '; coat colour ' + params.body : '');
  entry.background = ['bat', 'spirit', 'demonqi'].includes(kind) ? 'cave' : ['snake', 'crocodile', 'toad'].includes(kind) ? 'marsh' : 'forest';
  entry.pose = entry.category === 'field' ? 'screen-right' : 'screen-left';
}
for (const entry of human) {
  const look = entry.sprite.look;
  const character = aliases[entry.id] ?? entry.id.replace(/(_foe|_boss|^lu_)/g, '');
  entry.reference = (aliases[entry.id] || /_foe$|_boss$|^lu_/.test(entry.id)) ? findReference(character) : null;
  const weapon = look.weapon ?? 'none';
  const equipment = weapon === 'none' || weapon === 'fists'
    ? 'Fight unarmed, with bare fists.'
    : `Hold ${weapons[weapon]} in a combat-ready position.`;
  entry.description = `Northern Song Chinese combatant. Game appearance ${JSON.stringify(look)}. ${equipment}`;
  entry.background = /^(paper|qiao)/.test(entry.id) ? 'temple' : 'plains';
  entry.pose = 'screen-left';
}

const roster = [...animals, ...human];
for (const entry of roster) {
  entry.filename = entry.category === 'field' ? entry.id + '.png' : `en-${entry.id}-battle.png`;
  entry.references = [classic, ...(entry.reference ? [entry.reference] : [])];
}
fs.writeFileSync(path.join(__dirname, 'roster.json'), JSON.stringify(roster, null, 2) + '\n');

function group(entries, size) {
  return Array.from({ length: Math.ceil(entries.length / size) },
    (_, i) => entries.slice(i * size, (i + 1) * size));
}

const jobs = [...group(animals, 4), ...group(human, 2)].map((entries, index) => {
  const refs = [...new Set(entries.flatMap(entry => entry.references))];
  const cells = entries.length === 1 ? ['center'] : entries.length <= 2
    ? ['left half', 'right half'] : ['upper left', 'upper right', 'lower left', 'lower right'];
  const layout = entries.length === 1 ? 'one central sprite' : entries.length <= 2
    ? 'two equal side-by-side cells'
    : 'four equal quadrants in a two by two grid';
  const descriptions = entries.map((entry, i) =>
    `${cells[i]}: ${entry.name}, facing ${entry.pose}. ${entry.description}` +
    (entry.reference ? ` Copy only ${entry.name}'s identity, costume and proportions from reference image ${refs.indexOf(entry.reference) + 1}.` : ''));
  const prompt = [
    'Water Margin Classic pixel-art browser RPG. Generate isolated full-body static game sprites on a genuinely transparent RGBA canvas. Use reference image 1 for the original Classic dark outlines, crisp irregular pixel clusters, warm shadows, readable details and original adult head proportions. Keep the subjects distinct from the reference character.',
    `Layout: ${layout}. Place exactly one fully visible sprite in each specified cell. Leave a generous transparent outer margin and a completely empty gutter along every midpoint. No dividers, labels, UI, swatches or decorative border. Any unused cell stays fully transparent.`,
    ...descriptions,
    'Each subject has one still pose. Put grounded characters in a dynamic, physically clear stance with weight on the ground, complete feet, and readable silhouette. The whole head, tail, limbs, equipment and weapon must fit entirely inside that subject’s assigned cell. Keep all creature anatomy coherent and weapons in a natural grip. No background, cast shadow, platform, glow, motion blur, speed lines, combat effect, floating pixels, blood, scenery, text or checkerboard.',
    'Reference images in order: ' + refs.join('; ') + '.',
  ].join('\n\n');
  return { id: 'static-' + String(index + 1).padStart(2, '0'), ids: entries.map(entry => entry.id), refs, prompt };
});
fs.writeFileSync(path.join(__dirname, 'jobs.json'), JSON.stringify(jobs, null, 2) + '\n');
console.log(`${animals.length} animals and creatures, ${human.length} human enemy appearances.`);
