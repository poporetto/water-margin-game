// The fourth skill of every Star: their mastery, open at level 30 with a use or two until they rest. Mostly one great
// blow at one foe, or help for the party, so that it answers a chief rather than sweeping another line away.
// (The first three are in js/data/skills.js, which also explains the fields.)
'use strict';
(function () {
  var SK = WM.data.skills;
  function add(id, sk) { if (SK[id] && SK[id].length === 3) SK[id].push(sk); }
  function P(name, power, desc, x) { return Object.assign({ name: name, effect: 'phys', target: 'enemy1', power: power, desc: desc }, x || {}); }
  function PA(name, power, desc, x) { return P(name, power, desc, Object.assign({ target: 'enemyAll' }, x || {})); }
  function M(name, power, element, target, desc, x) { return Object.assign({ name: name, effect: 'damage', target: target, power: power, element: element, desc: desc }, x || {}); }
  function H(name, power, desc, x) { return Object.assign({ name: name, effect: 'heal', target: 'allyAll', power: power, element: 'heal', desc: desc }, x || {}); }
  function B(name, desc, x) { return Object.assign({ name: name, effect: 'buff', target: 'allyAll', status: 'atkUp', also: 'defUp', turns: 4, element: 'magic', desc: desc }, x || {}); }
  function R(name, power, desc) { return { name: name, effect: 'revive', target: 'allyKO', power: power, element: 'heal', desc: desc }; }
  function STUN(c) { return { status: 'sleep', statusChance: c || 0.5 }; }
  var SURE = { sure: true }, PIERCE = { pierce: true }, BL = { fx: 'blunt' }, AR = { shot: 'arrow', sure: true }, STN = { shot: 'stone', sure: true };
  function hits(n, x) { return Object.assign({ hits: n }, x || {}); }
  function scatter(n, x) { return Object.assign({ hits: n, scatter: true }, x || {}); }

  // ===================== The thirty-six Heavenly Spirits =====================
  add('songjiang', H('Brothers Until Death', 330, 'All men within the four seas are brothers: the whole party is healed and cured of ailments.', { cure: true }));
  add('lujunyi', P('Four Banners of the Qilin', 1.9, 'He turns the steel spear on one foe three times, as if four banners of challenge flew behind him.', hits(3)));
  add('wuyong', { name: 'Chain of Stratagems', effect: 'status', target: 'enemyAll', status: 'silence', statusChance: 0.85, element: 'wind', desc: 'Every one of their plans is answered before it is made: the enemy may be silenced and unable to use skills.' });
  add('gongsunsheng', M('True Law of Luo Zhenren', 620, 'thunder', 'enemy1', 'The rite of his master on Two Immortals Mountain, loosed upon one foe.', { screen: true }));
  add('guansheng', P('Sword of the War God', 5.4, 'The crescent blade falls once. Those who see it remember the hall of Lord Guan.', SURE));
  add('linchong', P('Snow on Mount Liang', 1.8, 'Cold, quiet and finished: three thrusts of the serpent spear at one foe, straight through armour.', hits(3, PIERCE)));
  add('qinming', P('Fire in the Thunder', 5.3, 'All the fury of the Thunderbolt in one blow of the mace that may leave a foe stunned.', STUN(0.5)));
  add('huyanzhuo', P('Snow-Treading Black Steed', 2.6, 'He gives the black steed her head, and both steel whips fall on one foe.', hits(2, BL)));
  add('huarong', P('Two Halberd Cords', 1.3, 'The arrow that parted two tangled halberds: five arrows at random foes, never missing.', scatter(5, AR)));
  add('chaijin', B('Blood of the Later Zhou', 'An emperor\'s blood does not bend: the party\'s attack and defence rise for longer.'));
  add('liying', P('Eagle of the Li Estate', 1.8, 'Three flying knives at one foe, from a hundred paces.', hits(3, { shot: 'arrow', sure: true })));
  add('zhutong', H('He Let His Friends Go', 300, 'A loyal heart bought at great cost: the whole party is healed and cured of ailments.', { cure: true }));
  add('luzhishen', P('The Qiantang Tide', 5.6, 'He hears the tide and knows himself: sixty-two catties of iron fall like the sea.', { fx: 'blunt', sure: true }));
  add('wusong', P('Jingyang Ridge', 1.15, 'Six blows of the fists, astride the tiger again.', hits(6, BL)));
  add('dongping', P('Thrice-Dauntless Spear', 1.9, 'Dauntless in love, in war and in song: three thrusts at one foe.', hits(3)));
  add('zhangqing', P('Not One Stone Wasted', 1.2, 'Six stones at random foes, and not one of them wasted.', scatter(6, STN)));
  add('yangzhi', P('Blade That Splits a Hair', 5.2, 'Laid edge up, it parts a blown hair. Swung, it parts armour.', PIERCE));
  add('xuning', P('Secret of the Hooked Lance', 1.8, 'Three strokes of the family art at one foe: hook, pull and thrust.', hits(3)));
  add('suochao', P('Axe in the Snowfield', 5.3, 'A charge through the Daming snow, and one fall of the golden axe.', SURE));
  add('daizong', B('Four Charms on Two Legs', 'He ties a paper horse to every leg in the party: attack and defence rise for longer.'));
  add('liutang', P('Moon Over the Ferry', 1.4, 'He brings the long sabre round four times at random foes.', scatter(4)));
  add('likui', P('Iron Ox Unbound', 1.15, 'Stripped to the waist, both axes whirling: seven blows at random foes.', scatter(7)));
  add('shijin', P('Nine Dragons Rising', 1.1, 'One cut for every dragon on his back — six at one foe, before it can blink.', hits(6)));
  add('muhong', P('No One Stops Him', 5.0, 'He goes through, not round: one blow at one foe that cannot miss.', SURE));
  add('leiheng', P('Two Zhang Across the Stream', 2.5, 'He leaps two zhang and lands two cuts on one foe.', hits(2)));
  add('lijun', R('Prince of Siam', 0.8, 'A man who always finds a way out by water brings a fallen comrade back with most of their strength.'));
  add('ruanxiaoer', P('Stand at Black Dragon Ridge', 5.1, 'He will not be taken: one thrust of the fish spear at one foe.', PIERCE));
  add('zhangheng', P('Plank-Knife at Midnight', 1.8, 'Three strokes of the boatman\'s knife at one foe, out of the dark.', hits(3)));
  add('ruanxiaowu', P('One Throw for Everything', 1.25, 'He stakes it all on one throw: five strikes at random foes.', scatter(5)));
  add('zhangshun', P('Spirit of West Lake', 5.2, 'White in the green water, he takes one foe from below. It cannot miss.', SURE));
  add('ruanxiaoqi', P('In the Rebel\'s Robe', 1.8, 'Laughing in a dragon robe not his own, he strikes one foe three times.', hits(3)));
  add('yangxiong', P('The Last Stroke', 5.2, 'An executioner needs only one.', SURE));
  add('shixiu', P('Alone on the Scaffold', 1.25, '"All the heroes of Liangshan are here!" Five cuts at random foes, by one man.', scatter(5)));
  add('xiezhen', P('Seventy-Catty Fork', 5.0, 'The weight of the fork and the mountain behind it, on one foe.', PIERCE));
  add('xiebao', P('Down the Cliff', 1.8, 'He comes down the cliff face on one foe with three thrusts of the fork.', hits(3)));
  add('yanqing', P('Geese of Two Immortals', 1.7, 'Three bolts at one foe, as when the geese fell from the autumn sky.', hits(3, AR)));

  // ===================== The seventy-two Earthly Fiends =====================
  add('zhuwu', B('Nine Palaces Formation', 'He sets the great formation: the party\'s attack and defence rise for longer.'));
  add('huangxin', P('Three Mountains Fall', 1.7, 'One blow for each mountain of Qingzhou.', hits(3)));
  add('sunli', P('Spear Right, Whip Left', 2.5, 'Spear and steel whip together, two heavy blows on one foe.', hits(2)));
  add('xuanzan', P('String of Pearls Arrows', 1.7, 'The archery that beat the foreign champion: three arrows at one foe.', hits(3, AR)));
  add('haosiwen', P('Dream of the Well Star', 4.9, 'Born under the Wood Dog, he strikes one foe with its whole weight.', PIERCE));
  add('hantao', P('Hundredth Victory', 4.9, 'One more to make the hundred: a blow that cannot miss.', SURE));
  add('pengqi', P('The Third Eye Opens', 4.9, 'He sees the gap no one else sees, and the three-pointed blade goes in.', PIERCE));
  add('shantinggui', M('Five Hundred in Black', 560, 'water', 'enemy1', 'Five hundred soldiers in black armour pour over one foe like a river in flood.'));
  add('weidingguo', M('Red Robes and Fire Gourds', 560, 'fire', 'enemy1', 'Every gourd his men carry, opened on one foe at once.'));
  add('oupeng', P('Wing Over the Yellow Gate', 1.7, 'He strikes one foe three times before his shadow has passed.', hits(3)));
  add('dengfei', P('Iron Chain at Dusk', 4.7, 'The chain takes one foe round the body and may leave them stunned.', STUN(0.5)));
  add('yanshun', P('Heart for the Wine', 4.9, 'What Song Jiang was almost served on Mount Qingfeng.', SURE));
  add('yanglin', P('Leopard in the Reeds', 1.25, 'He strikes out of cover, four times, at random foes.', scatter(4)));
  add('lingzhen', M('Gold-Wheel Cannon', 600, 'fire', 'enemy1', 'It carries fourteen li. Today the mark is one man.', { screen: true }));
  add('lufang', P('Wendi Reborn', 4.9, 'For one blow he is Lü Bu before Tiger Gate.', SURE));
  add('guosheng', P('Rengui in White', 4.9, 'For one blow he is Xue Rengui in white, alone before an army.', SURE));
  add('wangying', P('Stubborn Little Tiger', 1.2, 'He will not let go: four strikes at one foe.', hits(4)));
  add('husanniang', P('Twenty Gold Hooks', 4.8, 'The lasso flies, the hooks bite, and one foe is dragged from the saddle and may be stunned.', STUN(0.6)));
  add('baoxu', P('God of Death Comes Down', 4.9, 'The broad sword falls, and it does not ask who.', PIERCE));
  add('fanrui', M('Demon King\'s Repentance', 580, 'wind', 'enemy1', 'What he learned from Gongsun Sheng, turned on one foe.', { screen: true }));
  add('kongming', P('Comet Over Qingzhou', 4.8, 'A comet foretells a death. This one is very near.', SURE));
  add('kongliang', P('For Uncle Kong Bin', 4.8, 'He strikes one foe for the uncle in the prison of Qingzhou.', SURE));
  add('xiangchong', P('Nezha\'s Eight Arms', 1.15, 'Eight arms and a knife in each: six knives at random foes, never missing.', scatter(6, { shot: 'arrow', sure: true })));
  add('ligun', B('Five Hundred Shields', 'The round shields close over the party: its defence rises for longer.', { status: 'defUp', also: undefined, turns: 5 }));
  add('malin', H('Flute Over the Yellow Gate', 260, 'He plays until the tired stand up again: the whole party is healed and cured of ailments.', { cure: true }));
  add('tongwei', P('Out of the Cave', 1.7, 'Three strikes at one foe, out of dark water.', hits(3)));
  add('tongmeng', P('The River Turned Over', 1.25, 'He turns the river over, and four foes with it.', scatter(4)));
  add('mengkang', P('Keel-Breaker', 4.7, 'A shipwright knows where every hull is weak.', PIERCE));
  add('chenda', P('Over Nine Streams', 1.7, 'He leaps nine streams and lands three blows on one foe.', hits(3)));
  add('yangchun', P('White Scales', 4.6, 'The long blade coils and bites, and the bite is poisoned.', { status: 'poison', statusChance: 0.9 }));
  add('zhengtianshou', P('Hundred Rounds', 1.7, 'A silversmith\'s patience: three cuts at one foe, each in the same place.', hits(3)));
  add('taozongwang', B('Walls of Liangshan', 'He throws up an earth wall where there was none: the party\'s defence rises for longer.', { status: 'defUp', also: undefined, turns: 5 }));
  add('gongwang', P('Every Spear on the Saddle', 1.2, 'Four flying spears at random foes, and none left on the saddle.', scatter(4, { shot: 'arrow' })));
  add('dingdesun', P('Fork and Scar', 4.8, 'Every scar on his face taught him this one throw.', { shot: 'arrow', sure: true }));
  add('muchun', P('Paid Back in Jieyang', 4.7, 'He pays one foe back, with interest.', SURE));
  add('caozheng', P('Joint and Bone', 4.8, 'A butcher of five generations finds the joint in any armour.', PIERCE));
  add('songwan', P('First on the Mountain', 4.9, 'He was on Liangshan before the songs were. One towering blow.', SURE));
  add('duqian', P('Hand That Touches Heaven', 4.9, 'He reaches up, and brings the sky down on one foe.', SURE));
  add('xueyong', H('Plasters of Jieyang Market', 280, 'The best of the pack, and not for sale: the whole party is healed and cured of ailments.', { cure: true }));
  add('shien', H('Wine and Meat for Wu Song', 260, 'He serves the party as he served Wu Song in the Anping stockade: all are healed and cured.', { cure: true }));
  add('lizhong', H('Last of the Plasters', 260, 'He is tight with silver, but not today: the whole party is healed and cured of ailments.', { cure: true }));
  add('zhoutong', P('Roll Down the Back Slope', 1.2, 'Four blows at random foes on the way down Peach Blossom Mountain.', scatter(4)));
  add('tanglong', B('Hooked Lances for All', 'He forges all night: the party\'s attack and defence rise for longer.'));
  add('duxing', P('Debt to Yang Xiong', 4.7, 'A life owed, and paid in one blow.', SURE));
  add('zouyuan', P('Dragon Leaves the Wood', 4.8, 'He comes out of the trees at one foe and cannot be turned.', SURE));
  add('zourun', P('Horn Against Pine', 4.6, 'The horn of bone that broke a pine may leave a foe stunned.', Object.assign({}, BL, STUN(0.6))));
  add('zhugui', B('Arrow Across the Reeds', 'His whistling arrow brings the boats: the party\'s attack rises for longer.', { also: undefined, turns: 5 }));
  add('zhufu', H('Good Wine, This Time', 250, 'No drug in this jar: the whole party is healed and cured of ailments.', { cure: true }));
  add('caifu', P('Noon in Daming', 4.9, 'The drum has sounded. One stroke.', SURE));
  add('caiqing', P('Flower Behind the Ear', 4.8, 'He sets the flower straight, and then the sword comes down.', SURE));
  add('lili', R('Antidote of Jieyang Ridge', 0.7, 'What his inn puts to sleep, he can wake: a fallen comrade rises with most of their strength.'));
  add('liyun', P('Teacher\'s Sabre', 4.8, 'What he taught every constable in Yishui, done properly.', PIERCE));
  add('jiaoting', P('Three Generations of Holds', 4.7, 'The family hold, and no one knows it but the family. The foe may be stunned.', Object.assign({}, BL, STUN(0.5))));
  add('shiyong', P('All In', 1.2, 'Four cuts at random foes; he never could leave a table.', scatter(4)));
  add('sunxin', P('Yuchi\'s Younger Whip', 2.5, 'Two blows of the steel whip at one foe, in the style of Yuchi Gong.', hits(2, BL)));
  add('gudasao', P('Tigress at the Gate', 1.7, 'She throws off her outer coat and goes for one foe three times.', hits(3)));
  add('zhangqing2', H('Garden of Guangming Temple', 260, 'He was a gardener first: herbs and broth heal the whole party and cure its ailments.', { cure: true }));
  add('sunerniang', P('Buns of Cross Slope', 4.5, 'A knife dipped in the house recipe, poisonous to the last drop.', { status: 'poison', statusChance: 0.9, vfx: 'knife' }));
  add('wangdingliu', P('Faster Than the Thunder', 1.7, 'Three blows at one foe before the sound arrives.', hits(3, BL)));
  add('yubaosi', P('Great Banner of Zengtou', 4.9, 'Ten feet tall, with the whole banner-pole swung from the shoulder.', { fx: 'blunt', sure: true }));
  add('baisheng', H('Red Sun, Burning Like Fire', 240, 'He sings the song of the ridge and passes the clean bucket: all are healed and cured.', { cure: true }));
  add('shiqian', P('Fire on Jade-Cloud Tower', 1.1, 'A torch here, a torch there: six strikes at random foes.', scatter(6)));
  add('duanjingzhu', P('Horses from the North', 4.7, 'He drives the pick of the herd over one foe.', SURE));
  add('qiongying', P('Stone from a Dream', 5.0, 'The throw she learned asleep. It has never missed.', STN));
})();
