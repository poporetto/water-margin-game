// Righteous Expeditions: battles of the brothers' own choosing, outside the story, planned with Zhu Wu in the Hall of
// Loyalty (js/engine/campaign.js). Most come out of the novel's margins: what was left of the armies the story beat, the
// convoys and officials it passes over, and the sieges the game only narrates.
//   foe: who they are ('bandits', 'government', 'rebels', 'raiders'); stars: 1-5; open(S): when Zhu Wu offers it;
//   slots: how many units may go; start: where they stand (the commander first); k: a multiplier on the enemy's strength; enemy: [name, type, atk, def, x, y, extra];
//   pay: silver for a victory (less when it has been won before); spoils: found the first time only;
//   intro/win/lose: lines, with 'cmd' for whoever commands; events and goal as in any war.
'use strict';
(function () {
  var N = WM.npc, T = WM.enemyLooks || {};
  // faces for the enemy's captains (drawn by the game until there are paintings)
  N('exp_falsechief', 'The False Song Jiang', { skin: '#9a6a48', hairStyle: 'scarf', band: '#1c1c24', beard: 'mustache', body: '#5a2626', trim: '#d8b36a', face: 'round', eyes: 'narrow', weapon: 'sword' }, { face: true });
  N('exp_taxofficer', 'Tax Commissioner Bi', { skin: '#e8b48a', hairStyle: 'official', beard: 'goatee', body: '#2a4a3a', trim: '#d8b36a', face: 'long', eyes: 'narrow' }, { face: true });
  N('exp_pirate', 'Mudfish Pan', { skin: '#9a6a48', hairStyle: 'headband', band: '#3a6a7a', beard: 'stubble', body: '#3a4a4a', trim: '#c8b890', chest: true, weapon: 'saber' }, { face: true });
  N('exp_steward', 'Steward of the Zhu Manor', { skin: '#d8a070', hairStyle: 'topknot', beard: 'full', body: '#6a4a2a', trim: '#3a2a1a', face: 'square', weapon: 'dao' }, { face: true });
  N('exp_murongaide', 'Colonel of Qingzhou', { skin: '#d8a070', hairStyle: 'helmet', helmColor: '#8a7a3a', tassel: '#c8302a', beard: 'short', body: '#6a2a2a', trim: '#d8b36a', weapon: 'saber' }, { face: true });
  N('exp_slaver', 'Salt-Tooth Meng', { skin: '#c8905e', hairStyle: 'wild', beard: 'full', body: '#4a3a3a', trim: '#8a8a8a', build: 'big', weapon: 'axes', face: 'square' }, { face: true });
  N('exp_convoy', 'Captain of the Gift Convoy', { skin: '#d8a070', hairStyle: 'helmet', helmColor: '#6a6a72', tassel: '#d8b36a', beard: 'goatee', body: '#4a2a5a', trim: '#d8b36a', weapon: 'spear' }, { face: true });
  N('exp_rockagent', 'Agent of the Flower-and-Rock', { skin: '#f0c49a', hairStyle: 'official', beard: 'mustache', body: '#3a3a6a', trim: '#e8d8a0', face: 'round', eyes: 'narrow' }, { face: true });
  N('exp_divine', 'Captain of the Divine Troops', { skin: '#c8b090', hairStyle: 'wild', hair: '#3a2a3a', body: '#2a2a3a', trim: '#c8a040', weapon: 'sword', eyes: 'sharp' }, { face: true });
  N('exp_suding', 'Su Ding', { skin: '#d8a070', hairStyle: 'helmet', helmColor: '#5a5a62', tassel: '#e8e0d0', beard: 'full', body: '#3a4a3a', trim: '#c8b890', weapon: 'spear' }, { face: true });
  N('exp_hancunbao', 'Han Cunbao', { skin: '#d8a070', hairStyle: 'helmet', helmColor: '#8a8a92', tassel: '#c8302a', beard: 'long', body: '#5a3a2a', trim: '#d8b36a', weapon: 'halberd' }, { face: true });
  N('exp_wanghuan', 'Wang Huan', { skin: '#e8b48a', hairStyle: 'helmet', helmColor: '#b8a050', tassel: '#e8e0d0', beard: 'long', beardColor: '#c8c8c8', body: '#4a2a2a', trim: '#e8d8a0', weapon: 'spear' }, { face: true });
  N('exp_liaocaptain', 'Liao Border Captain', { skin: '#d8a070', hairStyle: 'hat', hatColor: '#5a4a3a', beard: 'full', body: '#3a5a6a', trim: '#c8b890', weapon: 'bow' }, { face: true });
  N('exp_shanshiqi', 'Shan Shiqi', { skin: '#c8905e', hairStyle: 'helmet', helmColor: '#5a4a3a', tassel: '#d8a020', beard: 'short', body: '#7a5a1a', trim: '#3a2a1a', build: 'big', weapon: 'staff' }, { face: true });
  N('exp_liumin', 'Liu Min', { skin: '#e8b48a', hairStyle: 'scarf', band: '#8a2a1a', beard: 'goatee', body: '#8a3a1a', trim: '#e8c860', face: 'long', eyes: 'narrow', weapon: 'sword' }, { face: true });

  var E = WM.data.expeditions = [], byId = WM.data.expeditionById = {};
  function X(id, o) { o.id = id; E.push(o); byId[id] = o; }
  var P = '..............', FIVE = [[0, 3], [2, 2], [2, 4], [1, 1], [1, 5], [3, 3]];
  var done = function (k) { return function (S) { return S.has(k); }; };
  var before = function (k) { return function (S) { return !S.has(k); }; };
  var outlaw = before('ch20_done');   // (once the pardon is taken they no longer fight the emperor's men)

  // ---------- one star ----------
  X('drill', {
    name: 'The Autumn Drill', foe: 'drill', stars: 0, where: 'the drill ground below the third gate', slots: 4, pay: 0, drill: true,
    desc: 'A mock battle between two wings of our own men, with padded spears. It costs nothing and pays nothing: the place to learn how a battle is ordered.',
    map: [P, '....T.....T...', '......mm......', '..::::::::::..', '......mm......', '....T.....T...', P], start: FIVE, goal: 'commander', turns: 10,
    enemy: [['Lin Chong\'s Wing', 'cav', 74, 70, 12, 3, { commander: true, portrait: 'linchong' }], ['Padded Spears', 'inf', 64, 64, 10, 2], ['Padded Spears', 'inf', 64, 64, 10, 4], ['Blunt Arrows', 'arch', 62, 52, 12, 1]],
    intro: [['linchong', 'No blood today, brothers. A man who is touched walks off the field. Come at us as you would come at Gao Qiu.']],
    win: [['linchong:smile', 'Well led. Do that where it counts.']], lose: [['linchong', 'You left your back open. Better to learn it here.']]
  });
  X('falsebanner', {
    name: 'The False Banner', foe: 'bandits', k: 0.72, stars: 1, where: 'the villages west of Yuncheng', slots: 4, pay: 1200, spoils: [['medicine', 4], ['beef', 4]],
    desc: 'Two hundred robbers have sewn themselves an apricot-yellow banner and call their chief Song Jiang. They burn barns and say Liangshan did it.',
    map: ['T....TT......T', '.......::....T', '..mm...::.....', ':::::::::::...', '..mm...::.....', '.......::....T', 'T....TT......T'], start: FIVE, goal: 'commander', turns: 10,
    enemy: [['The False Song Jiang', 'inf', 82, 76, 12, 3, { commander: true, portrait: 'exp_falsechief' }], ['Barn Burners', 'inf', 74, 66, 10, 2], ['Stolen Horses', 'cav', 76, 64, 11, 1], ['Poachers', 'arch', 70, 52, 12, 5]],
    intro: [['exp_falsechief', 'I am Song Jiang, the Timely Rain! Bring out your silver, and it will rain on somebody else!'], ['cmd', 'You have his hat. Let us see whether you have his brothers.']],
    win: [[null, 'They burned the false banner in the village square. The farmers kept the pole for a well-sweep.']], lose: [['exp_falsechief', 'Ha! Even Liangshan runs from Liangshan!']]
  });
  X('graintax', {
    name: 'The Grain Tax of Jizhou', foe: 'government', k: 0.8, stars: 1, where: 'the post road to Jizhou', slots: 4, pay: 1300, spoils: [['bun', 12], ['goodwine', 2]], open: outlaw,
    desc: 'After two years of flood the commissioner has taxed the seed grain as well. Forty carts leave at dawn. What we take goes back to the villages; what the commissioner keeps for himself, we keep.',
    map: ['..TT......TT..', '..............', '.......mm.....', '::::::::::::::', '.......mm.....', '..............', '..TT......TT..'], start: FIVE, goal: 'commander', turns: 12,
    enemy: [['Commissioner Bi', 'inf', 78, 80, 11, 3, { commander: true, portrait: 'exp_taxofficer' }], ['Yamen Runners', 'inf', 74, 70, 10, 2], ['Yamen Runners', 'inf', 74, 70, 10, 4], ['Prefecture Archers', 'arch', 76, 54, 12, 3]],
    intro: [['exp_taxofficer', 'This grain belongs to the Emperor!'], ['cmd', 'Then he will not mind lending it to the people who grew it.'], [null, 'Victory: rout the Commissioner before the carts get away (12 turns).']],
    win: [[null, 'By noon the carts were back in the villages, and nobody could remember who had brought them.']], lose: [[null, 'The carts rolled on to Jizhou.']]
  });
  // ---------- two stars ----------
  X('pirates', {
    name: 'Pirates of the Reeds', foe: 'bandits', k: 0.8, stars: 2, where: 'the northern arm of the marsh', slots: 4, pay: 1750, spoils: [['rattan', 1], ['medicine', 4]],
    desc: 'Mudfish Pan and his boats rob the fishermen of Shijie on the far side of our own water. The Ruans want them gone. Men who can fight on the water will be worth their hire.',
    map: ['~~r~~~~....~~~', '~~~~~r~~..~~r~', '.~~~~~~~~~~~~~', '..~~r~~~~r~~~.', '.~~~~~~~~~~~~~', '~~~~~r~~..~~r~', '~~r~~~~....~~~'], start: [[0, 3], [1, 3], [1, 2], [1, 4], [0, 2], [0, 4]], goal: 'commander', turns: 16, water: true,
    enemy: [['Mudfish Pan', 'naval', 96, 88, 11, 3, { commander: true, portrait: 'exp_pirate' }], ['Pirate Skiffs', 'naval', 88, 76, 9, 1], ['Pirate Skiffs', 'naval', 88, 76, 9, 5], ['Men on the Islet', 'inf', 84, 76, 9, 0], ['Men on the Islet', 'arch', 82, 60, 9, 6]],
    intro: [['exp_pirate', 'Liangshan boats! Into the reeds, boys, and hole them when they come in after us!'], [null, 'Victory: rout Mudfish Pan. Only water warriors can cross the water.']],
    win: [[null, 'The fishermen of Shijie sent up a carp as long as a man is tall.']], lose: [['exp_pirate', 'Go home and learn to swim!']]
  });
  X('zhuremnant', {
    name: 'Ghosts of the Zhu Manor', foe: 'bandits', k: 0.9, stars: 2, where: 'Lone Dragon Ridge', slots: 4, pay: 1850, spoils: [['ironshield', 1]],
    desc: 'The guards who ran when the Zhu Family Village fell have come back to its coiling paths. They live by stopping travellers, and they still know every dead end.',
    map: ['TT..T.....TT..', '.T..:...T..T..', '....:.T.......', ':::::::::::G..', '....:.T.......', '.T..:...T..T..', 'TT..T.....TT..'], start: FIVE, goal: 'commander', turns: 10,
    enemy: [['The Old Steward', 'cav', 98, 88, 12, 3, { commander: true, portrait: 'exp_steward' }], ['Manor Guards', 'inf', 88, 90, 10, 3], ['Manor Guards', 'inf', 88, 90, 9, 1], ['Manor Archers', 'arch', 86, 62, 12, 2], ['Manor Archers', 'arch', 86, 62, 12, 4]],
    intro: [['exp_steward', 'You killed three sons of this house. The white poplars still turn where they turned. Come in, and be lost again.'], ['cmd', 'We have the map now.']],
    win: [[null, 'They felled the marked poplars, so that the paths would lead nobody astray.']], lose: [['exp_steward', 'Lost again!']]
  });
  X('qingzhou', {
    name: 'Remnants of the Qingzhou Army', foe: 'government', k: 0.78, stars: 2, where: 'the hills west of Qingzhou', slots: 4, pay: 2000, spoils: [['ironhelm', 1], ['firepot', 2]], open: outlaw,
    desc: 'When Prefect Murong fell, one colonel marched his battalion into the hills and went on collecting the Prefect\'s taxes for himself.',
    map: ['mm....T.......', '..........mm..', '..m...........', '.......::::H..', '..m...........', '..........mm..', 'mm....T.......'], start: FIVE, goal: 'commander', turns: 12,
    enemy: [['The Colonel', 'cav', 102, 92, 11, 3, { commander: true, portrait: 'exp_murongaide' }], ['Qingzhou Cavalry', 'cav', 94, 82, 9, 2], ['Qingzhou Cavalry', 'cav', 94, 82, 9, 4], ['Qingzhou Foot', 'inf', 88, 92, 11, 1], ['Qingzhou Archers', 'arch', 88, 64, 12, 4]],
    intro: [['exp_murongaide', 'Murong is dead, but the rolls are not. Every household still owes.'], ['cmd', 'Show me the rolls. I have a fire here that wants feeding.']],
    win: [[null, 'The tax rolls of three counties went up in smoke. Qin Ming came to watch.']], lose: [['exp_murongaide', 'Add the cost of the arrows to the levy.']]
  });
  // ---------- three stars ----------
  X('slavers', {
    name: 'The Salt Coast Slavers', foe: 'bandits', k: 0.85, stars: 3, where: 'the salt flats of Dengzhou', slots: 5, pay: 2750, spoils: [['gauntlet', 1], ['ginseng', 2]],
    desc: 'Salt-Tooth Meng sells salt by day and people by night. His stockade stands on the flats with the sea behind it, and there is one road in.',
    map: ['~~......#.....', '~...mm..#.....', '........#..H..', '.....::::G::..', '........#..H..', '~...mm..#.....', '~~......#.....'], start: FIVE, goal: 'commander', turns: 12,
    enemy: [['Salt-Tooth Meng', 'inf', 120, 104, 11, 3, { commander: true, portrait: 'exp_slaver' }], ['Salt Guards', 'inf', 106, 100, 9, 3], ['Salt Guards', 'inf', 106, 100, 7, 2], ['Flat Riders', 'cav', 108, 92, 7, 4], ['Wall Archers', 'arch', 102, 74, 11, 2], ['Wall Archers', 'arch', 102, 74, 11, 4]],
    intro: [['exp_slaver', 'How many are you? Good. A strong back fetches thirty strings.'], ['cmd', 'Open the pens first. Then we talk about prices.']],
    events: [{ turn: 3, run: async function (s, api) { await s.say(null, 'Someone had got a file into the pens. Behind the stockade, two hundred people who had been sold stood up with salt-rakes in their hands.'); s.sfx('roar'); api.weaken('enemy', 0.88); } }],
    win: [[null, 'Two hundred and eleven people walked home along the shore.']], lose: [['exp_slaver', 'Back to the water with you!']]
  });
  X('birthday', {
    name: 'Another Year\'s Birthday Gifts', foe: 'government', k: 0.8, stars: 3, where: 'Yellow Earth Ridge', slots: 5, pay: 3300, spoils: [['beltjade', 1]], open: outlaw,
    desc: 'Governor Liang has not learned. A hundred thousand strings of gems go down to Grand Tutor Cai again this year, and this time there are soldiers instead of porters. Nobody will be fooled by dates and wine twice.',
    map: ['..mm....mm..TT', '....T......T..', '...::::..T....', ':::::::::::::.', '...::::..T....', '....T......T..', '..mm....mm..TT'], start: FIVE, goal: 'rout', turns: 11,
    enemy: [['The Convoy Captain', 'cav', 122, 104, 10, 3, { commander: true, portrait: 'exp_convoy' }], ['Daming Cavalry', 'cav', 110, 96, 8, 2], ['Daming Cavalry', 'cav', 110, 96, 8, 4], ['Guards in Porters\' Coats', 'inf', 104, 106, 11, 2], ['Guards in Porters\' Coats', 'inf', 104, 106, 11, 4]],
    intro: [['exp_convoy', 'No wine. No dates. No resting in the shade. Keep marching!'], ['cmd', 'A pity. It is such a hot day.'], [null, 'Victory: rout every enemy unit before the convoy is over the ridge (11 turns).']],
    win: [[null, 'Bai Sheng sang the song of the ridge all the way home.']], lose: [['exp_convoy', 'Tell Chao Gai the Grand Tutor thanks him for last time!']]
  });
  X('flowerrock', {
    name: 'The Flower-and-Rock Boats', foe: 'government', k: 0.8, stars: 3, where: 'the Grand Canal', slots: 5, pay: 2950, spoils: [['amulet', 1], ['templeincense', 1]], open: outlaw,
    desc: 'To please the Emperor, agents tear down walls and bridges to ship garden rocks to the capital. Yang Zhi lost his post to one of those rocks, and Meng Kang was flogged for being slow to build the boats.',
    map: ['..............', '.....TT.......', '~~~~~~BB~~~~~~', '~~~~~~BB~~~~~~', '~~~~~~BB~~~~~~', '.....TT.......', '..............'], start: [[0, 1], [2, 1], [2, 5], [1, 0], [1, 6], [3, 3]], goal: 'commander', turns: 14, water: true,
    enemy: [['Rock Barge', 'naval', 112, 110, 12, 3, { commander: true, portrait: 'exp_rockagent' }], ['Rock Barge', 'naval', 104, 106, 10, 2], ['Rock Barge', 'naval', 104, 106, 10, 4], ['Canal Guards', 'inf', 102, 98, 11, 1], ['Canal Guards', 'inf', 102, 98, 11, 5]],
    intro: [['exp_rockagent', 'Make way! That rock is worth more than your county!'], ['cmd', 'Then it will make a fine dam.'], [null, 'Barges keep to the water: archers, sorcerers and water warriors can reach them.']],
    win: [[null, 'A stone called "Auspicious Dragon" now holds up the fishermen\'s jetty.']], lose: [['exp_rockagent', 'And put the cost of the delay on the villages!']]
  });
  X('divine', {
    name: 'The Flying Divine Troops', foe: 'government', k: 0.68, stars: 3, where: 'the burned forts of Gaotang', slots: 5, pay: 2950, spoils: [['daoistcrown', 1], ['soulcharm', 1]], open: outlaw,
    desc: 'Three hundred of Gao Lian\'s sorcerer-soldiers were never accounted for. They still have his charms, and the villages round Gaotang lose a child whenever the moon is dark.',
    map: ['T....T........', '..m......H..T.', '..............', '.....::::::...', '..............', '..m......H..T.', 'T....T........'], start: FIVE, goal: 'commander', turns: 12,
    enemy: [['Captain of the Divine Troops', 'mage', 122, 100, 12, 3, { commander: true, portrait: 'exp_divine', abil: ['sorcery'] }], ['Divine Troops', 'inf', 112, 96, 9, 2], ['Divine Troops', 'inf', 112, 96, 9, 4], ['Paper Beasts', 'cav', 108, 84, 8, 1], ['Charm Burners', 'mage', 104, 78, 12, 1]],
    intro: [['exp_divine', 'The master is dead. The wind he called is not.'], ['cmd', 'We have broken that wind before.']],
    win: [[null, 'They burned the charms at a crossroads. Out of the smoke, for a moment, came the neighing of horses that were only paper.']], lose: [['exp_divine', 'Dark moon soon.']]
  });
  X('zeng', {
    name: 'The Last Iron Rings', foe: 'raiders', k: 0.8, stars: 3, where: 'the horse roads north of Zengtou', slots: 5, pay: 3100, spoils: [['lamellar', 1], ['tigerwine', 3]], open: done('ch18_done'),
    desc: 'The song about shaking iron rings is still sung on the steppe road, by riders who were away buying horses when Zengtou fell. They want the Jade Lion back.',
    map: [P, '..T.....mm....', P, '....::::::::..', P, '..T.....mm....', P], start: FIVE, goal: 'commander', turns: 12,
    enemy: [['Instructor\'s Banner', 'cav', 126, 106, 12, 3, { commander: true, portrait: 'exp_suding' }], ['Iron Ring Riders', 'cav', 116, 98, 10, 1], ['Iron Ring Riders', 'cav', 116, 98, 10, 5], ['Iron Ring Riders', 'cav', 114, 96, 11, 2], ['Saddle Archers', 'arch', 108, 78, 12, 4]],
    intro: [['exp_suding', 'Shake the rings! Let them hear us coming!'], ['cmd', 'Hooked lances to the front. We know what to do with horses.']],
    win: [[null, 'Duan Jingzhu counted the captured horses twice, for the pleasure of it.']], lose: [['exp_suding', 'The rings still ring!']]
  });
  // ---------- four stars ----------
  X('vanguard', {
    name: 'Gao Qiu\'s Vanguard', foe: 'government', k: 0.8, stars: 4, where: 'the Jizhou road', slots: 6, pay: 3850, spoils: [['brigandine', 1]], open: function (S) { return S.has('ch17_done') && !S.has('ch20_done'); },
    desc: 'The Marshal sends small columns to try our edges before he sends a great one. Break this one hard, and the next will march more slowly.',
    map: ['......T.......', '..mm......mm..', '...........::.', ':::::::::::::.', '...........::.', '..mm......mm..', '......T.......'], start: FIVE, goal: 'commander', turns: 12, guard: 2,
    enemy: [['The Marshal\'s Officer', 'cav', 138, 116, 12, 3, { commander: true, portrait: 'gaoofficer' }], ['Imperial Guard Horse', 'cav', 124, 108, 10, 2], ['Imperial Guard Horse', 'cav', 124, 108, 10, 4], ['Imperial Foot', 'inf', 118, 118, 11, 1], ['Imperial Foot', 'inf', 118, 118, 11, 5], ['Imperial Crossbows', 'arch', 118, 84, 13, 3]],
    intro: [['gaoofficer', 'By order of Grand Marshal Gao, lay down your arms!'], ['cmd', 'The Marshal may come and fetch them himself.']],
    win: [[null, 'They sent the officer back on a donkey, facing the tail.']], lose: [['gaoofficer', 'Report a great victory. Round the numbers up.']]
  });
  X('liaoraid', {
    name: 'Raiders over the Juma River', foe: 'raiders', k: 0.8, stars: 4, where: 'the northern marches', slots: 6, pay: 3950, spoils: [['phoenixhelm', 1]], open: done('ch21_done'),
    desc: 'The Liao king has made his peace, but his border captains live by what they can drive home across the ice. The frontier garrisons shut their gates and watch.',
    map: ['ssss....ssss..', 'ss..ssss...mm.', '.sss......sss.', 'ssss::::::ssss', '.sss......sss.', 'ss..ssss...mm.', 'ssss....ssss..'], start: FIVE, goal: 'commander', turns: 12, guard: 1,
    enemy: [['Border Captain', 'cav', 140, 118, 12, 3, { commander: true, portrait: 'exp_liaocaptain' }], ['Liao Horse', 'cav', 128, 106, 10, 1], ['Liao Horse', 'cav', 128, 106, 10, 5], ['Liao Horse Archers', 'arch', 124, 88, 11, 2], ['Liao Horse Archers', 'arch', 124, 88, 11, 4], ['Liao Foot', 'inf', 116, 116, 13, 3]],
    intro: [['exp_liaocaptain', 'The Song make peace with paper. I make it with cattle.'], ['cmd', 'You will go home lighter than you came.']],
    win: [[null, 'The herds were driven back over the river, and the gates of the garrisons opened very quietly.']], lose: [['exp_liaocaptain', 'Come again when the ice is thicker!']]
  });
  X('hupass', {
    name: 'The Hold-outs of Hu Pass', foe: 'rebels', stars: 4, where: 'Hu Pass, in Hedong', slots: 6, pay: 4050, spoils: [['beltjade', 1], ['ginseng', 3]], open: done('ch22_ferry'),
    desc: 'Tian Hu is taken, but Shan Shiqi, who held Hu Pass for him with an iron staff, has not heard it or will not. Men say he is better than the lord he serves.',
    map: ['xxx...m..xxx..', 'xx....m...x...', '.........#....', '....::::::G:..', '.........#....', 'xx....m...x...', 'xxx...m..xxx..'], start: [[2, 3], [4, 2], [4, 4], [3, 2], [3, 4], [5, 3]], goal: 'commander', turns: 14, guard: 2,
    enemy: [['Shan Shiqi', 'inf', 148, 124, 12, 3, { commander: true, portrait: 'exp_shanshiqi' }], ['Pass Guards', 'inf', 126, 122, 10, 3], ['Pass Guards', 'inf', 122, 120, 8, 2], ['Hedong Horse', 'cav', 128, 110, 8, 4], ['Pass Archers', 'arch', 122, 86, 12, 2], ['Pass Archers', 'arch', 122, 86, 12, 4]],
    intro: [['exp_shanshiqi', 'I was told to hold the pass. Nobody has told me to stop.'], ['cmd', 'I am telling you. Your lord is in a cage.'], ['exp_shanshiqi', 'Then I hold it for myself.']],
    win: [['exp_shanshiqi', '...Enough. My men have wives. Take the pass, and take my staff with it.']], lose: [['exp_shanshiqi', 'Go round. There is another road, in spring.']]
  });
  // ---------- five stars ----------
  X('tencommanders', {
    name: 'The Ten Commanders', foe: 'government', k: 0.85, stars: 5, where: 'the plains of Jizhou', slots: 6, pay: 5300, spoils: [['phoenixhelm', 1], ['templeincense', 2]], open: function (S) { return S.has('ch20_tai') && !S.has('ch20_done'); },
    desc: 'Gao Qiu called up ten military governors, old outlaws who took the court\'s pardon long ago and grew grey in its service. Two of them will not go home beaten: Wang Huan of Henan, and Han Cunbao of Shangdang.',
    map: [P, '..mm....T.....', '..........::..', ':::::::::::::.', '..........::..', '..mm....T.....', P], start: FIVE, goal: 'commander', turns: 14, guard: 2,
    enemy: [['Wang Huan', 'cav', 154, 130, 12, 3, { commander: true, portrait: 'exp_wanghuan' }], ['Han Cunbao', 'cav', 150, 126, 10, 2, { portrait: 'exp_hancunbao' }], ['Shangdang Horse', 'cav', 134, 114, 10, 4], ['Henan Veterans', 'inf', 130, 132, 11, 1], ['Henan Veterans', 'inf', 130, 132, 11, 5], ['Government Crossbows', 'arch', 130, 92, 13, 3]],
    intro: [['exp_wanghuan', 'I wore a red headscarf before you were born, boy. Then they offered me a hat with wings. One day they will offer you one.'], ['cmd', 'And did it keep the rain off, General?'], ['exp_wanghuan', '...Sound the drums.']],
    win: [['exp_hancunbao', 'Huyan Zhuo\'s whips, and now this. Tell your chief that Han Cunbao does not bear grudges. He bears bruises.']], lose: [['exp_wanghuan', 'Grey hair has its uses.']]
  });
  X('wancheng', {
    name: 'The Fires of Wancheng', foe: 'rebels', k: 0.8, stars: 5, where: 'Wancheng, in Huaixi', slots: 6, pay: 5500, spoils: [['phoenixhelm', 1], ['soulcharm', 3]], open: done('ch22_geese'),
    desc: 'Liu Min, the little Zhuge Liang of Wang Qing\'s army, once tried to burn us out of Wancheng on a following wind. He has gathered what is left of Huaixi and is waiting for the wind to change.',
    map: ['TTT......T....', '.TT.....TT..#.', '..T...T..:::#.', '...::::::::.G.', '..T...T..:::#.', '.TT.....TT..#.', 'TTT......T....'], start: [[0, 3], [3, 3], [4, 2], [4, 4], [1, 3], [5, 3]], goal: 'commander', turns: 14, guard: 2,
    enemy: [['Liu Min', 'mage', 148, 118, 12, 3, { commander: true, portrait: 'exp_liumin', abil: ['fire'] }], ['Huaixi Horse', 'cav', 138, 114, 9, 2], ['Huaixi Horse', 'cav', 138, 114, 9, 4], ['Huaixi Foot', 'inf', 130, 130, 10, 3], ['Fire Archers', 'arch', 132, 92, 11, 1], ['Fire Archers', 'arch', 132, 92, 11, 5]],
    intro: [['exp_liumin', 'You camped in the trees. Nobody ever reads the second half of the book.'], ['cmd', 'We read it. Keep the men out of the woods!']],
    events: [{ turn: 2, run: async function (s, api) { await s.say('exp_liumin', 'Now. With the wind.'); await s.say(null, 'Fire ran through the dry woods on both flanks.'); s.sfx('fire'); await api.burn(function (x, y, t) { return t && t.name === 'Forest' && x < 5; }, 3); } }],
    win: [[null, 'The wind turned in the night. Liu Min looked at the smoke for a while, and then walked out with his hands open.']], lose: [['exp_liumin', 'Page forty-one. "Let him make camp in the shade."']]
  });
})();
