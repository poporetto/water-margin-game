// Weizhou, a garrison town of the north-west frontier. Chapters 1–2.
'use strict';
(function () {
  var L = WM.mapLib;
  var g = L.grid(42, 32, '.');
  g.border('#', 1, [{ side: 's', from: 19, to: 22 }]);
  g.rect(19, 31, 4, 1, 'G');
  // streets
  g.rect(19, 10, 4, 21, '=');   // (the high street runs up from the gate and ends at the cross street; no gate on the north wall)
  g.rect(6, 10, 27, 2, '=');   // (the cross street runs between the tea house and Pan's tavern lanes)
  g.rect(6, 24, 29, 2, ':');
  // a canal with the Zhuangyuan Bridge
  g.rect(1, 15, 40, 2, '~');
  g.rect(19, 15, 4, 2, 'B'); g.rect(31, 15, 2, 2, 'B');
  g.vline(31, 12, 14, ':'); g.vline(32, 12, 14, ':'); g.vline(31, 17, 23, ':'); g.vline(32, 17, 23, ':');
  // north side
  var tea = g.house(2, 3, 8, 5, { roof: '^', door: 4, windows: [1, 6] });
  var garrison = g.house(11, 2, 7, 6, { roof: 'v', wall: 'R', door: 3 });
  var pan = g.house(25, 2, 11, 6, { roof: 'v', door: 5, windows: [1, 3, 7, 9], windowsUpper: [2, 8] });
  g.set(24, 5, 'L'); g.set(36, 5, 'L');
  g.stamp(37, 2, ['T.', 'fT', 'T.']);
  g.stamp(19, 2, ['T..f', '.f.T', 'T...']);   // a little grove where the high street stops short of the north wall
  g.set(tea.x + 1, tea.y + 1, 'J');   // a wine banner at the teahouse door
  [tea, garrison, pan].forEach(function (d) { g.vline(d.x, d.y + 1, 9, ':'); });
  // market square
  g.rect(23, 12, 7, 2, '=');
  g.stamp(24, 12, ['u.u.u']);   // market stalls
  // south side
  var inn = g.house(2, 18, 9, 5, { roof: 'z', door: 4, windows: [1, 7] });
  var butcher = g.house(25, 18, 8, 5, { roof: 'z', door: 3, windows: [1] });   // (a step narrower, so the house beside it gets a full front)
  g.stamp(26, 23, ['jj..j']);
  var house1 = g.house(12, 18, 6, 5, { roof: '^', door: false, windows: [1, 4] });
  g.house(34, 18, 6, 5, { roof: 'z', door: false, windows: [2] });
  [inn, butcher].forEach(function (d) { g.vline(d.x, d.y + 1, 23, ':'); });
  g.stamp(3, 26, ['T..f..T...TT.', '..f......f...', 'T....T.....T.']);
  g.stamp(26, 26, ['f..T..f..T..T', '...........f.', 'T..f..T......']);
  for (var y = 22; y < 30; y += 5) { if (y >= 10 && y <= 17) continue; g.set(18, y, 'L'); g.set(23, y, 'L'); }
  g.set(17, 29, 'I');
  WM.defMap('weizhou', {
    name: 'Weizhou', keepFlankingLanterns: true, theme: 'autumn', music: 'market', rows: g.rows(), battleBg: 'town', spawn: [20, 29],
    exits: [WM.toWorld('weizhou', 19, 31, 4, 1)]
  });

  var I = L.grid(64, 26, 'x');
  var R = {};
  R.tea = I.room(1, 1, 12, 8, { wall: 'plank' }); I.stamp(2, 3, ['h.茶L..L.h.', '.¤......¤.', 't...t...t.', '....¤.....', '..........']);
  R.garrison = I.room(14, 1, 10, 8, { floor: 'N', wall: 'stone' }); I.stamp(15, 3, ['...A..h.', '⚔.......', '..t..t..', '..¤..¤..', 'j......j']);
  R.pan = I.room(25, 1, 18, 10, { wall: 'plank' }); I.stamp(26, 3, ['h.j.L......L.jh.', '..¤.............', '..t....t....t...', '..¤....¤....¤...', '..t....t....t...', '..¤....¤....¤...', 'cccc..........jj']);
  R.inn = I.room(44, 1, 12, 8, { wall: 'plank' }); I.stamp(45, 3, ['h..j.kk.kk', '.....kk.kk', 'cccc......', '.¤t.......', 'j.........']);
  R.butcher = I.room(1, 12, 12, 8, { wall: 'plank' }); I.stamp(2, 14, ['jj..hh..jj', '..........', '.cccccccc.', '灶.........', '盆.......糧.']);
  WM.defMap('weizhou_in', { name: '', interior: true, theme: 'autumn', music: 'market', rows: I.rows(), spawn: [6, 7] });
  var link = function (door, room) { L.link({ map: 'weizhou', x: door.x, y: door.y }, { map: 'weizhou_in', x: room.x, y: room.y }); };
  link(tea, R.tea); link(garrison, R.garrison); link(pan, R.pan); link(inn, R.inn); link(butcher, R.butcher);
  WM.data.weizhouRooms = R;
  WM.data.weizhouDoors = { tea: tea, garrison: garrison, pan: pan, inn: inn, butcher: butcher };

  WM.defEvents('weizhou', [
    L.sign('wzsign', 17, 29, 'Weizhou — garrison prefecture of the Jingyuan circuit, under the command of Minister Chong the Younger.'),
    // the town's talk moves on once Lu Da has killed the butcher and fled
    { id: 'wz1', x: 12, y: 9, npc: 'soldier', dir: 'down', cond: function (S2) { return !S2.has('ch2_fled'); }, text: ['Major Lu of the garrison? Big as a bear and twice as loud. Good man, though. Pays for his wine.'] },
    { id: 'wz1b', x: 12, y: 9, npc: 'soldier', dir: 'down', cond: function (S2) { return S2.has('ch2_fled'); }, text: ['Major Lu killed Zheng the butcher with three blows of his fist, and ran. The Commissioner was fond of him, too. Now there\'s a thousand strings on his head.'] },
    { id: 'wz2', x: 35, y: 9, npc: 'merchant', wander: true, text: ['Wool from the frontier, horses from the Xia! Weizhou is the last proper town before the passes.'] },
    { id: 'wz3', x: 9, y: 13, npc: 'oldwoman', cond: function (S2) { return !S2.has('ch2_fled'); }, text: ['That butcher by the bridge calls himself "Lord of the West" now. Lord! He was a pig-sticker when I was a girl.'] },
    { id: 'wz3b', x: 9, y: 13, npc: 'oldwoman', cond: function (S2) { return S2.has('ch2_fled'); }, text: ['"Lord of the West"! He lay in his own shop like one of his pigs. And old Jin and his girl got clean away. I won\'t pretend I wept.'] }
  ]);
  WM.defEvents('weizhou_in', [
    L.inn('wzinn', 47, 4, 15),
    L.save('wzrec', 53, 6),
    Object.assign(L.shop('wzshop', 30, 4, 'weizhou', 'waiter', 'Food for the road? We sell what we cook.'), { sign: 'tavern' })   // Pan's tavern
  ]);
})();
