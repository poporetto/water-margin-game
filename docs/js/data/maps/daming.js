// Daming Prefecture, the Northern Capital: Liang Zhongshu's yamen, the drill ground, Lu Junyi's mansion,
// the prison, the Cuiyun Tower. Used in chapters 4 and 17.
'use strict';
(function () {
  var L = WM.mapLib;
  var g = L.grid(58, 46, '.');
  g.border('#', 2, [{ side: 's', from: 27, to: 30 }]);
  g.rect(27, 44, 4, 2, 'G');
  // avenues
  g.rect(27, 2, 4, 42, '=');
  g.rect(9, 22, 42, 3, '=');   // (from Lu Junyi's gate to the drill ground's: the city's only gate is the south one)
  g.rect(3, 36, 49, 2, ':');
  // Liang Zhongshu's yamen (north centre)
  g.frame(17, 2, 24, 12, 'R');
  g.rect(18, 3, 22, 10, '=');
  var yamen = g.house(20, 3, 18, 6, { roof: 'Z', wall: 'R', door: 9 });
  g.rect(27, 13, 4, 1, 'G');
  g.set(22, 11, 'L'); g.set(35, 11, 'L'); g.set(19, 4, 'P'); g.set(38, 4, 'P');
  // drill ground (north-east)
  g.frame(43, 3, 13, 16, 'F'); g.rect(44, 4, 11, 14, '=');
  g.house(46, 4, 7, 4, { roof: 'v', wall: 'R', door: false });   // reviewing stand (two rows of wall, so it stands taller than a fence)
  g.set(44, 9, 'j'); g.set(54, 9, 'j'); g.set(44, 14, 'j'); g.set(54, 14, 'j'); g.set(47, 17, 'Y'); g.set(51, 17, 'Y');   // a banner either side of the entrance
  g.rect(48, 18, 3, 4, ':');   // the entrance, three wide, in the middle of the south fence, and its path down to the street
  // Lu Junyi's mansion (north-west)
  g.frame(3, 3, 13, 14, '#');
  var lu = g.house(4, 4, 11, 6, { roof: '^', door: 5, windows: [1, 3, 7, 9] });
  g.rect(8, 10, 3, 6, ':'); g.rect(8, 16, 3, 1, 'G'); g.vline(9, 17, 21, ':');
  g.stamp(4, 11, ['f.T', 'T.f', 'f..']); g.stamp(12, 11, ['T.f', 'f.T', '..f']);
  // market street (south of the cross avenue)
  var inn = g.house(4, 26, 9, 5, { roof: '^', door: 4, windows: [1, 7] });
  var shop = g.house(14, 26, 7, 5, { roof: 'z', door: 3, windows: [1, 5] });
  var smith = g.house(33, 26, 6, 5, { roof: 'z', door: 2, windows: [4] });
  var tal = g.house(40, 26, 6, 5, { roof: 'v', wall: 'R', door: 3 });
  // the Cuiyun Tower
  var tower = g.house(47, 25, 9, 8, { roof: 'v', door: 4, windows: [1, 7], windowsUpper: [2, 6] });
  g.set(46, 29, 'L');   // (none on the right: that side of the tower is the city wall)
  [inn, shop, smith, tal, tower].forEach(function (d) { g.vline(d.x, d.y + 1, 35, ':'); });
  // the prison (south-west)
  var prison = g.house(4, 38, 11, 5, { roof: 'v', wall: '▤', door: 5 });
  g.hline(3, 9, 43, ':'); g.vline(3, 38, 43, ':');
  // execution ground (cross street)
  g.rect(20, 39, 6, 4, '=');
  g.set(20, 39, 'Y');
  // houses
  g.house(34, 39, 6, 4, { roof: 'z', door: false, windows: [2] });
  g.house(44, 39, 6, 4, { roof: '^', door: false, windows: [1, 4] });
  for (var y = 15; y < 44; y += 5) { if (y >= 21 && y <= 25) continue; g.set(26, y, 'L'); g.set(31, y, 'L'); }
  g.scatter('T', 0.08, 171, '.', [2, 2, 54, 42]); g.scatter('f', 0.04, 172, '.', [2, 2, 54, 42]);
  L.clearAround(g, ':', 'T', '.'); L.clearAround(g, '=', 'T', '.');
  g.set(25, 42, 'I');
  WM.defMap('daming', { name: 'Daming Prefecture', theme: 'autumn', music: 'town_daming', rows: g.rows(), spawn: [28, 42], battleBg: 'town',
    exits: [WM.toWorld('daming', 27, 45, 4, 1)] });
  (function (dm) {
    // in the winter campaign the whole prefecture lies under snow; and Wu Yong's pit, dug across the crossroads road
    // and covered with snow, opens under Suo Chao (flag ch17_pit)
    Object.defineProperty(dm, 'theme', { configurable: true, get: function () { return WM.state && WM.state.flags && WM.state.flags.weather === 'snow' ? 'snow' : 'autumn'; } });
    var shut = dm.rows, open = shut.map(function (r, y) { return y === 36 ? r.slice(0, 17) + '__' + r.slice(19) : r; });
    var pit = function () { return !!(WM.state && WM.state.flags && WM.state.flags.ch17_pit); };
    dm.rows = function () { return pit() ? open : shut; };
    dm.cacheKey = function () { return pit() ? 'pit' : 'shut'; };
  })(WM.data.maps.daming);
  WM.data.damingDoors = { yamen: yamen, lu: lu, inn: inn, shop: shop, smith: smith, tal: tal, tower: tower, prison: prison };

  var I = L.grid(74, 24, 'x');
  var R = {};
  R.yamen = I.room(1, 1, 22, 12, { floor: 'N', wall: 'official' });   // placards of office and racks of arms flank the bench; the clerks' desks below
  I.stamp(2, 3, ['h...L..EEEEEE..L...h', '..牌.....q00q.....牌..', '........aaaa........', '..書..⚔..KKKK..⚔..書..', '..椅.....KKKK.....椅..', '......i......i......', '....................', 'j..................j']);
  R.lu = I.room(24, 1, 16, 10, { floor: 'N' });
  I.stamp(25, 3, ['h.LA.....A.Lkk', '..........櫃.kk', '.¤t..KKKK.琴...', '..¤..KKKK.....', '盆...........箱.']);
  R.inn = I.room(41, 1, 12, 8, { wall: 'plank' }); I.stamp(42, 3, ['h..j屏kk.kk', '....屏kk.kk', 'cccc......', '.¤t.......', 'j.........']);
  R.shop = I.room(54, 1, 9, 8, { wall: 'plank' }); I.stamp(55, 3, ['hhhhh..', '.......', 'ccc....', '......櫃', '糧....jj']);
  R.smith = I.room(64, 1, 9, 8, { wall: 'plank' }); I.stamp(65, 3, ['j...鍛鍛.', '....鍛鍛.', '.cccc..', '.......', '盆....jj']);
  R.tal = I.room(41, 10, 9, 8, { floor: 'N', wall: 'plank' }); I.stamp(42, 12, ['h.A.h.L', '.......', '.ccc...', '.......', 'j.....j']);
  R.tower = I.room(51, 10, 14, 10); I.stamp(52, 12, ['h.jL....Ljh.', '..........琴.', '..¤.....¤...', '..t..t..t...', '..¤.....¤...', '..t..t..t...', 'cccc.......j']);   // the singers' zither by the wall, the wine counter by the door
  R.prison = I.room(1, 14, 18, 9, { floor: 'N', wall: 'stone' }); I.stamp(2, 16, ['--..F--..F--..F.', '--..F--..F--..F.', 'F+FFFF+FFFF+FFF.', '.........枷......', '............⚔...', 'j..............j']);   // the stocks and the turnkeys' rack (the scenes play out on the left)
  WM.defEvents('daming_in', [{ id: 'dmwaiter', x: 57, y: 13, npc: 'waiter', dir: 'down', text: ['The Cuiyun Tower, the finest wine house in Daming! The singing girls come on after dark, sir.'] }]);
  WM.defMap('daming_in', { name: '', interior: true, theme: 'autumn', music: 'town_daming', rows: I.rows(), spawn: [12, 11] });
  var D = WM.data.damingDoors;
  Object.keys(R).forEach(function (k) { L.link({ map: 'daming', x: D[k].x, y: D[k].y }, { map: 'daming_in', x: R[k].x, y: R[k].y }); });
  WM.data.damingRooms = R;

  WM.defEvents('daming_in', [
    L.inn('dminn', 44, 4, 25), L.save('dmrec', 50, 6),
    L.shop('dmshop', 56, 4, 'daming', 'shopkeep', 'The Northern Capital has everything, if you have the silver.'),
    L.smith('dmsmith', 67, 4, 10),
    L.talis('dmtal', 44, 13, 'daming_t')
  ]);
  var shiqianOut = function (S2) { return S2.has('ch17_cured') && !S2.has('ev:daming_in:ch17_tower'); };
  async function chasedOff(s) {
    await s.emote('player', '!');
    await s.say('soldier', 'You there — creeping about in the dark on festival night? Clear off, before I run you in!');
    await s.emote('player', 'sweat');
    await s.fadeOut(0.5);
    s.place('player', 47, 33, 'up');   // back where he started, in the shadows by the inn
    await s.fadeIn(0.5);
    await s.say('shiqian', '(Too close. Keep to the shadows, and give the watch a wide berth.)');
  }
  WM.defEvents('daming', [
    L.sign('dmsign', 25, 42, 'Daming Prefecture, the Northern Capital. Follow the main avenue north to the governor’s hall. The drill ground is northeast and Lu Junyi’s manor is northwest. The prison is west of the gate. Follow the market lane east to Cuiyun Tower.'),
    // what Daming talks about: the birthday gifts, Yang Zhi, and the Lantern Festival when Liangshan came in
    { id: 'dm1', x: 33, y: 20, npc: 'merchant', wander: true, cond: function (S2) { return !S2.has('ch5_gifts'); }, text: ['The Governor is the Prime Minister Cai Jing\'s son-in-law. Every year he sends his father-in-law a birthday present worth a hundred thousand strings. Every year!'] },
    { id: 'dm1b', x: 33, y: 20, npc: 'merchant', wander: true, cond: function (S2) { return S2.has('ch5_gifts'); }, text: ['The Governor\'s birthday gifts were robbed on Yellow Earth Ridge — a hundred thousand strings, taken with a bucket of drugged wine. Twice now! The Prime Minister is said to be beside himself.'] },
    { id: 'dm2', x: 12, y: 33, npc: 'woman2', wander: true, cond: function (S2) { return !S2.has('ch17_fire'); }, text: ['The Cuiyun Tower is the finest tavern in the north. On the night of the Lantern Festival you can see the whole city lit up from its balconies.'] },
    { id: 'dm2b', x: 12, y: 33, npc: 'woman2', wander: true, cond: function (S2) { return S2.has('ch17_fire'); }, text: ['On the night of the Lantern Festival the Cuiyun Tower went up like a torch. Then the beggars and pedlars in the crowd drew swords — Liangshan men, every one of them.'] },
    { id: 'dm3', x: 40, y: 34, npc: 'soldier', cond: function (S2) { return !S2.has('ch4_done'); }, text: ['The drill ground is at the north-east of the city. The Governor reviews the troops there.'] },
    { id: 'dm3b', x: 40, y: 34, npc: 'soldier', cond: function (S2) { return S2.has('ch4_done') && !S2.has('ch5_gifts'); }, text: ['You should have seen the contest on the drill ground! Yang Zhi and Suo Chao fought fifty bouts and neither could win. The Governor made them both captains on the spot.'] },
    // on the night of the Lantern Festival Shi Qian has to keep out of the watch's sight: a soldier who sees him
    // (talking to him, or a step within reach) runs him off, and he slips back to where he started
    { id: 'dm3s', x: 40, y: 34, npc: 'soldier', dir: 'left', cond: shiqianOut, run: chasedOff },
    { id: 'dm3sight', x: 39, y: 33, w: 3, h: 3, trigger: 'touch', cond: shiqianOut, run: chasedOff },
    { id: 'dm3c', x: 40, y: 34, npc: 'soldier', cond: function (S2) { return S2.has('ch5_gifts') && !shiqianOut(S2); }, text: ['Captain Yang Zhi took the birthday gifts south, and never came back. The Governor has put a price on his head. A good soldier, that one. Unlucky.'] }
  ]);
})();
