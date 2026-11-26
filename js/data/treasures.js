// Things left lying in out-of-the-way corners: a glint on the ground that can be picked up once. Each lies on open ground
// the player can reach, away from any scene. { map, x, y, what they find, item, n | gold }
'use strict';
(function () {
  var L = WM.data.treasures = [];
  function t(map, x, y, line, item, n) { L.push(typeof item === 'number' ? { map: map, x: x, y: y, line: line, gold: item } : { map: map, x: x, y: y, line: line, item: item, n: n || 1 }); }

  // --- Shi Jin, Lu Zhishen, Lin Chong ---
  t('shivillage', 38, 10, 'A purse has slipped down behind the reeds.', 60);
  t('shivillage', 27, 4, 'Someone\'s lunch, still wrapped in a lotus leaf.', 'bun', 3);
  t('weizhou', 40, 17, 'A jar of salve, dropped by a soldier.', 'medicine', 2);
  t('weizhou', 1, 1, 'A pair of good sandals hangs forgotten on the wall.', 'straw');
  t('yanmen', 30, 1, 'A carved pendant glints under the trees.', 'jadering');
  t('wutai_town', 2, 5, 'A jug of wine, hidden from the abbot.', 'wine', 2);
  t('wutai', 4, 5, 'An old patched kasaya, folded with care.', 'monkrobe');
  t('peach', 4, 7, 'A buried jar of silver — a bandit\'s, no doubt.', 90);
  t('waguan', 17, 2, 'In the ruins, a charm the robbers could not read.', 'soulcharm');
  t('xiangguo', 8, 4, 'A pilgrim left incense here, unburnt.', 'incense');
  t('boarforest', 38, 14, 'Beneath the roots, a paper of salve.', 'medicine', 2);
  t('chaimanor', 34, 23, 'One of Chai Jin\'s guests has mislaid his purse.', 150);
  t('cangzhou', 1, 8, 'A felt hat with a red tassel, blown against the bank.', 'leathercap');
  t('zhugui', 29, 8, 'A bundle hidden among the reeds.', 'menghan', 2);
  // --- Yang Zhi, Chao Gai, Song Jiang, Wu Song ---
  t('daming', 53, 2, 'A pair of iron bracers, left on the drill-ground side.', 'gauntlet');
  t('daming', 2, 13, 'A purse under a tree root.', 320);
  t('dongxi', 24, 2, 'A jar of village wine, cooling in the shade.', 'goodwine');
  t('shijie', 21, 24, 'A round rattan shield, washed up in the reeds.', 'rattan');
  t('erlong', 26, 8, 'A robber\'s hoard, under a flat stone.', 260);
  t('yuncheng', 42, 1, 'A wooden amulet, tied to a nail.', 'amulet');
  t('songfarm', 10, 1, 'A wild root, thick as a thumb.', 'ginseng');
  t('jingyang', 25, 21, 'A hunter\'s flask of tiger-bone wine.', 'tigerwine', 2);
  t('yanggu', 28, 8, 'A small purse lies in the alley.', 200);
  t('crossslope', 26, 1, 'A traveller\'s pack. The traveller is not coming back for it.', 'lamellar');
  t('mengzhou', 52, 27, 'A lost helmet, hardly dented.', 'ironhelm');
  t('centipede', 20, 16, 'A Daoist\'s charm, caught on a thorn.', 'soulcharm');
  // --- Qingfeng, Xunyang, the Heavenly Books ---
  t('qingfengshan', 23, 10, 'A merchant\'s strongbox, already broken open. They missed some.', 420);
  t('qingfeng', 40, 1, 'A fire pot from the fort\'s store.', 'firepot', 2);
  t('jieling', 9, 3, 'Roots and herbs, gathered and dropped in a hurry.', 'medicine', 4);
  t('jieyang', 43, 21, 'A silver hairpin, half in the mud.', 'hairpin');
  t('jiangzhou', 55, 35, 'A paper horse charm, snagged under the wall.', 'legcharm');
  t('whitedragon', 29, 1, 'A wild ginseng root.', 'ginseng');
  t('huandao', 30, 1, 'Offerings, long forgotten.', 'incense', 2);
  t('yishui', 18, 9, 'A purse, with the bones of the one who hid it.', 500);
  t('cuiping', 21, 12, 'A soul-calling charm left at an untended grave.', 'soulcharm');
  // --- the campaigns ---
  t('jizhou_n', 1, 1, 'A tall shield bound with iron, stood against the wall.', 'ironshield');
  t('lijia', 22, 1, 'One of Li Ying\'s stewards has lost his purse.', 640);
  t('dengzhou', 19, 13, 'A hunter\'s store of tiger-bone wine.', 'tigerwine', 3);
  t('erxian', 24, 1, 'A Daoist crown, hung on a pine for whoever needs it.', 'daoistcrown');
  t('qingzhou', 59, 39, 'An army purse, dropped in the rout.', 900);
  t('xiyue', 31, 6, 'A bundle of temple incense.', 'templeincense');
  t('mangdang', 23, 6, 'A suit of foot-soldier\'s iron armour.', 'brigandine');
  t('taishan', 10, 4, 'A jade-plaque belt, some official\'s offering to the god.', 'beltjade');
  t('hangzhou', 45, 29, 'A general\'s helm with phoenix wings, on the bank of the lake.', 'phoenixhelm');

  L.forEach(function (c, i) {
    c.id = 'tr_' + c.map + '_' + c.x + '_' + c.y;
    WM.defEvents(c.map, [{ id: c.id, x: c.x, y: c.y, trigger: 'check', once: true, treasure: true, run: async function (s) {
      s.sfx('chest');
      await s.say(null, c.line);
      if (c.gold) await s.gold(c.gold); else await s.give(c.item, c.n);
    } }]);
  });
})();
