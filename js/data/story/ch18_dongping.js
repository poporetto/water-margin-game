// Chapter 18 — "Dongping and Dongchang" (novel chapters 68–70).
// The fire-carts at Zengtou; Yu Baosi turns; Shi Wengong taken by Lu Junyi and Yan Qing; the lots for Dongping and
// Dongchang; Shi Jin and Li Ruilan; Dong Ping the Double Spear; Zhang Qing's stones; the last of the 108.
'use strict';
(function () {
  var S = WM.S;
  WM.npc('liruilan', 'Li Ruilan', { skin: '#f6e2cc', hairStyle: 'woman', body: '#c86a9a', trim: '#f0e0c0', dress: true, build: 'slim', face: 'narrow', eyes: 'sharp', flower: '#ffb0c0', lips: '#d04050' }, { face: true });
  WM.npc('chengprefect', 'Prefect Cheng', { skin: '#f0c49a', hairStyle: 'futou', beard: 'long', body: '#3a2a5a', trim: '#d8b36a', face: 'round', eyes: 'narrow' }, { face: true });
  WM.npc('zengnong', 'Zeng Nong', { skin: '#e0a880', hair: '#c8c8c0', hairStyle: 'scarf', band: '#2a1a1a', beard: 'long', beardColor: '#d8d8d0', body: '#5a2a2a', trim: '#d8b36a', face: 'square', eyes: 'narrow' }, { face: true });

  var hum = WM.hum, C = WM.data.chars;
  WM.enemy('zt_guard', 'Zeng Family Guard', 30, hum(WM.enemyLooks.soldier), { range: 'M', exp: 170, drops: [['medicine', 0.15]] });
  WM.enemy('zhangqing_foe', 'Zhang Qing', 32, hum(C.zhangqing.look), { hp: 2.8, spd: 1.3, exp: 600, gold: 300, boss: true, range: 'L', fx: 'blunt',
    skills: [{ name: 'Featherless Arrow', chance: 0.45, type: 'phys', power: 1.3, fx: 'blunt', sfx: 'hit' }, { name: 'Hail of Stones', chance: 0.2, type: 'phys', power: 0.8, target: 'all', fx: 'blunt', sfx: 'hit' }] });
  WM.enemy('gongwang_foe', 'Gong Wang', 30, hum(C.gongwang.look), { hp: 1.6, exp: 300, range: 'L', fx: 'arrow' });
  WM.enemy('dingdesun_foe', 'Ding Desun', 30, hum(C.dingdesun.look), { hp: 1.6, exp: 300, range: 'L', fx: 'arrow' });
  var T = WM.data.troops;
  T.ch18_zeng = { enemies: ['zt_guard', 'zt_guard', 'zt_guard'], bg: 'night', noRun: true };
  T.ch18_stones = { enemies: ['gongwang_foe', 'zhangqing_foe', 'dingdesun_foe'], bg: 'field', boss: true };

  WM.data.duels.lu_shiwengong = {
    hero: 'lujunyi', foe: 'shiwengong', bg: 'forest', heroHp: 860, heroAtk: 62, foeHp: 680, foeAtk: 54,
    intro: [['foe:angry', 'Out of my way!'], ['hero', 'Shi Wengong. You shot Chao Gai, lord of Liangshan. You will not leave this wood.']],
    lines: { attack: ['Hah!', 'Halberd!', 'There!'], wild: ['Out of my way!', 'Die!', 'Fall!'], defend: ['Hmph.', 'Come on.', 'Steady...'] },
    win: [[null, 'Lu Junyi\'s blade took Shi Wengong in the leg, and he went down from the Jade Lion. Yan Qing was on him before he could rise.']],
    lose: [[null, 'Shi Wengong broke past — but Yan Qing\'s crossbow bolt took the Jade Lion\'s rider in the thigh, and Lu Junyi dragged him down.']]
  };
  WM.data.duels.xuning_dongping = {
    hero: 'xuning', foe: 'dongping', bg: 'field', heroHp: 680, heroAtk: 54, foeHp: 680, foeAtk: 56, drawAfter: 4,
    intro: [['foe', 'Dong Ping of Dongping. My two spears are known from the Hebei plains to the Huai River.'], ['hero', 'Xu Ning. Let\'s see them.']],
    lines: { attack: ['Hah!', 'Double spear!', 'There!'], wild: ['Two spears, one heart!', 'Fall!', 'Down!'], defend: ['Hmph.', 'Come on.', 'Steady...'] },
    draw: [[null, 'Fifty bouts. Then Song Jiang\'s gongs called Xu Ning back, and Dong Ping, sure he had won, came riding after.']]
  };

  WM.data.wars.ch18_zengtou = {
    name: 'The Fire-Carts of Zengtou', goal: 'rout', turns: 12, music: 'war',
    // one road from the Liangshan camp straight to the gate, and on into the town behind the wall
    map: [
      '..TT....#...T.',
      '........#.....',
      '........G.....',
      '::::::::G:::::',
      '........G.....',
      '........#.....',
      '..TT....#...T.'
    ],
    player: [
      { leader: 'songjiang', support: ['wuyong'], type: 'inf', x: 0, y: 3, commander: true },
      { leader: 'gongsunsheng', support: ['fanrui'], type: 'mage', x: 2, y: 3 },
      { leader: 'lujunyi', support: ['yanqing'], type: 'cav', x: 3, y: 2 },
      { leader: 'huarong', support: ['lufang', 'guosheng'], type: 'arch', x: 2, y: 1 },
      { leader: 'zhutong', support: ['leiheng'], type: 'inf', x: 3, y: 4 },
      { leader: 'xiezhen', support: ['xiebao'], type: 'inf', x: 2, y: 5 }
    ],
    enemy: [
      { name: 'Shi Wengong', portrait: 'shiwengong', type: 'cav', atk: 126, def: 104, x: 11, y: 3 },
      { name: 'Zeng Tu', portrait: 'zengtu', type: 'cav', atk: 108, def: 92, x: 9, y: 2 },
      { name: 'Zeng Suo', type: 'cav', atk: 102, def: 90, x: 9, y: 4 },
      { name: 'Zeng Mi', type: 'inf', atk: 100, def: 96, x: 11, y: 1 },
      { name: 'Su Ding', type: 'cav', atk: 104, def: 92, x: 11, y: 5 },
      { name: 'Zengtou Archers', type: 'arch', atk: 94, def: 70, x: 13, y: 3 }
    ],
    intro: [['wuyong', 'They have dug pits before every gate. Shi Qian has marked them all. Tonight we push in carts of reeds instead of men.'], [null, 'Victory: rout every enemy unit.']],
    events: [{ turn: 2, run: async function (s, api) {
      await s.say(null, 'A hundred carts of reeds and brushwood rolled down on the south gate and were lit. Gongsun Sheng called up a wind, and the fire leapt the walls.');
      s.sfx('fire'); s.sfx('wind'); api.weaken('enemy', 0.75);
      // the wall and its gate burn for two turns; whoever stands in or beside the fire is burned
      await api.burn(function (x, y, t) { return x === 8 && t && (t.block || t.name === 'Gate'); }, 2);
    } }],
    win: [['songjiang', 'Zengtou is burning. Find Shi Wengong!']], lose: [['songjiang:sad', 'Fall back!']]
  };
  WM.data.wars.ch18_dongchang = {
    name: 'The Grain Boats of Dongchang', goal: 'commander', turns: 10, music: 'war',
    map: [
      '~~~~~~~.......',
      '~rr~~~~.......',
      '~~~~~~..::....',
      '~~~~~...::...#',
      'rr~~~~..::...G',
      '~~~~~~.......#',
      '~~~~~~~.......'
    ],
    player: [
      { leader: 'songjiang', support: ['wuyong'], type: 'inf', x: 7, y: 0, commander: true },
      { leader: 'gongsunsheng', type: 'mage', x: 8, y: 1 },
      { leader: 'linchong', support: ['huarong'], type: 'cav', x: 9, y: 6 },
      { leader: 'ruanxiaoer', support: ['ruanxiaowu', 'ruanxiaoqi'], type: 'naval', x: 2, y: 3 },
      { leader: 'zhangshun', support: ['zhangheng'], type: 'naval', x: 3, y: 5 },
      { leader: 'lujunyi', support: ['yanqing'], type: 'cav', x: 8, y: 5 }
    ],
    enemy: [
      { name: 'Zhang Qing', portrait: 'zhangqing', type: 'cav', atk: 128, def: 100, x: 12, y: 3, commander: true },
      { name: 'Dongchang Cavalry', type: 'cav', atk: 102, def: 92, x: 12, y: 1 },
      { name: 'Dongchang Cavalry', type: 'cav', atk: 102, def: 92, x: 12, y: 5 },
      { name: 'Dongchang Foot', type: 'inf', atk: 96, def: 98, x: 13, y: 2 }
    ],
    intro: [['wuyong', 'Zhang Qing cannot resist plunder. Let the grain boats go down the river where he can see them.'], [null, 'Victory: rout Zhang Qing.']],
    events: [{ turn: 2, run: async function (s, api) {
      await s.say(null, 'Zhang Qing came out after the grain boats — and Gongsun Sheng called up a fog from the river. Lin Chong\'s horsemen drove Zhang Qing\'s men back against the water, where the Ruan brothers were waiting.');
      s.sfx('wind'); api.weaken('enemy', 0.7);
    } }],
    win: [['ruanxiaoqi', 'Got him! Out of the water with you, Featherless Arrow!']], lose: [['songjiang:sad', 'Fall back!']]
  };

  WM.data.chapters[18].begin = async function (s) {
    await s.chapter(18);
    s.party(['songjiang', 'lujunyi', 'wuyong', 'linchong', 'guansheng', 'huarong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
    ['songjiang', 'lujunyi', 'wuyong', 'linchong', 'guansheng', 'huarong', 'yanqing'].forEach(function (id) { s.level(id, 32); });
    WM.unlock('zengtou');
    await s.narrate('Shi Qian went into Zengtou first, and came back with a map of every pit the Zeng family had dug before their gates.');
    await s.warp('zengtou', 26, 35, 'up');
  };
  WM.data.chapters[18].debugStart = async function (s) {
    S.newGame(); for (var i = 0; i <= 17; i++) s.flag((i ? 'ch' + i : 'pro') + '_done'); s.flag('castle'); s.flag('chaogai_dead'); s.flag('loyaltyhall');
    var later = ['yubaosi', 'dongping', 'zhangqing', 'gongwang', 'dingdesun', 'huangfuduan'];
    WM.data.charOrder.forEach(function (id) { if (later.indexOf(id) < 0) S.recruit(id, 32); });
    WM.state.chars.songjiang.tal.head = 'heavenbook'; S.give('heavenbook', 1);
    WM.unlock('longhu', 'kaifeng', 'zhugui', 'yuncheng', 'jiangzhou', 'zhujia', 'gaotang', 'qingzhou', 'huazhou', 'daming', 'lingzhou');
    await WM.data.chapters[18].begin(s);
  };

  WM.defEvents('zengtou', [
    { id: 'ch18_attack', trigger: 'auto', once: true, x: 0, y: 0, cond: function () { return WM.state.chapter === 18; }, run: async function (s) {
      s.music('tense');
      s.spawn('sq', 'shiqian', 26, 29, 'down');
      await s.moveTo('sq', 26, 33, { run: true });
      await s.say('shiqian', 'Brother! The Zengs have five camps round the town, and before the north and the south camp they\'ve dug pits — dozens of them, under a skin of earth and straw. I put a little flag beside every one.');
      await s.say('wuyong:smile', 'Then the pits are theirs, not ours. Brother, send the horse out to the north camp by the flags, and let them run when the Zengs come after them. The Zeng cavalry will find their own pits.');
      await s.say('songjiang', 'For Brother Chao Gai. Sound the drums!');
      s.hide('sq'); s.despawn('sq');   // (gone at once: nobody left standing on his spot when the servant comes)
      s.music('war'); s.sfx('drum'); await s.wait(0.3); s.sfx('drum');
      await s.war('ch18_zengtou');
      await s.narrate('Hua Rong\'s arrow took Zeng Tu in the arm, and Lü Fang and Guo Sheng finished him with their halberds.');
      s.spawn('zm', 'servant', 26, 28, 'down');
      await s.walkTo('zm', 26, 33); s.faceEach('zm', 'player');
      await s.jump('zm');
      await s.say('servant', 'Great King — a letter from my master, Zeng Nong. He asks for terms. He will give back the horses, and pay for the war.');
      s.despawn('zm', { leave: true });
      await s.say('wuyong', 'Let us talk. Send hostages both ways. And their Yu Baosi, the Dangerous Road God, who took our horses — I want to speak with him.');
      s.beside('wuyong'); s.face('wuyong', 'up');
      // the five hostages go up the road into Zengtou
      var hos = [['h1', 'shiqian'], ['h2', 'likui'], ['h3', 'fanrui'], ['h4', 'xiangchong'], ['h5', 'ligun']];
      var hp = [[22, 34], [23, 34], [29, 34], [30, 34], [31, 34]]; hos.forEach(function (h, i) { s.spawn(h[0], h[1], hp[i][0], hp[i][1], i < 2 ? 'right' : 'left'); });
      await s.walkTo('h1', 26, 33);
      s.faceEach('h1', 'player');
      await s.say('shiqian', 'Don\'t worry, Brother. If they lock us in, I\'ll be out by the window before supper.');
      await s.emote('h2', 'anger');
      await s.say('likui:angry', 'Hostage! I\'d rather go in through the wall with my axes.');
      await s.say('songjiang', 'Behave, Iron Ox. When the bell rings, you\'ll know what to do.');
      hos.forEach(function (h, i) { s.despawn(h[0], { to: [26 + (i % 2), 20] }); });   // up the road, single file, to the gate
      await s.narrate('Shi Qian, Li Kui, Fan Rui, Xiang Chong and Li Gun went into Zengtou as hostages.');
      s.night(true);
      s.spawn('yb', 'yubaosi', 26, 28, 'down');
      await s.walkTo('yb', 26, 33); s.beside('wuyong'); s.face('wuyong', 'up');
      await s.say('yubaosi', 'Yu Baosi, the Dangerous Road God. You sent for me, Song Jiang? I\'m the man who took your horses.');
      await s.say('songjiang', 'Sit down, brother. I don\'t want to talk about horses. I want to talk about you — and about what a man of your strength is doing guarding the Zeng family\'s stables.');
      await s.fadeOut(0.8); await s.wait(0.4); await s.fadeIn(0.8);
      await s.say('yubaosi', '...You\'ve talked till the lamp\'s burned out, and I find I agree with every word. All right. Tell me what you need done in Zengtou.');
      s.despawn('yb', { leave: true });
      s.night(false);
      await s.join('yubaosi');
      // in the Zeng family's hall: Yu Baosi tells his tale
      await s.fadeOut(0.8);
      s.hide('player');
      await s.warp('zengtou_in', 8, 8, 'up', { noFade: true });
      s.spawn('zn', 'zengnong', 8, 3, 'down'); s.spawn('swg', 'shiwengong', 10, 5, 'left'); s.spawn('zk2', 'zengkui', 6, 5, 'right');
      s.spawn('yb2', 'yubaosi', 9, 8, 'up');
      await s.fadeIn(0.8);
      await s.walkTo('yb2', 8, 6); s.faceEach('yb2', 'zn');
      await s.say('yubaosi', 'Master, I sat with Song Jiang all night. He wants the Jade Lion back — and the moment he has it, he means to fall on Zengtou anyway. But his camp is carelessly kept. His men are drunk on their talk of peace.');
      await s.emote('zn', '...');
      await s.say('zengnong', 'Then the talks are a trap...');
      s.faceEach('swg', 'yb2');
      await s.say('shiwengong:angry', 'Then we spring it on him first. Tonight, while they sleep, we raid their camp — and this time my arrow finds Song Jiang, as it found Chao Gai.');
      await s.emote('zk2', 'anger');
      await s.say('zengkui', 'All four of us brothers will ride with you, Master Shi!');
      // the empty camp, by night
      await s.fadeOut(0.8);
      WM.data.clear(s, ['zn', 'swg', 'zk2', 'yb2']);
      await s.warp('zengtou', 26, 33, 'up', { noFade: true });
      s.camera(26, 34, 0.05);
      s.spawn('swn', 'shiwengong', 26, 24, 'down'); s.spawn('zkn', 'zengkui', 25, 23, 'down');
      var zr = WM.data.troop(s, 'zr', 'soldier', [[27, 23], [24, 22], [28, 22]], 'down');
      await s.fadeIn(0.8);
      s.walkTo('zkn', 25, 32); zr.forEach(function (k, i) { s.walkTo(k, 24 + i * 2, 33); }); await s.walkTo('swn', 26, 33);
      await s.emote('swn', '?');
      await s.say('shiwengong', 'Empty...! The tents are empty — not a man, not a horse —');
      await s.emote('zkn', '!');
      await s.say('zengkui:shock', 'It\'s a trap! Back to the town — back!');
      s.sfx('gong'); await s.shake(4, 0.4);
      await s.narrate('Inside Zengtou the hostages broke loose; Shi Qian climbed the temple tower and rang the bell, and fires sprang up in every street.');
      s.sfx('gong'); s.tint('fire');
      await s.say('shiwengong:angry', 'The town is burning behind us! Ride — ride for the gate!');
      zr.forEach(function (k) { s.despawn(k, { to: [26, 20] }); }); s.despawn('zkn', { to: [25, 20] }); s.despawn('swn', { to: [26, 20] });
      await s.fadeOut(0.8);
      s.tint(null); s.cameraReset(); s.show('player');
      s.night(true);
      s.party(['lujunyi', 'yanqing']); s.setLeader('lujunyi'); s.flag('protagonist', 'lujunyi');
      await s.battle('ch18_zeng', { bg: 'night' });
      await s.narrate('Xie Zhen forked Zeng Suo; Zhu Tong cut down Zeng Mi; Zeng Kui was trampled under the horses; Yang Zhi and Shi Jin shot Su Ding at the north gate.');
      // the old master alone in his burning hall
      await s.fadeOut(0.6);
      s.hide('player');
      await s.warp('zengtou_in', 8, 8, 'up', { noFade: true });
      s.tint('fire'); s.spawn('zn2', 'zengnong', 8, 4, 'down');
      await s.fadeIn(0.6);
      await s.emote('zn2', 'tears', 2);
      await s.say('zengnong:sad', 'Five sons... all gone, for a horse and a quarrel I need never have picked. ...I will not be led through the streets in a cage.');
      await s.fadeOut(1);
      await s.narrate('The old master, Zeng Nong, hanged himself in his hall.');
      WM.data.clear(s, ['zn2']); s.tint(null);
      // in the woods west of the town, Lu Junyi and Yan Qing waiting by the road
      await s.warp('zengtou', 8, 22, 'right', { noFade: true });
      s.show('player'); s.spawn('yq', 'yanqing', 8, 23, 'right');
      s.spawn('sw', 'shiwengong', 14, 27, 'up');
      await s.fadeIn(0.8);
      await s.say('yanqing', '(whispering) Master — hoofbeats. One rider, coming fast from the town.');
      await s.walkTo('sw', 11, 22, { run: true }); s.faceEach('player', 'sw');
      await s.emote('sw', '!');
      await s.say('shiwengong:shock', 'Out of my way! I ride the Jade Lion — no horse in the north can catch me!');
      await s.say('lujunyi', 'Shi Wengong. Your arrow killed Chao Gai, the Heavenly King of Liangshan. You will not ride any further tonight.');
      await s.duel('lu_shiwengong', { hero: 'lujunyi', canLose: true });
      await s.walkTo('yq', 10, 23, { run: true });
      await s.say('yanqing', 'Bound, Master — hand and foot. And the Jade Lion with him.');
      s.despawn('yq', { leave: true });
      s.despawn('sw', { leave: true });
      s.night(false);
      s.flag('ch18_shi');
      await s.warp('liangshan_in', 16, 12, 'up');
    } }
  ]);
  WM.defEvents('liangshan_in', [
    { id: 'ch18_offering', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch18_shi') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.music('sad');
      s.party(['songjiang', 'wuyong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');   // (Lu Junyi on stage, not at Song Jiang's side)
      s.place('player', 15, 4, 'down');   // Song Jiang on the dais
      s.camera(15, 7, 0.05);
      s.spawn('lu', 'lujunyi', 15, 11, 'up'); s.spawn('lk', 'likui', 19, 12, 'up');
      await s.narrate('Before Chao Gai\'s spirit tablet in the Hall of Loyalty, Shi Wengong was put to death, and his heart was offered to the spirit of the Heavenly King. All the chiefs wept.');
      s.emote('player', 'tears', 3); await s.emote('lu', 'tears', 2);
      await s.walkTo('lu', 15, 6); s.faceEach('lu', 'player');   // up the hall, to Song Jiang
      await s.say('songjiang', 'Brother Chao Gai said: whoever takes the man who shot me shall be lord of Liangshan. Brother Lu Junyi took him. Brother, take the seat.');
      await s.emote('lu', '!');
      await s.say('lujunyi', 'I could not. I am new to the mountain, and you are its heart.');
      await s.emote('lk', 'anger');
      await s.walkTo('lk', 17, 7, { run: true }); s.faceEach('lk', 'lu');
      await s.say('likui:angry', 'If anybody but Brother Song Jiang sits there, I\'ll —!');
      s.faceEach('player', 'lk');
      await s.say('songjiang', 'Iron Ox! Enough.');
      await s.emote('lk', 'sweat');
      s.face('player', 'down');
      await s.say('songjiang', '...Then let Heaven decide. East of Liangshan are two cities with grain, Dongping and Dongchang. Brother Lu and I will draw lots, and each attack one. Whoever takes his city first becomes lord.');
      s.despawn('lk', { leave: true });
      s.flag('ch18_lots');
      s.spawn('wyu', 'wuyong', 13, 6, 'right');
      await s.say('wuyong', 'Two slips in the urn. Brother Song Jiang first.');
      s.sfx('item'); await s.emote('player', '!');
      await s.say('songjiang', '...Dongping.');
      s.sfx('item'); await s.emote('lu', '!');
      await s.say('lujunyi', 'Dongchang. Then Heaven has spoken. Good fortune, brother.');
      s.despawn('lu', { leave: true }); s.despawn('wyu', { leave: true }); s.cameraReset();
      s.party(['songjiang', 'shijin', 'wuyong', 'xuning', 'husanniang', 'gudasao']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
      WM.unlock('dongping', 'dongchang');
      await s.warp('dongping', 2, 17, 'right');
    } }
  ]);

  // ---------------- Dongping ----------------
  WM.defEvents('dongping', [
    { id: 'ch18_shijin', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch18_lots'); }, run: async function (s) {
      s.spawn('sj2', 'shijin', 4, 17, 'left');
      await s.say('shijin', 'Brother, I used to know a singing-girl in Dongping, Li Ruilan. Let me go in and stay at her house. On the night you attack, I\'ll set a fire inside the walls as a signal.');
      await s.say('wuyong', '...Be careful. Those houses love silver more than they love any man.');
      s.despawn('sj2');
      await s.fadeOut(0.8);
      await s.warp('dongping_in', 35, 8, 'up', { noFade: true });
      s.hide('player');
      s.spawn('sj3', 'shijin', 34, 5, 'right'); s.spawn('rl', 'liruilan', 36, 5, 'left'); s.spawn('rm', 'oldwoman', 38, 6, 'left');
      await s.fadeIn(0.8);
      await s.say('liruilan:smile', 'Master Shi! It\'s been so long. Stay as long as you like — mother, wine for Master Shi!');
      await s.say('shijin', 'Ruilan... I\'m with Liangshan now. On the night we attack, I\'ll set a fire inside the walls. You\'ll keep it quiet, won\'t you?');
      await s.emote('rm', '!');
      await s.say('oldwoman', '(to herself) Liangshan... There\'s a reward for Liangshan men. I\'ll just step out to the market...');
      s.despawn('rm', { leave: true });
      await s.fadeOut(0.8); s.night(true); await s.fadeIn(0.8);
      s.lie('sj3');
      s.spawn('k1', 'constable', 35, 9, 'up'); s.spawn('k2', 'constable', 33, 8, 'up');
      s.walkTo('k1', 35, 6, { run: true }); await s.walkTo('k2', 33, 6, { run: true });
      s.sfx('hit'); await s.shake(3, 0.3);
      await s.say('constable', 'Shi Jin of Liangshan! Up — and into the cangue!');
      s.lie('sj3', false); await s.jump('sj3');
      await s.say('shijin:angry', 'Ruilan! You —!');
      await s.say('liruilan', '...It was mother. I\'m sorry. It was mother.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['sj3', 'rl', 'k1', 'k2']);
      s.place('player', 22, 8, 'up');
      s.spawn('sj3', 'shijin', 18, 4, 'down'); s.spawn('gd', 'gudasao', 22, 9, 'up');
      s.night(false);
      await s.fadeIn(0.8);
      await s.walkTo('gd', 18, 6);
      await s.say('gudasao', '(as a beggar woman) A bowl of rice for the poor prisoner, sir... (whispering) Shi Jin. The last night of the month. Be ready.');
      await s.say('shijin', '(whispering) ...The last night of the month.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ['sj3', 'gd']);
      s.show('player');
      await s.warp('dongping', 2, 17, 'right', { noFade: true });
      await s.fadeIn(0.8);
      s.flag('away:shijin');
      await s.narrate('Song Jiang brought the army up to the walls of Dongping. The gate opened, and out rode the city\'s commander with a spear in each hand and a little banner on his back: "A Hero of Hedong; the Double Spear General."');
      s.spawn('dp0', 'dongping', 24, 17, 'left');   // out of the city gate, east of the camp
      await s.walkTo('dp0', 10, 17);
      await s.say('dongping', 'Song Jiang! You marsh-rats have the gall to come to my city? Which of you will meet my two spears?');
      await s.say('xuning', 'Brother, let me. I want to see these two spears for myself.');
      s.despawn('dp0', { to: [24, 17] });   // back to his lines at the gate, to meet Xu Ning in the field
      await s.duel('xuning_dongping', { hero: 'xuning', canLose: true });
      s.spawn('xn', 'xuning', 14, 17, 'left'); s.spawn('dp', 'dongping', 20, 17, 'left');
      await s.say('xuning', '(wheeling his horse) Too strong for me — fall back!');
      s.walkTo('xn', 6, 16, { run: true }); await s.walkTo('dp', 12, 17, { run: true });
      await s.say('dongping:angry', 'Running? Into the village? Stand and fight!');
      await s.walkTo('dp', 9, 17, { run: true });
      s.sfx('hit'); await s.shake(4, 0.3); await s.jump('dp', 6);
      s.spawn('wy', 'wangying', 8, 15, 'down'); s.spawn('hs', 'husanniang', 10, 15, 'down'); s.spawn('zq2', 'zhangqing2', 8, 18, 'up'); s.spawn('se', 'sunerniang', 10, 18, 'up');
      await s.say('husanniang', 'The ropes have him — horse and all! Tie him!');
      await s.say('dongping:shock', 'Ropes — across the lane —!');
      s.walkTo('wy', 9, 16, { run: true }); s.walkTo('hs', 10, 17, { run: true }); s.walkTo('se', 9, 18, { run: true }); await s.walkTo('zq2', 8, 18, { run: true });
      s.sfx('hit'); await s.shake(2, 0.2); await s.emote('dp', 'anger');
      await s.say('wangying', 'Tied fast! Brother Song — the Double Spear General, trussed and waiting for you!');
      s.walkTo('xn', 7, 16);
      await s.walkTo('player', 7, 17); s.face('player', 'right'); s.face('dp', 'left');
      await s.say('songjiang', 'Untie him! Give the General back his armour and his horse. General, we are men driven to the marsh by evil officials. We wait for the emperor\'s pardon. Will you join us?');
      s.walkTo('wy', 9, 15); s.walkTo('hs', 11, 17); s.walkTo('se', 9, 19); await s.walkTo('zq2', 8, 19);   // the ropes come off
      s.face('wy', 'down'); s.face('hs', 'left'); s.face('se', 'up'); s.face('zq2', 'right');
      await s.say('dongping', '...I have been a fool, fighting for a prefect who would not even give me his daughter. I will open Dongping for you tonight.');
      await s.jump('dp');
      s.despawn('dp', { to: [24, 17] });
      ['xn', 'wy', 'hs', 'zq2', 'se'].forEach(function (k) { s.despawn(k, { leave: true }); });
      await s.narrate('Dong Ping called up to the gate, and it opened. He went straight to Prefect Cheng\'s hall, killed him and his household, and took the prefect\'s daughter for himself. Shi Jin was freed, and Li Ruilan\'s house was paid back for its treachery. Song Jiang emptied the granary for Liangshan and posted notices to calm the people.');
      s.unflag('away:shijin');
      await s.join('dongping');
      s.flag('ch18_dongping');
      await s.narrate('Song Jiang had taken his city first. By the lots, the seat of Liangshan stayed his — though he said nothing of it, and only asked after Lu Junyi.');
      s.spawn('bs', 'baisheng', 0, 17, 'right');
      await s.walkTo('bs', 4, 17, { run: true }); s.faceEach('player', 'bs');
      await s.say('baisheng', 'Brother! Brother Lu Junyi has been beaten twice at Dongchang! Their general is Zhang Qing, the Featherless Arrow — he throws stones, and he never misses!');
      s.despawn('bs', { leave: true });
      s.party(['songjiang', 'lujunyi', 'dongping', 'guansheng', 'luzhishen', 'wusong']); s.setLeader('songjiang');
      s.level('luzhishen', 34); s.level('wusong', 34);
      await s.warp('dongchang', 2, 12, 'right');
    } }
  ]);
  WM.defEvents('dongchang', [
    { id: 'ch18_stones', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch18_dongping'); }, run: async function (s) {
      // Song Jiang's generals drawn up behind him on the road; Zhang Qing alone before Dongchang
      s.place('player', 5, 12, 'right'); s.camera(10, 12, 0.05);
      var ch = [['xn', 'xuning'], ['ht', 'hantao'], ['pq', 'pengqi'], ['xz', 'xuanzan'], ['lt', 'liutang'], ['lh', 'leiheng'], ['lzs', 'luzhishen'], ['gsh', 'guansheng'], ['dp2', 'dongping']];
      var at = [[3, 11], [3, 13], [2, 11], [2, 13], [1, 11], [1, 13], [3, 14], [2, 10], [2, 14]];
      ch.forEach(function (c, i) { s.spawn(c[0], c[1], at[i][0], at[i][1], 'right'); });
      s.spawn('zq', 'zhangqing', 16, 12, 'left');
      await s.walkTo('zq', 15, 12);
      await s.say('zhangqing', '(with a bag of round stones at his saddle) Zhang Qing of Dongchang. Send me your best, Song Jiang — one at a time, or all together.');
      // one by one they ride out, and one by one a stone sends them back
      var cries = { xn: 'Between the eyes —!', lzs: 'My head! Like being hit by a temple bell!' };
      for (var ci = 0; ci < 7; ci++) {
        var k = ch[ci][0];
        await s.walkTo(k, 11, 12, { run: true }); s.face(k, 'right');
        await s.throwAt('zq', k);
        s.sfx('hit'); await s.jump(k, 6); await s.emote(k, 'sweat', 0.6);
        if (cries[k]) await s.say(ch[ci][1] + ':shock', cries[k]);
        await s.walkTo(k, at[ci][0], at[ci][1], { run: true }); s.face(k, 'right');
      }
      // two at once: Guan Sheng and Dong Ping
      s.walkTo('gsh', 11, 11, { run: true }); await s.walkTo('dp2', 11, 13, { run: true });
      s.throwAt('zq', 'gsh'); await s.wait(0.12);
      s.sfx('block'); await s.shake(2, 0.2);
      await s.throwAt('zq', 'dp2'); s.sfx('hit'); await s.jump('dp2');
      await s.say('guansheng:shock', 'He struck my blade aside — with a pebble!');
      await s.say('dongping:angry', 'My helmet...!');
      s.walkTo('gsh', 2, 10, { run: true }); await s.walkTo('dp2', 2, 14, { run: true });
      await s.emote('player', 'sweat');
      await s.say('songjiang', 'Fifteen generals, and not one has crossed swords with him... Brothers, together — all of you!');
      s.despawn('zq', { leave: true });
      await s.battle('ch18_stones', { bg: 'field', canLose: true, rounds: 5 });
      // the generals gather round Song Jiang, bruised; he swears an oath
      await s.fadeOut(0.5);
      ch.forEach(function (c, i) { s.place(c[0], [4, 6, 3, 7, 4, 6, 3, 7, 5][i], [11, 11, 12, 12, 13, 13, 11, 13, 14][i], 'up'); });
      s.place('player', 5, 12, 'down');
      await s.fadeIn(0.5);
      s.emote('xn', 'sweat'); s.emote('lzs', 'anger'); await s.emote('dp2', 'sweat');
      await s.say('songjiang:angry', 'Fifteen of my brothers sent back with bloody faces by one man\'s pebbles. I swear it: if I do not take this man, I will not take the army home!');
      ch.forEach(function (c) { s.emote(c[0], '!', 0.8); });
      await s.say('guansheng', 'Then tomorrow we ride against him together, Brother.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ch.map(function (c) { return c[0]; }));
      // next day: Zhang Qing's two lieutenants ride out with him
      s.place('player', 4, 12, 'right');
      var ours2 = [['yq3', 'yanqing', 6, 11], ['lf3', 'lufang', 6, 13], ['gs3', 'guosheng', 7, 13], ['lc3', 'linchong', 7, 11], ['hr3', 'huarong', 5, 11], ['lt3', 'liutang', 5, 13]];
      ours2.forEach(function (o) { s.spawn(o[0], o[1], o[2], o[3], 'right'); });
      s.spawn('zq3', 'zhangqing', 17, 12, 'left'); s.spawn('dd3', 'dingdesun', 16, 13, 'left'); s.spawn('gw3', 'gongwang', 16, 11, 'left');
      await s.fadeIn(0.8);
      await s.narrate('The next day Zhang Qing rode out again, and with him his two lieutenants: Gong Wang, the Flowery-Necked Tiger, who threw javelins, and Ding Desun, the Arrow-Struck Tiger, who threw steel forks.');
      s.walkTo('dd3', 11, 13, { run: true }); await s.walkTo('gw3', 11, 11, { run: true });
      // Yan Qing's crossbow: Ding Desun's horse goes down
      await s.throwAt('yq3', 'dd3', 0.25); s.sfx('hit'); await s.jump('dd3', 4); s.lie('dd3');
      await s.say('yanqing', 'His horse is down! Brothers — take him!');
      s.walkTo('lf3', 10, 13, { run: true }); await s.walkTo('gs3', 12, 13, { run: true });
      s.sfx('hit'); await s.shake(2, 0.2);
      await s.say('dingdesun:shock', 'Let go — let go of me, you halberd-swinging —!');
      // Lin Chong and Hua Rong close on Gong Wang from both sides
      s.walkTo('lc3', 10, 11, { run: true }); await s.walkTo('hr3', 12, 10, { run: true });
      s.faceEach('lc3', 'gw3');
      await s.emote('gw3', '!');
      await s.say('linchong', 'Throw your javelins, Gong Wang — you have only so many hands.');
      s.sfx('hit'); await s.jump('gw3'); await s.emote('gw3', 'sweat');
      // but Liu Tang runs too far ahead — and Zhang Qing takes him
      await s.walkTo('lt3', 14, 12, { run: true });
      await s.say('liutang:angry', 'Zhang Qing! Throw your stones at me, then!');
      await s.throwAt('zq3', 'lt3', 0.25); s.sfx('hit'); await s.jump('lt3', 6); await s.emote('lt3', 'sweat');
      await s.walkTo('zq3', 15, 12, { run: true }); s.faceEach('zq3', 'lt3');
      await s.say('zhangqing', 'One for my cage, at least. Back to the city!');
      s.despawn('lt3', { to: [19, 12] }); s.despawn('zq3', { to: [19, 12] });
      await s.emote('player', '!');
      await s.say('songjiang:angry', 'Liu Tang!');
      await s.say('linchong', 'We have Ding Desun and Gong Wang, Brother. He has Liu Tang. And Zhang Qing has gone back behind his walls.');
      await s.fadeOut(0.8);
      WM.data.clear(s, ours2.map(function (o) { return o[0]; }).filter(function (k) { return k !== 'lt3'; }).concat(['dd3', 'gw3'])); s.cameraReset();
      await s.fadeIn(0.5);
      await s.war('ch18_dongchang');
      // after the battle: the captives brought up the road, the generals behind Song Jiang
      s.place('player', 9, 12, 'right');
      s.spawn('lz', 'luzhishen', 7, 11, 'right'); s.spawn('lc4', 'linchong', 7, 13, 'right');
      s.spawn('zq', 'zhangqing', 14, 12, 'left'); s.spawn('dd4', 'dingdesun', 15, 11, 'left'); s.spawn('gw4', 'gongwang', 15, 13, 'left');
      await s.say(null, '(They bring Zhang Qing up out of the river, dripping, and his two lieutenants with him.)');
      await s.emote('lz', 'anger');
      await s.say('luzhishen:angry', 'YOU! My head still rings from your stone! Let me at him!');
      s.walkTo('lz', 12, 11, { run: true });
      await s.walkTo('player', 11, 12, { run: true });
      s.faceEach('player', 'lz');
      await s.say('songjiang', 'Brother — stop!');
      await s.emote('lz', 'sweat');
      s.walkTo('lz', 7, 11); s.face('player', 'right');
      await s.say('songjiang', 'Brothers, in battle every man serves his master. Whoever bears a grudge for what was done today, Heaven will strike him. General Zhang, will you stay with us?');
      s.faceEach('player', 'zq');
      await s.emote('zq', '...', 1.2);
      await s.say('zhangqing', '...I will. And let me bring you one more: there is a horse-doctor in Dongchang, Huangfu Duan, the Purple-Bearded Earl. There is no sickness of a horse he cannot cure.');
      s.faceEach('player', 'gw4');
      await s.say('gongwang', 'Where General Zhang goes, Gong Wang\'s javelins go. I have thrown them at Liangshan long enough.');
      s.faceEach('player', 'dd4');
      await s.say('dingdesun', 'And Ding Desun\'s forks. ...Though I\'d thank your Yan Qing to leave my next horse alone.');
      await s.say('songjiang:smile', 'Then welcome, all three of you. Brother Lin Chong, have them untied.');
      await s.walkTo('lc4', 13, 12); s.sfx('item');
      ['dd4', 'gw4', 'lz', 'lc4'].forEach(function (k) { s.despawn(k, { leave: true }); });
      // Zhang Qing fetches the horse-doctor from the city
      s.despawn('zq', { to: [19, 12] });
      await s.fadeOut(0.6); await s.wait(0.3);
      s.spawn('zq', 'zhangqing', 13, 12, 'left'); s.spawn('hf', 'huangfuduan', 14, 12, 'left');
      await s.fadeIn(0.6);
      await s.walkTo('hf', 12, 12); s.faceEach('player', 'hf');
      await s.say('zhangqing', 'Brother, here he is: Huangfu Duan, the Purple-Bearded Earl.');
      await s.say('huangfuduan', '(stroking a purple beard) General Song. Zhang Qing tells me Liangshan has a thousand horses and no one who truly knows them. A horse with colic, a horse with a split hoof, a horse that won\'t eat — I have cured them all.');
      await s.say('songjiang:smile', 'Then the stables of Liangshan are yours, Earl. Our horses will thank you before we do.');
      await s.emote('hf', 'note');
      s.despawn('zq', { leave: true }); s.despawn('hf', { leave: true });
      await s.joinMany(['zhangqing', 'gongwang', 'dingdesun', 'huangfuduan']);
      await s.narrate('So Dongchang fell, and Liu Tang was brought out of its prison unharmed. Its prefect, who was an honest man, was spared, and the grain was shared out among the people. When the army had returned to the mountain, Song Jiang counted the chiefs in the Hall of Loyalty. There were one hundred and eight.');
      s.flag('ch18_done');
      await s.endChapter();
      if (WM.data.chapters[19].begin) await WM.data.chapters[19].begin(s);
    } }
  ]);
})();
