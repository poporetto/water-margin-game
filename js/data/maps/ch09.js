// Maps for chapter 9: Jieling Ridge, Jieyang town and the Xunyang River, Jiangzhou,
// the White Dragon Temple, and Wuweijun.
'use strict';
(function () {
  var L = WM.mapLib, U = WM.util;

  // ---------------- Jieling Ridge (Li Li's inn) ----------------
  var j = L.grid(28, 20, 'P');
  j.rect(0, 8, 28, 4, '.'); j.hline(0, 27, 9, ':'); j.hline(0, 27, 10, ':');
  j.rect(9, 3, 10, 5, '.');
  var inn = j.house(10, 3, 8, 4, { roof: 'z', door: 4, windows: [1, 6] }); j.set(18, 4, 'J'); j.vline(14, 7, 8, ':');
  j.scatter('m', 0.04, 331, '.'); L.clearAround(j, ':', 'Pm', '.');
  WM.defMap('jieling', { name: 'Jieling Ridge', theme: 'south', music: 'tense', rows: j.rows(), spawn: [1, 9], battleBg: 'forest', exits: [WM.toWorld('jieling', 0, 8, 1, 4), WM.toWorld('jieling', 27, 8, 1, 4)] });
  var ji = L.grid(12, 8, 'x'); var jR = ji.room(1, 1, 10, 7, { wall: 'plank' });
  ji.stamp(2, 3, ['j..j..kk', 't..t..kk', 'cc......', '.¤......']);
  WM.defMap('jieling_in', { name: 'Li Li\'s Inn', interior: true, theme: 'south', music: 'tense', rows: ji.rows(), spawn: [6, 6] });
  L.link({ map: 'jieling', x: inn.x, y: inn.y }, { map: 'jieling_in', x: jR.x, y: jR.y });

  // ---------------- Jieyang town and the river ----------------
  var y = L.grid(44, 30, '.');
  for (var yy = 22; yy < 30; yy++) for (var xx = 0; xx < 44; xx++) y.set(xx, yy, yy < 24 ? '~' : 'w');
  // Grassy points and shallow shelves shape the riverbank around the landing.
  [[3, 4], [11, 3], [29, 3], [39, 4]].forEach(function (run) { y.rect(run[0], 22, run[1], 1, '.'); });
  [[8, 2], [15, 2], [33, 2]].forEach(function (run) { y.rect(run[0], 21, run[1], 1, '~'); });
  [[1, 7], [10, 7], [24, 9], [37, 6]].forEach(function (run) { y.rect(run[0], 24, run[1], 1, '~'); });
  y.rect(12, 25, 3, 1, '~'); y.rect(27, 25, 3, 1, '~');
  [[2, 22], [3, 23], [6, 23], [10, 22], [11, 23], [13, 23], [15, 22], [16, 22],
   [28, 22], [29, 23], [31, 23], [33, 22], [34, 22], [38, 22], [41, 23]].forEach(function (point) {
    y.set(point[0], point[1], 'r');
  });
  y.rect(0, 8, 44, 2, ':'); y.rect(20, 0, 3, 22, ':');
  y.rect(14, 10, 14, 5, '=');                                        // the market square where Xue Yong performs
  var mu = y.house(30, 2, 12, 5, { roof: '^', door: 6, windows: [2, 9] });   // the Mu family manor
  y.frame(29, 1, 14, 8, 'F'); y.set(35, 8, ':'); y.set(36, 8, ':'); y.set(42, 7, ':');   // (and a little back gate in the east fence, behind the house)   // (the gap in the fence as wide as the manor's double door)
  var yinn = y.house(3, 2, 9, 5, { roof: 'z', door: 4, windows: [1, 7] });
  y.house(3, 12, 6, 4, { roof: 'z', door: false, windows: [2] }); y.house(32, 12, 6, 4, { roof: '^', door: false, windows: [3] });
  y.rect(18, 15, 6, 7, ':'); y.rect(19, 22, 4, 2, 'B'); y.set(17, 23, 'o'); y.set(24, 23, 'o'); y.set(26, 22, 'o');
  y.scatter('b', 0.06, 342, '.', [0, 0, 44, 21]); y.scatter('T', 0.05, 343, '.', [0, 0, 44, 21]);
  L.clearAround(y, ':', 'Tb', '.'); L.clearAround(y, '=', 'Tb', '.');
  WM.defMap('jieyang', { name: 'Jieyang Town', theme: 'south', music: 'town_jieyang', rows: y.rows(), spawn: [1, 8], battleBg: 'river', exits: [WM.toWorld('jieyang', 0, 8, 1, 2), WM.toWorld('jieyang', 43, 8, 1, 2), WM.toWorld('jieyang', 20, 0, 3, 1)] });   // (the river road runs on east, and the north road climbs out of town)
  var yi = L.grid(30, 10, 'x'); var yR = { mu: yi.room(1, 1, 14, 9, { floor: 'N' }), inn: yi.room(16, 1, 12, 8, { wall: 'plank' }) };
  yi.stamp(2, 3, ['h..A.....Akk', '..........kk', '.¤t..KKK....', '..¤.........', '⚔.........⚔.']); yi.stamp(17, 3, ['j....kk.kk', '.....kk.kk', 'ccc.......', '.¤t.......', 'j.........']);
  WM.defMap('jieyang_in', { name: '', interior: true, theme: 'south', music: 'town_jieyang', rows: yi.rows(), spawn: [8, 8] });
  L.link({ map: 'jieyang', x: mu.x, y: mu.y }, { map: 'jieyang_in', x: yR.mu.x, y: yR.mu.y });
  L.link({ map: 'jieyang', x: yinn.x, y: yinn.y }, { map: 'jieyang_in', x: yR.inn.x, y: yR.inn.y });
  WM.defEvents('jieyang_in', [L.inn('jyinn', 18, 4, 20), L.save('jyrec', 25, 6)]);

  // ---------------- Jiangzhou ----------------
  var g = L.grid(56, 44, '.');
  g.border('#', 2, [{ side: 'n', from: 26, to: 29 }]);
  g.rect(26, 0, 4, 2, 'G');
  for (yy = 36; yy < 44; yy++) for (xx = 0; xx < 56; xx++) g.set(xx, yy, yy < 38 ? '~' : 'w');   // the Xunyang River (Yangtze) to the south
  // Leave the quay clear for the fishermen, with sandbars extending out on either side.
  [[3, 6], [13, 5], [21, 4], [30, 7], [42, 5], [51, 5]].forEach(function (run) { g.hline(run[0], run[0] + run[1] - 1, 38, '~'); });
  g.hline(32, 34, 39, '~'); g.hline(44, 45, 39, '~');
  g.hline(0, 55, 35, 's'); g.hline(0, 55, 34, '#'); g.rect(26, 34, 4, 1, 'G');
  g.rect(26, 2, 4, 32, '='); g.rect(11, 18, 39, 3, '=');   // (the cross street runs between the prefecture's lane and the Xunyang Tower's)
  var prefect = g.house(4, 4, 14, 6, { roof: 'Z', wall: 'R', door: 7 }); g.set(3, 9, 'L'); g.set(18, 9, 'L');
  var prison = g.house(32, 4, 11, 6, { roof: 'v', wall: '▤', door: 5 });
  var daizong = g.house(12, 12, 8, 4, { roof: '^', door: 4, windows: [1, 6] });
  var tower = g.house(44, 3, 10, 8, { roof: 'v', door: 5, windows: [1, 8], windowsUpper: [2, 7] });   // Xunyang Tower
  g.set(43, 8, 'L');
  var pipa = g.house(44, 24, 8, 4, { roof: 'v', wall: 'R', door: 4 });                                   // Pipa pavilion
  var shop = g.house(32, 24, 6, 4, { roof: 'z', door: 3, windows: [1] });
  var jinn = g.house(4, 24, 9, 5, { roof: '^', door: 4, windows: [1, 7] });
  g.rect(14, 26, 8, 6, '=');                                                                            // execution ground
  g.set(14, 26, 'Y'); g.set(21, 26, 'Y');
  [prefect, prison, tower, daizong].forEach(function (d) { g.vline(d.x, d.y + 1, 17, ':'); });
  [pipa, shop, jinn].forEach(function (d) { g.vline(d.x, d.y + 1, 32, ':'); }); g.hline(8, 48, 32, ':'); g.rect(26, 32, 4, 2, '=');   // (the stone avenue runs unbroken across the lane to the south gate)
  g.scatter('T', 0.05, 351, '.', [2, 2, 52, 30]); g.scatter('b', 0.03, 352, '.', [2, 2, 52, 30]);
  L.clearAround(g, ':', 'Tb', '.'); L.clearAround(g, '=', 'Tb', '.');
  WM.defMap('jiangzhou', { name: 'Jiangzhou', theme: 'south', music: 'town_jiangzhou', rows: g.rows(), spawn: [27, 3], battleBg: 'town',
    exits: [WM.toWorld('jiangzhou', 26, 0, 4, 1)] });
  var gi = L.grid(92, 12, 'x');
  var gR = { prefect: gi.room(1, 1, 16, 10, { floor: 'N', wall: 'official' }), prison: gi.room(18, 1, 14, 9, { floor: 'N', wall: 'stone' }), daizong: gi.room(33, 1, 9, 7, { wall: 'plank' }), tower: gi.room(43, 1, 14, 10), shop: gi.room(58, 1, 8, 7, { wall: 'plank' }), pipa: gi.room(67, 1, 12, 8), inn: gi.room(80, 1, 10, 8, { wall: 'plank' }) };
  gi.stamp(2, 3, ['h...EEEEEE..h.', '...牌.q00q.牌...', '.書...aaaa..書..', '.書...KKKK..書..', '.....KKKK', '⚔...........⚔.']);   // the prefect's hall: the dais, desk and carpet in line with the door, side tables either hand
  gi.stamp(19, 3, ['--.F--.F--.F', '--.F--.F--.F', 'F+FFF+FFF+FF', '............', '..........⚔.', '枷..........j']);
  gi.stamp(34, 3, ['k.櫃.h.', '.......', '..t....', '盆.....j']);
  gi.stamp(44, 3, ['h.jL....Ljh.', '..t.....t...', '..¤.....¤...', '..t.....t...', '........¤...', 'cccc........', '...........j']);   // the Xunyang Tower: tables in two even rows either side of the window aisle, the long counter by the stairs
  gi.stamp(59, 3, ['hhhh..', '......', 'ccc...', '糧....j']);
  gi.stamp(68, 3, ['h..L..L.h.', '.¤..¤...¤.', '.t..t..t..', '....¤...¤.', 'ccc.....jj']);   // the Pipa Pavilion: wine by the river, where Song Jiang first drank with Dai Zong and Li Kui
  gi.stamp(81, 3, ['kk.kk.kk', 'kk.kk.kk', '........', 'cc......', 'j.......']);   // the Jiangzhou inn by the south lane
  WM.defMap('jiangzhou_in', { name: '', interior: true, theme: 'south', music: 'town_jiangzhou', rows: gi.rows(), spawn: [8, 9] });
  [[prefect, gR.prefect], [prison, gR.prison], [daizong, gR.daizong], [tower, gR.tower], [shop, gR.shop], [pipa, gR.pipa], [jinn, gR.inn]].forEach(function (p) { L.link({ map: 'jiangzhou', x: p[0].x, y: p[0].y }, { map: 'jiangzhou_in', x: p[1].x, y: p[1].y }); });
  WM.data.jiangzhou = { rooms: gR, doors: { prefect: prefect, prison: prison, daizong: daizong, tower: tower, pipa: pipa, shop: shop, inn: jinn } };
  WM.defEvents('jiangzhou_in', [L.shop('jzshop', 61, 4, 'jiangzhou', 'shopkeep', 'Fine goods from the river trade.'),
    { id: 'jzpipa', x: 69, y: 6, npc: 'waiter', dir: 'down', text: ['The Pipa Pavilion, sir — named for the lute-girl the poet Bai Juyi met on this river. Our fish soup is the best in Jiangzhou, if the fish-broker has been by.'] },
    L.inn('jzinn', 82, 5, 20), L.save('jzrec', 87, 6),
    { id: 'jztowerkeep', x: 45, y: 7, npc: 'innkeep', dir: 'down', text: ['Welcome to the Xunyang Tower, sir — the finest view on the whole river. Take any table by the window.'] }]);

  // ---------------- White Dragon Temple ----------------
  var w = L.grid(30, 22, '.');
  for (yy = 14; yy < 22; yy++) for (xx = 0; xx < 30; xx++) w.set(xx, yy, yy < 16 ? '~' : 'w');
  w.scatter('r', 0.3, 361, '~');
  w.hline(2, 6, 16, '~'); w.hline(9, 12, 16, '~'); w.hline(18, 22, 16, '~'); w.hline(26, 29, 16, '~'); w.hline(20, 22, 17, '~');
  var wt = w.house(9, 2, 12, 6, { roof: 'v', wall: 'R', door: 6 }); w.rect(14, 8, 3, 6, ':'); w.rect(13, 14, 4, 2, 'B');
  w.set(8, 6, 'L'); w.set(21, 6, 'L');
  w.scatter('T', 0.12, 362, '.', [0, 0, 30, 14]); L.clearAround(w, ':', 'T', '.');
  WM.defMap('whitedragon', { name: 'White Dragon Temple', theme: 'south', music: 'tense', rows: w.rows(), spawn: [15, 12], battleBg: 'river', exits: [WM.toWorld('whitedragon', 0, 0, 1, 14)] });
  var wi = L.grid(16, 10, 'x'); var wR = wi.room(1, 1, 14, 9, { floor: 'N', wall: 'temple' });
  wi.stamp(2, 3, ['L...777...L.', '....888.....', '.....3......', 'j..........j', '.i..4..4..i.', '鐘..........鼓']);
  WM.defMap('whitedragon_in', { name: 'White Dragon Temple', interior: true, theme: 'south', music: 'tense', rows: wi.rows(), spawn: [8, 8] });
  L.link({ map: 'whitedragon', x: wt.x, y: wt.y }, { map: 'whitedragon_in', x: wR.x, y: wR.y });

  // ---------------- Wuweijun (Huang Wenbing's home) ----------------
  var v = L.grid(34, 24, '.');
  v.border('T', 1, [{ side: 'w', from: 10, to: 12 }]);
  v.rect(0, 10, 34, 3, ':');
  v.frame(14, 1, 18, 9, '#'); v.set(22, 9, 'G'); v.vline(22, 9, 10, ':');
  var huang = v.house(16, 2, 14, 5, { roof: '^', door: 6, windows: [2, 11] });
  v.house(3, 15, 6, 4, { roof: 'z', door: false, windows: [2] }); v.house(12, 15, 6, 4, { roof: 'z', door: false, windows: [2] }); v.house(22, 15, 6, 4, { roof: 'z', door: false, windows: [3] });
  v.scatter('T', 0.08, 371, '.', [1, 1, 32, 22]); L.clearAround(v, ':', 'T', '.');
  WM.defMap('wuweijun', { name: 'Wuweijun', theme: 'south', music: 'tense', rows: v.rows(), spawn: [1, 11], battleBg: 'town', tint: 'night', exits: [WM.toWorld('wuweijun', 0, 10, 1, 3), WM.toWorld('wuweijun', 33, 10, 1, 3)] });
})();
