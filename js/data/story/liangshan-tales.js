// Liangshan tales: small scenes among the brothers at home in the fortress. Each waits until everyone in it has
// joined and is at Liangshan (not riding with the party); then they stand together beside a path with a "!" over
// the first of them, and talking to any of them plays it, once. A small gift at the end.
'use strict';
(function () {
  var S = WM.S;
  var C = function () { return WM.castle; };
  var home = function (id) { return C().has(id) && WM.state.party.indexOf(id) < 0; };
  var alive = function (id) { return !WM.state.dead[id]; };

  // who: the brothers in the tale (the first carries the "!"); at: where each stands; when: any further condition
  var TALES = [
    { id: 'happyforest', title: 'The Happy Forest, Again', who: ['shien', 'wusong'], at: [[8, 22], [9, 22]], give: ['tigerwine', 3], lines: [
      ['shien', 'Brother Wu Song, I have been thinking. A fortress of a hundred and eight heroes needs a tavern worthy of them.'],
      ['wusong', 'You lost the Happy Forest twice, Shi En. To Jiang the Door God, and then to Jiang the Door God again.'],
      ['shien:smile', 'And twice you won it back for me! Who would dare take a tavern from Liangshan?'],
      ['wusong', '...The Door God was big. But he went down at the third blow. I had drunk thirty bowls on the road that day — one at every inn. You remember.'],
      ['shien', 'Remember? I paid for them! Here. Tiger-bone wine, from my own jar. For the man who killed a tiger with his fists.'],
      ['wusong:smile', 'Give it to our brother here. I only need wine before a fight. I am at home.']] },
    { id: 'wildboar', title: 'Wild Boar Forest', who: ['luzhishen', 'linchong'], at: [[12, 22], [13, 22]], give: ['goodwine', 2], lines: [
      ['luzhishen', 'Brother Lin! Drink with me. You have the face of a man remembering something sad.'],
      ['linchong', 'Wild Boar Forest. The two guards had my feet in boiling water, and my head against a pine, and the staff raised...'],
      ['luzhishen:angry', 'And down from the trees came a monk with an iron staff, and the staff went into the ground instead of into you! Ha!'],
      ['linchong', 'You followed us all the way from the capital. Every night you slept near us, and we never saw you.'],
      ['luzhishen', 'A monk who follows the Buddha follows his friends too. The Buddha didn\'t mind. Well — he never said he minded.'],
      ['linchong:smile', 'Here, brother. Two jars of the good wine. He would want you to have them, and I would be ashamed to drink them in front of him.']] },
    { id: 'rematch', title: 'The White Streak and the Black Whirlwind', who: ['likui', 'zhangshun'], at: [[17, 22], [18, 22], [19, 22]], give: ['fishsoup', 4], lines: [
      ['likui:angry', 'Zhang Shun! Today we settle it. On dry land! No water!'],
      ['zhangshun', 'On the Xunyang River you beat me with your fists on the bank. In the river I dunked you till you drank half of it. We are even, brother.'],
      ['likui:angry', 'Even?! I saw fish swimming in my own eyes!'],
      ['zhangshun:smile', 'And then Song Jiang made us drink together, and you ate three bowls of my fish soup and asked for a fourth.'],
      ['likui', '...It was good soup.'],
      ['zhangshun', 'Then let us not fight. I will make the soup, you will eat it, and our brother here can carry some on the road.'],
      ['likui:smile', 'Hm! Fine! But one day — in a puddle! A small one!']] },
    { id: 'wrestling', title: 'Two Wrestlers', who: ['yanqing', 'jiaoting'], at: [[21, 22], [22, 22]], when: function () { return S.has('ch20_wrestle'); },   // (after Ren Yuan is thrown at Mount Tai)
      give: ['gauntlet', 1], lines: [
      ['jiaoting', 'They say the Prodigy threw the champion Ren Yuan off the stage at Mount Tai. Nobody throws Jiao Ting.'],
      ['yanqing:smile', 'Nobody? Li Kui says you threw him, once. Shall we see?'],
      ['jiaoting', 'Hah! Come!'],
      ['yanqing', '(The two of them circle, close, grip — and Jiao Ting goes over Yan Qing\'s hip and lands flat on his back in the grass.)'],
      ['jiaoting', '...How?'],
      ['yanqing', 'You lean in before you grip. A big man always does. Here — wear these when you train; they will save your knuckles while you learn to stop leaning.']] },
    { id: 'armour', title: 'The Goose-Feather Armour', who: ['xuning', 'shiqian'], at: [[28, 22], [29, 22], [30, 22]], give: ['lime', 3], lines: [
      ['xuning', 'Shi Qian. My armour has moved again. It was on its stand last night. This morning it was in the store, folded.'],
      ['shiqian', 'Folded nicely, though! You can\'t say I don\'t look after things.'],
      ['xuning:angry', 'You climbed into my house in the capital, over the beam, and took it out of its leather case while I slept. That is how I came to Liangshan at all!'],
      ['shiqian:smile', 'And look how well it turned out! Your hooked lances broke the chained horses. You\'re a hero. You should thank me.'],
      ['xuning', '...I do not know why I am not angrier.'],
      ['shiqian', 'Because I\'m charming. Here, brother — lime powder, from my own pocket. Throw it in a man\'s eyes and run. Never fails.']] },
    { id: 'flowers', title: 'Flowers for the Ten-Foot Blue', who: ['wangying', 'husanniang'], at: [[33, 22], [34, 22]], give: ['hairpin', 1], lines: [
      ['wangying', 'Sanniang! I picked these for you. Up on the hill. They are the reddest ones.'],
      ['husanniang', '...You fell off the hill picking them. I saw you.'],
      ['wangying', 'Only a little!'],
      ['husanniang', 'You were the first man I captured with my lasso, at the Zhu village. You went down like a sack of millet.'],
      ['wangying:smile', 'And now you are my wife! Song Jiang arranged it. The best thing he ever did.'],
      ['husanniang:smile', 'Hm. Give the flowers to me, then. And you, brother — take this hairpin. I do not wear such things. My sabres do not care how I look.']] },
    { id: 'swornbrothers', title: 'Brothers Sworn at Jizhou', who: ['yangxiong', 'shixiu'], at: [[38, 22], [39, 22]], give: ['medicine', 3], lines: [
      ['yangxiong', 'Shi Xiu. I have never said it properly. You told me the truth about my wife, and I believed her instead of you.'],
      ['shixiu', 'You were her husband. A husband wants to believe.'],
      ['yangxiong', 'You could have walked away from Jizhou. Instead you stayed and proved it, and saved my name.'],
      ['shixiu', 'We swore as brothers at the wine shop. When I swear, I mean it to the end.'],
      ['yangxiong', 'Then from now on, when you say a thing, I listen first and argue after.'],
      ['shixiu:smile', 'That will be a change! Here, brother — salve. We go in first in every fight, the two of us; you will need it more than we do.']] },
    { id: 'shijie', title: 'Fishing at Shijie', who: ['ruanxiaoer', 'ruanxiaowu', 'ruanxiaoqi'], at: [[19, 38], [20, 38], [21, 38]], give: ['fishsoup', 3], lines: [
      ['ruanxiaoer', 'Back home at Shijie the officials took every fish from the lake for their taxes. Here we catch what we like.'],
      ['ruanxiaoqi', 'And when the officials come, they end up in the lake themselves! Ha!'],
      ['ruanxiaowu', 'Remember when Wu Yong came to the village, pretending he wanted carp for a banquet? And talked us into robbing the birthday gifts over one jug of wine?'],
      ['ruanxiaoer', 'Best jug of wine we ever drank.'],
      ['ruanxiaoqi', 'Mother still talks about the night Chao Gai first came to the village. Every time.'],
      ['ruanxiaowu', '...Let\'s fish. Brother — take some of today\'s catch. Zhang Shun says it makes good soup.']] },
    { id: 'pupil', title: 'Wind, Sand and Thunder', who: ['gongsunsheng', 'fanrui'], at: [[53, 22], [54, 22]], when: function () { return WM.data.lsEastBuilt(); }, give: ['incense', 2], lines: [
      ['fanrui', 'Master, when I called the wind on Mount Mangdang, the sand flew so thick the sun went out. And you answered with thunder.'],
      ['gongsunsheng', 'You called the wind to frighten men. That is why it turned. A rite done in anger runs back to the one who made it.'],
      ['fanrui', 'Then what should I call it for?'],
      ['gongsunsheng', 'For nothing. Sit on this hill until you no longer want anything from it. Then the wind will come when you ask, because you will not need it.'],
      ['fanrui', '...That could take years.'],
      ['gongsunsheng:smile', 'My master needed forty. Here, brother — incense from the shrine. A still mind on the battlefield is worth a talisman.']] },
    { id: 'sister', title: 'A Sister\'s Husband', who: ['huarong', 'qinming'], at: [[42, 22], [43, 22]], give: ['jadering', 1], lines: [
      ['qinming', 'Hua Rong. Your sister asked me again whether you are eating properly.'],
      ['huarong:smile', 'Tell her I eat better than at Qingfeng Fort, where Liu Gao\'s wife kept trying to have Song Jiang hanged.'],
      ['qinming', 'I still cannot quite forgive the way you all brought me here. My house burned. My first wife...'],
      ['huarong', 'I know, brother. That was Song Jiang\'s darkest trick. He has never stopped being ashamed of it.'],
      ['qinming', 'And then he gave me your sister. She is kind. Kinder than I deserve.'],
      ['huarong', 'Then we are family twice over. Here — a ring of my sister\'s jade. She asked me to give it to whoever looks after you in a fight.']] },
    { id: 'treasury', title: 'Counting the Silver', who: ['jiangjing', 'chaijin'], at: [[26, 27], [26, 28]], give: [null, 500], lines: [
      ['jiangjing', 'Three thousand four hundred and twelve taels... and three coppers. Lord Chai, you have been giving the treasury away again.'],
      ['chaijin', 'A widow at the shore, whose son was taken for the Flower-and-Rock convoys. What should I have done?'],
      ['jiangjing', 'Written it down! The Divine Accountant cannot count silver that walks away without a receipt.'],
      ['chaijin:smile', 'At my manor in Cangzhou I gave away more than this every month. Lin Chong could tell you.'],
      ['jiangjing', 'At your manor you had a manor! ...Very well. Brother — Lord Chai has decided you need travelling money as well. I have decided not to argue.']] },
    { id: 'charms', title: 'The Magic Walking Charms', who: ['daizong', 'likui'], at: [[13, 33], [14, 33]], when: function () { return S.has('ch13_gsback'); },   // (after the journey to Mount Erxian)
      give: ['legcharm', 1], lines: [
      ['likui:angry', 'Dai Zong! Don\'t you dare put those paper charms on my legs again!'],
      ['daizong:smile', 'You ate beef behind my back on the road to Mount Erxian. The charms know. I told you: no meat while they are on.'],
      ['likui', 'My legs ran on by themselves for a whole day! Through a wood! Over a stream! I begged them to stop!'],
      ['daizong', 'And they stopped when you swore to eat only vegetables. Did you keep your oath?'],
      ['likui', '...There was a goose.'],
      ['daizong', 'Here, brother. A leg charm of the honest sort — it only makes you lighter on your feet. Do not let Li Kui near it.']] },
    { id: 'daming', title: 'Fifty Bouts at Daming', who: ['yangzhi', 'suochao'], at: [[18, 33], [19, 33]], give: ['tigerwine', 2], lines: [
      ['suochao', 'Yang Zhi! Do you remember the drill ground at Daming? Fifty bouts and neither of us could win!'],
      ['yangzhi', 'The Governor made us both captains on the spot. It was the last good day I had in the government\'s service.'],
      ['suochao', 'Then you lost the birthday gifts on Yellow Earth Ridge, and I chased you all over the north.'],
      ['yangzhi', 'Lost them to the men who now sit in this fortress drinking with me. Chao Gai\'s band drugged me with a bucket of wine.'],
      ['suochao:smile', 'Fifty-one bouts, someday?'],
      ['yangzhi:smile', 'When you are less impatient. Here, brother — tiger-bone wine. Suo Chao\'s, actually. He will not miss it.']] },
    { id: 'constables', title: 'Two Constables of Yuncheng', who: ['zhutong', 'leiheng'], at: [[29, 33], [30, 33]], give: ['soulcharm', 1], lines: [
      ['leiheng', 'Zhu Tong. Do you ever think about Yuncheng? We were the two best constables in the county.'],
      ['zhutong', 'And the two worst. I let Chao Gai out the back of his manor. You let him out the front.'],
      ['leiheng:smile', 'Then you let Song Jiang go from under his own floor. And I let you go when you freed me.'],
      ['zhutong', 'And in the end Li Kui killed the magistrate\'s little boy I was minding, so I could never go back. I wanted to kill him for it.'],
      ['leiheng', 'And now you sit at the same table. Strange world.'],
      ['zhutong', 'A charm, brother, from the shrine at home. The boy\'s mother gave it to me. Keep it for someone who can still be called back.']] },
    { id: 'physician', title: 'Carried over the River', who: ['andaoquan', 'zhangshun'], at: [[34, 33], [35, 33]], give: ['panacea', 1], lines: [
      ['andaoquan', 'You! The White Streak. You carried me through the Yangtze in midwinter on your back, and I have not been warm since.'],
      ['zhangshun:smile', 'Song Jiang had the carbuncle on his back, Doctor. There was no time for a boat.'],
      ['andaoquan', 'And before that you killed my... my friend at Jiankang, and wrote on the wall in her blood that I had done it, so I could never go home!'],
      ['zhangshun', 'She would have sold you to the boatman who robbed me. I did you a favour.'],
      ['andaoquan', '...It is the strangest favour anyone ever did me. Here, brother — one of my panaceas. Do not tell this fish I gave it to you.']] },
    { id: 'tavernkeepers', title: 'The Tigress and the Sun Brothers', who: ['gudasao', 'sunxin', 'sunli'], at: [[23, 27], [23, 28], [23, 29]], give: ['dumplings', 2], lines: [
      ['gudasao', 'Sun Xin! The dumplings! Sun Li, sit down, you are not on duty here.'],
      ['sunli', 'I was the garrison commander of Dengzhou, sister. I commanded men.'],
      ['gudasao', 'And I broke you both out of the prison with my knives in my sleeves. Who commands whom?'],
      ['sunxin', 'She does. She always has. Dumplings, brother?'],
      ['sunli:smile', 'When the Xie brothers were in the death cell, she put on her armour in the time it takes to boil a kettle.'],
      ['gudasao:smile', 'Two kettles. Here — take some dumplings. Sun Erniang\'s recipe, my hands. Better than both.']] },
    { id: 'forger', title: 'The Forged Letter', who: ['xiaorang', 'jindajian'], at: [[23, 15], [23, 16]], give: ['incense', 1], lines: [
      ['xiaorang', 'Jin Dajian. I still dream about that letter. The one we forged in Cai Jing\'s hand, to save Song Jiang at Jiangzhou.'],
      ['jindajian', 'Your hand was perfect. My seal was perfect. And Wu Yong had told us to use the wrong seal.'],
      ['xiaorang', 'The son\'s seal, on a letter from the father. Huang Wenbing saw it at once. They nearly took off Song Jiang\'s head.'],
      ['jindajian', 'Wu Yong blames himself. He should. A perfect forgery of the wrong thing is worse than a bad one.'],
      ['xiaorang:smile', 'Now we carve seals for the brothers\' tablets instead. Much safer. Here — incense, carved with your name. Burn it when your spirit flags.']] },
    { id: 'shaohua', title: 'The Old Brothers of Mount Shaohua', who: ['shijin', 'zhuwu', 'chenda'], at: [[26, 17], [26, 18], [26, 19]], give: ['goodwine', 1], lines: [
      ['chenda', 'Young Master Shi! Do you remember? I rode down to your village to rob it, and you knocked me off my horse.'],
      ['shijin:smile', 'And Zhu Wu and Yang Chun came to beg for your life, and offered to die with you.'],
      ['zhuwu', 'It was a stratagem. We had nothing else. Bitter flesh — they would rather die than live without their brother.'],
      ['shijin', 'It was not a stratagem. You meant it. That is why I let him go. And that is why my house burned, in the end.'],
      ['chenda', '...Yang Chun says he is sorry about the house. He just does not say much.'],
      ['shijin', 'Nine dragons on my back, and three brothers on Mount Shaohua. I would not trade them. Here — wine, from the old mountain.']] },
    { id: 'jadelion', title: 'The Jade Lion', who: ['duanjingzhu', 'huangfuduan'], at: [[38, 33], [37, 33]], give: [null, 300], lines: [
      ['duanjingzhu', 'Huangfu Duan, tell me honestly. The Jade Lion. Was it the finest horse in the north?'],
      ['huangfuduan', 'From what you say of it: a white horse, a thousand li a day, and it threw every man but the Prince of the Jin. Yes. Very fine.'],
      ['duanjingzhu:angry', 'I stole it for Song Jiang. And the Zeng family stole it from me at Zengtou. And then Chao Gai rode against them for it, and...'],
      ['huangfuduan', 'And an arrow found him. I know, brother. It is no horse\'s fault.'],
      ['duanjingzhu', 'I still look for it in every herd we take.'],
      ['huangfuduan:smile', 'Then come to the stables with me tomorrow and help me with the colts; we will find you another to love. Brother, here — a little silver for the feed merchants.']] },
    { id: 'master', title: 'Master and Servant', who: ['yanqing', 'lujunyi'], at: [[26, 14], [27, 14]], give: ['ginseng', 1], lines: [
      ['lujunyi', 'Xiao Yi. When Li Gu and my wife had me taken, and the guards were about to kill me in the forest, an arrow came out of the trees.'],
      ['yanqing', 'My crossbow, master. I had followed you since the yamen.'],
      ['lujunyi', 'I had driven you out of my house, on Li Gu\'s word. You were a beggar in the streets. And still you came.'],
      ['yanqing', 'You raised me from a child. What is a little driving out, against that?'],
      ['lujunyi', 'I was the richest man in Daming, and I was a fool. My only real wealth was the boy I took in.'],
      ['yanqing:smile', 'The master is talking foolishly again. Brother, here: ginseng from the master\'s old stores. He will not admit he bought it for me.']] },
    { id: 'go', title: 'A Game of Weiqi', who: ['wuyong', 'zhuwu'], at: [[33, 14], [34, 14]], when: function () { return S.has('camp_open'); },   // (once Zhu Wu has the expeditions)
      give: ['incense', 2], lines: [
      ['zhuwu', 'You play the corners like a man robbing birthday gifts. Quick in, quick out, and leave the other fellow holding an empty box.'],
      ['wuyong:smile', 'And you play the centre like a man who has read every book on formations and trusts none of them.'],
      ['zhuwu', 'A formation is a poem written with men. But the men are not words; they bleed. I do not like to waste them.'],
      ['wuyong', 'That is why Song Jiang gave you the expeditions. I win battles. You make sure we can afford them.'],
      ['zhuwu', 'Your move.'],
      ['wuyong', '...I think I have lost. Do not tell Li Kui. Brother, take some incense — we burn it to think, and today it has done me no good at all.']] },
    { id: 'yellowearth', title: 'Yellow Earth Ridge', who: ['baisheng', 'liutang'], at: [[37, 14], [38, 14]], give: ['menghan', 2], lines: [
      ['baisheng', 'Red-Haired Devil, I still have the shoulder-pole. The one I carried the wine up Yellow Earth Ridge on.'],
      ['liutang', 'Two buckets, and the soldiers so hot and thirsty they would have drunk mud. And Wu Yong dropping the drug in with his ladle while we argued about the price.'],
      ['baisheng:smile', 'Yang Zhi made them wait and wait. Then he drank too!'],
      ['liutang', 'A hundred thousand strings of the Prime Minister\'s birthday present. And they caught you first, Daylight Rat, and you told them everything.'],
      ['baisheng', '...They beat me a lot. Here, brother — two packets of the very same drug. For old times\' sake.']] },
    { id: 'kitchen', title: 'Honest Meat', who: ['sunerniang', 'wusong'], at: [[58, 22], [59, 22]], when: function () { return WM.data.lsEastBuilt(); }, give: ['dumplings', 3], lines: [
      ['sunerniang', 'Brother Wu Song! Try one. Pork. Only pork.'],
      ['wusong', 'At Cross Slope you served me dumplings with a hair in them. A man\'s hair.'],
      ['sunerniang:smile', 'And you pretended to drink my drugged wine, and fell down, and when I came to lift you, you caught me round the waist and threw me on the floor!'],
      ['wusong', 'Your husband came home just in time to beg for your life.'],
      ['sunerniang', 'Zhang Qing has a soft heart. Now we are sworn sister and brother, and I cook honest food for a hundred and eight heroes.'],
      ['wusong:smile', '...They are good dumplings. Brother, take some. I will be coming back for more.']] },
    { id: 'dice', title: 'The Short-Lived Second Brother', who: ['ruanxiaowu', 'lijun'], at: [[64, 22], [65, 22]], when: function () { return WM.data.lsEastBuilt(); }, give: [null, 200], lines: [
      ['lijun', 'Ruan Xiaowu. They tell me you won a boat from Tong Meng last night. A whole boat.'],
      ['ruanxiaowu:smile', 'A small boat. And he wanted to bet it.'],
      ['lijun', 'Give it back. We need every boat on the water.'],
      ['ruanxiaowu', 'Back home at Shijie my mother pawned her hairpins to pay my gambling debts. I swore I would stop.'],
      ['lijun', 'And did you?'],
      ['ruanxiaowu', 'For three days. ...All right, all right. Here, brother — my winnings. Give them to someone who will spend them on something better than dice.']] }
  ];

  // People standing for an event vanish when its condition turns false; at the end of a scene, have them walk off
  // instead. Each is swapped for a stand-in on the same tile, which the scene then sends away (a new party member
  // falls in with the leader rather than leaving). match(actor) picks them out.
  WM.data.walkOff = function (s, match, opt) {
    var f = WM.field; if (!f || !f.actors) return;
    f.actors.filter(function (a) { return a.ev && !a.ev.temp && a.visible && match(a); }).forEach(function (a, i) {
      var t = a.tile(), who = a.sheetId, key = 'walkoff_' + who + '_' + i;
      f.actors = f.actors.filter(function (o) { return o !== a; });
      var b = f.addActor(key, who.replace(/^npc:/, ''), t.x, t.y, a.dir); b.sheetWho = who;
      s.despawn(key, opt || { leave: true });
    });
  };

  // ---------------- events ----------------
  var evs = [];
  // a tale can be played when all its brothers are at home; a brother wanted by two at once is in the earlier one
  var possible = function (t) {
    var st = WM.state;
    if (!st || !st.flags.castle || st.flags.lsWangLun || st.flags['stage:noresidents'] || st.flags['tale:' + t.id]) return false;
    return t.who.every(function (id) { return alive(id) && home(id); }) && (!t.when || t.when());
  };
  var readyTale = function (t) {
    if (!possible(t)) return false;
    for (var i = 0; TALES[i] !== t; i++) if (TALES[i].who.some(function (id) { return t.who.indexOf(id) >= 0; }) && possible(TALES[i])) return false;
    return true;
  };
  // (so Lin Chong is not on the drill ground and in a tale at the same time)
  WM.data.lsTaleBusy = function (id) { return TALES.some(function (t) { return t.who.indexOf(id) >= 0 && readyTale(t); }); };
  TALES.forEach(function (t) {
    var flag = 'tale:' + t.id;
    var ready = function () { return readyTale(t); };
    var run = async function (s) {
      await s.narrate('— ' + t.title + ' —');
      for (var i = 0; i < t.lines.length; i++) {
        var ln = t.lines[i];
        if (/^\(/.test(ln[1])) await s.narrate(ln[1].replace(/^\(|\)$/g, '')); else await s.say(ln[0], ln[1]);
      }
      WM.data.walkOff(s, function (a) { return a.ev.tale === t.id; });   // (off about their business, not vanishing)
      s.flag(flag);
      if (t.give[0]) await s.give(t.give[0], t.give[1]); else await s.gold(t.give[1]);
    };
    t.who.forEach(function (id, i) {
      var p = t.at[i], first = i === 0, other = t.at[first ? 1 : 0];
      evs.push({ id: 'tale_' + t.id + (first ? '' : '_' + i), x: p[0], y: p[1], char: id, tale: t.id,
        dir: other[0] > p[0] ? 'right' : other[0] < p[0] ? 'left' : other[1] > p[1] ? 'down' : 'up',
        markEmote: first ? '!' : undefined, markAt: first ? p : undefined,
        cond: ready, run: run });
    });
  });
  WM.defEvents('liangshan', evs);
  WM.data.lsTales = TALES;
})();
