// Maps for chapter 23: Hangzhou from the West Lake (the Yongjin Gate where Zhang Shun fell), the mountains behind
// Qingxi where Lu Zhishen finds Fang La, and the Liuhe Temple above the Qiantang River.
'use strict';
(function () {
  var L = WM.mapLib, U = WM.util;

  // ---------------- Hangzhou and the West Lake ----------------
  var h = L.grid(48, 32, '.');
  for (var y = 0; y < 32; y++) for (var x = 0; x < 22; x++) h.set(x, y, (x < 2 || y < 2 || y > 29) ? '~' : 'w');   // the West Lake
  for (y = 2; y < 30; y++) { h.set(20, y, '~'); h.set(21, y, '~'); }                 // the shallows along the eastern shore
  h.scatter('r', 0.08, 581, 'w', [2, 2, 18, 28]);
  h.rect(2, 10, 5, 9, '.'); h.set(3, 11, 'T'); h.set(5, 11, 'T'); h.set(2, 17, 'T'); h.set(6, 17, 'T'); h.set(4, 12, 'L');   // Solitary Hill, the island in the lake
  h.rect(7, 14, 15, 1, 'B'); h.set(10, 13, 'B'); h.set(10, 15, 'B');          // Xiling bridge and causeway, out from the eastern shore to it
  h.rect(22, 0, 2, 32, '.');
  h.frame(26, 1, 21, 30, '#'); h.rect(26, 14, 1, 3, 'G');                     // the city wall; the Yongjin Gate faces the lake
  h.rect(22, 14, 4, 3, ':'); h.set(23, 13, 'Y'); h.set(23, 17, 'Y');
  h.rect(24, 11, 2, 3, '~'); h.rect(24, 17, 2, 3, '~');                         // the pools of the water-grating, either side of the road to the gate
  h.house(29, 3, 14, 6, { roof: 'Z', wall: 'R', door: false }); h.house(29, 21, 7, 4, { roof: 'z', door: false }); h.house(38, 21, 7, 4, { roof: '^', door: false });
  h.rect(27, 14, 16, 3, '='); h.rect(36, 17, 2, 8, ':'); h.hline(32, 41, 25, ':');   // (the street in from the gate, and a lane down between the two houses and along their doors)
  WM.defMap('hangzhou', { name: 'Hangzhou — the West Lake', theme: 'spring', music: 'tense', rows: h.rows(), spawn: [23, 28], battleBg: 'river', tint: 'night',
    exits: [WM.toWorld('hangzhou', 22, 31, 2, 1)] });

  // ---------------- the mountains behind Qingxi ----------------
  var q = L.grid(34, 28, 'P');
  var walk = function (pts, fn) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (var k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)); } };
  walk([[16, 27], [16, 21], [9, 16], [14, 10], [22, 6]], function (x0, y0) { q.rect(x0 - 1, y0 - 1, 3, 3, '.'); });
  q.rect(18, 2, 10, 7, '.'); q.house(21, 3, 5, 3, { roof: 'z', door: false, wallRows: 1 });   // a grass hut in a fold of the hills
  q.set(5, 3, 'M'); q.rect(3, 2, 4, 3, 'M'); q.set(5, 5, '_'); q.set(6, 5, '_');                  // the two-tile mouth of the Pangyuan cave
  q.scatter('m', 0.05, 582, 'P'); q.scatter('b', 0.08, 583, 'P');
  WM.defMap('qingxi', { name: 'The Hills behind Qingxi', theme: 'summer', music: 'dungeon', rows: q.rows(), spawn: [16, 26], battleBg: 'forest',
    exits: [WM.toWorld('qingxi', 15, 27, 3, 1)] });

  // ---------------- the Liuhe Temple ----------------
  var t = L.grid(34, 28, '.');
  for (y = 18; y < 28; y++) for (x = 0; x < 34; x++) t.set(x, y, y < 20 ? '~' : 'w');   // the Qiantang River, where the tide comes in
  t.scatter('r', 0.15, 584, '~', [0, 18, 34, 2]);
  t.frame(5, 2, 24, 14, '▥'); t.rect(15, 15, 4, 1, 'G'); t.rect(15, 16, 4, 2, ':');
  var hall = t.house(11, 3, 12, 6, { roof: 'v', wall: 'R', door: 6 });               // (its double door straight above the gate)
  t.stamp(24, 3, ['vvv', 'RRR', 'vvv', 'RRR', 'vvv', 'RdR']); t.set(23, 8, 'U'); t.set(27, 8, 'U');   // the Liuhe Pagoda, tier on tier, its lions either side of the door
  t.rect(16, 9, 2, 3, '='); t.rect(15, 12, 4, 3, '=');
  t.scatter('T', 0.08, 585, '.', [0, 0, 34, 2]); t.scatter('T', 0.06, 586, '.', [0, 2, 5, 16]); t.scatter('T', 0.06, 587, '.', [29, 2, 5, 16]);
  WM.defMap('liuhe', { name: 'The Liuhe Temple', theme: 'autumn', music: 'sad', rows: t.rows(), spawn: [16, 17], battleBg: 'palace',
    buildingArt: [
      { x: 11, y: hall.y - 4, w: 12, h: 5, roofOverhang: 1, sheet: 'regionalBuddhaHall' },
      { x: 24, y: 3, w: 3, h: 6, sheet: 'liuhePagoda' }
    ],
    exits: [WM.toWorld('liuhe', 15, 17, 4, 1)] });
  var ti = L.grid(16, 10, 'x'); var tR = ti.room(1, 1, 14, 9, { floor: 'N', wall: 'temple' });
  ti.stamp(2, 3, ['L...111...kk', '....222...kk', '...4.3.4....', '............', '.i........i.', '鐘...........']);   // the Buddha hall of the Liuhe Temple
  WM.defMap('liuhe_in', { name: 'The Liuhe Temple', interior: true, theme: 'autumn', music: 'sad', rows: ti.rows(), spawn: [8, 8] });
  L.link({ map: 'liuhe', x: hall.x, y: hall.y }, { map: 'liuhe_in', x: tR.x, y: tR.y });
})();
