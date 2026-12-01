// Chapter 17 — "The Jade Qilin" (novel chapters 61–67).
// Wu Yong the fortune-teller and his mute acolyte; Lu Junyi's journey and the gauntlet below Liangshan; Li Gu and
// Lady Jia; Yan Qing's crossbow; Shi Xiu's leap from the tavern; Guan Sheng; Suo Chao in the snow; Song Jiang's boil and
// Chao Gai's ghost; Zhang Shun, An Daoquan and Wang Dingliu; the Lantern Festival at Daming; Lingzhou.
'use strict';
(function () {
  var S = WM.S;
  WM.npc('caijing', 'Cai Jing', { skin: '#ecc4a0', hairStyle: 'futou', beard: 'long', beardColor: '#cfcfcf', body: '#3a2a5a', trim: '#d8b36a', face: 'long', eyes: 'narrow', brows: 'angled' }, { face: true });   // the Grand Tutor, Governor Liang's father-in-law
  WM.npc('hanbolong', 'Han Bolong', { skin: '#e0b088', hairStyle: 'topknot', beard: 'short', body: '#6a4a2a', trim: '#c8a860', face: 'round', eyes: 'narrow', build: 'big' }, { face: true });   // a tavern keeper who uses Liangshan's name
  WM.npc('ligu', 'Li Gu', { skin: '#f0c49a', hairStyle: 'scarf', band: '#2a2a2a', beard: 'mustache', body: '#5a4a3a', trim: '#c8b890', face: 'narrow', eyes: 'sharp', brows: 'angled' }, { face: true });
  WM.npc('jiashi', 'Lady Jia', { skin: '#f6e2cc', hairStyle: 'woman', body: '#8a3a6a', trim: '#f0d8a0', dress: true, build: 'slim', face: 'narrow', eyes: 'sharp', flower: '#f0a0c0', lips: '#c03040' }, { face: true });
  WM.npc('zhangwang', 'Zhang Wang', { skin: '#a8784e', hairStyle: 'headband', band: '#2a2a2a', beard: 'stubble', body: '#3a3a3a', trim: '#5a4a3a', weapon: 'dao', face: 'square', eyes: 'narrow' }, { face: true });
  WM.npc('liqiaonu', 'Li Qiaonu', { skin: '#f6e2cc', hairStyle: 'woman', body: '#d86a8a', trim: '#f0e0c0', dress: true, build: 'slim', face: 'narrow', eyes: 'sharp', flower: '#ff90b0', lips: '#d04050' }, { face: true });
  WM.npc('wangfather', 'Old Wang', { skin: '#d8a070', hair: '#c8c8c0', hairStyle: 'scarf', band: '#4a3a2a', beard: 'long', beardColor: '#d8d8d0', body: '#5a4a3a', trim: '#a89a7a', face: 'round', eyes: 'narrow' }, { face: true });

  var hum = WM.hum, C = WM.data.chars;
  WM.enemy('lu_liutang', 'Liu Tang', 27, hum(C.liutang.look), { hp: 1.3, atk: 0.62, exp: 300, gold: 0, boss: true });
  WM.enemy('lu_muhong', 'Mu Hong', 27, hum(C.muhong.look), { hp: 1.3, atk: 0.62, exp: 300, gold: 0, boss: true });
  WM.enemy('lu_liying', 'Li Ying', 27, hum(C.liying.look), { hp: 1.3, atk: 0.62, exp: 300, gold: 0, boss: true, range: 'L', fx: 'arrow' });
  WM.enemy('dm_guard', 'Daming Guard', 27, hum(WM.enemyLooks.soldier), { atk: 0.85, range: 'M', exp: 150, drops: [['medicine', 0.15]] });
  WM.enemy('dm_jailer', 'Daming Jailer', 26, hum(WM.enemyLooks.constable), { hp: 0.7, atk: 0.62, exp: 150 });
  WM.enemy('zhangwang_foe', 'Zhang Wang', 27, hum(WM.data.npcs.zhangwang.look), { hp: 2.0, exp: 360, gold: 400, boss: true });
  WM.enemy('sunwu_foe', 'Sun Wu', 25, hum(WM.enemyLooks.thug), { hp: 1.2, exp: 200, gold: 100, fx: 'blunt' });
  WM.enemy('lz_soldier', 'Lingzhou Soldier', 30, hum(WM.enemyLooks.soldier), { range: 'M', exp: 160, drops: [['medicine', 0.15]] });
  WM.enemy('lz_fire', 'Divine Fire Trooper', 30, hum({ skin: '#c8905e', hairStyle: 'helmet', helmColor: '#c8302a', tassel: '#ffb040', body: '#c83a1a', trim: '#ffd040', weapon: 'spear' }), { range: 'M', exp: 160, fx: 'fire', skills: [{ name: 'Fire Gourd', chance: 0.3, type: 'magic', power: 30, fx: 'fire', sfx: 'fire' }] });
  var T = WM.data.troops;
  T.ch17_trio = { enemies: ['lu_liutang', 'lu_muhong', 'lu_liying'], bg: 'forest', noRun: true };
  T.ch17_execution = { enemies: ['dm_guard', 'dm_guard', 'dm_guard', 'dm_guard'], bg: 'town', noRun: true };
  T.ch17_zhangwang = { enemies: ['sunwu_foe', 'zhangwang_foe'], bg: 'river', boss: true };
  T.ch17_prison = { enemies: ['dm_jailer', 'dm_guard', 'dm_jailer'], bg: 'night', noRun: true };
  T.ch17_escort = { enemies: ['lz_soldier', 'lz_fire', 'lz_soldier'], bg: 'forest', noRun: true };

  function duelVs(id, hero, foe, hp, atk, fhp, fatk, intro, draw, o) {
    WM.data.duels[id] = Object.assign({ hero: hero, foe: foe, bg: 'forest', heroHp: hp, heroAtk: atk, foeHp: fhp, foeAtk: fatk, drawAfter: 3, intro: intro,
      lines: { attack: ['Hah!', 'Take this!', 'There!'], wild: ['All my strength!', 'Fall!', 'Down!'], defend: ['Steady...', 'Come on.', 'Hm.'] }, draw: draw }, o || {});
  }
  duelVs('lu_likui', 'lujunyi', 'likui', 820, 60, 560, 46, [['foe:smile', 'Hey, rich man! Recognise the mute acolyte?'], ['hero:angry', 'You! The fortune-teller\'s boy! So this was all a Liangshan trick!']], [[null, 'Li Kui broke off and ran into the trees, laughing. Lu Junyi chased him, and lost him.']]);
  duelVs('lu_luzhishen', 'lujunyi', 'luzhishen', 820, 60, 720, 54, [['foe', 'Squire Lu! The brothers on the mountain have been waiting for you!'], ['hero:angry', 'Out of my way, monk!']], [[null, 'Lu Zhishen dragged his staff and fell back into the woods.']]);
  duelVs('lu_wusong', 'lujunyi', 'wusong', 820, 60, 640, 54, [['foe', 'Wu Song. Come with us, Squire Lu.'], ['hero:angry', 'Never!']], [[null, 'Wu Song gave way and slipped back among the trees.']]);
  duelVs('linchong_guansheng', 'linchong', 'guansheng', 700, 56, 760, 58, [['foe', 'I am Guan Sheng, of the line of Guan Yu. Bandits, kneel.'], ['hero:angry', 'Lin Chong. Come and see what a bandit can do.']], [['songjiang', 'Stop! Brother Lin Chong, stop! — I want that man for Liangshan, not dead.']], { bg: 'field' });
  duelVs('likui_jiaoting', 'likui', 'jiaoting', 520, 44, 600, 52, [['foe', 'Last chance, black ox. Step aside.'], ['hero:angry', 'Who are you calling an ox — !']], [[null, 'Jiao Ting caught Li Kui by the arm and threw him flat, and when he got up, threw him again.']], { bg: 'forest' });
  duelVs('guansheng_shan', 'guansheng', 'shantinggui', 760, 60, 600, 50, [['foe', 'Guan Sheng! You took the government\'s pay and went over to the bandits?'], ['hero', 'Shan Tinggui. I went over to men of honour. Come.']], [[null, 'Guan Sheng\'s great blade flashed, and Shan Tinggui went down from his horse, stunned by the flat of it.']], { bg: 'field', drawAfter: 0 });

  WM.data.wars.ch17_daming = {
    name: 'Before the Gates of Daming', goal: 'rout', turns: 15, music: 'war',
    map: [
      '.......mm....#',
      '..TT.........#',
      '.......::...:G',
      '::::::::::::.G',
      '.......::...:G',
      '..TT.........#',
      '.......mm....#'
    ],
    player: [
      { leader: 'songjiang', support: ['wuyong'], type: 'inf', x: 0, y: 3, commander: true },
      { leader: 'qinming', support: ['hantao'], type: 'cav', x: 3, y: 2 },
      { leader: 'linchong', support: ['huarong'], type: 'cav', x: 3, y: 4 },
      { leader: 'likui', type: 'inf', x: 4, y: 3 },
      { leader: 'husanniang', support: ['sunerniang', 'gudasao'], type: 'cav', x: 2, y: 1 },
      { leader: 'lingzhen', type: 'arch', x: 1, y: 5 }
    ],
    enemy: [
      { name: 'Suo Chao', portrait: 'suochao', type: 'cav', atk: 116, def: 96, x: 9, y: 2 },
      { name: 'Li Cheng', type: 'cav', atk: 104, def: 96, x: 10, y: 4 },
      { name: 'Wen Da', type: 'cav', atk: 102, def: 96, x: 11, y: 3 },
      { name: 'Daming Foot', type: 'inf', atk: 92, def: 98, x: 11, y: 1 },
      { name: 'Daming Foot', type: 'inf', atk: 92, def: 98, x: 11, y: 5 },
      { name: 'Daming Archers', type: 'arch', atk: 90, def: 66, x: 12, y: 3 }
    ],
    intro: [['songjiang', 'Lu Junyi and Shi Xiu are behind those walls. We will not leave without them.'], [null, 'Victory: rout every enemy unit.']],
    events: [{ turn: 3, run: async function (s, api) {
      await s.say(null, 'Han Tao\'s arrow took Suo Chao, the Vanguard Hothead, in the arm, and he fell back behind the gates.');
      var u = api.unit('Suo Chao'); if (u) u.losses = Math.max(u.losses, 1);
      await api.moveTo('Suo Chao', 12, 3);   // back to the foot of the gates, nursing his arm
      if (u) u.hold = true;                   // and there he stays, unless the enemy comes to the gate
    } }],
    win: [['songjiang', 'They\'ve shut the gates. Surround the city!']], lose: [['songjiang:sad', 'Fall back!']]
  };
  WM.data.wars.ch17_lantern = {
    name: 'The Lantern Festival', goal: 'rout', turns: 10, music: 'war',
    map: [
      '#..::::::::..#',
      '#.:..#..#..:.#',
      'G::::::::::::G',
      '#.:..#..#..:.#',
      'G::::::::::::G',
      '#.:..#..#..:.#',
      '#..::::::::..#'
    ],
    player: [
      { leader: 'songjiang', support: ['wuyong'], type: 'inf', x: 0, y: 2, commander: true },
      { leader: 'guansheng', support: ['xuanzan', 'haosiwen'], type: 'cav', x: 0, y: 4 },
      { leader: 'suochao', type: 'cav', x: 13, y: 2 },
      { leader: 'leiheng', support: ['fanrui'], type: 'inf', x: 13, y: 4 },
      { leader: 'shiqian', type: 'inf', x: 6, y: 0 },
      { leader: 'likui', support: ['xiezhen', 'xiebao'], type: 'inf', x: 7, y: 6 }
    ],
    enemy: [
      { name: 'Li Cheng', type: 'cav', atk: 104, def: 96, x: 6, y: 3, commander: true },
      { name: 'Wen Da', type: 'cav', atk: 102, def: 96, x: 8, y: 3 },
      { name: 'Daming Guard', type: 'inf', atk: 92, def: 98, x: 4, y: 2 },
      { name: 'Daming Guard', type: 'inf', atk: 92, def: 98, x: 9, y: 4 },
      { name: 'Daming Archers', type: 'arch', atk: 90, def: 66, x: 7, y: 1 }
    ],
    intro: [['wuyong', 'When the Cuiyun Tower burns, every man strikes at once — at the gates, at the yamen, at the prison.'], [null, 'Victory: rout every enemy unit.']],
    events: [{ turn: 1, run: async function (s, api) {
      await s.say(null, 'The Cuiyun Tower went up in flames over the lantern-lit streets. All over the city, the hunters, beggars, monks and pedlars of the festival crowd drew their weapons.');
      s.sfx('fire'); api.weaken('enemy', 0.8);
    } }],
    win: [['songjiang', 'Daming is ours. Find Brother Lu Junyi!']], lose: [['songjiang:sad', 'Fall back!']]
  };

  WM.data.chapters[17].begin = async function (s) {
    await s.chapter(17);
    s.party(['wuyong', 'likui']); s.setLeader('wuyong'); s.flag('protagonist', 'wuyong');
    ['wuyong', 'likui'].forEach(function (id) { s.level(id, 30); });
    await s.warp('liangshan_in', 16, 9, 'up', { noFade: true });
    s.spawn('sj', 'songjiang', 15, 6, 'down');
    await s.fadeIn(0.6);
    await s.say('likui', 'Professor, take me with you to Daming!');
    await s.say('wuyong', 'Then three conditions. First, no wine. Second, you will dress as a Daoist acolyte and walk behind me. Third — and this is the hardest — from the moment we leave until the moment we return, you will not say one single word. You are a mute.');
    await s.say('likui', 'Not a word? ...Fine. I\'ll hold a copper coin in my mouth.');
    await s.say('songjiang', '...Brother Wu Yong, are you sure about this?');
    s.despawn('sj');
    WM.unlock('daming');
    await s.narrate('So Wu Yong, as the fortune-teller "Zhang Yong," with a brass bell in his hand, and Li Kui behind him, in a Daoist cap, with a forked stick and a sign reading "Fortunes Told: One Tael," went north to Daming.');
    await s.warp('daming', 28, 42, 'up');
  };
  WM.data.chapters[17].debugStart = async function (s) {
    S.newGame(); for (var i = 0; i <= 16; i++) s.flag((i ? 'ch' + i : 'pro') + '_done'); s.flag('castle'); s.flag('chaogai_dead'); s.flag('loyaltyhall');
    var later = ['suochao', 'guansheng', 'xuanzan', 'haosiwen', 'andaoquan', 'wangdingliu', 'lujunyi', 'yanqing', 'caifu', 'caiqing', 'shantinggui', 'weidingguo', 'jiaoting', 'baoxu', 'yubaosi', 'dongping', 'zhangqing', 'gongwang', 'dingdesun', 'huangfuduan'];
    WM.data.charOrder.forEach(function (id) { if (later.indexOf(id) < 0) S.recruit(id, 30); });
    WM.state.chars.songjiang.tal.head = 'heavenbook'; S.give('heavenbook', 1);
    WM.unlock('longhu', 'kaifeng', 'zhugui', 'yuncheng', 'jiangzhou', 'zhujia', 'lijia', 'gaotang', 'qingzhou', 'huazhou', 'mangdang', 'zengtou');
    await WM.data.chapters[17].begin(s);
  };

  // ---------------- Daming: the fortune-teller ----------------
  WM.defEvents('daming', [
    { id: 'ch17_gate', trigger: 'auto', once: true, x: 0, y: 0, cond: function () { return WM.state.chapter === 17 && !S.has('ch17_fortune'); }, run: async function (s) {
      s.spawn('gd', 'guard', 27, 40, 'down');
      await s.say('guard', 'Halt. Who are you — and what\'s wrong with your boy? Look at those eyes. He looks like a murderer.');
      await s.say('wuyong', 'Ah, my poor acolyte. Dumb from birth, and simple. But he carries my things faithfully. Fortunes told, officer — one tael!');
      await s.say('likui', '...!');
      s.despawn('gd');
      s.spawn('ch1', 'child', 26, 41, 'up'); s.spawn('ch2', 'child', 30, 41, 'up'); s.spawn('ch3', 'child', 29, 42, 'up');
      await s.say('wuyong', '(ringing his brass bell) Fate, fortune, the times, and the turns — know the living, know the dead, know the rich, know the poor! One tael a fortune!');
      await s.say('child', 'Fate, fortune, the times and the turns! Look at the ugly acolyte! Hey, ugly — say something!');
      await s.emote('player', 'note');
      s.walkTo('ch1', 27, 37); s.walkTo('ch2', 29, 37); await s.walkTo('player', 28, 38);
      await s.say('child', 'He can\'t talk! He can\'t talk! Know the rich, know the poor!');
      s.despawn('ch1', { leave: true }); s.despawn('ch2', { leave: true }); s.despawn('ch3', { leave: true });
      s.flag('ch17_gate');
      await s.say(null, '(Go to Lu Junyi\'s mansion, in the north-west of the city.)');
    } }
  ]);
  WM.defEvents('daming_in', [
    { id: 'ch17_fortune', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_gate') && WM.state.x >= 24 && WM.state.x < 40 && WM.state.y <= 10; }, run: async function (s) {
      s.addParty('lujunyi'); s.removeParty('lujunyi');
      s.spawn('lu', 'lujunyi', 31, 4, 'down'); s.spawn('yq', 'yanqing', 34, 5, 'left'); s.spawn('lg', 'ligu', 29, 5, 'right');
      await s.say('lujunyi', 'Master Zhang. They say you can read a man\'s fate. Read mine. I was born in the year of —');
      await s.emote('player', '...', 1.4);
      await s.say('wuyong', 'Hmm... the year of the... and the hour of... (He counts on his fingers, again, and again.)');
      s.sfx('hit'); await s.shake(3, 0.3);
      await s.emote('lu', '!');
      await s.say('wuyong', 'Strange! Within a hundred days, blood will fall on you. Your family will be scattered and your fortune lost, and you will die under the blade.');
      await s.say('lujunyi', 'Ha! I have lived honestly, I have never broken a law, I have no enemies. How can I die under the blade?');
      await s.say('wuyong', '...Then return my tael. Men will hear only flattery. I will go.');
      await s.say('lujunyi', 'Wait, wait! Master, forgive me. Is there a way to escape it?');
      await s.say('wuyong', 'Only one. Go more than a thousand li to the south-east. There the disaster will pass you by. And let me leave four lines on your wall, as a charm. In time you will understand them.');
      await s.walkTo('lu', 31, 3); s.face('lu', 'up');
      await s.say('wuyong', '"A little boat among the reeds; a hero passing through these parts; a righteous man who knows the way turns back from danger, free of care."');
      await s.emote('lu', 'note');
      await s.say('lujunyi', '(writing it on the white wall) ...There. Every word.');
      await s.narrate('No one noticed that the first characters of the four lines, read downwards, said: "Lu Junyi rebels."');
      s.face('lu', 'down');
      await s.say('wuyong', 'The charm is written; my work is done. Farewell, Squire — remember: a thousand li to the south-east.');
      s.face('player', 'down');
      await s.move('player', 'D1', { run: true });   // the fortune-teller is out of the door before anyone thinks to stop him
      s.hide('player');
      s.despawn('lg', { leave: true });
      await s.emote('yq', '!');
      s.faceEach('yq', 'lu');
      await s.say('yanqing', 'Master, that fortune-teller is a Liangshan spy. The south-east road goes right past Liangshan. Let me go after him and deal with him.');
      await s.say('lujunyi', 'Nonsense, Little Yi. I am going to burn incense at Mount Tai and escape my fate. And if the bandits come, I\'ll take them all.');
      s.despawn('lu', { leave: true }); s.despawn('yq', { leave: true });
      s.flag('ch17_fortune');
      await s.fadeOut(0.8);
      s.show('player');
      // on the road home through the woods outside Daming, Li Kui finds his tongue again
      await s.warp('shamenroad', 1, 9, 'right', { noFade: true });
      s.spawn('lk', 'likui', 0, 9, 'right');
      await s.fadeIn(0.8);
      s.walkTo('lk', 9, 9); await s.walkTo('player', 11, 9);
      s.sfx('coins'); await s.jump('lk');
      s.faceEach('player', 'lk');
      await s.emote('lk', 'anger');
      await s.say('likui:angry', 'PTAH! There goes the coin! Professor — "mute"! "Simple"! Children chasing me! My jaw\'s set like a mule\'s! You, you —');
      s.jump('lk'); await s.emote('player', 'sweat');
      await s.say('likui:angry', '— and that guard, "looks like a murderer"! I AM a murderer! I should have chopped him! And another thing —');
      s.face('player', 'right');
      await s.emote('player', '...', 1.2);
      await s.narrate('Li Kui swore for a whole li without stopping.');
      s.walkTo('lk', 20, 9); await s.walkTo('player', 22, 9);
      s.jump('lk'); await s.emote('lk', 'anger');
      await s.fadeOut(1);
      s.hide('lk'); s.despawn('lk');
      s.party(['lujunyi']); s.setLeader('lujunyi'); s.level('lujunyi', 31); s.flag('protagonist', 'lujunyi');
      await s.narrate('Lu Junyi set out with ten carts of goods and forty porters, his steward Li Gu going ahead. Yan Qing, his foundling servant — a tattooed youth who could sing, play, wrestle, and shoot a crossbow better than any man in Daming — he left at home. At the last inn before the marsh, Lu had four white banners made, and wrote on them: "Lu Junyi of Daming, mighty in arms, comes to take the bandits of Liangshan."');
      await s.warp('lsroad', 2, 12, 'right', { noFade: true });
      s.spawn('lg2', 'ligu', 1, 11, 'right'); s.spawn('pt1', 'servant', 0, 13, 'right'); s.spawn('pt2', 'servant', 1, 13, 'up');   // (the carts and porters, halted where the forest begins)
      await s.fadeIn(1);
      await s.say('lujunyi', 'So this is the forest below Liangshan. Quiet enough. Too quiet, for a robbers\' road.');
      s.faceEach('lg2', 'player');
      await s.emote('lg2', 'sweat');
      await s.say('ligu', 'Master, every traveller between here and Jizhou says the same: no one goes through these trees with goods and comes out with them. Let us go round — it is only another forty li.');
      await s.emote('pt1', 'sweat');
      await s.say('servant', 'Squire, the men are frightened half to death. They read your banners and asked if you meant us to die on this road.');
      s.face('player', 'left');
      await s.say('lujunyi:smile', 'Frightened of a few marsh thieves? I have practised the spear and the staff since I was a boy. Let them come — I have sacks enough to carry them all to the magistrate.');
      await s.say('lujunyi', 'Wait here with the carts. I will go ahead and look at the road myself.');
      s.face('player', 'right');
      s.idle('lg2', ['Master, I beg you — not too far ahead. These trees have eyes.']);
      s.idle('pt1', ['If the bandits come, Squire, we are porters, not soldiers.']);
      s.idle('pt2', ['(He is counting the carts over and over, as if one might have gone already.)']);
      await s.say(null, '(Scout the forest road ahead.)');
    } }
  ]);

  // ---------------- the gauntlet ----------------
  // one Liangshan hero after another steps out of the trees onto the road, a little way ahead of Lu Junyi
  function stepOut(s, key, who) {
    var st = WM.state, m = WM.data.maps[st.map], rows = typeof m.rows === 'function' ? m.rows(WM.S) : m.rows;
    var pl = WM.field && WM.field.player && WM.field.map ? WM.field.player.tile() : null;
    if (pl) st = { x: pl.x, y: pl.y };   // (where the leader actually stands, not where the last save put him)
    var free = function (x, y) { var c = (rows[y] || '')[x]; return c != null && !WM.tiles.solid(c); };
    var spot = [[2, 0, 'left'], [0, -2, 'down'], [-2, 0, 'right'], [0, 2, 'up'], [1, -1, 'down'], [1, 1, 'up']].filter(function (d) { return free(st.x + d[0], st.y + d[1]); })[0] || [1, 0, 'left'];
    s.spawn(key, who, st.x + spot[0], st.y + spot[1], spot[2]);
  }
  // a leap from one tile to another, over whatever is between (a gunwale, a strip of water): the arc, then set down
  async function leap(s, key, tx, ty, h) {
    var f = WM.field, a = f && f.map && Array.isArray(f.actors) ? (key === 'player' ? f.player : f.findActor(key)) : null;
    if (a) { var d = Math.abs(tx * WM.TILE + 8 - a.x) + Math.abs(ty * WM.TILE + 15 - a.y); a.path = [{ x: tx * WM.TILE + 8, y: ty * WM.TILE + 15 }]; a.speed = Math.max(60, d / 0.35); }
    var dir = a ? a.dir : null;
    await s.jump(key, h || 10);
    s.place(key, tx, ty, dir);
  }
  // the five who close the road west behind Lu Junyi, and stay there until he is taken: a wall he cannot pass
  var BLOCK = [
    ['linchong', 34, 14, ['Squire, I was an instructor of the Imperial Guard once, and the court sent me to die for nothing. Liangshan took me in. It will take you in too.']],
    ['qinming', 34, 13, ['Not this way, Squire. Your carts and your men are safe on the mountain — no one has touched a single coin.']],
    ['huyanzhuo', 34, 15, ['I came to this marsh to destroy it, with the emperor\'s own chained horses. Now I hold its roads. Think on that, Squire.']],
    ['xuning', 33, 13, ['My hooked lances broke the chained horses on a road like this one. We will not let you pass.']],
    ['yangzhi', 33, 15, ['I lost the birthday gifts on Yellow Earth Ridge and could never go home. You still can, Squire — by way of the mountain.']]
  ];
  BLOCK.forEach(function (b, i) {
    WM.defEvents('lsroad', [{ id: 'ch17_block' + i, x: b[1], y: b[2], char: b[0], dir: 'right', cond: function (S2) { return S2.has('ch17_flee') && !S2.has('ch17_taken'); }, text: b[3] }]);
  });
  // anyone of the hall's own people standing on the given spots steps out of sight while a scene uses them
  function standAside(spots) {
    var f = WM.field; if (!f || !f.map || !Array.isArray(f.actors)) return [];
    var gone = f.actors.filter(function (a) { if (a.visible === false || !a.ev || a.ev.temp) return false; var t = a.tile(); for (var i = 0; i < spots.length; i += 2) if (t.x === spots[i] && t.y === spots[i + 1]) return true; return false; });
    gone.forEach(function (a) { a.visible = false; });
    return gone;
  }
  WM.defEvents('lsroad', [
    { id: 'ch17_g1', x: 15, y: 7, w: 4, h: 4, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_fortune'); }, run: async function (s) {
      await s.emote('player', '?');
      await s.say('lujunyi', '...Footprints. Big ones, bare, and fresh — right across the road.');
      s.sfx('gong'); await s.shake(3, 0.3);
      await s.emote('player', '!');
      await s.say(null, '(A gong in the forest behind him — and shouting back where the carts were left!)');
      WM.data.clear(s, ['lg2', 'pt1', 'pt2']);   // (the carts and porters are taken while he fights)
      stepOut(s, 'lk', 'likui'); s.faceEach('lk', 'player'); await s.jump('lk', 8);
      await s.say('likui:smile', 'Squire Lu! Do you know me? I\'m the Black Whirlwind of Liangshan, and the fortune-teller sent me to fetch you!');
      await s.say('lujunyi:angry', 'I came all this way to catch you bandits. Kneel, and I\'ll take you to the magistrate myself!');
      await s.duel('lu_likui', { hero: 'lujunyi', canLose: true });
      await s.say('likui:smile', 'Ha ha! Too strong for me, Squire! Catch me if you can!');
      s.despawn('lk', { to: [25, 8] });
      await s.say('lujunyi:angry', 'Come back here, you black devil!');
      s.flag('ch17_g1');
    } },
    { id: 'ch17_g2', x: 22, y: 7, w: 3, h: 3, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_g1'); }, run: async function (s) {
      s.sfx('step'); await s.emote('player', '!');
      stepOut(s, 'lz', 'luzhishen'); s.faceEach('lz', 'player');
      await s.jump('lz', 8); await s.emote('lz', 'note');
      await s.say('luzhishen', 'Amitabha! Squire, I am Lu Zhishen, the Flowery Monk. By Brother Song Jiang\'s orders I have come to welcome you up the mountain.');
      await s.emote('player', 'anger');
      await s.say('lujunyi:angry', 'A bald thief in a monk\'s robe! Stand and fight!');
      await s.duel('lu_luzhishen', { hero: 'lujunyi', canLose: true });
      await s.say('luzhishen:smile', 'Hah! Good spear, Squire. Good spear! We\'ll drink together on the mountain.');
      s.despawn('lz', { to: [27, 10] });
      s.flag('ch17_g2');
    } },
    { id: 'ch17_g3', x: 28, y: 11, w: 3, h: 4, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_g2'); }, run: async function (s) {
      await s.say('lujunyi', '(breathing hard) Run, monk! ...How many of them are hiding in these trees?');
      stepOut(s, 'ws', 'wusong'); s.faceEach('ws', 'player');
      await s.emote('player', '!');
      await s.emote('ws', '...');
      await s.say('wusong', 'Squire Lu. I am Wu Song, the Pilgrim, who killed the tiger on Jingyang Ridge. You have come far enough on this road. The mountain is waiting for you.');
      await s.emote('player', 'anger');
      await s.say('lujunyi:angry', 'The tiger-killer? Then let us see if you can kill a man!');
      await s.duel('lu_wusong', { hero: 'lujunyi', canLose: true });
      await s.jump('ws', 8);
      await s.say('wusong', 'Enough. The road goes on, Squire — and so do we.');
      s.despawn('ws', { to: [38, 14] });
      s.flag('ch17_g3');
    } },
    { id: 'ch17_g4', x: 33, y: 12, w: 3, h: 4, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_g3'); }, run: async function (s) {
      await s.say('lujunyi', '...Where are my carts? Where are my men? You bandits, come out and fight me one at a time!');
      s.spawn('t1', 'liutang', 36, 13, 'left'); s.spawn('t2', 'muhong', 35, 15, 'left'); s.spawn('t3', 'liying', 34, 14, 'left');
      await s.say('liutang', 'Liu Tang, the Red-Haired Devil! Mu Hong! Li Ying! Three at once, Squire — if you\'re the man they say!');
      await s.battle('ch17_trio', { bg: 'forest', canLose: true, rounds: 4 });
      s.sfx('gong');
      s.despawn('t1', { leave: true }); s.despawn('t2', { leave: true }); s.despawn('t3', { leave: true });
      await s.camera(37, 4, 0.8);
      await s.say(null, '(A gong on the hill, and the three wheel away. Up on the hilltop, among the tents, men are waiting for him.)');
      s.cameraReset();
      s.flag('ch17_hill');
    } },
    { id: 'ch17_g5', x: 36, y: 7, w: 3, h: 5, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_hill'); }, run: async function (s) {
      s.spawn('sj', 'songjiang', 37, 4, 'down'); s.spawn('wy', 'wuyong', 36, 4, 'down'); s.spawn('gs', 'gongsunsheng', 38, 4, 'down');
      await s.say('wuyong', 'Squire Lu! Brother Song Jiang has long admired you. The fortune-teller was me. Come up the mountain, and share our righteous cause.');
      await s.say('lujunyi:angry', 'Bandits! Come down and fight me!');
      s.spawn('hr', 'huarong', 35, 5, 'down');
      await s.say('huarong', 'Squire Lu — your hat.');
      s.sfx('arrow'); await s.flash();
      await s.emote('player', '!'); await s.jump('player', 3);
      await s.say('lujunyi:shock', '(The red tassel — cut clean from my hat!)');
      ['sj', 'wy', 'gs', 'hr'].forEach(function (k) { s.despawn(k, { leave: true }); });   // the chiefs melt back into the hill as the others close in
      // five more come up the road behind him from the west, and close it
      s.sfx('drum');
      var from = [[28, 12], [29, 12], [29, 13], [30, 13], [31, 14]];   // (up the road from the west)
      BLOCK.forEach(function (b, i) { s.spawn('c' + i, b[0], from[i][0], from[i][1], 'right'); });
      await s.emote('player', '!');
      s.face('player', 'down');
      BLOCK.forEach(function (b, i) { s.walkTo('c' + i, b[1], b[2], { run: true }); });
      await s.wait(1.4);
      BLOCK.forEach(function (b, i) { s.face('c' + i, 'right'); });
      await s.say('linchong', 'Lin Chong of Liangshan! Squire, you have fought since dawn on an empty belly. Put down your spear.');
      await s.say('qinming', 'The road back to Daming is closed. Qin Ming, Huyan Zhuo, Xu Ning, Yang Zhi — and every one of us will hold it.');
      await s.emote('player', 'sweat');
      await s.say('lujunyi:angry', '(Five more... and my arms are lead. Not back the way I came — east, to the water!)');
      s.flag('ch17_flee');   // (they stay on the road: see the standing guards below)
      WM.data.clear(s, BLOCK.map(function (b, i) { return 'c' + i; }));   // (the map's standing guards take their places)
    } },
    { id: 'ch17_boat', x: 50, y: 10, w: 5, h: 5, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_flee'); }, run: async function (s) {
      s.spawn('lj', 'lijun', 58, 12, 'left'); s.boat('lj', 4);   // a long fishing sampan, idling off the point
      await s.say('lujunyi', 'Boatman! Take me across and I\'ll pay you whatever you ask!');
      await s.walkTo('player', 54, 12); s.face('player', 'right');
      await s.say('lijun', 'Get in, then, Squire. Mind your feet.');
      s.boat('player', 'ride'); await leap(s, 'player', 57, 12); s.face('player', 'right');
      s.faceEach('player', 'lj');
      await s.say('lijun', '...Do you know who I am? Li Jun, the Dragon of the Turbulent River. Squire Lu, you\'ll come up the mountain.');
      await s.emote('player', '!');
      s.sfx('slash'); await s.flash();
      // a somersault backwards off the stern, into the water two lengths behind the boat
      s.boat('lj', false); s.boat('player', 4);   // (the boat stays under the Squire)
      await leap(s, 'lj', 58, 10, 16); s.splash('lj'); s.hide('lj');
      await s.say('lujunyi:shock', '(A somersault, backwards, into the water — he\'s gone!)');
      s.spawn('zs', 'zhangshun', 56, 13, 'up'); s.swim('zs', true); s.splash('zs');
      await s.say('zhangshun:smile', 'Zhang Shun, the White Streak in the Waves! Mind the boat, Squire!');
      s.sfx('splash'); await s.shake(3, 0.3);
      s.splash('player'); s.boat('player', false); s.hide('player');
      await s.wait(0.8);
      s.hide('zs'); s.despawn('zs'); s.despawn('lj');
      s.show('player');
      s.night(false);
      s.flag('ch17_taken');
      await s.warp('liangshan_in', 16, 12, 'up');
    } }
  ]);
  WM.defEvents('liangshan_in', [
    { id: 'ch17_refuse', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_taken') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.spawn('sj', 'songjiang', 15, 5, 'down'); s.spawn('wy', 'wuyong', 13, 6, 'right');
      await s.say('songjiang', 'Squire Lu, forgive the way we brought you. We have long admired you. Stay with us — and be the lord of this mountain.');
      await s.say('lujunyi', 'I have lived all my life as a loyal subject. I would rather die than be a bandit.');
      await s.say('wuyong', 'Then stay a few days as our guest, at least. ...Li Gu! Take the carts home ahead of your master. And tell Lady Jia: Squire Lu wrote four lines on his wall. Read the first character of each.');
      s.despawn('sj'); s.despawn('wy');
      await s.narrate('Lu Junyi stayed on the mountain for more than two months, feasted by one chief after another. At last they let him go.');
      s.flag('ch17_released');
      await s.warp('daming', 28, 42, 'up');
    } }
  ]);
  WM.defEvents('daming', [
    { id: 'ch17_beggar', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_released'); }, run: async function (s) {
      // a ragged figure comes running down the street from the east, and throws himself in the Squire's path
      s.spawn('yq', 'yanqing', 38, 37, 'left');
      await s.say('yanqing:sad', 'Master! MASTER!');
      await s.moveTo('yq', 28, 41, { run: true });
      s.faceEach('yq', 'player');
      await s.jump('yq'); await s.emote('yq', 'tears', 2);
      await s.emote('player', '?');
      await s.say('lujunyi', '...Little Yi? In rags? What has happened to you?');
      await s.say('yanqing:sad', 'Master, it\'s me, Little Yi. Don\'t go into the city! Li Gu came back and went to the prefecture and denounced you as a rebel — the poem on the wall. He and the mistress... they have been together a long time. He threw me out of the house, and I\'ve been begging in the streets.');
      await s.emote('player', 'anger');
      await s.say('lujunyi:angry', 'Lies! My wife has been with me five years, and Li Gu owes me everything. You beggar — you\'re the one who\'s been up to something!');
      s.sfx('hit'); await leap(s, 'yq', 27, 41, 6); s.lie('yq');   // he kicks him out of the way
      await s.emote('yq', 'sweat');
      await s.walkTo('player', 28, 36); s.face('player', 'up');
      s.lie('yq', false); s.face('yq', 'up');
      await s.emote('yq', 'tears', 2);
      await s.say('yanqing:sad', 'Master...!');
      s.despawn('yq', { leave: true });
      s.flag('ch17_home');
      await s.say(null, '(Go home.)');
    } }
  ]);
  WM.defEvents('daming_in', [
    { id: 'ch17_arrest', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_home') && WM.state.x >= 24 && WM.state.x < 40 && WM.state.y <= 10; }, run: async function (s) {
      s.spawn('lg', 'ligu', 31, 4, 'down'); s.spawn('js', 'jiashi', 33, 4, 'down');
      await s.say('jiashi:sad', 'Husband, you\'re home...');
      await s.say('lujunyi', 'Where is Yan Qing?');
      await s.say('ligu', 'Don\'t ask about him now, master. Eat first.');
      s.spawn('c1', 'constable', 28, 8, 'up'); s.spawn('c2', 'constable', 34, 8, 'up');
      s.moveTo('c1', 31, 6, { run: true, wait: false }); await s.moveTo('c2', 33, 6, { run: true });
      s.faceEach('c1', 'player'); s.faceEach('c2', 'player'); s.face('player', 'up');
      await s.say('constable', 'Lu Junyi! By order of Governor Liang, you are under arrest for dealings with the bandits of Liangshan!');
      await s.say('lujunyi:shock', '...Li Gu? What is this? Li Gu!');
      s.emote('lg', '...', 1.2); s.face('lg', 'left'); s.face('js', 'up');
      s.sfx('hit'); await s.shake(3, 0.3);
      await s.say('constable', 'Hands behind you! Rope — hands and feet!');
      await s.say('lujunyi:angry', 'Wife! Li Gu! Say something!');
      await s.say(null, '(His wife and his steward do not look at him.)');
      await s.fadeOut(0.8);
      ['lg', 'js', 'c1', 'c2'].forEach(function (k) { s.hide(k); s.despawn(k); });
      await s.narrate('Governor Liang had him beaten until he confessed to dealing with Liangshan, and threw him into the death cell.');
      // the prison of Daming: Lu Junyi in a cell, the brothers Cai keeping the keys
      s.place('player', 2, 16, 'down'); s.lie('player');   // on the straw in the first cell
      s.spawn('cf', 'caifu', 4, 19, 'up'); s.spawn('cq', 'caiqing', 7, 19, 'left');   // in the corridor outside his cell door
      s.spawn('lg2', 'ligu', 10, 22, 'up');
      await s.fadeIn(0.8);
      await s.walkTo('lg2', 4, 20); s.faceEach('cf', 'lg2');
      await s.say('ligu', 'Jailer Cai. Five hundred taels — for you and your brother. Lu Junyi has no need to see another morning. You understand me.');
      await s.say('caifu', '...Five hundred taels for a man\'s life. Leave it on the table, Steward Li, and go home.');
      s.despawn('lg2', { to: [10, 22] });
      await s.wait(0.8);
      s.night(true);
      s.spawn('cj', 'chaijin', 10, 22, 'up');
      await s.walkTo('cj', 4, 20); s.faceEach('cf', 'cj'); s.face('cq', 'left');
      await s.say('chaijin', 'Jailer Cai Fu. I am Chai Jin of Cangzhou — you will have heard the name. Here are a thousand taels of gold.');
      await s.say('chaijin', 'If Lu Junyi dies in this prison, Liangshan will come to Daming, and nobody in the city will be spared: not the governor, not you, not your brother. If he lives, you have a friend on the mountain.');
      await s.say('caifu:shock', '...Lord Chai. I hear you. He will live.');
      s.despawn('cj', { to: [10, 22] }); s.face('cf', 'up');
      await s.narrate('Cai Fu kept Lu Junyi alive, and the court of the prefecture, softened by the same gold, sentenced him to exile on Shamen Island instead. His escorts were Dong Chao and Xue Ba.');
      await s.fadeOut(0.8);
      s.hide('cf'); s.despawn('cf'); s.hide('cq'); s.despawn('cq');
      s.lie('player', false); s.night(false);
      s.flag('ch17_exile');
      WM.state.chars.lujunyi.equip.acc = 'cangue';
      await s.warp('shamenroad', 14, 9, 'up');
    } }
  ]);
  WM.defEvents('shamenroad', [
    { id: 'ch17_crossbow', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_exile'); }, run: async function (s) {
      s.spawn('dc', 'dongchao', 13, 9, 'right'); s.spawn('xb', 'xueba', 15, 8, 'down');
      await s.say('xueba', 'Squire, Li Gu paid us well. Don\'t blame us. Blame him.');
      await s.say('dongchao', 'Tie him to the tree. Make it quick.');
      s.sfx('arrow'); await s.flash(); s.lie('xb');
      await s.emote('dc', '!'); s.face('dc', 'left');
      await s.say('dongchao:shock', 'Xue Ba?! Who\'s there —', { top: true });
      s.sfx('arrow'); await s.flash(); s.lie('dc');   // shot dead under the pines
      s.spawn('yq', 'yanqing', 9, 9, 'right');
      await s.walkTo('yq', 12, 9, { run: true });
      await s.say('yanqing', 'Master! I followed you all the way.');
      await s.say('lujunyi:sad', 'Little Yi... I should have listened to you.');
      WM.state.chars.lujunyi.equip.acc = null;
      await s.narrate('But Lu Junyi\'s legs were broken by beating and he was sick with fever. Yan Qing carried him on his back to a village inn — and there the constables, who had found the bodies, caught Lu Junyi again. Yan Qing, out buying food, saw it from a distance and ran for Liangshan.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['dc', 'xb', 'yq']);
      s.party(['shixiu']); s.setLeader('shixiu'); s.level('shixiu', 30); s.flag('protagonist', 'shixiu');
      s.place('player', 20, 9, 'left');
      s.spawn('yx', 'yangxiong', 19, 10, 'left'); s.spawn('yq', 'yanqing', 10, 9, 'right');
      await s.fadeIn(0.8);
      await s.walkTo('yq', 18, 9, { run: true });
      await s.say('yanqing:sad', 'Liangshan men? Help me — my master Lu Junyi is taken again! They\'ll behead him in Daming!');
      await s.say('yangxiong', 'Yang Xiong and Shi Xiu of Liangshan. Calm yourself, boy.');
      await s.say('shixiu', 'Brother, take him up the mountain and tell Brother Song Jiang. I\'ll go to Daming alone and see what can be done.');
      s.despawn('yx', { leave: true }); s.despawn('yq', { leave: true });
      await s.narrate('Shi Xiu arrived in Daming on the day Lu Junyi was to be beheaded at the crossroads.');
      s.flag('ch17_leap');
      await s.warp('daming_in', 57, 14, 'up');
    } }
  ]);
  WM.defEvents('daming_in', [
    { id: 'ch17_shixiu', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_leap') && WM.state.x >= 51 && WM.state.y >= 10; }, run: async function (s) {
      // the Cuiyun Tower, over the crossroads where the execution ground is set up
      s.face('player', 'up');
      await s.say('waiter', 'Welcome to the Cuiyun Tower, sir! Wine? Something to eat?');
      await s.say('shixiu', 'A jug of wine. And a seat upstairs — at the window over the crossroads.');
      await s.emote('dmwaiter', 'sweat');
      await s.say('waiter', 'Ah — come for the beheading too, sir? Half of Daming wants that window today. They take the rebel Lu Junyi out at noon.');
      await s.emote('player', '...', 1.2);
      await s.say('shixiu', '...Then I will drink until noon.');
      await s.walkTo('player', 52, 14); s.face('player', 'up');
      await s.narrate('Shi Xiu sat at the upstairs window with his jug, his hand never far from his sword, and watched the crossroads below fill with soldiers and people come to see a man die.');
      await s.fadeOut(0.6);
      await s.warp('daming', 22, 37, 'down', { noFade: true });
      s.hide('player');
      s.spawn('lu', 'lujunyi', 22, 40, 'down'); s.spawn('ex', 'executioner', 23, 40, 'left');
      var eg = WM.data.troop(s, 'eg', 'soldier', [[20, 41], [24, 41], [21, 42], [23, 42]], 'up');
      var crowd = WM.data.troop(s, 'ec', 'villager', [[18, 39], [18, 41], [27, 39], [26, 41]], 'left');
      s.camera(22, 39, 0.05);   // (the view stays on the execution ground)
      await s.fadeIn(0.6);
      await s.say('soldier', 'Noon! The rebel Lu Junyi, for dealings with the bandits of Liangshan — death by the sword!');
      await s.walkTo('ex', 23, 39); s.face('ex', 'down');
      await s.emote('ex', '!');
      // down the street from the north, at a dead run, shouting
      s.place('player', 22, 29, 'down'); s.show('player');
      var dash = s.walkTo('player', 22, 37, { run: true });
      await s.say('shixiu:angry', 'THE HEROES OF LIANGSHAN ARE ALL HERE!');
      await dash;
      crowd.forEach(function (k) { s.emote(k, '!', 0.6); }); s.emote('ex', '!', 0.6);
      await s.jump('player', 14); await s.move('player', 'D2', { run: true });
      s.cameraReset();
      s.sfx('slash'); await s.flash(); s.lie('ex'); await s.shake(6, 0.4);
      crowd.forEach(function (k, i) { s.emote(k, '!', 0.8); s.move(k, i < 2 ? 'L2' : 'R3', { run: true, wait: false }); });
      await s.say('shixiu', 'Squire Lu — on your feet! Run!');
      await s.battle('ch17_execution', { bg: 'town', canLose: true, rounds: 4 });
      await s.say('soldier', 'Shut the gates! They don\'t know the streets — they\'re trapped!');
      await s.fadeOut(0.8);
      WM.data.clear(s, eg.concat(crowd, ['lu', 'ex']));
      await s.narrate('They were taken together. Shi Xiu, in chains, cursed Governor Liang to his face as a slave of Cai Jing\'s. The next morning, notices were found all over Daming, pasted up in the night: if Lu Junyi and Shi Xiu were harmed, Liangshan would come and burn the city to the ground.');
      s.flag('ch17_caught');
      s.party(['songjiang', 'wuyong', 'linchong', 'qinming', 'huarong', 'likui']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');   // (Song Jiang from the first frame in the hall)
      await s.warp('liangshan_in', 16, 12, 'up', { noFade: true });   // (told over black, straight into the hall)
      await s.fadeIn(0.8);
    } }
  ]);

  // ---------------- Liangshan marches: Guan Sheng, Suo Chao, the boil ----------------
  WM.defEvents('liangshan_in', [
    { id: 'ch17_march', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_caught') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.party(['songjiang', 'wuyong', 'linchong', 'qinming', 'huarong', 'likui']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
      s.spawn('wy0', 'wuyong', 15, 7, 'down');
      await s.walkTo('wy0', 16, 11); s.faceEach('wy0', 'player');
      await s.say('wuyong', 'Brother Lu Junyi and Shi Xiu are in the death cell of Daming, and Governor Liang only waits for word from his father-in-law to cut off their heads. There is nothing left to try but the army.');
      await s.say('songjiang', 'Then sound the drums. We march on Daming.');
      s.despawn('wy0');
      await WM.data.warCouncil(s, {
        beside: 'wuyong', generals: ['linchong', 'qinming', 'huarong', 'likui', 'huyanzhuo', 'xuning'],
        scout: { lines: ['Brother, Governor Liang has sent his generals out to meet us: Wen Da the Great Blade and Li Cheng, Li the King of Heaven, with Suo Chao — the Vanguard Hothead — riding before them. They are drawn up at Feihu Valley, thirty li from the city.'] },
        lines: [['wuyong', 'Let Suo Chao come on: he charges at everything. Qin Ming will meet him in front; Hua Rong and Lin Chong wait on the wings. When his vanguard breaks, the rest will run for the walls.'], ['likui:angry', 'And me?'], ['songjiang', 'You, Iron Ox, stay at my side until I let you go.']]
      });
      await s.war('ch17_daming');
      // Daming besieged: the governor's rider reaches the capital
      await s.fadeOut(0.8);
      await s.narrate('Song Jiang surrounded Daming, and Governor Liang sent a rider galloping to the capital, to his father-in-law, the Grand Tutor Cai Jing.');
      await s.warp('kaifeng_in', 46, 18, 'up', { noFade: true });
      s.hide('player');
      s.spawn('cjg', 'caijing', 43, 15, 'down'); s.spawn('xz', 'xuanzan', 41, 16, 'right');
      s.camera(43, 16, 0.05);
      await s.fadeIn(0.8);
      await s.say('caijing:angry', 'Bandits at the walls of Daming, and my son-in-law begging for an army! Who in this whole court can break Liangshan?');
      await s.walkTo('xz', 42, 16); s.faceEach('xz', 'cjg');
      await s.say('xuanzan', 'Grand Tutor, I know the man. Guan Sheng of Pudong — a descendant of Guan Yu himself, who carries a green-dragon blade like his ancestor\'s. He wastes away as an inspector in a frontier town.');
      await s.say('caijing', 'Then send for him tonight.');
      await s.fadeOut(0.5);
      s.spawn('gsh0', 'guansheng', 43, 18, 'up'); s.spawn('hsw0', 'haosiwen', 44, 18, 'up');
      await s.fadeIn(0.5);
      s.walkTo('hsw0', 44, 17); await s.walkTo('gsh0', 43, 17);
      await s.say('caijing', 'General Guan. Daming is besieged. Take an army and relieve it.');
      await s.say('guansheng', 'Grand Tutor, if I march to Daming, Song Jiang will only meet me under its walls. But if I march on Liangshan itself, he must abandon the siege and run home to save his nest. "Besiege Wei to save Zhao."');
      await s.say('haosiwen', 'My sworn brother and I ask fifteen thousand men. The siege of Daming will lift by itself.');
      await s.say('caijing:smile', 'Ha! A true son of Guan Yu. Take them, and go.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['cjg', 'xz', 'gsh0', 'hsw0']); s.cameraReset();
      // the camp before Daming: word from the mountain
      await s.warp('armycamp', 16, 12, 'down', { noFade: true });
      s.show('player');
      s.spawn('wyc', 'wuyong', 17, 13, 'left'); s.spawn('lcc', 'linchong', 15, 13, 'right');
      s.spawn('msg', 'outlaw', 16, 20, 'up');
      await s.fadeIn(0.8);
      await s.walkTo('msg', 16, 14, { run: true });
      await s.say('outlaw', 'Brother! A rider from the mountain — Guan Sheng of Pudong, with fifteen thousand men, is marching on Liangshan itself!');
      await s.emote('player', '!');
      await s.say('songjiang:shock', 'On Liangshan? While we sit here before Daming...');
      s.faceEach('wyc', 'player');
      await s.say('wuyong', '"Besiege Wei to save Zhao." A clever general. If we stay, we lose the mountain. Lift the siege tonight, Brother; leave an ambush on the road behind us, and go home.');
      s.faceEach('lcc', 'player');
      await s.say('linchong', 'Let Guan Sheng come to the shore. I will be waiting for him.');
      await s.say('songjiang', 'Strike the camp. We go home.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['wyc', 'lcc', 'msg']);
      // home to the mountain, with Guan Sheng at the shore behind them
      await s.warp('zhugui', 16, 13, 'down', { noFade: true });
      s.spawn('lc9', 'linchong', 15, 13, 'down'); s.spawn('qm9', 'qinming', 17, 13, 'down'); s.spawn('wy9', 'wuyong', 18, 12, 'down');
      s.spawn('gs9', 'guansheng', 16, 19, 'up'); s.spawn('hw9', 'haosiwen', 18, 20, 'up');
      var gtr = WM.data.troop(s, 'gt9', 'soldier', [[13, 21], [15, 21], [17, 21], [19, 21]], 'up');
      await s.fadeIn(0.8);
      s.sfx('gong'); await s.shake(2, 0.3);
      await s.say('guansheng', 'Song Jiang! I am Guan Sheng of Pudong. Come down from your marsh and surrender, and I will spare your men.');
      await s.say('songjiang', '(A face like a ripe date, a beard to his chest, the green-dragon blade... he is Guan Yu come again.) Brother Lin Chong — take him alive. A man like that should be one of us.');
      await s.walkTo('lc9', 16, 16); s.faceEach('lc9', 'gs9');
      await s.say('linchong:angry', 'Guan Sheng! Your ancestor kept faith with his sworn brothers. You serve Cai Jing, the worst traitor in the empire. Do you think Guan Yu would know you?');
      await s.emote('gs9', 'anger');
      await s.say('guansheng:angry', 'A runaway prisoner lectures me on loyalty? Lin Chong of the Imperial Guard — I know you. Come and be taken!');
      await s.duel('linchong_guansheng', { hero: 'linchong', canLose: true });
      await s.fadeOut(0.6);
      WM.data.clear(s, ['lc9', 'qm9', 'wy9', 'gs9', 'hw9'].concat(gtr));
      s.hide('player');
      // Guan Sheng's camp by night: Zhang Heng's raid
      s.flag('stage:othercamp'); s.night(true);
      await s.warp('armycamp', 30, 13, 'left', { noFade: true });
      s.camera(16, 17, 0.05);
      s.spawn('gs8', 'guansheng', 17, 9, 'down');
      var gg = WM.data.troop(s, 'gg', 'soldier', [[14, 21], [19, 21], [14, 10], [20, 10]], 'down');
      s.spawn('zh8', 'zhangheng', 16, 26, 'up'); s.spawn('r1', 'outlaw', 15, 27, 'up'); s.spawn('r2', 'outlaw', 17, 27, 'up');
      await s.fadeIn(0.8);
      await s.narrate('That night Zhang Heng, the Boatman, wanted a merit of his own. He took a few men and crept up to Guan Sheng\'s camp.');
      s.walkTo('r1', 15, 22); s.walkTo('r2', 17, 22); await s.walkTo('zh8', 16, 21);
      await s.say('zhangheng', '(whispering) The general\'s tent is straight up the middle. One rush and we have him.');
      s.walkTo('r1', 15, 18, { run: true }); s.walkTo('r2', 17, 18, { run: true }); await s.walkTo('zh8', 16, 17, { run: true });
      s.sfx('gong');
      gg.forEach(function (k) { s.emote(k, '!'); });
      await s.say('soldier', 'Raiders! Torches — they\'re in the camp!');
      s.walkTo(gg[0], 15, 19, { run: true }); s.walkTo(gg[1], 17, 19, { run: true }); s.walkTo(gg[2], 15, 16, { run: true }); await s.walkTo(gg[3], 17, 16, { run: true });
      await s.walkTo('gs8', 16, 15); s.faceEach('gs8', 'zh8');
      await s.emote('zh8', 'sweat');
      await s.say('guansheng', 'Did you think I would sleep with Liangshan a bowshot away? Take him.');
      s.sfx('hit'); await s.shake(3, 0.3);
      s.despawn('r1', { to: [15, 26] }); s.despawn('r2', { to: [17, 26] });
      await s.jump('zh8');
      await s.say('zhangheng:angry', 'Let go of me! Ruan brothers — Brother Song Jiang — !');
      await s.say('guansheng', 'A boatman playing at soldiers. Put him in a cart; he goes to the capital with the rest.');
      // Ruan Xiaoqi, without orders
      await s.fadeOut(0.6);
      WM.data.clear(s, ['zh8']);
      s.place(gg[0], 14, 21, 'down'); s.place(gg[1], 19, 21, 'down'); s.place('gs8', 17, 9, 'down');
      s.spawn('rq8', 'ruanxiaoqi', 16, 26, 'up');
      await s.fadeIn(0.6);
      await s.say('ruanxiaoqi:angry', 'Zhang Heng taken? Then I\'ll fetch him back myself — orders or no orders!');
      await s.walkTo('rq8', 16, 20, { run: true });
      s.sfx('gong'); await s.emote(gg[0], '!');
      s.walkTo(gg[0], 15, 20, { run: true }); s.walkTo(gg[1], 17, 20, { run: true });
      s.walkTo(gg[2], 15, 19, { run: true }); await s.walkTo(gg[3], 17, 19, { run: true });
      await s.emote('rq8', 'anger');
      await s.say('ruanxiaoqi:angry', 'Come on, then! Four of you? Bring forty!');
      s.sfx('hit'); await s.shake(3, 0.3); await s.jump('rq8');
      await s.say('soldier', 'Another one! The general said they would come one at a time, like fish to bait.');
      // and in the morning, a rider alone at the gate: Huyan Zhuo
      await s.fadeOut(0.8);
      WM.data.clear(s, ['rq8']); s.night(false);
      s.place(gg[0], 14, 21, 'down'); s.place(gg[1], 19, 21, 'down'); s.place(gg[2], 14, 10, 'down'); s.place(gg[3], 20, 10, 'down');
      s.place('gs8', 17, 12, 'down');
      s.spawn('hy8', 'huyanzhuo', 16, 26, 'up');
      await s.fadeIn(0.8);
      await s.walkTo('hy8', 16, 22);
      s.walkTo(gg[0], 15, 21); await s.walkTo(gg[1], 17, 21);
      await s.say('soldier', 'Halt! Who rides up to the general\'s camp alone?');
      await s.say('huyanzhuo', 'Huyan Zhuo, once of the imperial army. Tell General Guan I have come to speak with him — alone, and unarmed.');
      await s.walkTo('gs8', 16, 17);
      s.walkTo(gg[0], 14, 21); s.walkTo(gg[1], 19, 21); await s.walkTo('hy8', 16, 18);
      s.faceEach('gs8', 'hy8');
      await s.say('huyanzhuo', 'General, I was taken at Qingzhou and made a chief of Liangshan by force. Song Jiang keeps me on a short rope. Every day I wait for a chance to get back to the emperor\'s service.');
      await s.emote('gs8', '?');
      await s.say('guansheng', 'And you come to me with what?');
      await s.say('huyanzhuo', 'Song Jiang himself. Tonight I can lead you by the back way through the reeds to his tent. Take him, and the rest of the marsh will fall apart by itself.');
      await s.emote('gs8', '...', 1.2);
      await s.say('guansheng', '...If this is a trick, Huyan Zhuo, my blade will find you before any bandit\'s does. Very well. Tonight.');
      await s.fadeOut(0.8);
      WM.data.clear(s, gg.concat(['gs8', 'hy8'])); s.cameraReset();
      s.unflag('stage:othercamp');
      s.night(true); s.flag('stage:noresidents');   // (only the ambush party out by the reeds tonight)
      await s.warp('liangshan', 24, 36, 'down', { noFade: true });
      s.hide('player');
      s.spawn('hy', 'huyanzhuo', 18, 39, 'right'); s.spawn('gsh', 'guansheng', 16, 39, 'right');
      await s.fadeIn(0.8);
      await s.say('huyanzhuo', 'This way, General. Follow the red lantern — Song Jiang\'s tent is just past those reeds.');
      s.walkTo('hy', 26, 39); await s.walkTo('gsh', 23, 39);
      s.sfx('gong');
      var hk2 = WM.data.troop(s, 'gh', 'outlaw', [[22, 38], [24, 38], [22, 40], [24, 40]], 'down');
      hk2.forEach(function (k) { s.jump(k, 5); });
      await s.emote('gsh', '!');
      await s.say('guansheng:shock', 'Hooks — on every side! Huyan Zhuo, you —!');
      s.sfx('hit'); await s.shake(4, 0.3); await s.jump('gsh');
      await s.say('huyanzhuo', 'Forgive me, General. Brother Song Jiang wants you alive.');
      await s.fadeOut(0.8);
      WM.data.clear(s, hk2.concat(['hy', 'gsh']));
      s.night(false); s.show('player'); s.unflag('stage:noresidents');
      // Song Jiang on the dais before the chairs; Guan Sheng is brought up the hall to him
      await s.warp('liangshan_in', 15, 4, 'down', { noFade: true });
      var aside = [];
      s.spawn('qm', 'qinming', 14, 11, 'up'); s.spawn('gs', 'guansheng', 15, 11, 'up');
      await s.fadeIn(0.8);
      s.walkTo('qm', 14, 8); await s.walkTo('gs', 15, 8);
      s.faceEach('qm', 'player');
      await s.say('qinming', 'Brother — Sun Li and I took Xuan Zan, and Hu Sanniang lassoed Hao Siwen. Here is Guan Sheng.');
      await s.emote('gs', 'anger');
      await s.walkTo('player', 15, 7); s.faceEach('player', 'gs');
      await s.say('songjiang', 'Untie him! ...General, forgive us. Huyan Zhuo only did what I asked. We are waiting for the emperor\'s pardon; until then, we are men driven here by injustice. Will you stay with us?');
      s.sfx('item');
      await s.emote('gs', '...', 1.2);
      await s.say('guansheng', 'You untie a beaten enemy with your own hands... I am a beaten general. If you will have me, I will serve you as a common soldier.');
      await s.jump('gs');
      await s.say('songjiang:smile', 'Not as a soldier. As a brother.');
      s.walkTo('qm', 13, 8); await s.walkTo('gs', 15, 9); s.face('gs', 'up');
      // and the two taken with him are brought up after
      s.spawn('xz', 'xuanzan', 14, 11, 'up'); s.spawn('hw', 'haosiwen', 16, 11, 'up');
      s.walkTo('xz', 14, 8); await s.walkTo('hw', 16, 8);
      s.faceEach('player', 'xz');
      await s.say('xuanzan', 'General Song. It was I who recommended Guan Sheng to Cai Jing — and now I stand in your hall with him. ...A man is known by the company he keeps. I will keep his.');
      s.faceEach('player', 'hw');
      await s.emote('hw', 'note');
      await s.say('haosiwen', 'Where Brother Guan goes, I go. We swore it like our ancestors did in the peach garden — near enough.');
      s.face('player', 'down');
      await s.say('songjiang:smile', 'Then the mountain has three new brothers today. Bring wine!');
      ['gs', 'qm', 'xz', 'hw'].forEach(function (k) { s.despawn(k, { leave: true }); });
      aside.forEach(function (a) { a.visible = true; });
      await s.joinMany(['guansheng', 'xuanzan', 'haosiwen']);
      await s.narrate('It was winter when they marched on Daming again, and Wu Yong had had pits dug along the river road and covered with the snow.');
      await s.fadeOut(0.8);
      s.weather('snow');
      await s.warp('daming', 22, 36, 'down', { noFade: true });
      s.hide('player');
      s.spawn('lj', 'lijun', 10, 36, 'right'); s.spawn('sc', 'suochao', 4, 36, 'right');
      await s.fadeIn(0.8);
      await s.say('suochao:angry', 'Stand and fight, you river rat! Suo Chao the Vanguard Hothead never lets a man run!', { top: true });
      s.walkTo('lj', 24, 36, { run: true }); await s.walkTo('sc', 17, 36, { run: true });
      s.sfx('earth'); s.flag('ch17_pit'); s.refreshMap(); await s.shake(5, 0.4);   // the snow gives way: the pit under it
      await s.jump('sc', 2); s.hide('sc');
      await s.say('suochao:shock', '(from the pit) Snow over a pit — !', { top: true });
      s.face('lj', 'left'); await s.emote('lj', 'note');
      s.spawn('yz', 'yangzhi', 27, 37, 'left');
      await s.walkTo('yz', 18, 37); s.face('yz', 'up');
      await s.say('yangzhi', 'Brother Suo Chao. It\'s Yang Zhi. We drilled together on the Daming parade ground. Give me your hand, and listen to me a while.');
      s.sfx('step'); s.place('sc', 17, 37, 'right'); s.show('sc'); await s.jump('sc', 6);
      s.faceEach('sc', 'yz');
      await s.emote('sc', '!');
      await s.say('suochao', 'Yang Zhi? ...So it\'s true — you ride with them now. Brother, I am an officer of Daming.');
      await s.say('yangzhi', 'So was I. Then the birthday gifts were stolen on Yellow Earth Ridge, and there was no going home. Liangshan does not ask where a man came from — only whether he will stand by his brothers.');
      await s.emote('sc', '...', 1.2);
      await s.say('suochao', '...You always could talk me out of a charge. Take me to your Song Jiang.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['lj', 'sc', 'yz']);
      s.unflag('ch17_pit'); s.weather(null); s.show('player');
      await s.warp('liangshan_in', 16, 9, 'up', { noFade: true });
      s.spawn('sc2', 'suochao', 15, 12, 'up'); s.spawn('yz2', 'yangzhi', 17, 12, 'up');
      await s.fadeIn(0.8);
      s.walkTo('yz2', 17, 10); await s.walkTo('sc2', 16, 10);
      s.faceEach('player', 'sc2');
      await s.say('yangzhi', 'Brother, here is Suo Chao, the Vanguard Hothead — the bravest man in Daming, and the worst at looking where he puts his feet.');
      await s.say('songjiang:smile', 'General Suo, forgive the snow and the pit. The hall has wanted a man like you for a long time.');
      await s.jump('sc2');
      await s.say('suochao', 'I fell into your pit — I may as well fall into your company. Give me the vanguard, and I will open Daming\'s gate for you myself.');
      s.despawn('sc2', { leave: true }); s.despawn('yz2', { leave: true });
      await s.join('suochao');
      s.music('sad');
      await s.emote('player', 'sweat', 1.4);
      await s.say('songjiang:sad', '(My back... it burns like a coal. And the fever...)');
      // that night, in his own chamber behind the hall
      await s.fadeOut(0.8);
      await s.narrate('A boil had risen on Song Jiang\'s back, and he burned with fever. One night as he lay half-asleep in his chamber, a cold wind blew through the room.');
      await s.warp('liangshan_in', 29, 24, 'up', { noFade: true });
      s.hide('player'); s.night(true);
      s.spawn('sjb', 'songjiang', 24, 21, 'up'); s.lie('sjb');   // on his bed, in the corner
      s.camera(26, 22, 0.05);
      await s.fadeIn(0.8);
      await s.emote('sjb', 'sweat', 1.4);
      s.sfx('wind'); await s.shake(2, 0.5);
      await s.flash(); s.tint('dream');   // the room turns to mist
      s.flag('ghost:chaogai');
      s.spawn('cg', 'chaogai', 28, 22, 'left');
      await s.walkTo('cg', 26, 22);
      s.face('cg', 'left');
      await s.say('chaogai:sad', 'Brother... you have a hundred days of calamity upon you, and only a man of the south, the Earth Spirit Star, can save you. Withdraw while you can.');
      await s.emote('sjb', '!');
      await s.say('songjiang:shock', 'Brother Chao Gai! Brother — wait —');
      s.despawn('cg', { to: [28, 22] }); s.unflag('ghost:chaogai');
      await s.wait(0.6);
      await s.flash(); s.tint(null);
      s.lie('sjb', false); s.face('sjb', 'down'); await s.jump('sjb', 4);
      await s.say('songjiang:sad', '(...A dream. The lamp has burned down. But I heard every word.) Guards! Fetch Zhang Shun!');
      s.night(false);
      s.spawn('zs', 'zhangshun', 27, 24, 'up');
      await s.walkTo('zs', 26, 22); s.faceEach('zs', 'sjb');
      await s.say('zhangshun', 'The Earth Spirit Star... there is a physician in Jiankang, An Daoquan, the Miraculous Doctor. He cured my mother once. Let me go and fetch him.');
      await s.say('songjiang:sad', 'Go, brother — and quickly. Take care on the river.');
      s.despawn('zs', { leave: true });
      await s.fadeOut(0.8);
      WM.data.clear(s, ['sjb']); s.cameraReset(); s.show('player');
      s.party(['zhangshun']); s.setLeader('zhangshun'); s.level('zhangshun', 30); s.flag('protagonist', 'zhangshun');
      s.flag('ch17_doctor');
      await s.narrate('Zhang Shun went south through the snow and reached the Yangtze at dusk.');
      await s.warp('yangtze', 19, 2, 'down');
    } }
  ]);

  // ---------------- the Yangtze, Jiankang ----------------
  WM.defEvents('yangtze', [
    { id: 'ch17_ferry', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_doctor'); }, run: async function (s) {
      s.spawn('zw', 'zhangwang', 19, 6, 'up');
      await s.say('zhangwang', 'Going across in this snow? Get in, I\'ll take you.');
      await s.walkTo('player', 19, 6);
      s.boat('zw', 3); s.place('zw', 19, 9, 'left'); s.boat('player', 'ride'); s.place('player', 20, 9, 'down');
      s.spawn('sw', 'boatman', 18, 9, 'up'); s.boat('sw', 'ride');
      s.move('player', 'D4', { speed: 40, wait: false }); s.move('sw', 'D4', { speed: 40, wait: false }); await s.move('zw', 'D4', { speed: 40 });
      await s.say('zhangwang', '(in mid-river) Now, Sun Wu! Grab his arms!');
      s.sfx('hit'); await s.shake(4, 0.3);
      await s.say('zhangshun:angry', 'You — the River-Cutting Ghost! And the Oily Loach!');
      await s.say('zhangwang', 'Gold\'s ours. Over he goes — the Yangtze can have the rest!');
      s.boat('player', false); s.splash('player'); s.hide('player');
      await s.wait(0.8);
      s.move('sw', 'R10', { speed: 96, wait: false }); await s.move('zw', 'R10', { speed: 96 });
      WM.data.clear(s, ['zw', 'sw']);
      s.place('player', 13, 20, 'down'); s.show('player'); s.splash('player');
      await s.say('zhangshun', '(gasping) ...Seven days... under water... I can stay... Bit through the ropes... So cold...');
      await s.walkTo('player', 8, 24);
      s.flag('ch17_swim');
      await s.warp('yangtze_in', 6, 6, 'up');
    } }
  ]);
  WM.defEvents('yangtze_in', [
    { id: 'ch17_wang', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_swim'); }, run: async function (s) {
      s.spawn('wf', 'wangfather', 5, 5, 'down'); s.spawn('wd', 'wangdingliu', 7, 4, 'down');
      await s.say('wangfather', 'A drowned man! Quick, son, dry clothes and hot wine!');
      await s.say('wangdingliu', 'I\'m Wang Dingliu — they call me the Lightning Flash, I run so fast. Zhang Wang? That devil has robbed half the travellers on this river. I\'d give anything to join Liangshan. Brother, take me with you.');
      await s.say('zhangshun', 'When I come back this way, I\'ll take you. And I\'ll settle with Zhang Wang.');
      s.despawn('wf'); s.despawn('wd');
      s.flag('ch17_jiankang');
      await s.warp('jiankang', 19, 2, 'down');
    } }
  ]);
  WM.defEvents('jiankang_in', [
    { id: 'ch17_an', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_jiankang') && WM.state.x < 14; }, run: async function (s) {
      s.spawn('an', 'andaoquan', 6, 4, 'down');
      await s.say('andaoquan', 'Zhang Shun! ...Song Jiang, with a boil on his back? Of course I\'ll come. But — my wife is dead, and there is a woman here, Li Qiaonu. She won\'t let me go anywhere. Come with me tonight, and I\'ll tell her.');
      s.despawn('an');
      s.night(true);
      s.flag('ch17_qiaonu');
      await s.warp('jiankang_in', 21, 8, 'up');
    } },
    { id: 'ch17_blood', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_qiaonu') && WM.state.x >= 14; }, run: async function (s) {
      s.spawn('lq', 'liqiaonu', 20, 4, 'down'); s.spawn('an', 'andaoquan', 19, 5, 'right');
      await s.say('liqiaonu:angry', 'Go to Shandong? To the bandits? If you go, I\'ll curse you every day you\'re gone!');
      await s.say('andaoquan', '(drinking cup after cup) ...Curse me, then... More wine...');
      await s.emote('an', 'zzz', 1.4); s.lie('an');
      await s.say('liqiaonu', 'Dead drunk. Put him to bed.');
      await s.fadeOut(0.6);
      s.hide('an'); s.despawn('an');
      s.place('player', 26, 8, 'up');
      await s.fadeIn(0.6);
      s.sfx('door');
      s.spawn('zw', 'zhangwang', 21, 8, 'up');
      await s.walkTo('zw', 19, 5);
      await s.say('zhangwang:smile', 'Qiaonu, my sweet! Look — gold! A fool on my ferry the other night...');
      await s.emote('player', 'anger');
      await s.say('zhangshun:angry', '(That voice... Zhang Wang. With my gold.)');
      WM.data.clear(s, ['lq', 'zw']);
      await s.fadeOut(1);
      await s.narrate('Zhang Shun took a kitchen knife. Zhang Wang got away out of the window. Li Qiaonu and the servants who saw Zhang Shun did not. Then Zhang Shun dipped his finger in the blood and wrote on the wall: "The killer is An Daoquan."');
      await s.fadeIn(1);
      s.spawn('an', 'andaoquan', 19, 5, 'right');
      await s.say('andaoquan:shock', 'What have you done?! You\'ve ruined me!');
      await s.say('zhangshun', 'Now you can\'t stay in Jiankang, Doctor. Come with me, or wait here for the constables.');
      await s.say('andaoquan:sad', '...Then let us go.');
      s.despawn('an');
      s.night(false);
      s.addParty('andaoquan'); s.level('andaoquan', 28);
      s.flag('ch17_return');
      await s.warp('yangtze', 19, 22, 'up');
    } }
  ]);
  WM.defEvents('yangtze', [
    { id: 'ch17_revenge', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_return'); }, run: async function (s) {
      s.addParty('wangdingliu'); s.level('wangdingliu', 28);
      s.spawn('zw', 'zhangwang', 19, 19, 'down'); s.boat('zw');   // the ferry
      await s.say('zhangwang', 'Ferry across? Get in, get in.');
      await s.say('zhangshun:angry', 'Zhang Wang. Remember me?');
      await s.say('zhangwang:shock', 'You — you\'re dead!');
      s.despawn('zw');
      await s.battle('ch17_zhangwang', { bg: 'river' });
      s.spawn('zw', 'zhangwang', 19, 19, 'up');
      await s.say('zhangshun:angry', 'Hand and foot — just as you tied me. Now you see how cold the Yangtze is.');
      s.sfx('hit'); await s.jump('zw', 8); s.splash('zw'); s.hide('zw'); s.despawn('zw');
      await s.fadeOut(0.8);
      await s.warp('yangtze', 19, 2, 'down', { noFade: true });
      s.spawn('dz', 'daizong', 24, 2, 'left'); s.spawn('an', 'andaoquan', 18, 2, 'right');
      await s.fadeIn(0.8);
      await s.walkTo('dz', 20, 2, { run: true });   // up the road at a run, to Zhang Shun's side
      s.faceEach('dz', 'player');
      await s.say('daizong', 'Brother Zhang Shun! Your word reached the mountain — Brother Song Jiang is worse every day. Is this the doctor?');
      await s.say('zhangshun', 'Doctor An Daoquan himself. Get him there before nightfall, Brother Dai Zong.');
      await s.say('daizong', 'Doctor An, hold still — two charms on each leg.');
      s.sfx('magic'); await s.flash();
      await s.say('andaoquan:shock', 'My legs — they\'re running by themselves!');
      s.move('an', 'R14', { run: true, speed: 220, wait: false }); await s.move('dz', 'R14', { run: true, speed: 220 });
      WM.data.clear(s, ['an', 'dz']);
      await s.joinMany(['andaoquan', 'wangdingliu']);
      s.flag('ch17_cured');
      await s.fadeOut(0.8);
      s.party(['songjiang']); s.setLeader('songjiang');
      await s.warp('liangshan_in', 16, 9, 'up', { noFade: true });
      s.spawn('an', 'andaoquan', 17, 9, 'left');
      await s.fadeIn(0.8);
      await s.say('andaoquan', 'Hold still, Lord Song. The moxa draws out the poison — then the plasters, and this to drink.');
      s.sfx('fire'); await s.emote('player', 'sweat');
      await s.say('songjiang', '...Ahh. The fire on my back... is going out.');
      await s.say('andaoquan:smile', 'In ten days you will be riding again.');
      s.despawn('an', { leave: true });
      await s.warp('daming', 47, 33, 'up');
    } }
  ]);

  // ---------------- the Lantern Festival ----------------
  WM.defEvents('daming', [
    { id: 'ch17_lanterns', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_cured'); }, run: async function (s) {
      s.party(['shiqian']); s.setLeader('shiqian'); s.level('shiqian', 30); s.flag('protagonist', 'shiqian');
      s.night(true);
      await s.narrate('It was the fifteenth of the first month, the Lantern Festival, and Governor Liang had ordered the lanterns lit in Daming as in every year.');
      s.spawn('f1', 'tigerhunter', 28, 44, 'up'); s.spawn('f2', 'merchant', 29, 44, 'up'); s.spawn('f3', 'daoist', 30, 44, 'up'); s.spawn('f4', 'peddler', 27, 44, 'up');
      await s.camera(29, 38, 0.6);
      s.walkTo('f1', 26, 36); s.walkTo('f2', 29, 34); s.walkTo('f3', 32, 36); await s.walkTo('f4', 24, 37);
      await s.say('peddler', '(with a pole of paper lanterns) Lanterns! Lanterns for the festival! ...(quietly) Second watch. The tower.');
      await s.say('tigerhunter', '(with a deer over his shoulder) Fresh venison! ...(quietly) Second watch.');
      ['f1', 'f2', 'f3', 'f4'].forEach(function (k) { s.despawn(k, { leave: true }); });
      s.cameraReset();
      await s.narrate('Liangshan men, all of them, in twos and threes. Shi Qian had come in two days earlier and hidden in the Cuiyun Tower.');
      await s.say('shiqian', '(At the second watch, the tower burns. Time to climb.)');
      s.flag('ch17_fire');
      await s.say(null, '(Go into the Cuiyun Tower.)');
    } }
  ]);
  WM.defEvents('daming_in', [
    { id: 'ch17_tower', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_fire') && WM.state.x >= 51 && WM.state.y >= 10; }, run: async function (s) {
      await s.walkTo('player', 54, 13); s.face('player', 'up');
      await s.say('shiqian', 'Sulphur, saltpetre... a spark — there!');
      s.sfx('fire'); await s.flash(); s.flames(53, 12, 3, 1); await s.shake(4, 0.4);   // the back of the tower goes up
      await s.emote('dmwaiter', '!');
      await s.say('waiter', 'FIRE! The tower\'s on fire! Water — somebody — water!');
      s.walkTo('dmwaiter', 57, 18, { run: true });
      await s.walkTo('player', 57, 16, { run: true });
      await s.fadeOut(0.6);
      s.flames();
      // out in the street: the tower burning over the crossroads, and Liangshan throwing off its disguises
      await s.warp('daming', 51, 33, 'down', { noFade: true });
      s.tint('fire'); s.flames(47, 25, 9, 4);
      var crowd2 = WM.data.troop(s, 'cw', 'villager', [[44, 35], [48, 37], [53, 36], [46, 34]], 'up');
      s.spawn('f1', 'tigerhunter', 42, 36, 'right'); s.spawn('f4', 'peddler', 55, 37, 'left'); s.spawn('sd', 'soldier', 49, 37, 'up');
      await s.fadeIn(0.6);
      await s.narrate('The flames went up from the Cuiyun Tower into the night sky like a signal from Heaven.');
      crowd2.forEach(function (k) { s.emote(k, '!', 0.8); });
      await s.say('villager', 'The Cuiyun Tower is burning! Run — run!');
      crowd2.forEach(function (k, i) { s.despawn(k, { to: [i % 2 ? 56 : 41, 36] }); });   // (scattering along the street)
      await s.emote('sd', '!');
      await s.say('soldier', 'Fire at the crossroads! Ring the bell — all men to the — ');
      s.walkTo('f1', 48, 36, { run: true }); await s.walkTo('f4', 50, 36, { run: true });
      s.sfx('hit'); await s.shake(3, 0.3); await s.jump('sd'); s.despawn('sd', { leave: true });
      await s.say('tigerhunter', '(throwing down the deer) Liangshan is here! To the gates — open the gates!');
      await s.say('peddler', '(dropping his lanterns) Second watch, brothers! NOW!');
      s.face('player', 'down');
      await s.say('shiqian', 'There goes the signal. Brother Song Jiang will see it from outside the walls.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['f1', 'f4']); s.flames();
      s.hide('player');
      s.party(['songjiang', 'wuyong', 'guansheng', 'likui']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');   // (only while the screen is dark)
      // at the south gate, flung open from inside: the army comes in
      await s.warp('daming', 28, 42, 'up', { noFade: true });
      s.show('player');
      s.spawn('wyg', 'wuyong', 27, 43, 'up'); s.spawn('gsg', 'guansheng', 29, 43, 'up'); s.spawn('lkg', 'likui', 30, 42, 'up');
      await s.fadeIn(0.8);
      await s.say('songjiang', 'The gate is open — and there is the signal over the rooftops. Brothers, into Daming!');
      await s.emote('lkg', 'anger');
      await s.say('likui:angry', 'At last! Out of my way, I\'ll chop to the prison myself!');
      s.faceEach('wyg', 'player');
      await s.say('wuyong', 'Guan Sheng, take the east road; Brother Li Kui, the south. Governor Liang will run for the north gate — let him. Brother Lu Junyi is all that matters tonight.');
      await s.emote('gsg', 'note');
      WM.data.clear(s, ['wyg', 'gsg', 'lkg']);
      await s.war('ch17_lantern');
      s.party(['chaijin', 'yuehe', 'zouyuan', 'zourun']); s.setLeader('chaijin');
      s.tint(null);
      await s.warp('daming_in', 9, 21, 'up', { noFade: true });
      s.spawn('lu', 'lujunyi', 4, 16, 'down'); s.spawn('sx', 'shixiu', 9, 16, 'down');   // (beside their straw beds)
      s.spawn('cf', 'caifu', 4, 20, 'right'); s.spawn('yh', 'yuehe', 10, 20, 'left');
      s.spawn('zy', 'zouyuan', 8, 21, 'up'); s.spawn('zr', 'zourun', 10, 21, 'up');
      await s.say('chaijin', '(dressed as an official) Jailer Cai — the city is burning, and Liangshan is in the streets. You know what you promised me.');
      await s.say('caifu', '...I know. Brother Cai Qing, fetch the families. We go with Liangshan.');
      await s.battle('ch17_prison', { bg: 'night' });
      await s.walkTo('zy', 3, 19); s.sfx('hit'); await s.shake(4, 0.3);
      await s.walkTo('zr', 8, 19); s.sfx('hit'); await s.shake(4, 0.3);
      await s.say('zourun', 'Doors are kindling! Squire Lu — Brother Shi Xiu — out!');
      await s.say('lujunyi', 'Liangshan... came for me. Again.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['lu', 'sx', 'cf', 'yh', 'zy', 'zr']);
      s.night(false);
      await s.narrate('Li Gu and Lady Jia had fled by boat. Zhang Shun caught Lady Jia on the river, and Yan Qing caught Li Gu. They were brought before Lu Junyi on Liangshan, and he put them to death with his own hand.');
      s.flag('ch17_freed');
      s.party(['songjiang', 'wuyong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');   // (while dark: Song Jiang from the first frame)
      await s.warp('liangshan_in', 15, 4, 'down');
    } }
  ]);
  WM.defEvents('liangshan_in', [
    { id: 'ch17_lu', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_freed') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.party(['songjiang', 'wuyong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
      s.place('player', 15, 4, 'down');   // Song Jiang on the dais before the chairs
      s.spawn('lu', 'lujunyi', 15, 11, 'up'); s.spawn('yq', 'yanqing', 17, 11, 'up');
      s.spawn('wy', 'wuyong', 13, 6, 'right'); s.spawn('lk', 'likui', 18, 6, 'left');
      s.walkTo('yq', 17, 8); await s.walkTo('lu', 15, 7);
      s.faceEach('player', 'lu');
      await s.say('songjiang', 'Brother Lu. Come up and take the first seat. You are a greater man than I.');
      await s.emote('lu', '!');
      await s.say('lujunyi', 'Brother Song Jiang, I owe you my life. I could never take your seat. Let me be a common soldier under you.');
      await s.emote('lk', 'anger');
      await s.say('likui:angry', 'Brother, if you hand the mountain to him, I\'ll — !');
      s.faceEach('wy', 'player');
      await s.say('wuyong', 'Brothers, remember Brother Chao Gai\'s last words: whoever takes the man who shot him shall be lord of Liangshan. Shi Wengong still holds Zengtou. Until he is taken, Brother Song Jiang keeps the seat — and Squire Lu sits at his side.');
      await s.say('songjiang', '...So be it, for now.');
      ['lu', 'yq'].forEach(function (k) { s.despawn(k, { leave: true }); });
      await s.joinMany(['lujunyi', 'yanqing', 'caifu', 'caiqing']);
      // word from the capital: the generals of Lingzhou
      s.spawn('ms', 'outlaw', 15, 12, 'up'); s.spawn('gsl', 'guansheng', 13, 11, 'up');
      await s.walkTo('ms', 15, 6, { run: true });
      await s.say('outlaw', 'Brother! Cai Jing has sent two generals from Lingzhou against us: Shan Tinggui, the General of Holy Water, whose men fight with water — and Wei Dingguo, the General of Divine Fire, with five hundred men carrying fire-gourds!');
      s.despawn('ms', { leave: true });
      await s.walkTo('gsl', 14, 6); s.faceEach('gsl', 'player');
      await s.say('guansheng', 'Brother, let me go against them, with Xuan Zan and Hao Siwen. I knew both of them in Pudong — I may bring them back as brothers instead of corpses.');
      await s.say('songjiang', 'Go, General. Bring them back whole if you can.');
      await s.walkTo('lk', 16, 6); s.faceEach('lk', 'player');
      await s.say('likui', 'And me! I\'ll go with him!');
      await s.say('songjiang', 'No, Iron Ox. Water and fire are no work for your axes. You stay.');
      await s.emote('lk', 'anger');
      await s.say('likui:angry', '...Hmph.');
      // and that night, the Black Whirlwind goes anyway
      await s.fadeOut(0.8);
      WM.data.clear(s, ['wy', 'lk', 'gsl']);
      s.party(['likui']); s.setLeader('likui'); s.level('likui', 31); s.flag('protagonist', 'likui');   // (only while dark)
      s.flag('stage:noresidents'); s.night(true);
      await s.warp('liangshan', 24, 38, 'down', { noFade: true });
      await s.fadeIn(0.8);
      await s.say('likui', '(Stay behind? Not me. I\'ll catch Guan Sheng on the road and chop his water and fire generals myself.)');
      await s.walkTo('player', 24, 44);
      await s.emote('player', 'note');
      await s.narrate('And so Li Kui, who had not been chosen, slipped off the mountain alone in the night to follow.');
      await s.fadeOut(0.8);
      s.unflag('stage:noresidents'); s.night(false);
      // a village tavern on the road: Han Bolong, who says he is a Liangshan man
      await s.warp('roadinn_in', 3, 7, 'left', { noFade: true });
      s.sit('player');
      s.spawn('hb', 'hanbolong', 4, 4, 'down');
      await s.fadeIn(0.8);
      await s.narrate('By noon the next day Li Kui was hungry enough to eat the table. He stopped at a village tavern.');
      await s.say('likui', 'Wine! Meat! Plenty of both, and quick!');
      await s.walkTo('hb', 4, 7); s.faceEach('hb', 'player');
      await s.say('hanbolong', 'There you are, big fellow. ...That will be three strings of cash.');
      await s.say('likui', 'Put it on the slate. I\'ll pay on my way back.');
      await s.emote('hb', 'anger');
      await s.say('hanbolong:angry', 'On the slate? Do you know whose tavern this is? I am Han Bolong of Liangshan — one of Song Jiang\'s own chiefs! Pay up, or I\'ll have the brothers on the mountain hear of it!');
      await s.emote('player', '?');
      await s.say('likui:angry', 'Liangshan? I know every man on that mountain, and there\'s no Han Bolong among them!');
      s.sit('player', false); s.face('player', 'right');
      s.sfx('slash'); await s.flash(); s.lie('hb'); await s.shake(4, 0.3);
      await s.say('likui', '...That\'s for using our name to cheat people. The meat was good, though.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['hb']);
      await s.narrate('Li Kui left him where he lay and went on. A little further on, the road ran under the dead trees of Withered Tree Mountain.');
      s.flag('ch17_lingzhou');
      await s.warp('kushu', 0, 18, 'right', { noFade: true });
      await s.fadeIn(0.8);
    } }
  ]);

  // ---------------- Withered Tree Mountain and Lingzhou ----------------
  WM.defEvents('kushu', [
    { id: 'ch17_jiaoting', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_lingzhou'); }, run: async function (s) {
      await s.walkTo('player', 6, 18);
      await s.say('likui', '(Guan Sheng\'s army can\'t be far ahead. Lingzhou is past these hills...)');
      s.spawn('jt', 'jiaoting', 11, 17, 'left');
      await s.walkTo('jt', 8, 18); s.faceEach('jt', 'player');
      await s.emote('jt', '...');
      await s.say('jiaoting', 'You. Big black fellow with the axes. You are standing in my road.');
      await s.emote('player', 'anger');
      await s.say('likui:angry', 'Your road? I\'m the one walking on it! Get out of my way, or I\'ll walk over you.');
      await s.say('jiaoting', 'Walk over me, then. I don\'t give way to any man whose face I don\'t like — and I don\'t like yours.');
      await s.say('likui:angry', 'That does it!');
      await s.duel('likui_jiaoting', { hero: 'likui', canLose: true });
      await s.say('jiaoting', 'Jiao Ting, from Zhongshan. Three generations of wrestlers in my family. They call me Faceless, because I never show my face to any man I don\'t like. I wanted to join Liangshan, but they say the Black Whirlwind is up there, and I\'m afraid of him.');
      await s.say('likui', '...I am the Black Whirlwind.');
      await s.say('jiaoting:shock', 'You! Forgive me, brother! I didn\'t know!');
      await s.say('jiaoting', 'There\'s a man on Withered Tree Mountain up ahead — Bao Xu, the God of Death. He kills like you do. Let\'s go and get him to join too.');
      s.despawn('jt', { leave: true }); s.addParty('jiaoting'); s.level('jiaoting', 29);
      s.flag('ch17_kushu');
    } },
    { id: 'ch17_baoxu', x: 18, y: 2, w: 8, h: 6, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch17_kushu'); }, run: async function (s) {
      await s.walkTo('player', 21, 7); s.face('player', 'up');
      s.spawn('bx', 'baoxu', 22, 4, 'down');
      await s.walkTo('bx', 21, 6); s.faceEach('bx', 'player');   // right up to him, face to face
      await s.emote('bx', '!');
      await s.say('baoxu', 'The Black Whirlwind? Ha! I\'ve wanted to go to Liangshan for years. Brothers, burn the stockade!');
      s.spawn('rd', 'bandit', 18, 8, 'up');
      s.walkTo('bx', 22, 6); await s.walkTo('rd', 21, 6, { run: true });
      s.faceEach('rd', 'player'); s.face('bx', 'left');
      await s.say('bandit', 'Chief! On the road below — soldiers from Lingzhou with two cages, for the capital. In the cages: Xuan Zan and Hao Siwen of Liangshan!');
      await s.emote('player', '!');
      // the escort comes up the mountain road from the west, the two prisoners in the middle
      s.face('player', 'left'); s.face('bx', 'left'); s.face('rd', 'left');
      s.spawn('xz', 'xuanzan', 13, 13, 'right'); s.spawn('hs', 'haosiwen', 12, 14, 'right');
      var esc = WM.data.troop(s, 'es', 'soldier', [[14, 13], [11, 14], [12, 15], [10, 15]], 'right');
      s.walkTo(esc[0], 18, 9); s.walkTo('xz', 17, 10); s.walkTo('hs', 16, 11); s.walkTo(esc[1], 15, 11); s.walkTo(esc[2], 14, 12); await s.walkTo(esc[3], 13, 13);
      await s.say('soldier', 'Keep moving! The capital wants these two before the month is out.');
      await s.say('likui:angry', 'There they are! Bao Xu, Jiao Ting — down the hill!');
      await s.emote('bx', 'anger');
      s.despawn('rd', { leave: true });
      s.despawn('bx'); s.addParty('baoxu'); s.level('baoxu', 29);
      await s.battle('ch17_escort', { bg: 'forest' });
      // the escort scattered: the two prisoners, out of their cages, come up the road to him
      await s.fadeOut(0.5);
      WM.data.clear(s, esc);
      s.place('player', 21, 7, 'left'); s.place('xz', 16, 11, 'right'); s.place('hs', 15, 12, 'right');
      await s.fadeIn(0.5);
      s.walkTo('hs', 21, 8); await s.walkTo('xz', 20, 8);
      s.face('xz', 'up'); s.face('hs', 'up'); s.face('player', 'down');
      await s.say('xuanzan', 'Iron Ox! You came after us alone?');
      await s.say('likui:smile', 'Not alone! Now — round to the north side of Lingzhou, and give them a fire to remember!');
      WM.data.clear(s, ['xz', 'hs']);
      WM.unlock('lingzhou');
      s.flag('ch17_fired');
      await s.warp('lingzhou', 10, 14, 'right');
    } }
  ]);
  WM.defEvents('lingzhou', [
    { id: 'ch17_shan', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_fired'); }, run: async function (s) {
      s.party(['guansheng', 'likui']); s.setLeader('guansheng'); s.level('guansheng', 31); s.flag('protagonist', 'guansheng');
      // the two armies march up the road and draw up facing each other
      s.place('player', 4, 14, 'right'); s.camera(13, 14, 0.05);
      var ours = WM.data.troop(s, 'gl', 'outlaw', [[0, 13], [0, 15], [1, 13], [1, 15], [2, 13], [2, 15]], 'right');
      var theirs = WM.data.troop(s, 'gw', 'soldier', [[25, 13], [25, 15], [24, 13], [24, 15], [23, 13], [23, 15]], 'left');
      s.spawn('st', 'shantinggui', 25, 14, 'left');
      s.sfx('drum');
      [[7, 13], [7, 15], [8, 13], [8, 15], [9, 13], [9, 15]].forEach(function (p, i) { s.walkTo(ours[i], p[0], p[1]); });
      [[19, 13], [19, 15], [18, 13], [18, 15], [17, 13], [17, 15]].forEach(function (p, i) { s.walkTo(theirs[i], p[0], p[1]); });
      s.walkTo('st', 18, 14); await s.walkTo('player', 10, 14);
      ours.forEach(function (k) { s.face(k, 'right'); }); theirs.forEach(function (k) { s.face(k, 'left'); });
      s.sfx('gong'); await s.shake(2, 0.3);
      await s.walkTo('player', 13, 14); await s.walkTo('st', 16, 14);
      s.faceEach('player', 'st');
      await s.say('shantinggui', 'Guan Sheng! You were a general of the court, the heir of Lord Guan himself — and now you ride for bandits? Are you not ashamed before your ancestor?');
      await s.say('guansheng', 'General Shan, a dog of a minister sent me against men who only wait for the emperor\'s pardon. I have found brothers there. Come down and talk with me.');
      await s.say('shantinggui:angry', 'I talk with this!');
      await s.duel('guansheng_shan', { hero: 'guansheng', canLose: true });
      await s.walkTo('player', 15, 14);   // (both armies still drawn up behind them)
      await s.say('guansheng', 'Get up, General Shan. You fought well. I have no wish to see a man like you sent to the capital in a cage.');
      await s.jump('st');
      await s.say('shantinggui', '...General Guan. Shan Tinggui kneels to you.');
      s.sfx('fire');
      await s.say(null, '(Behind them, Lingzhou burns. Wei Dingguo\'s fire-troops break, and he flees to Zhongling.)');
      await s.say('shantinggui', 'Let me go to him. He will listen to me.');
      s.despawn('st', { leave: true });
      // Zhongling: Shan Tinggui comes back with Wei Dingguo's answer
      await s.fadeOut(0.8);
      WM.data.clear(s, ours.concat(theirs));
      s.place('player', 35, 13, 'down'); s.camera(35, 15, 0.05);
      s.spawn('lk', 'likui', 33, 13, 'right');
      s.spawn('st', 'shantinggui', 35, 19, 'up');
      await s.fadeIn(0.8);
      await s.narrate('Wei Dingguo fled to Zhongling and shut its gate. Shan Tinggui went in to talk to him.');
      await s.walkTo('st', 35, 14); s.faceEach('st', 'player');
      await s.say('shantinggui', 'He listened to me, General. But he says: "If Guan Sheng wants me, let him come himself."');
      await s.emote('lk', 'anger');
      await s.say('likui:angry', 'It\'s a trap! He\'ll roast you with his fire-gourds the moment you walk through that gate!');
      s.faceEach('player', 'lk');
      await s.say('guansheng', 'Then I will go without my blade, Iron Ox. A man who comes unarmed is not afraid, and a man who is not afraid is not lying. Keep it for me.');
      s.sfx('item'); await s.emote('lk', '...', 1.2);
      // alone and unarmed, down the road and up to the gate
      s.face('player', 'down');
      await s.walkTo('player', 35, 17);
      await s.wait(0.6);
      s.sfx('door');
      s.spawn('wd', 'weidingguo', 35, 20, 'up');
      await s.walkTo('wd', 35, 18); s.faceEach('wd', 'player');
      await s.say('weidingguo', '...You came alone. Without your blade, into the town of a man whose men carry fire.');
      await s.say('guansheng', 'General Wei, I did not come to fight you. I came to ask you to drink with men who do not need a minister\'s leave to be honest.');
      await s.emote('wd', '...', 1.4);
      s.sfx('item'); await s.jump('wd', 3);
      await s.say('weidingguo', 'Wei Dingguo kneels to you, General Guan. Where you lead, my fire goes.');
      await s.walkTo('lk', 34, 16, { run: true });
      await s.emote('lk', 'note');
      await s.say('likui:smile', 'Ha! No roasting! Then it\'s back to the mountain, and wine for everyone!');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['lk', 'st', 'wd']); s.cameraReset();
      await s.fadeIn(0.5);
      s.flag('ch17_ling');
      s.party(['songjiang', 'wuyong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');   // (while dark)
      await s.warp('liangshan_in', 15, 4, 'down');
    } }
  ]);
  WM.defEvents('liangshan_in', [
    { id: 'ch17_end', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch17_ling') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      // Guan Sheng and the rest home from Lingzhou, reporting to Song Jiang on the dais
      s.place('player', 15, 4, 'down');
      s.spawn('gs', 'guansheng', 15, 11, 'up'); s.spawn('lk', 'likui', 14, 12, 'up'); s.spawn('st', 'shantinggui', 16, 12, 'up'); s.spawn('wd', 'weidingguo', 17, 12, 'up');
      s.walkTo('lk', 13, 8); s.walkTo('st', 16, 8); s.walkTo('wd', 17, 8); await s.walkTo('gs', 15, 7);
      s.faceEach('gs', 'player');
      await s.say('guansheng', 'Brother, Lingzhou is taken. Here are Shan Tinggui, the General of Holy Water, and Wei Dingguo, the General of Divine Fire — they come as brothers, not prisoners.');
      await s.say('shantinggui', 'General Song. We fought you because a minister told us to. We would rather fight beside you because we chose to.');
      await s.say('weidingguo', 'My five hundred fire-troops are at the foot of the mountain, waiting for your orders.');
      await s.say('songjiang:smile', 'Then the mountain has two more brothers, and fire and water both. ...And you, Iron Ox? I told you to stay.');
      s.faceEach('lk', 'player');
      await s.emote('lk', 'sweat');
      await s.say('likui', 'I brought you two more! Jiao Ting the wrestler, and Bao Xu the God of Death — and I saved Xuan Zan and Hao Siwen from the cages! ...Doesn\'t that make up for it?');
      await s.say('songjiang', '...It makes up for it. This once.');
      await s.emote('lk', 'note');
      ['gs', 'lk', 'st', 'wd'].forEach(function (k) { s.despawn(k, { leave: true }); });
      await s.joinMany(['shantinggui', 'weidingguo', 'jiaoting', 'baoxu']);
      // and then, running up the hall, Duan Jingzhu
      s.spawn('dj', 'duanjingzhu', 15, 12, 'up');
      await s.walkTo('dj', 15, 7, { run: true }); s.faceEach('dj', 'player');
      await s.say('duanjingzhu', 'Brother! I went north with Yang Lin and Shi Yong to buy horses — two hundred of the best — and at the Zeng family\'s town they took them all, and Yu Baosi the Dangerous Road God led the robbers! The Zeng family boasts they will catch you and send you to the capital in a cage!');
      await s.say('songjiang:angry', 'Zengtou. Where Brother Chao Gai died. ...We have mourned long enough.');
      s.despawn('dj', { leave: true });
      s.party(['songjiang', 'lujunyi', 'wuyong', 'linchong', 'guansheng', 'huarong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
      s.flag('ch17_done');
      await s.endChapter();
      if (WM.data.chapters[18].begin) await WM.data.chapters[18].begin(s);
    } }
  ]);
})();
