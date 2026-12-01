// Chapter 19 — "The Grand Assembly" (novel chapter 71).
// The Luotian rite; the fire from heaven and the stone tablet; He Xuantong reads the tadpole script; the oath in the
// Hall of Loyalty; the Double Ninth feast, the song of amnesty, and Li Kui's rage.
'use strict';
(function () {
  var S = WM.S;
  WM.npc('hexuantong', 'He Xuantong', { skin: '#e8c0a0', hair: '#c8c8c0', hairStyle: 'daoist', beard: 'long', beardColor: '#d8d8d0', body: '#3a4a7a', trim: '#e8d8a0', face: 'long', eyes: 'narrow' }, { face: true });

  WM.data.chapters[19].begin = async function (s) {
    await s.chapter(19);
    s.party(['songjiang', 'lujunyi', 'wuyong', 'gongsunsheng', 'guansheng', 'linchong']); s.setLeader('songjiang'); s.flag('protagonist', 'songjiang');
    await s.warp('liangshan_in', 15, 4, 'down', { noFade: true });   // Song Jiang on the dais, before the chairs
    s.camera(15, 7, 0.05);
    s.spawn('gs', 'gongsunsheng', 15, 7, 'up'); s.spawn('lu', 'lujunyi', 13, 6, 'right'); s.spawn('wy', 'wuyong', 17, 6, 'left');
    await s.fadeIn(1);
    await s.say('songjiang', 'Brothers. Since the day we came together, we have never lost one of our number in battle — save Brother Chao Gai. Heaven has protected us. Let us hold a great Luotian rite, to thank Heaven and Earth, to pray for the emperor\'s pardon, and to bring peace to the souls of all who have died by our hands.');
    await s.narrate('On the fifteenth day of the fourth month, Gongsun Sheng and forty-eight Daoists began the rite in the Hall of Loyalty.');
    var dao = WM.data.troop(s, 'dao', 'daoist', [[12, 8], [13, 9], [17, 9], [18, 8], [14, 10], [16, 10]], 'up');
    s.face('gs', 'up');
    s.sfx('bell'); await s.emote('gs', 'note', 1.2);
    dao.forEach(function (k) { s.emote(k, 'note', 1.2); });
    await s.say('gongsunsheng', '(chanting before the altar) ...To the Three Pure Ones, to the Jade Emperor, to the stars of the Northern Dipper — we, the brothers of Liangshan, burn incense and fast...');
    s.sfx('bell'); await s.wait(0.6);
    await s.say(null, '(Banners are hung, incense burns day and night, and the chiefs fast for seven days.)');
    s.night(true); s.music('palace');
    s.sfx('wind'); await s.shake(2, 0.6);
    dao.forEach(function (k) { s.emote(k, '!', 0.8); });
    await s.narrate('On the seventh night, in the third watch, there was a sound in the north-west of the sky like a bolt of silk being torn. A gate of heaven opened, blazing so bright no one could look at it, and out of it rolled a ball of fire. It circled the altar three times and plunged into the earth south of the hall.');
    s.sfx('thunder'); await s.flash(); await s.shake(8, 0.8);
    await s.say('songjiang:shock', 'Dig there! Quickly!');
    dao.forEach(function (k, i) { s.despawn(k, { to: [15 + (i % 2), 16] }); });   // the Daoists file out of the hall after him
    await s.wait(0.8);
    await s.fadeOut(0.6);
    WM.data.clear(s, ['gs', 'lu', 'wy']); s.cameraReset();
    await s.warp('liangshan', 31, 15, 'up', { noFade: true });
    var dg = WM.data.troop(s, 'dg', 'outlaw', [[30, 13], [33, 13], [31, 12]], 'down');
    var dao2 = WM.data.troop(s, 'dq', 'daoist', [[27, 16], [35, 16], [30, 17]], 'up');   // the Daoists, come out of the hall to watch
    s.spawn('gs', 'gongsunsheng', 29, 15, 'up'); s.spawn('lu', 'lujunyi', 34, 15, 'up'); s.spawn('wy', 'wuyong', 28, 15, 'up');
    await s.fadeIn(0.6);
    for (var di = 0; di < 3; di++) { dg.forEach(function (k) { s.jump(k, 3); }); s.sfx('earth'); await s.wait(0.5); }
    s.flag('stage:digpit'); s.refreshMap();   // the hole opens up
    s.sfx('block'); await s.shake(2, 0.2);
    await s.say('outlaw', 'Stone! The spades have hit stone — three feet down!');
    if (dg.indexOf('dg1') !== -1) { await s.walkTo('dg1', 35, 13); s.face('dg1', 'left'); }
    s.sfx('earth'); await s.shake(3, 0.4);
    dg.forEach(function (k) { s.jump(k, 5); });
    s.flag('stage:tablet'); s.refreshMap();   // heaved up out of the hole and set on its end
    dao2.forEach(function (k) { s.emote(k, '!'); }); await s.emote('player', '!');
    await s.say('wuyong', 'A tablet... carved on every side with characters like the tracks of tadpoles. I cannot read a word of it.');
    await s.say('lujunyi', 'Nor I. Does any man here know this script?');
    WM.data.clear(s, dg);
    s.spawn('he', 'hexuantong', 35, 14, 'left');
    await s.walkTo('he', 32, 15);
    await s.say('hexuantong', 'My family has handed down a book of the ancient heavenly script. I can read it. ...On the front: "Act on Heaven\'s Behalf." On the side: "Loyalty and Righteousness, Both Complete." And here are names — thirty-six stars of Heaven, seventy-two stars of Earth.');
    await s.narrate('He Xuantong read out the names, and Xiao Rang wrote them down in a fair hand. The first was the Chief Star of Heaven: Song Jiang, the Timely Rain. The second, the Ruling Star of Heaven: Lu Junyi, the Jade Qilin. The third, the Resourceful Star of Heaven: Wu Yong. And so on, one hundred and eight names — every chief in the hall.');
    s.flag('grand_assembly');
    await s.tablet();
    s.despawn('he', { leave: true });
    dao2.forEach(function (k) { s.despawn(k, { leave: true }); });
    await s.fadeOut(0.6);
    WM.data.clear(s, ['gs', 'lu', 'wy']);
    s.unflag('stage:digpit'); s.unflag('stage:tablet');   // the pit closes and the tablet takes its permanent spot
    await s.warp('liangshan_in', 15, 4, 'down', { noFade: true });
    s.camera(15, 7, 0.05);
    s.spawn('gs', 'gongsunsheng', 13, 6, 'right'); s.spawn('lu', 'lujunyi', 15, 7, 'up'); s.spawn('wy', 'wuyong', 17, 6, 'left');
    await s.fadeIn(0.6);
    await s.say('songjiang', 'So we were stars in heaven before we were men on earth, and Heaven has set our places. Let no brother quarrel over high or low. ...Kneel with me. We swear: to act on Heaven\'s behalf, to keep the land safe and the people at peace; to keep loyalty and righteousness in our hearts and win merit for the state. Whoever breaks this oath, may Heaven strike him down, and may he never be born a man again.');
    await s.narrate('One hundred and eight voices swore it together. The apricot-yellow banner "Act on Heaven\'s Behalf" was raised before the Hall of Loyalty, with two red banners beside it: "Protector of Righteousness, of Shandong" and "Jade Qilin of Hebei." The chiefs were given their posts — the six passes, the eight camps, the cavalry and the foot, the navy and the scouts, the smiths, the tailors, the doctors and the clerks.');
    s.night(false);
    s.music('castle');
    // months later: the feast of the Double Ninth (told over black, the hall set for the feast when the light comes up)
    await s.fadeOut(0.8); WM.data.clear(s, ['gs', 'lu', 'wy']);
    await s.narrate('On the Double Ninth, the festival of the chrysanthemums, there was a great feast. Song Jiang, drunk, wrote a song to the tune "The River Runs Red."');
    s.flag('stage:feast'); s.refreshMap();   // the table of wine and dishes before the dais
    s.spawn('ws', 'wusong', 13, 8, 'right'); s.spawn('lk', 'likui', 18, 8, 'left'); s.spawn('lz', 'luzhishen', 14, 9, 'up');
    s.spawn('yh', 'yuehe', 16, 9, 'up');
    s.spawn('k1', 'linchong', 12, 9, 'up'); s.spawn('k2', 'huarong', 19, 9, 'up'); s.spawn('k3', 'daizong', 16, 10, 'up');   // (at the feast from the start)
    await s.fadeIn(0.8);
    await s.emote('player', 'heart');
    await s.say('songjiang', 'Brother Yue He — you have the finest voice on the mountain. Sing it for us.');
    // Yue He sings, strolling the open floor before the chiefs as the tune goes on
    s.music('opera'); s.sfx('bell');
    await s.walkTo('yh', 16, 11); s.emote('yh', 'note', 1.4);
    await s.walkTo('yh', 13, 11); s.face('yh', 'up'); await s.emote('yh', 'note', 1.4);
    s.emote('ws', 'note'); s.emote('lz', 'note');
    await s.walkTo('yh', 18, 11); s.face('yh', 'up'); await s.emote('yh', 'note', 1.4);
    await s.walkTo('yh', 16, 10); s.face('yh', 'up');
    await s.say('yuehe', '(singing) "...My heart is set on loyalty, to quell the land\'s unrest... I wait only for the emperor\'s word — for the pardon to come down, and my heart to be at peace..."');
    s.music('castle');
    s.despawn('yh', { leave: true });
    await s.emote('ws', 'anger'); await s.emote('lk', 'anger');
    await s.say('wusong:angry', 'Pardon today, pardon tomorrow! It will only chill the brothers\' hearts!');
    await s.say('likui:angry', 'Pardon! Pardon! What damned pardon!');
    s.face('lk', 'down');   // (the table is right before him)
    await s.jump('lk', 8); s.sfx('hit'); await s.shake(5, 0.3);
    s.unflag('stage:feast'); s.refreshMap();   // over goes the table
    var f = WM.field, T = WM.TILE || 16;
    if (f && f.throwShot && f.map) [[13, 7], [15, 11], [19, 11], [14, 10], [20, 8], [16, 7]].forEach(function (p, i) { setTimeout(function () { f.throwShot(17 * T + 8, 9 * T + 6, p[0] * T + 8, p[1] * T + 12, 0.4); WM.audio.sfx(i % 2 ? 'block' : 'hit'); }, i * 70); });   // cups and dishes flying
    // everyone at the table jumps clear
    s.emote('ws', '!'); s.emote('lz', '!'); s.emote('k1', '!'); s.emote('k2', '!'); s.emote('k3', '!'); s.emote('player', '!');
    s.jump('k2', 6); s.walkTo('k2', 20, 10, { run: true });
    s.jump('k3', 6); s.walkTo('k3', 15, 11, { run: true });
    s.jump('lz', 4); s.walkTo('lz', 13, 10, { run: true });
    await s.jump('ws', 4);
    await s.wait(0.5);
    await s.say(null, '(Li Kui kicks over the table. Cups and dishes fly.)');
    await s.say('songjiang:angry', 'This black devil insults the court! Take him out and behead him!');
    ['ws', 'lz', 'k1', 'k2', 'k3'].forEach(function (k) { s.jump(k, 3); });
    s.walkTo('k1', 13, 6); await s.walkTo('k3', 15, 6); s.face('k1', 'up'); s.face('k3', 'up');   // they go up to the dais to beg
    await s.say('linchong', 'Brother — we beg you! He was drunk! Spare him!');
    await s.say('songjiang', '...Then lock him up until he is sober.');
    s.spawn('gd1', 'outlaw', 17, 11, 'up'); s.spawn('gd2', 'outlaw', 19, 11, 'up');
    s.walkTo('gd1', 18, 9); await s.walkTo('gd2', 19, 8);
    s.despawn('lk', { to: [16, 13] }); s.despawn('gd1', { to: [16, 13] }); s.despawn('gd2', { to: [17, 13] });
    ['k1', 'k2', 'k3'].forEach(function (k, i) { s.walkTo(k, [12, 19, 16][i], 11); });   // (back to their places, not gone)
    await s.say('luzhishen', 'The court is full of crooked officials, brother. A pardon won\'t wash them clean. If we take it, we\'ll be as dirty as they are. Better let each of us go his own way.');
    await s.say('songjiang:sad', 'The emperor is wise and good. It is only that the evil ministers hide the truth from him. One day the clouds will clear, and he will know our hearts.');
    s.despawn('ws', { leave: true }); s.despawn('lz', { leave: true }); ['k1', 'k2', 'k3'].forEach(function (k) { s.despawn(k, { leave: true }); });   // (out of the hall on foot)
    await s.fadeOut(0.8); await s.wait(0.4); await s.fadeIn(0.8);
    s.spawn('lk', 'likui', 16, 13, 'up');
    await s.walkTo('lk', 16, 10);
    await s.jump('lk');
    await s.say('likui:sad', '(kneeling, sober) Brother... I was drunk. I kicked the table. Chop my head off if you like — I won\'t complain.');
    await s.say('songjiang', 'Get up, Iron Ox. I forgive you. But hold your tongue about the pardon from now on.');
    s.despawn('lk', { leave: true });
    s.flag('ch19_free');
    await s.notice('All 108 Stars are gathered at Liangshan. Talk to your brothers, visit the workshops, and examine the Stone Tablet before the hall when you are ready to go on.', { auto: 4 });
  };
  WM.data.chapters[19].debugStart = async function (s) {
    S.newGame(); for (var i = 0; i <= 18; i++) s.flag((i ? 'ch' + i : 'pro') + '_done'); s.flag('castle'); s.flag('chaogai_dead'); s.flag('loyaltyhall');
    WM.data.charOrder.forEach(function (id) { S.recruit(id, 33); });
    WM.state.chars.songjiang.tal.head = 'heavenbook'; S.give('heavenbook', 1);
    WM.unlock('longhu', 'kaifeng', 'zhugui', 'yuncheng', 'jiangzhou', 'zhujia', 'gaotang', 'qingzhou', 'huazhou', 'daming', 'dongping', 'dongchang');
    await WM.data.chapters[19].begin(s);
  };

  WM.defEvents('liangshan', [
    { id: 'ch19_tablet', x: 31, y: 14, trigger: 'check', cond: function (S2) { return S2.has('ch19_free') && !S2.has('ch19_done'); }, run: async function (s) {
      var k = await s.ask(null, 'The Stone Tablet from Heaven. "Act on Heaven\'s Behalf." Is Liangshan ready to go on?', ['Go on (Chapter 20)', 'Not yet']);
      if (k !== 0) return;
      s.flag('ch19_done');
      await s.endChapter();
      if (WM.data.chapters[20].begin) await WM.data.chapters[20].begin(s);
    } }
  ]);
})();
