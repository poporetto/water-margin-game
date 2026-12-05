// Chapter 5 — "The Birthday Gifts" (novel chapters 14–20).
// Liu Tang and Lei Heng; Wu Yong wins the Ruan brothers; Gongsun Sheng and the seven stars; Yellow Earth Ridge;
// Yang Zhi, Lu Zhishen and Cao Zheng take Mount Erlong; Song Jiang's warning; the battle in the reeds of Shijie;
// Lin Chong kills Wang Lun; Liangshan becomes the stronghold of the heroes; Huang An's attack is broken.
'use strict';
(function () {
  var S = WM.S;
  WM.npc('hetao', 'He Tao', { skin: '#e0a880', hairStyle: 'futou', beard: 'short', body: '#2a3a5a', trim: '#c8b890', face: 'long', eyes: 'narrow' }, { face: true });
  WM.npc('laoduguan', 'Old Steward', { skin: '#e0a880', hair: '#c0c0b8', hairStyle: 'scarf', band: '#2a2a2a', beard: 'long', beardColor: '#d0d0c8', body: '#5a4a3a', trim: '#c8b890', eyes: 'narrow' }, { face: true });
  WM.npc('denglong', 'Deng Long', { skin: '#d8a070', hairStyle: 'bald', beard: 'full', body: '#3a2a2a', trim: '#8a3a2a', build: 'big', weapon: 'staff', face: 'square', eyes: 'fierce', fierce: true }, { face: true });
  WM.npc('huangan', 'Huang An', { skin: '#e0a880', hairStyle: 'helmet', helmColor: '#5a5a6a', tassel: '#c8302a', beard: 'short', body: '#3a3a5a', trim: '#d8b36a', face: 'square' }, { face: true });
  WM.npc('chaoservant', 'Chao Gai\'s Servant', { skin: '#d8a070', hairStyle: 'topknot', body: '#5a5a3a', trim: '#e8e0d0' }, { face: true });

  WM.npc('erlongguard', 'Gate Guard', { skin: '#d8a070', hairStyle: 'bald', beard: 'stubble', body: '#6a4a3a', trim: '#4a3a2a', weapon: 'staff' }, { face: true });

  WM.enemy('escort_soldier', 'Escort Soldier', 10, WM.hum(WM.enemyLooks.soldier), { exp: 90, range: 'M' });
  WM.enemy('denglong_boss', 'Deng Long', 14, WM.hum(WM.data.npcs.denglong.look), { hp: 3.4, atk: 1.1, exp: 320, gold: 200, boss: true, fx: 'blunt', drops: [['medicine', 2]], skills: [{ name: 'Gold-Eyed Tiger\'s Staff', chance: 0.25, type: 'phys', power: 1.6 }] });
  WM.enemy('erlong_monk', 'Erlong Bandit-Monk', 12, WM.hum(WM.enemyLooks.monkThug), { exp: 95, fx: 'blunt', drops: [['bun', 0.3]] });
  WM.data.troops.ch5_erlong = { enemies: ['erlong_monk', 'denglong_boss', 'erlong_monk'], bg: 'temple', boss: true };
  WM.data.troops.ch5_erlonggate = { enemies: ['erlong_monk', 'erlong_monk', 'roadarcher'], bg: 'mountain' };

  WM.data.duels.liutang_leiheng = {
    hero: 'liutang', foe: 'leiheng', bg: 'plains', heroHp: 360, heroAtk: 40, foeHp: 360, foeAtk: 40, drawAfter: 3,
    intro: [['foe:angry', 'You ungrateful dog! I spared you, and you chase me down the road?'], ['hero:angry', 'You squeezed ten taels out of my uncle! Give them back!']],
    lines: {
      attack: ['Hyah!', 'Take that, red-haired devil!', 'Here!'],
      wild: ['I\'ll leap the stream and land on your head!', 'All my strength!', 'Die!'],
      defend: ['Come on, then...', 'Hm, he\'s strong.', 'I\'m watching you.']
    },
    draw: [['wuyong', 'Stop! Stop, both of you! What is all this about?']]
  };

  // ---------------- wars ----------------
  WM.data.wars.ch5_shijie = {
    name: 'The Reeds of Shijie Village', goal: 'commander', turns: 10, music: 'war',
    map: [
      '....~~rr~~~~~~',
      '....~~~~~r~~~~',
      '.TT.~r~~~~~r~~',
      '....~~~~rr~~~~',
      '..m.~~r~~~~~r~',
      '....~~~~~~~~~~',
      '..T.~~rr~~~~~~'
    ],
    player: [
      { leader: 'chaogai', support: ['wuyong'], type: 'inf', x: 1, y: 3, commander: true },
      { leader: 'gongsunsheng', type: 'mage', x: 0, y: 2 },
      { leader: 'liutang', type: 'inf', x: 1, y: 5 },
      { leader: 'ruanxiaoer', type: 'naval', x: 4, y: 1 },
      { leader: 'ruanxiaowu', type: 'naval', x: 5, y: 3 },
      { leader: 'ruanxiaoqi', type: 'naval', x: 4, y: 5 }
    ],
    enemy: [
      { name: 'He Tao', portrait: 'hetao', type: 'naval', atk: 64, def: 56, x: 12, y: 3, commander: true },
      { name: 'Official Boats', type: 'naval', atk: 52, def: 44, x: 11, y: 1 },
      { name: 'Official Boats', type: 'naval', atk: 52, def: 44, x: 11, y: 5 },
      { name: 'Constables', type: 'naval', atk: 46, def: 40, x: 13, y: 4 },
      { name: 'Archer Boats', type: 'arch', atk: 48, def: 36, x: 13, y: 2 }
    ],
    intro: [
      ['wuyong', 'He Tao has brought five hundred men in boats into the marsh. He doesn\'t know these waters. The Ruan brothers do.'],
      ['ruanxiaoqi:smile', 'Let them come into the reeds. We\'ll take them one boat at a time.'],
      // the first great battle: the schoolmaster gives his lesson on how armies fight (the rules of war)
      ['wuyong:smile', 'Patience, Brother Seven. Ten years I taught village boys their characters; I can spare a moment for grown men with oars. Attend.'],
      ['ruanxiaoqi', 'A lesson? Now? They\'re rowing at us!'],
      ['wuyong', 'Master Sun says: know the enemy and know yourself. So — horse and foot run down the bowman. The bowman shoots the conjuror before his chant is done. And the conjuror\'s fire puts horses to flight. Send each man against the foe he was made to beat.'],
      ['wuyong', 'Now look at any company on the water. It faces the way it last moved, or the way it last struck — the little arrow on its square tells you. Strike a man in the face, and he strikes you back.'],
      ['wuyong:smile', 'Strike him in the side, and your blow lands a quarter harder, and his answer comes weak. Come at him from behind, and it lands half as hard again — he cannot answer at all, and his ranks are shaken. Hardly a new idea. Every schoolboy who ever threw a stone knows it.'],
      ['ruanxiaowu', 'So we row round the back of them.'],
      ['wuyong:smile', 'Just so. You see? Not hopeless after all. Arrows and sorcery strike from afar, and no one answers those. But He Tao\'s men can read an arrow as well as you can — guard your own backs, and never let them come up behind Brother Chao Gai.'],
      ['chaogai:smile', 'You heard the professor. Into the reeds!'],
      [null, 'Victory: capture He Tao. Naval units (the Ruan brothers) can move through water. (The lesson can be read again from the menu: Rules of War.)']
    ],
    events: [{ turn: 3, run: async function (s, api) {
      await s.say('gongsunsheng', 'The wind is turning. Light the fire boats!');
      s.sfx('wind'); s.sfx('fire');
      await s.say(null, 'Gongsun Sheng raised a great wind from the south-east, and the fire boats drove into the official fleet. The enemy are thrown into confusion!');
      api.weaken('enemy', 0.75); api.confuse('enemy');
      await s.say('wuyong:smile', 'See how they spin about in the smoke? A fleet in confusion can neither row nor fight this turn. Now, brothers — round behind them, as I taught you.');
    } }],
    win: [['ruanxiaoqi', 'Got him! He Tao himself, dragged out of the water like a wet dog!']],
    lose: [['wuyong:sad', 'We must fall back...']]
  };
  WM.data.wars.ch5_huangan = {
    name: 'Huang An Attacks Liangshan', goal: 'commander', turns: 10, music: 'war',
    map: [
      '..TT~~~~~~~~~~',
      '....~~rr~~~~~~',
      '.m..B~~~~~r~~~',
      '....BB~~~~~~~~',
      '..T.~~r~~~rr~~',
      '....~~~~~~~~~~',
      '.m..~~~~rr~~~~'
    ],
    player: [
      { leader: 'chaogai', support: ['wuyong'], type: 'inf', x: 1, y: 3, commander: true },
      { leader: 'linchong', support: ['duqian'], type: 'cav', x: 2, y: 2 },
      { leader: 'liutang', support: ['songwan'], type: 'inf', x: 2, y: 4 },
      { leader: 'gongsunsheng', type: 'mage', x: 0, y: 4 },
      { leader: 'ruanxiaoer', type: 'naval', x: 5, y: 1 },
      { leader: 'ruanxiaowu', type: 'naval', x: 6, y: 3 },
      { leader: 'ruanxiaoqi', type: 'naval', x: 5, y: 5 }
    ],
    enemy: [
      { name: 'Huang An', portrait: 'huangan', type: 'naval', atk: 72, def: 64, x: 12, y: 3, commander: true },
      { name: 'Jizhou Boats', type: 'naval', atk: 60, def: 50, x: 11, y: 1 },
      { name: 'Jizhou Boats', type: 'naval', atk: 60, def: 50, x: 11, y: 5 },
      { name: 'Jizhou Archers', type: 'arch', atk: 56, def: 42, x: 13, y: 2 },
      { name: 'Jizhou Archers', type: 'arch', atk: 56, def: 42, x: 13, y: 4 },
      { name: 'Jizhou Boats', type: 'naval', atk: 60, def: 50, x: 10, y: 3 }
    ],
    intro: [['chaogai', 'The Jizhou prefect has sent Huang An with a thousand men in boats to take Liangshan.'], ['wuyong', 'Let them come into the narrows below the jetty. Brother Lin will hold the shore, and the Ruans will close behind them.'], [null, 'Victory: capture Huang An.']],
    win: [['liutang', 'Huang An is ours! The rest are swimming for their lives!']],
    lose: [['chaogai:sad', 'Back to the passes!']]
  };

  // ---------------- chapter start ----------------
  WM.data.chapters[5].begin = async function (s) {
    await s.chapter(5);
    s.party(['chaogai']); s.level('chaogai', 14); s.setLeader('chaogai');
    WM.state.chars.chaogai.equip.body = 'leather'; WM.state.chars.chaogai.equip.head = 'cap';
    s.flag('protagonist', 'chaogai');
    WM.unlock('dongxi', 'yuncheng');
    await s.narrate('In Yuncheng county of Jizhou prefecture, the new magistrate Shi Wenbin had two constables: Zhu Tong, the Lord of the Beautiful Beard, who led the mounted constables, and Lei Heng, the Winged Tiger, who led the foot. To be sure the patrols were really made, the magistrate ordered Lei Heng to bring him red leaves from the tree on the hill above East Creek village, where no one else could have picked them.');
    await s.narrate('Late one night, Lei Heng and his men passed the old Lingguan temple near East Creek village, and found the door open. On the altar table lay a big man, naked, fast asleep. Thinking him a thief, they tied him up, and since it was nearly dawn, Lei Heng decided to take him to the house of the headman of East Creek, Chao Gai, for breakfast.');
    await s.warp('dongxi', 15, 12, 'down', { noFade: true });
    await s.fadeIn(0.8);
  };
  WM.data.chapters[5].debugStart = async function (s) {
    S.newGame(); ['pro_done', 'ch1_done', 'ch2_done', 'ch3_done', 'ch4_done'].forEach(function (f) { s.flag(f); });
    WM.unlock('longhu', 'shivillage', 'shaohua', 'weizhou', 'yanmen', 'wutai', 'peach', 'waguan', 'kaifeng', 'boarforest', 'chaimanor', 'cangzhou', 'zhugui', 'daming');
    WM.state.flags.lsWangLun = true;
    s.level('linchong', 14); s.level('luzhishen', 14); s.level('yangzhi', 14);
    await WM.data.chapters[5].begin(s);
  };

  // ---------------- East Creek: Liu Tang and Lei Heng ----------------
  WM.defEvents('dongxi', [
    { id: 'ch5_liutang', trigger: 'auto', once: true, x: 0, y: 0, cond: function () { return WM.state.chapter === 5; }, run: async function (s) {
      s.spawn('liutang', 'liutang', 13, 14, 'right');
      s.spawn('serv', 'chaoservant', 17, 12, 'left');
      await s.say('chaoservant', 'Master, Constable Lei is at breakfast in the hall. He caught a thief in the temple and hung him in the gatehouse. That\'s him there.');
      await s.say('chaogai', '(A big man with a red birthmark on his face and red hair... no ordinary thief.)');
      s.despawn('serv');
      await s.move('player', 'L1');
      s.faceEach('player', 'liutang');
      await s.say('chaogai', 'Fellow, where are you from? Why did you come to our village?');
      await s.say('liutang', 'I\'m from far away. I came to find someone — a great hero, Chao Gai, the headman here. I have a fortune to bring him.');
      await s.say('chaogai', 'I am Chao Gai.');
      await s.say('liutang:shock', '...You?');
      await s.say('chaogai', 'Quiet. When I come back with the constable, call me "uncle." I will say you are my sister\'s son, Wang Xiaosan, who left home as a boy.');
      s.place('player', 15, 12, 'down');
      s.spawn('lei', 'leiheng', 15, 10, 'down');
      await s.move('lei', 'D1');
      await s.say('leiheng', 'Many thanks for breakfast, Headman. Now I\'ll take my thief to the county.');
      await s.say('liutang', 'Uncle! Uncle, save me!');
      await s.say('chaogai:shock', '...Wang Xiaosan? Is it you, nephew? Why are you here, you good-for-nothing? You left home ten years ago, and now you turn up as a thief in a temple?');
      await s.say('leiheng:shock', 'This is your nephew, Headman? ...Then I am sorry. I didn\'t know. Untie him!');
      // Liu Tang is untied; Chao Gai presses silver on the constable, who goes off down the path to the county road
      s.emote('liutang', '...', 1);
      s.faceEach('player', 'lei');
      await s.say('chaogai', 'Constable, take this for your trouble — ten taels. And forgive the boy.');
      s.sfx('item'); await s.emote('lei', '!', 0.8);
      await s.say('leiheng:smile', 'Headman, you are too generous. I\'ll be on my way, then.');
      await s.walkTo('lei', 16, 20);
      s.face('lei', 'down');
      // the moment he is free, Liu Tang snatches up a halberd and runs after him
      s.face('liutang', 'down'); await s.emote('liutang', 'anger', 1);
      await s.say('liutang:angry', 'Ten taels of the Headman\'s silver, and he calls me a thief! I\'ll have it back off him!');
      s.camera(16, 18, 0.8);   // the view follows them down to the road
      await s.walkTo('liutang', 16, 18, { run: true });
      s.face('lei', 'up'); await s.emote('lei', '!', 0.8);
      await s.duel('liutang_leiheng', { hero: 'liutang', canLose: true });
      // fifty bouts and no winner, until the schoolmaster comes out of his schoolhouse by the bridge and parts them
      await s.narrate('The two fought fifty bouts on the road, and neither could win.');
      s.spawn('wuyong', 'wuyong', 29, 28, 'up');
      await s.emote('wuyong', '!', 0.8);
      await s.walkTo('wuyong', 17, 19, { run: true });
      s.face('wuyong', 'left');
      await s.say('wuyong', 'Stop, both of you! Put up your weapons. What is all this shouting on my doorstep?');
      await s.narrate('He held them apart with a pair of copper chains. This was the village schoolmaster, Wu Yong, the Resourceful Star — a friend of Chao Gai from childhood.');
      // Chao Gai comes running down from the manor
      await s.walkTo('player', 15, 19, { run: true });
      s.faceEach('player', 'liutang');
      await s.say('chaogai:angry', 'Nephew! Have you no manners? Put that halberd down this instant!');
      s.faceEach('player', 'lei');
      await s.say('chaogai', 'Constable, forgive him. He is young and a fool.');
      await s.say('leiheng:angry', 'For your sake, Headman, I\'ll let it go. But keep that whelp on a leash!');
      await s.walkTo('lei', 17, 28);   // off down the road to the county, cursing
      s.hide('lei'); s.despawn('lei');
      s.cameraReset();
      s.despawn('liutang', { leave: true }); s.despawn('wuyong', { leave: true });
      s.flag('ch5_wuyong');
      await s.warp('dongxi_in', 10, 8, 'up', { noFade: true });
      s.spawn('liutang', 'liutang', 8, 5, 'right'); s.spawn('wuyong', 'wuyong', 12, 5, 'left');
      await s.say('liutang', 'Brother Chao, I came to tell you something. Liang Zhongshu, the governor of Daming, is sending a hundred thousand strings\' worth of gold and pearls to his father-in-law Cai Jing for his birthday. It will pass along this road. That money was squeezed from the people. Taking it is no sin.');
      await s.say('chaogai', 'Last night I dreamed that the seven stars of the Dipper fell on my roof, and a little white star flew off by itself. I wonder...');
      await s.say('wuyong', 'This can\'t be done with three men, nor with three thousand. It needs seven or eight good men — no more. I know three: the Ruan brothers of Shijie village, fishermen, fearless, as loyal as they come. Let me go and win them over.');
      await s.say('chaogai', 'Go, then, Professor.');
      s.despawn('liutang', { leave: true }); s.despawn('wuyong', { leave: true });
      s.party(['wuyong']); s.level('wuyong', 13); s.setLeader('wuyong');
      WM.state.chars.wuyong.equip.body = 'robe';
      WM.unlock('shijie');
      s.flag('ch5_toshijie');
      await s.narrate('That same night Wu Yong set out, and walked through the dark, and by morning he had reached Shijie village, on the edge of the great marsh, east of East Creek.');
    } }
  ]);

  // ---------------- Shijie: the Ruan brothers ----------------
  // Ruan Xiaowu stakes his life on the dice; Wu Yong stakes every tael he carries. A push is thrown again. If Wu Yong
  // loses, Xiaowu keeps the silver and sends him away to find more (battles on the road), and he can come back to the
  // tavern and try again: the brothers only join once he wins.
  var RUAN_MIN = 100;   // (Xiaowu will not lift the bowl for less)
  async function ruanDice(s, first) {
    var C = WM.data.ceelo, purse = WM.state.gold, stakeTxt = 'Ruan Xiaowu: his life   ·   Wu Yong: ' + purse + ' taels';
    var closeTable = C.open({ left: 'Ruan Xiaowu', right: 'Wu Yong', stake: function () { return stakeTxt; } });
    try {
      if (first) {
        await s.say('ruanxiaowu', 'Cee-lo. Beat me, and my life is yours. Whatever you\'re scheming, I\'ll stake my life on it, and gamble it away for you if that\'s what it takes.');
        await s.say('ruanxiaowu:smile', 'But a life is a big stake, Professor. What do you put up against it?');
        await s.narrate('Wu Yong untied the purse at his belt — every tael he had, ' + purse + ' in all — and emptied it on the table beside the bowl.');
        await s.say('wuyong:smile', 'Everything I carry. A scholar knows that Heaven throws the dice for every man under it. Bring the bowl.');
        await s.say('ruanxiaoer', 'Fifth Brother! The Professor is a scholar —');
        await s.say('ruanxiaowu', 'Then he can count. All his silver against my life. Done!');
      } else {
        await s.say('ruanxiaowu:smile', 'Back again, Professor? And with a heavier purse, by the look of it.');
        await s.narrate('Wu Yong emptied his purse on the table once more — every tael he had, ' + purse + ' in all.');
        await s.say('ruanxiaowu', 'The same wager. All your silver against my life.');
      }
      var k0 = await s.ask('ruanxiaowu', 'You know the game, Professor?', ['Throw the dice', 'Remind me of the rules']);
      if (k0 === 1) {
        await s.say('ruanxiaowu', 'We throw till the dice say something. Four-five-six wins on the spot, and so does three alike — a leopard, like the one on my chest. One-two-three loses on the spot.');
        await s.say('ruanxiaowu', 'A pair and an odd one is a point: the odd die. Six is the best point, one the worst. I throw first; if I make a point, you throw to beat it. The same point, and we throw again.');
      }
      var r;
      for (;;) {
        r = await C.round(s, { house: 'Ruan Xiaowu throws', houseWho: 'ruanxiaowu', you: 'Wu Yong throws',
          stand: function (h) { return 'I stand on ' + h.label + '. Your throw, Professor!'; } });
        if (r.won !== null) break;
        await s.say('ruanxiaowu', 'The same point. Nobody\'s life changes hands on a push. Again!');
      }
      if (!r.won) {
        await s.say('ruanxiaowu:smile', r.house.kind === 'leopard' ? 'A leopard! See? It knows me.' : 'Ha! The bowl knows a fisherman from a schoolmaster.');
        await s.narrate('Ruan Xiaowu swept the whole pile of silver into his lap.');
        stakeTxt = 'Wu Yong: 0 taels';
        await s.gold(-WM.state.gold);
        await s.say('ruanxiaowu', 'That pays my debts at the den. My life stays my own, Professor. Come back when you have silver to lose — a hundred taels at least, or I won\'t lift the bowl.');
        await s.say('ruanxiaoqi', first ? 'Don\'t take it hard, Professor. He\'s been throwing those dice since he could crawl.' : 'Twice! Fifth Brother, you\'ll have nothing left to win off him.');
        await s.say('wuyong', 'Then I shall find some. There are bandits enough on the roads round the marsh, and they carry silver they never earned.');
        await s.narrate('(Your purse is empty. Win battles on the road to earn at least ' + RUAN_MIN + ' taels, then come back to the tavern and challenge Ruan Xiaowu again.)');
        s.flag('ch5_ruanlost');
        return false;
      }
      await s.say('ruanxiaowu:angry', 'Aiya! ...Beaten, by a schoolmaster with a feather fan!');
      await s.say('ruanxiaowu:smile', 'Ha! Then Heaven is on your side, Professor, and a man Heaven favours is a man worth following. My life is yours. I said it and I meant it. Now: what\'s the scheme?');
      await s.say('ruanxiaoqi', 'Where Fifth Brother goes, the rest of us go. You know that.');
      return true;
    } finally { closeTable(); }
  }
  async function ruansJoin(s) {
    s.addParty('ruanxiaoer'); s.addParty('ruanxiaowu'); s.addParty('ruanxiaoqi');
    s.level('ruanxiaoer', 12); s.level('ruanxiaowu', 12); s.level('ruanxiaoqi', 12);
    s.flag('ch5_ruansjoin');
    await s.notice('The Ruan brothers joined the party.', { auto: 1.6 });
    await s.narrate('Next morning the four set off together for East Creek village.');
  }

  WM.defEvents('shijie', [
    { id: 'ch5_ruans', x: 2, y: 6, w: 4, h: 3, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_toshijie'); }, run: async function (s) {
      s.spawn('r2', 'ruanxiaoer', 3, 7, 'up');
      await s.say('ruanxiaoer:smile', 'Professor Wu! What wind brings you here?');
      await s.say('wuyong', 'I\'m teaching at a rich man\'s house now. He needs a dozen big golden carp for a feast, fourteen or fifteen catties each, and I came to buy them from you.');
      await s.say('ruanxiaoer', 'Carp that size? Not these days. Let\'s find my brothers, and drink, and I\'ll tell you why.');
      s.spawn('r7', 'ruanxiaoqi', 12, 12, 'left'); s.boat('r7'); s.spawn('r5', 'ruanxiaowu', 8, 12, 'left');   // Xiaoqi punting out of the reeds; Xiaowu back from the gambling den
      await s.narrate('Ruan Xiaoer took a boat, and they rowed out among the reeds, calling for the others. Ruan Xiaoqi came punting out of the reeds singing, and they found Ruan Xiaowu coming back from the gambling den, his shirt open on the leopard tattooed on his chest. The four went to a tavern built on stilts over the water.');
      s.despawn('r2', { leave: true }); s.despawn('r5', { leave: true }); s.despawn('r7', { leave: true });
      await s.warp('shijie_in', 28, 6, 'up');
      s.spawn('r2', 'ruanxiaoer', 27, 6, 'right'); s.spawn('r5', 'ruanxiaowu', 29, 5, 'left'); s.spawn('r7', 'ruanxiaoqi', 28, 3, 'down');
      await s.say('ruanxiaowu', 'Big carp? They\'re all out in the deep water of Liangshan Marsh, and we can\'t go there.');
      await s.say('wuyong', 'Why not? The marsh is wide. Who could stop you?');
      await s.say('ruanxiaoqi:angry', 'The bandits. A failed scholar called Wang Lun has five or seven hundred men up there now. They don\'t let anyone fish their waters. We\'ve had to put away our nets.');
      await s.say('wuyong', 'Then the officials will deal with them soon enough.');
      await s.say('ruanxiaowu:angry', 'The officials! When the officials come, they\'re worse than the bandits. They go through the villages taking pigs and chickens. They don\'t dare go near the bandits.');
      await s.say('ruanxiaoqi', 'Those bandits on the mountain, though... they don\'t fear Heaven or the government. They divide gold and silver by the measure, wear silk and satin, and eat meat by the joint. We\'re as good fighters as any of them. If anyone would lead us, we\'d go.');
      await s.say('wuyong', '...If someone did ask you, would you really go?');
      await s.say('ruanxiaoer', 'If a man would treat us as brothers, we\'d follow him through fire and water.');
      // Ruan Xiaowu will not stake his life on words: Wu Yong must win it from him at the dice bowl (Cee-lo, 三六豹子)
      await s.say('ruanxiaowu', 'Fire and water! Fine words, Second Brother. I lost my last string of cash at the den this morning on fine words.');
      await s.say('ruanxiaowu:smile', 'Professor, you didn\'t walk all night for carp. There\'s a scheme behind those eyes. Here —');
      await s.narrate('He slapped a bowl down on the table and dropped three dice into it. They rang like little bells.');
      if (!(await ruanDice(s, true))) { ['r2', 'r5', 'r7'].forEach(function (k) { s.hide(k); s.despawn(k); }); return; }   // beaten: he must win back some silver on the road, and come back (the brothers wait on at the tavern)
      await s.narrate('Then Wu Yong told them the truth: of Liu Tang\'s news, of Chao Gai\'s dream, of the birthday gifts. The three brothers leapt up, and Ruan Xiaoqi slapped his neck. "This blood of mine will sell itself to anyone who knows its worth!" They swore to follow Chao Gai to the end.');
      s.despawn('r2'); s.despawn('r5'); s.despawn('r7');
      await ruansJoin(s);
    } }
  ]);
  // after a lost throw: the brothers wait in the stilt tavern for Wu Yong to come back with silver
  var waiting = function (S2) { return S2.has('ch5_ruanlost') && !S2.has('ch5_ruansjoin'); };
  WM.defEvents('shijie_in', [
    { id: 'ch5_rematch', x: 29, y: 5, char: 'ruanxiaowu', dir: 'left', cond: waiting, run: async function (s) {
      if (WM.state.gold < RUAN_MIN) {
        await s.say('ruanxiaowu', WM.state.gold > 0 ? 'Only ' + WM.state.gold + ' taels? A hundred at least, Professor, or I won\'t lift the bowl.' : 'An empty purse throws no dice, Professor. Bring me a hundred taels at least.');
        return;
      }
      if (!(await ruanDice(s, false))) return;
      await s.narrate('Then Wu Yong told them the truth: of Liu Tang\'s news, of Chao Gai\'s dream, of the birthday gifts. The three brothers leapt up, and Ruan Xiaoqi slapped his neck. "This blood of mine will sell itself to anyone who knows its worth!" They swore to follow Chao Gai to the end.');
      WM.data.walkOff(s, function (a) { return /^ch5_rematch/.test(a.ev.id); });   // (they fall in with Wu Yong)
      await ruansJoin(s);
    } },
    { id: 'ch5_rematch_r2', x: 27, y: 6, char: 'ruanxiaoer', dir: 'right', cond: waiting, text: ['Fifth Brother won\'t give your silver back, Professor — he never does. But he\'ll throw again for more.'] },
    { id: 'ch5_rematch_r7', x: 28, y: 3, char: 'ruanxiaoqi', dir: 'down', cond: waiting, text: ['The roads round the marsh are thick with highwaymen. Beat a few and you\'ll have silver enough to try again.'] }
  ]);

  // ---------------- back at East Creek: Gongsun Sheng and the oath ----------------
  WM.defEvents('dongxi', [
    { id: 'ch5_gongsun', x: 14, y: 15, w: 3, h: 4, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_ruansjoin'); }, run: async function (s) {
      s.spawn('gss', 'gongsunsheng', 15, 13, 'down'); s.spawn('sv1', 'chaoservant', 14, 13, 'right'); s.spawn('sv2', 'chaoservant', 16, 13, 'left');
      s.spawn('chaogai', 'chaogai', 15, 11, 'down');
      await s.say('chaoservant', 'You can\'t come in! The master is busy!');
      await s.narrate('A Daoist with a crown on his head and a sword on his back was standing in the gateway, knocking down ten servants one after another.');
      await s.move('chaogai', 'D1');
      await s.say('chaogai', 'Stop! Who are you, Reverend, to come to my gate and beat my servants?');
      await s.say('gongsunsheng', 'I am Gongsun Sheng of Jizhou in the north. I have studied the arts of wind and rain since my youth, and they call me Dragon Entering the Clouds. I have come with a fortune worth a hundred thousand strings, as a gift to the headman — if he dares to take it.');
      await s.say('wuyong:smile', '"A fortune worth a hundred thousand strings"? Come inside, Reverend. You are not the only one who has heard of it.');
      s.despawn('sv1'); s.despawn('sv2');
      await s.warp('dongxi_in', 10, 8, 'up');
      s.spawn('chaogai', 'chaogai', 10, 4, 'down'); s.spawn('gss', 'gongsunsheng', 8, 6, 'right'); s.spawn('liutang', 'liutang', 12, 6, 'left');
      s.spawn('r2', 'ruanxiaoer', 6, 7, 'right'); s.spawn('r5', 'ruanxiaowu', 14, 7, 'left'); s.spawn('r7', 'ruanxiaoqi', 13, 8, 'up');
      await s.say('chaogai', 'Seven stars of the Dipper fell on my roof. Now there are seven of us. It is Heaven\'s will.');
      await s.say('wuyong', 'And the little white star that flew off — near Yellow Earth Ridge, at Anle village, lives a man called Bai Sheng, the Daylight Rat. A gambler, but a sharp one. He will be our eighth.');
      await s.say('wuyong', 'Here is the plan. We will be seven date merchants pushing carts, resting in the shade on top of Yellow Earth Ridge. Bai Sheng will come by selling wine. We will win their escort without lifting a weapon — with this.');
      await s.say('liutang', 'The knockout drug?');
      await s.say('wuyong:smile', 'The knockout drug.');
      await s.narrate('So the seven burned incense and swore brotherhood before heaven and earth: Chao Gai, Wu Yong, Gongsun Sheng, Liu Tang, and the three Ruans. Chao Gai was their leader.');
      s.despawn('chaogai'); s.despawn('gss'); s.despawn('liutang'); s.despawn('r2'); s.despawn('r5'); s.despawn('r7');
      s.flag('ch5_oath');
      // switch to Yang Zhi on the road
      await s.fadeOut(1);
      await s.narrate('On the fifteenth of the fifth month, Yang Zhi set out from Daming with eleven soldiers disguised as porters, the old steward of Madam Cai\'s household, and two officers. They carried the birthday gifts on shoulder-poles, in eleven loads.');
      s.party(['yangzhi']); s.setLeader('yangzhi'); s.level('yangzhi', 15);
      s.flag('protagonist', 'yangzhi');
      s.flag('ch5_escort');
      WM.unlock('huangni');
      await s.warp('huangni', 2, 12, 'right', { noFade: true });
      await s.fadeIn(1);
    } }
  ]);

  // ---------------- Yellow Earth Ridge ----------------
  WM.defEvents('huangni', [
    { id: 'ch5_heat', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_escort'); }, run: async function (s) {
      s.spawn('steward', 'laoduguan', 1, 13, 'right'); s.spawn('s1', 'soldier', 0, 12, 'right'); s.spawn('s2', 'soldier', 0, 13, 'right'); s.spawn('s3', 'soldier', 1, 11, 'right');
      await s.narrate('It was the hottest time of the year. Yang Zhi made them start late and stop early at first. But once they came to the mountains, where the bandits were, he drove them on through the burning midday, beating any man who lagged.');
      await s.say('soldier', 'We\'re carrying a hundred catties each in this heat! Even the dogs lie in the shade!');
      await s.say('laoduguan', 'Officer Yang, have pity on the men. You don\'t rank so high that you can drive them like oxen.');
      await s.say('yangzhi:angry', 'You don\'t know these roads. This is bandit country. Keep moving!');
      s.follow(['steward', 's1', 's2', 's3']);   // the escort trudges along behind him (all four, so none is waiting up on the ridge)
      s.despawn('steward'); s.despawn('s1'); s.despawn('s2'); s.despawn('s3');
      await s.say(null, '(Lead the escort over the ridge. The pine grove at the crest offers shade.)');
    } },
    { id: 'ch5_ridge', x: 16, y: 4, w: 14, h: 9, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_escort'); }, idle: { steward: 'You drive these men too hard, Officer Yang. The Governor\'s lady would not want them to die on the road.', s1: 'Officer Yang, the sun is splitting the stones. Only a little rest in the shade...', s2: '(The soldier groans under his carrying pole and does not look up.)', s3: 'Bandits, bandits! He beats us with his rattan and shouts about bandits. I\'ve seen nothing but dust.' },
      run: async function (s) {
      s.music('tense');
      // the escort, who have trudged up behind him, walk on to where they throw themselves down
      var esc = [['steward', 'laoduguan', 20, 9, 'up'], ['s1', 'soldier', 21, 10, 'up'], ['s2', 'soldier', 23, 10, 'up'], ['s3', 'soldier', 19, 10, 'right']];
      var fld = WM.field, walking = [];
      esc.forEach(function (e) {
        var a = fld && Array.isArray(fld.actors) ? fld.findActor(e[0]) : null;
        if (a && a.visible !== false) { a.following = false; walking.push(s.walkTo(e[0], e[2], e[3]).then(function () { s.face(e[0], e[4]); })); }
        else s.spawn(e[0], e[1], e[2], e[3], e[4]);
      });
      await s.walkTo('player', 22, 8); s.face('player', 'down');   // up into the shade of the pines with them, wherever on the slope the ridge was reached
      await Promise.all(walking);
      await s.narrate('At noon they reached the top of Yellow Earth Ridge. The soldiers dropped their loads and threw themselves down in the shade of the pines, and no amount of beating would make them get up.');
      await s.say('yangzhi:angry', 'Up! This is the worst place on the whole road — Yellow Earth Ridge! Bandits rob here in broad daylight!');
      s.faceEach('steward', 'player');
      await s.say('laoduguan:angry', 'Let them rest, Officer Yang! You\'re always talking of bandits. Where are they?');
      s.spawn('m1', 'chaogai', 24, 6, 'down'); s.spawn('m2', 'liutang', 24, 7, 'left'); s.spawn('m3', 'ruanxiaoqi', 23, 6, 'down');
      await s.emote('player', '!');
      await s.say('yangzhi:angry', 'You see? There\'s someone watching us in the trees! Who are you?');
      await s.walkTo('m1', 23, 8); s.faceEach('m1', 'player');   // he comes down out of the trees to face Yang Zhi
      await s.say('chaogai', 'Who are you, then? We\'re seven brothers from Haozhou, taking dates to the capital to sell. We stopped here to rest in the shade. We heard there were robbers on this ridge, and when we saw you, we were afraid you were the robbers!');
      await s.say('yangzhi', '...Small traders. Very well.');
      s.spawn('bai', 'baisheng', 14, 12, 'right');
      var baiA = s.actor('bai'); baiA.emote = 'note'; baiA.emoteT = 999;   // singing as he comes up the road
      await s.say('baisheng', '(singing) "The sun burns down like fire, and scorches all the grain; the farmers\' hearts are boiling, the young lords fan in vain..."');
      await s.move('bai', 'R6 U2');
      baiA.emote = null; baiA.emoteT = 0;   // and stops when the soldiers hail him
      s.walkTo('s2', 20, 11, { run: true }); s.faceEach('s1', 'bai');   // the thirsty soldiers crowd round him
      await s.say('soldier', 'What\'s in those buckets?');
      await s.say('baisheng', 'White wine. Five strings a bucket.');
      await s.say('soldier', 'Let\'s buy some! We\'re dying of thirst!');
      await s.walkTo('player', 21, 9, { run: true }); s.faceEach('player', 'bai');   // he strides over between them
      s.walkTo('s2', 22, 11);
      await s.say('yangzhi:angry', 'Don\'t touch it! Strangers\' wine on a bandit road — how many travellers have been drugged that way?');
      await s.say('baisheng:angry', 'Drugged? Who says my wine\'s drugged? I wasn\'t going to sell to you anyway!');
      await s.emote('bai', 'anger');
      await s.walkTo('bai', 22, 10); s.face('bai', 'up');   // off he goes, toward the date merchants
      s.walkTo('m2', 24, 9); s.walkTo('m3', 23, 9); s.faceEach('m1', 'bai');
      await s.say('chaogai', 'We\'ll buy a bucket! We\'re thirsty too.');
      s.face('m2', 'down'); s.face('m3', 'down');
      await s.narrate('The seven "date merchants" bought a bucket, and drank it all with their own ladles, laughing. When it was gone, one of them took a ladle of the second bucket — and the wine-seller snatched it away and poured it back. "No more for free!"');
      s.emote('m1', 'note'); s.emote('m2', 'note'); await s.emote('m3', 'note');
      await s.walkTo('steward', 20, 8); s.faceEach('steward', 'player');   // the steward comes to plead with him
      await s.say('laoduguan', 'They drank a whole bucket and nothing happened to them. Officer Yang, let the men buy the other. Your suspicions shame us all.');
      await s.say('yangzhi', '(They drank from the same wine and nothing happened... and I saw him pour the ladle back myself.) ...Very well. Buy it, then.');
      await s.walkTo('bai', 20, 10);   // back to the soldiers with the second bucket
      s.walkTo('s1', 20, 11); s.walkTo('s2', 21, 11); s.walkTo('s3', 19, 11); ['s1', 's2', 's3'].forEach(function (k) { s.face(k, 'up'); });
      s.emote('s1', 'heart'); await s.emote('s2', 'heart');
      await s.narrate('The soldiers bought the second bucket, and shared it out; the old steward drank, and the officers, and in the end Yang Zhi, hot and tired, drank half a bowl himself.');
      s.sfx('wind');
      await s.say(null, 'Falling... falling...');
      await s.walkTo('m1', 22, 8); s.faceEach('m1', 'player');   // standing over him, laughing
      await s.say('chaogai:smile', '(laughing) Down you go! Down you go!');
      s.lie('steward'); s.lie('s1'); s.lie('s2'); s.lie('s3'); s.lie('player');
      await s.fadeOut(1.5);
      await s.narrate('The soldiers fell one after another. Yang Zhi could see, but he could not move a finger. The seven merchants tipped the dates out of their carts, loaded the eleven packs of gold and pearls in their place, covered them with the dates, and pushed the carts away down the ridge.');
      await s.narrate('How was it done? The first bucket was clean. While the soldiers watched, Wu Yong took a ladle from the second bucket — and the drug was in the ladle. When Bai Sheng snatched it back and poured it in, the drug went with it. This is what the storytellers call "Seizing the Birthday Gifts by Guile."');
      // the robbers are long gone; the escort lies drugged in the open, and Yang Zhi comes to first
      ['m1', 'm2', 'm3', 'bai'].forEach(function (k) { s.hide(k); s.despawn(k); });
      s.place('steward', 20, 12, 'down'); s.place('s1', 24, 12, 'down'); s.place('s2', 21, 13, 'down'); s.place('s3', 25, 11, 'down');
      s.place('player', 22, 11, 'down');
      s.lie('player', false);
      s.flag('ch5_gifts');
      await s.fadeIn(1);
      await s.emote('player', '...', 1.2);
      await s.say('yangzhi:sad', '...Gone. All of it. I\'ve lost the birthday gifts. How can I go back to Liang Zhongshu now? I have no home, no country...');
      // he walks to the edge of the ridge and looks down
      await s.walkTo('player', 22, 13); s.face('player', 'down');
      await s.wait(0.6);
      await s.say('yangzhi:sad', 'I might as well throw myself off this ridge.');
      await s.wait(0.8);
      await s.emote('player', '!', 1);
      s.face('player', 'up');
      await s.say('yangzhi:sad', '...No. My father and mother gave me this body. I am not finished yet. I\'ll wander the rivers and lakes, and see what fate has left for me.');
      // he goes off down the road south-west, alone, with nothing but his sabre
      s.camera(22, 11, 0.4);
      await s.walkTo('player', 12, 15);
      s.hide('player');
      // the escort comes round, finds him gone, and runs for it
      await s.wait(0.6);
      ['steward', 's1', 's2', 's3'].forEach(function (k) { s.lie(k, false); });
      s.emote('s1', '?', 1); s.emote('s2', '?', 1); await s.emote('steward', '...', 1);
      await s.say('soldier:shock', 'The gifts are gone! And Officer Yang too!');
      await s.say('laoduguan', 'He never listened to any of us. ...We\'ll tell the Governor he was in league with the robbers. Let it fall on him.');
      ['steward', 's1', 's2', 's3'].forEach(function (k) { s.despawn(k, { to: [1, 12] }); });
      await s.narrate('So the soldiers, when they woke, agreed to tell the governor that Yang Zhi had plotted with the robbers. Yang Zhi had already gone, south, with nothing but his sabre.');
      await s.wait(1.5);
      WM.unlock('erlong');
      // a village inn on the road south: no money, and a long way from anywhere
      await s.fadeOut(0.8);
      s.show('player'); s.cameraReset();   // (only once the screen is dark: he is not seen back on the ridge)
      await s.warp('roadinn_in', 4, 5, 'up', { noFade: true });
      s.spawn('cz', 'caozheng', 3, 6, 'right');
      await s.fadeIn(0.8);
      await s.narrate('He came to a village inn, hungry, with nothing left but his sabre, and ate and drank his fill — and then got up to go.');
      await s.move('player', 'R2');
      await s.say('caozheng', 'Sir! You haven\'t paid for your wine and meat.');
      await s.say('yangzhi', 'Let me owe it. I\'ll pay you when I come back this way.');
      await s.say('caozheng:angry', 'Owe it? Do I look like a man who gives credit to strangers with sabres?');
      await s.moveTo('cz', 5, 5, { run: true });
      for (var r = 0; r < 3; r++) { s.sfx('block'); s.jump('cz', 4); s.jump('player', 4); await s.shake(2, 0.25); }
      await s.narrate('They fought thirty bouts across the inn, kicking over the tables, and neither could get the better of the other.');
      await s.say('caozheng:shock', 'Stop! Stop — who are you? Nobody out of the countryside fights like that.');
      await s.say('yangzhi', 'Yang Zhi of the Eastern Capital. They call me the Blue-Faced Beast.');
      await s.say('caozheng:shock', 'Yang Zhi? Then I\'ve been fighting the finest soldier in the empire over a bowl of wine! Forgive me. I\'m Cao Zheng — a butcher, and I learned what I know from Lin Chong, Instructor of the Imperial Guard.');
      await s.say('caozheng', 'If you need a place, there\'s a temple on Mount Erlong, near here in Qingzhou, that a renegade monk called Deng Long has turned into a robbers\' den. Take it from him, and you\'ll have a mountain of your own.');
      s.despawn('cz');
      s.addParty('caozheng'); s.level('caozheng', 13);
      s.flag('ch5_toerlong');
      await s.warp('erlong', 15, 34, 'up');   // on the road to Mount Erlong, where he meets the monk (see ch5_erlongmonk)
    } }
  ]);

  // ---------------- Mount Erlong ----------------
  WM.defEvents('erlong', [
    // halfway up the pass, where the path opens out (not at the foot of the map, where the box would hide them all)
    // on the road up: a big monk with an iron staff sits by the path, furious, and Yang Zhi walks up to him
    { id: 'ch5_erlongmonk', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_toerlong') && !S2.has('ch5_erlongplan'); }, run: async function (s) {
      s.spawn('lu', 'luzhishen', 14, 27, 'down');
      await s.wait(0.4);
      await s.walkTo('player', 15, 30); s.face('player', 'up');
      await s.emote('lu', '!', 0.8);
      await s.narrate('On the road to Mount Erlong, Yang Zhi met a monk with a staff of iron, sitting by the path in a fury. He had been turned away from the temple, and had kicked Deng Long in the belly for it. It was Lu Zhishen.');
      await s.move('lu', 'D1');
      s.faceEach('player', 'lu');
      await s.say('luzhishen', 'So you\'re Yang Zhi, who fought my brother Lin Chong to a standstill! Good. That cur Deng Long shut his gate on me and won\'t come down. The pass is too steep to storm.');
      await s.say('caozheng', 'I have an idea. Brother Lu, take off your robe and let us tie you up with a slip-knot. I\'ll tell them I caught the monk who kicked their chief, drugged in my inn. They\'ll open the gate to take you — and once you\'re inside...');
      await s.say('luzhishen:smile', 'Ha! Then I\'ll undo the knot and give Deng Long a staff to the skull!');
      // the two of them fall in behind Yang Zhi for the climb (the monk 'bound', the butcher who 'caught' him)
      s.spawn('cz', 'caozheng', 16, 30, 'up');
      s.follow(['lu', 'cz']);
      s.addParty('luzhishen'); s.level('luzhishen', Math.max(15, WM.state.chars.luzhishen.lv));
      s.flag('ch5_erlongplan');
    } },
    { id: 'ch5_erlonggate', x: 13, y: 14, w: 6, h: 2, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_erlongplan'); }, run: async function (s) {
      s.spawn('gd', 'erlongguard', 15, 10, 'down');   // inside the gate, on the steps of the courtyard, looking the bound monk over
      s.beside('luzhishen'); s.beside('caozheng');   // the bound monk, and the innkeeper who 'caught' him
      await s.say('caozheng', 'Open up! We\'ve brought the monk who kicked your chief!');
      await s.say('erlongguard:smile', 'Ha! Bring him in, bring him in! The chief will skin him alive!');
      await s.narrate('The gate swung open. They passed three gates and came into the courtyard of the Baozhu Temple. Deng Long sat in the hall in a tiger-skin chair.');
      s.idle('gd', 'Go on in. The chief\'s waiting in the hall, and he\'s been waiting for this one a long time.');
      s.despawn('gd');
      s.flag('ch5_erlonginside');
    } }
  ]);
  WM.defEvents('erlong_in', [
    { id: 'ch5_denglong', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_erlonginside'); }, run: async function (s) {
      // brought in with Yang Zhi: the 'bound' monk and his captor, either side of him
      s.spawn('deng', 'denglong', 8, 7, 'down');   // waiting in his hall, before the censer
      var yt = s.actor('player').tile();
      s.spawn('lu', 'luzhishen', yt.x - 1, yt.y, 'up'); s.spawn('cz', 'caozheng', yt.x + 1, yt.y, 'up');
      await s.wait(0.3);
      await s.say('denglong:smile', 'So it\'s you, you bald thief — the one who kicked me! Tie him to a pillar and —');
      s.sfx('crit'); await s.shake(5, 0.4);
      await s.narrate('Lu Zhishen shook off the ropes, snatched his staff from Cao Zheng\'s hands, and leapt at Deng Long.');
      await s.battle('ch5_erlong', { bg: 'temple', music: 'boss' });
      s.lie('deng');   // dead on the floor of his own hall
      await s.narrate('Deng Long fell to Lu Zhishen\'s staff. The bandit-monks of the temple knelt and surrendered. Lu Zhishen and Yang Zhi became the chiefs of Mount Erlong, and Cao Zheng went home to his inn.');
      s.despawn('deng'); s.despawn('lu'); s.despawn('cz', { leave: true });   // Cao Zheng goes home to his inn
      s.removeParty('luzhishen'); s.removeParty('caozheng');
      s.flag('ch5_erlongtaken');
      // He Tao's investigation and Song Jiang's warning
      await s.fadeOut(1);
      await s.narrate('When the news reached Daming, Liang Zhongshu was furious, and Cai Jing in the capital more so. The prefect of Jizhou was told to find the thieves within ten days or be exiled to the far south himself. The task fell to his chief inspector, He Tao.');
      await s.narrate('He Tao\'s brother, a gambler, happened to remember a night at an inn near Yellow Earth Ridge, when seven date merchants had passed through, led by a man he recognised: the headman of East Creek village. And he knew Bai Sheng, the Daylight Rat, who had suddenly started gambling with gold. Bai Sheng was arrested, beaten, and confessed.');
      await s.narrate('With the warrant for Chao Gai in his hand, He Tao rode at once to Yuncheng. It was noon. The magistrate was resting. He sat down in the teahouse opposite the county office, to wait — and the county clerk who came out to greet him was Song Jiang.');
      s.party(['songjiang']); s.level('songjiang', 12); s.setLeader('songjiang');
      WM.state.chars.songjiang.equip.body = 'robe'; WM.state.chars.songjiang.equip.head = 'cap';
      s.flag('protagonist', 'songjiang');
      s.flag('ch5_hetao');
      await s.warp('yuncheng_in', 23, 6, 'up', { noFade: true });
      await s.fadeIn(1);
    } }
  ]);

  // ---------------- Yuncheng: Song Jiang's warning ----------------
  WM.defEvents('yuncheng_in', [
    { id: 'ch5_teahouse', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_hetao') && WM.state.x >= 18 && WM.state.x <= 27; }, run: async function (s) {
      s.spawn('hetao', 'hetao', 23, 5, 'down');
      await s.narrate('Song Jiang was a clerk of the Yuncheng county office: short and dark-skinned, filial to his father, generous with his money to anyone in need. Throughout Shandong and Hebei he was known as "Timely Rain," because, like rain in a drought, he came to the help of those in trouble.');
      await s.say('hetao', 'Clerk Song, I am He Tao, inspector of the Jizhou prefecture. I have urgent business for the magistrate — a warrant for seven robbers of the birthday gifts. The ringleader lives in your county: Chao Gai, headman of East Creek village.');
      await s.say('songjiang:shock', '(Chao Gai! My sworn brother! If they take him, he\'s a dead man.)');
      await s.say('songjiang', 'Chao Gai? That villain! The whole county has been cursing him. Inspector, the magistrate is resting after the morning session. Have some tea and wait; when he comes out I\'ll take you to him myself. I have a small matter at home to see to first.');
      await s.say('hetao', 'Thank you, Clerk Song. I\'ll wait.');
      s.despawn('hetao');
      s.flag('ch5_warn');
      await s.say(null, '(Song Jiang must ride to East Creek village before the magistrate wakes. Leave town to the east, then south.)');
    } }
  ]);
  // back at the teahouse, as if nothing had happened; He Tao still waiting over his tea
  WM.defEvents('yuncheng_in', [
    { id: 'ch5_backtea', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_rideback') && WM.state.x >= 18 && WM.state.x <= 27; }, run: async function (s) {
      s.spawn('hetao', 'hetao', 23, 5, 'down');
      await s.walkTo('player', 23, 7); s.faceEach('player', 'hetao');
      await s.emote('player', 'sweat');
      await s.say('hetao', 'Ah, Clerk Song. You were gone a long while.');
      await s.say('songjiang', 'Business at the office, Inspector — forgive me. But the magistrate is up now. Come; I\'ll take you to him myself.');
      await s.say('hetao', 'At last! Seven robbers, and the ringleader a stone\'s throw from here. The Governor will be pleased.');
      s.despawn('hetao', { leave: true });
      await s.fadeOut(0.8);
      await s.narrate('Song Jiang took He Tao to the magistrate as if nothing had happened. The magistrate sent the constables Zhu Tong and Lei Heng with soldiers to East Creek that night.');
      await s.warp('dongxi', 17, 21, 'up', { noFade: true });
      await eastCreekRaid(s);
    } }
  ]);
  async function eastCreekRaid(s) {
      // that night: the raid on the manor, and Zhu Tong at the east road letting Chao Gai through
      s.hide('player'); s.night(true);
      s.camera(20, 16, 0.1);
      s.spawn('cg', 'chaogai', 15, 11, 'down'); s.spawn('wy', 'wuyong', 14, 11, 'down'); s.spawn('lt', 'liutang', 16, 11, 'down'); s.spawn('gs', 'gongsunsheng', 15, 12, 'down');
      s.spawn('zt', 'zhutong', 27, 17, 'left');
      s.spawn('lh', 'leiheng', 17, 24, 'up'); s.spawn('k1', 'soldier', 16, 25, 'up'); s.spawn('k2', 'soldier', 17, 25, 'up'); s.spawn('k3', 'soldier', 18, 25, 'up');   // up over the bridge with torches
      await s.fadeIn(0.8);
      s.music('tense');
      s.move('k1', 'U5', { run: true, wait: false }); s.move('k2', 'U5', { run: true, wait: false }); s.move('k3', 'U5', { run: true, wait: false });
      await s.move('lh', 'U5', { run: true });
      await s.say('leiheng:angry', 'Surround the manor! Torches to the front gate! Let no one out!', { top: true });
      await s.emote('cg', '!', 0.8);
      await s.say('chaogai', 'They\'re here. Out by the east road — now! Leave everything!');
      // the four run out of the gate and east along the road, straight at Zhu Tong
      s.walkTo('wy', 23, 18, { run: true }); s.walkTo('lt', 24, 17, { run: true }); s.walkTo('gs', 22, 17, { run: true });
      await s.walkTo('cg', 25, 17, { run: true });
      await s.emote('zt', '!', 0.6);
      await s.say('zhutong', '(low) Brother Chao — I\'ve kept this road open for you. Go! Don\'t stop, and don\'t look back.');
      await s.say('chaogai', '...Zhu Tong. I won\'t forget it.');
      // off into the dark at the end of the road
      ['cg', 'wy', 'lt', 'gs'].forEach(function (k, i) { s.walkTo(k, 34, 17 + (i % 2), { run: true }).then(function () { s.hide(k); }); });
      await s.wait(0.8);
      // and then, loud enough for the soldiers behind him: sword waved at the empty dark, and a stumble across the road
      s.face('zt', 'right');
      await s.say('zhutong:angry', 'Robbers! Halt! Halt, I say!');
      s.jump('zt', 4); await s.wait(0.3); s.jump('zt', 4); await s.wait(0.3);
      s.walkTo('k1', 24, 18, { run: true }); s.walkTo('k2', 25, 18, { run: true }); s.walkTo('k3', 23, 17, { run: true });
      await s.wait(0.6);
      s.sfx('block'); s.lie('zt');
      await s.wait(1.2);
      s.emote('k1', '?', 1); await s.emote('k2', '...', 1);
      await s.say('soldier', 'Constable Zhu has fallen! Help him up — the robbers are getting away!', { top: true });
      await s.fadeOut(1);
      ['cg', 'wy', 'lt', 'gs', 'zt', 'lh', 'k1', 'k2', 'k3'].forEach(function (k) { s.hide(k); s.despawn(k); });
      s.night(false); s.cameraReset(); s.show('player');
      await s.narrate('So Chao Gai and his men escaped into the night to Shijie village, and the manor was left empty.');
      s.flag('ch5_fled');
      s.party(['chaogai', 'wuyong', 'gongsunsheng', 'liutang', 'ruanxiaoer', 'ruanxiaowu']);
      s.addParty('ruanxiaoqi');
      WM.state.party = ['chaogai', 'liutang', 'ruanxiaoqi', 'wuyong', 'gongsunsheng', 'ruanxiaoer'];
      s.level('gongsunsheng', 14); s.level('liutang', 14);
      s.setLeader('chaogai');
      s.flag('protagonist', 'chaogai');
      s.heal();
      await s.warp('shijie', 3, 14, 'right');
  }
  WM.defEvents('dongxi', [
    { id: 'ch5_warned', x: 14, y: 15, w: 3, h: 4, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_warn'); }, run: async function (s) {
      s.spawn('chaogai', 'chaogai', 15, 13, 'down');
      await s.say('chaogai', 'Brother Song! Why are you riding so hard in this heat?');
      await s.say('songjiang:concerned', 'Brother, there\'s no time. The birthday gifts — Bai Sheng has confessed. He Tao is sitting in the teahouse in town with a warrant for you, waiting for the magistrate. I\'ve delayed him as long as I can. Go! Go now, all of you!');
      await s.say('chaogai:shock', '...Brother, I will never forget this.');
      await s.say('songjiang', 'Don\'t waste time with thanks. Run!');
      s.despawn('chaogai', { leave: true });
      // Song Jiang has to ride back to town himself, and be sitting with He Tao before anyone wonders where he went
      s.flag('ch5_rideback');
      await s.say(null, '(Ride back to the teahouse in Yuncheng before the magistrate wakes.)');
    } }
  ]);

  // ---------------- Shijie: the battle in the reeds ----------------
  WM.defEvents('shijie', [
    { id: 'ch5_hetaowar', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_fled'); }, run: async function (s) {
      // He Tao on the shore with his soldiers, the Ruans out on the water in their little boats
      var D = WM.data;
      s.spawn('ht', 'hetao', 11, 14, 'right');
      var men = D.troop(s, 'hs', 'soldier', D.block(7, 10, [12, 15]), 'right');
      s.spawn('r5w', 'ruanxiaowu', 17, 14, 'left'); s.boat('r5w'); s.spawn('r7w', 'ruanxiaoqi', 18, 11, 'left'); s.boat('r7w');
      s.boat('player'); s.place('player', 16, 15, 'left');   // Chao Gai and the others are already out on the water, among the reeds
      await s.say('hetao', 'Take every boat on the shore! Search every reed-bed! I want those Ruan brothers in chains by nightfall!');
      await s.say('ruanxiaowu', '(singing, out among the reeds) "All my life I\'ve fished the marsh; I never ploughed a field nor paid a tax. I\'ll kill the crooked officials, every one, and pay my debt to the Emperor that way!"');
      await s.say('hetao:shock', '...Who is that singing? After him — after him!');
      s.despawn('r5w'); s.despawn('r7w');
      await s.narrate('He Tao followed them to Shijie village with five hundred soldiers and constables, and commandeered every boat on the shore. The Ruans had gone out into the marsh. He Tao\'s men rowed deep into the reeds after them, singing and shouting.');
      await s.war('ch5_shijie');
      D.clear(s, men.concat(['ht']));
      s.boat('player', false); s.place('player', 3, 14, 'right');   // ashore again
      await s.narrate('Every boat was burned or sunk. The soldiers who were not killed drowned in the mud. He Tao was dragged out of the water by Ruan Xiaoqi. They did not kill him: they cut off his ears and sent him back to the prefect as a message.');
      s.flag('ch5_hetaobeaten');
      await s.say('wuyong', 'Now there is no going back. Wang Lun\'s stronghold on Liangshan is the only place for us. Zhu Gui\'s tavern on the shore is the way in.');
      WM.unlock('zhugui');
    } }
  ]);
  WM.defEvents('zhugui_in', [
    { id: 'ch5_zhugui', x: 5, y: 5, w: 5, h: 2, trigger: 'touch', once: true, cond: function (S2) { return S2.has('ch5_hetaobeaten'); }, run: async function (s) {
      s.spawn('zhugui', 'zhugui', 8, 4, 'down');
      await s.say('zhugui:smile', 'Headman Chao! The whole of Shandong is talking of the birthday gifts — and the reeds of Shijie. You\'re welcome here. I\'ll take you across.');
      s.despawn('zhugui');
      s.flag('ch5_toliangshan');
      await s.warp('liangshan', 24, 40, 'up');
    } }
  ]);

  // ---------------- Liangshan: Wang Lun's last feast ----------------
  WM.defEvents('liangshan_in', [
    { id: 'ch5_feast', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch5_toliangshan') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.spawn('wanglun', 'wanglun', 15, 5, 'down'); s.spawn('lin', 'linchong', 11, 7, 'right'); s.spawn('duqian', 'duqian', 19, 6, 'left'); s.spawn('songwan', 'songwan', 19, 8, 'left'); s.spawn('zhugui', 'zhugui', 11, 9, 'right');
      s.spawn('wuyong', 'wuyong', 14, 9, 'up'); s.spawn('gss', 'gongsunsheng', 16, 9, 'up'); s.spawn('liutang', 'liutang', 13, 11, 'up'); s.spawn('r2', 'ruanxiaoer', 17, 11, 'up');
      s.place('player', 15, 9, 'up');
      await s.narrate('Wang Lun received them with a great feast. But when Chao Gai told him all their story, Wang Lun said little, and his face grew uneasy. Lin Chong watched him.');
      await s.say('wanglun:smile', 'Gentlemen, it is an honour. But our little stronghold is a pond too small for such dragons. Here are some bars of silver for each of you. Find a greater mountain than ours.');
      await s.say('chaogai', 'We came to ask for shelter, not silver. If you will not have us, we will go.');
      await s.say('wuyong:smile', '(quietly, to Lin Chong) Instructor, they say you were the fourth chief here, and that Wang Lun has never treated you as you deserve. Is that so?');
      await s.say('linchong:angry', '...Wang Lun! When I came, you would not have me unless I brought you a head. Now heroes like these come to us, and again you send them away with a handful of silver. You are jealous of every man better than yourself — a failed scholar with no ability. What right have you to lead Liangshan?');
      await s.say('wanglun:angry', 'Lin Chong! You are drunk! You dare to insult me before guests?');
      await s.say('linchong:angry', 'Jealous, narrow little man. You\'re not fit to lead anyone!');
      // he kicks the table over, draws a knife from his robe and goes for Wang Lun
      s.sfx('slash'); await s.shake(5, 0.5);
      await s.walkTo('lin', 14, 5, { run: true }); s.face('lin', 'right');
      s.face('wanglun', 'left'); await s.emote('wanglun', '!', 0.8);
      s.jump('lin', 4); s.sfx('block');
      await s.say('wanglun:shock', 'Guards! Du Qian, Song Wan — seize him!');
      // Wang Lun's men start forward; Chao Gai's men leap up as if to stop the fight, and stand in their way
      s.face('duqian', 'left'); s.face('songwan', 'left');
      s.move('duqian', 'L1', { wait: false }); s.move('songwan', 'L1', { wait: false });
      s.walkTo('wuyong', 17, 6, { run: true }); s.walkTo('gss', 17, 7, { run: true }); s.walkTo('r2', 17, 8, { run: true });
      await s.walkTo('player', 16, 6, { run: true });
      s.face('wuyong', 'right'); s.face('gss', 'right'); s.face('r2', 'right'); s.face('player', 'left');
      await s.say('wuyong', 'Brothers, don\'t! Put the knife away — no fighting at a feast!');
      await s.emote('duqian', '...', 0.8);
      // and while they are held off, Lin Chong strikes
      s.sfx('crit'); s.jump('lin', 5); await s.shake(6, 0.4);
      s.lie('wanglun');
      await s.narrate('And Lin Chong killed Wang Lun there in the hall.');
      s.face('lin', 'down');
      await s.say('linchong', 'I killed him for the sake of the brotherhood, not for any seat. Headman Chao is a man of honour, known to everyone. He shall be our chief. Whoever disagrees, step forward.');
      await s.say('duqian', 'We were only ever Wang Lun\'s men because there was no one better. Chief Chao — we follow you.');
      await s.say('chaogai', '...Brothers, I am a plain village headman. But if you will have me, I will not fail you.');
      await s.narrate('Chao Gai took the first seat. Wu Yong was second, as strategist; Gongsun Sheng third; Lin Chong fourth. Then Liu Tang, the three Ruan brothers, Du Qian, Song Wan, and Zhu Gui. And Liangshan became the stronghold of the heroes.');
      s.idle('songwan', 'Wang Lun was afraid of every man better than himself. Now Chao Gai sits in his chair, and I think this mountain will be the better for it.');
      s.idle('zhugui', 'I\'ll be back at my tavern on the shore tomorrow. Whoever wants to join Liangshan still comes past my door first.');
      s.despawn('lin'); s.despawn('duqian'); s.despawn('songwan'); s.despawn('zhugui'); s.despawn('wuyong'); s.despawn('gss'); s.despawn('liutang'); s.despawn('r2');
      s.unflag('lsWangLun');
      s.flag('castle');
      s.music('castle');
      await s.joinMany(['wuyong', 'gongsunsheng', 'linchong', 'liutang', 'ruanxiaoer', 'ruanxiaowu', 'ruanxiaoqi', 'duqian', 'songwan', 'zhugui']);
      s.despawn('wanglun');   // his body is carried out
      s.removeParty('wuyong');   // he stays in the hall as strategist (he is the one standing there to talk to), not at Chao Gai's side
      await s.narrate('THE STARS GATHER. From this day Liangshan is your stronghold. Heroes who join the cause will come to live here, and as their number grows, so will the fortress. Speak to a brother in the Assembly Hall to choose who rides out with you, and to read the Roll of Heroes.');
      s.flag('ch5_castle');
      s.level('linchong', Math.max(16, WM.state.chars.linchong.lv)); s.level('duqian', 12); s.level('songwan', 12); s.level('zhugui', 12);
      S.restoreAll();
    } },
    { id: 'ch5_huangan', x: 14, y: 6, char: 'wuyong', cond: function (S2) { return S2.has('ch5_castle') && !S2.has('ch5_huanganbeaten'); }, run: async function (s) {
      await s.say('wuyong', 'Brother Chao, our scouts say the Jizhou prefect has sent Commander Huang An with a thousand men and a fleet of boats to take Liangshan. They will be at the jetty soon.');
      var k = await s.ask('wuyong', 'Are the brothers ready?', ['To battle!', 'Wait — let me prepare first']);
      if (k !== 0) { await s.say('wuyong', 'Don\'t take too long. When you are ready, speak to me.'); return; }
      // down to the shore: the brothers on the beach and in the reeds, Huang An's boats coming in over the marsh
      var D = WM.data;
      await s.fadeOut(0.6);
      await s.warp('liangshan', 24, 41, 'down', { noFade: true });
      s.spawn('wy5', 'wuyong', 23, 40, 'down'); s.spawn('lc5', 'linchong', 27, 41, 'down'); s.spawn('lt5', 'liutang', 21, 40, 'down');
      [['r25', 'ruanxiaoer', 20, 43], ['r55', 'ruanxiaowu', 27, 43], ['r75', 'ruanxiaoqi', 36, 40]].forEach(function (b) { s.spawn(b[0], b[1], b[2], b[3], 'down'); s.boat(b[0]); });
      // the boats start out on the open water and row in close to the shore, either side of the jetty
      var fleet = [[12, 44], [14, 45], [16, 44], [33, 44], [35, 45], [37, 44]].map(function (c, i) { s.spawn('hb' + i, 'soldier', c[0], c[1], 'up'); s.boat('hb' + i); return 'hb' + i; });
      s.spawn('ha', 'huangan', 31, 45, 'up'); s.boat('ha');
      await s.fadeIn(0.8);
      s.music('tense');
      fleet.concat(['ha']).forEach(function (k) { s.move(k, 'U2', { speed: 22, wait: false }); });
      await s.narrate('Huang An came across the marsh with a thousand men in a hundred boats, banners flying and drums beating on every deck.');
      await s.say('huangan', 'Bandits of Liangshan! Come out of your reeds and be taken, and the prefect may spare your families!');
      await s.say('wuyong:smile', 'Let them come in among the reeds, brothers. Once they are in the reeds, the reeds are ours.');
      s.despawn('r25'); s.despawn('r55'); s.despawn('r75');   // away into the reeds
      await s.war('ch5_huangan');
      await s.fadeOut(0.5); D.clear(s, fleet.concat(['ha', 'wy5', 'lc5'])); await s.fadeIn(0.5);
      s.spawn('ha2', 'huangan', 24, 44, 'up'); s.spawn('lt6', 'liutang', 24, 45, 'up');
      s.move('ha2', 'U2', { wait: false }); await s.move('lt6', 'U2');   // brought up the jetty, bound
      await s.narrate('Huang An was taken in the reeds, and more than half his men drowned. From then on no official in Jizhou dared to attack Liangshan.');
      await s.walkTo('player', 24, 41); s.faceEach('player', 'ha2');
      await s.say('liutang', 'Brother Chao — here is the great Commander Huang An, fished out of the reeds like a carp.');
      await s.emote('ha2', 'sweat');
      await s.say('huangan:sad', '...A thousand men, a hundred boats. And a handful of fishermen in the reeds...');
      await s.say('chaogai', 'Keep him well, Brother Liu, and treat him fairly. ...Brothers, Liangshan is ours now. But one of us is still in chains.');
      await s.say('liutang', 'Bai Sheng. Still rotting in the Jizhou prison, for our sakes.');
      await s.say('chaogai', 'Then we take silver to Jizhou. Every jailer has a price.');
      await s.fadeOut(0.8);
      D.clear(s, ['ha2', 'lt6', 'lt5']);
      await s.narrate('Chao Gai sent men with silver to the Jizhou prison, to bribe the jailers. A few nights later Bai Sheng, the Daylight Rat, walked out of his cell and came to Liangshan.');
      s.flag('ch5_huanganbeaten');
      // in the hall: the brothers waiting, and Bai Sheng brought up the hall to them
      await s.warp('liangshan_in', 15, 4, 'down', { noFade: true });
      s.camera(15, 7, 0.05);
      s.spawn('wyh', 'wuyong', 13, 6, 'right'); s.spawn('lth', 'liutang', 17, 6, 'left'); s.spawn('gsh', 'gongsunsheng', 12, 7, 'right');
      s.spawn('bsh', 'baisheng', 15, 12, 'up'); s.spawn('rxh', 'ruanxiaoer', 16, 12, 'up');
      await s.fadeIn(0.8);
      s.walkTo('rxh', 16, 8); await s.walkTo('bsh', 15, 7);
      s.faceEach('player', 'bsh');
      await s.say('ruanxiaoer', 'Brother! Look what came across the water in the night — thin as a stick and twice as cheeky.');
      await s.emote('bsh', 'tears', 1.6);
      await s.say('baisheng', 'Brother Chao Gai... I talked under the bamboo. I told them your name. And still you sent silver to buy me out.');
      await s.say('chaogai', 'They beat it out of you, Brother Bai. Any man would have talked. You carried the wine up Yellow Earth Ridge for us — you are one of us, and you always were.');
      await s.jump('bsh'); await s.emote('bsh', 'note');
      await s.say('baisheng:smile', 'Then the Daylight Rat is yours, Brother, for good! ...Is there wine? The prison wine was all water.');
      s.emote('lth', 'note'); await s.emote('wyh', 'note');
      await s.join('baisheng');
      s.walkTo('bsh', 13, 8); s.face('bsh', 'up');
      await s.say('chaogai', 'We have a home, and silver, and brothers. But we owe our lives to Song Jiang of Yuncheng, who rode through the heat to warn us — and to Zhu Tong and Lei Heng, who let us go. We must not forget them.');
      await s.say('liutang', 'Let me take him a letter, and a hundred taels of gold.');
      await s.say('wuyong:concerned', 'Go, then. But be careful in Yuncheng. Your face is on every wall.');
      s.flag('ch5_done');
      s.cameraReset();
      await s.endChapter();
      if (WM.data.chapters[6].begin) await WM.data.chapters[6].begin(s);
    } }
  ]);
})();
