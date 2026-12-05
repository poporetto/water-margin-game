// Liangshan Marsh: Zhu Gui's tavern on the shore and the fortress itself (the castle).
// The fortress map is rebuilt from the castle level and the heroes who keep its facilities.
'use strict';
(function () {
  var L = WM.mapLib, S = WM.S, U = WM.util;

  // ---------------- Zhu Gui's tavern on the marsh shore ----------------
  var z = L.grid(30, 22, '.');
  for (var y = 0; y < 22; y++) for (var x = 0; x < 30; x++) {
    if (y < 7) z.set(x, y, y < 3 ? 'w' : '~');
    else if (y === 7) z.set(x, y, U.hash2(x, y, 3) > 0.4 ? 'r' : '~');
  }
  z.hline(1, 5, 2, '~'); z.hline(9, 12, 2, '~'); z.hline(17, 22, 2, '~'); z.hline(26, 29, 2, '~');
  z.scatter('r', 0.4, 151, '~', [0, 3, 30, 5]);
  z.rect(13, 3, 2, 5, 'B'); z.set(15, 4, '<'); z.set(16, 4, '['); z.set(17, 4, '>'); z.set(18, 4, '>'); z.set(11, 6, 'o');   // the landing: Liangshan's sampan tied up at the end of the pier, a fisherman's skiff by the reeds
  var tav = z.house(4, 10, 10, 5, { roof: 'z', door: 5, windows: [1, 3, 7] }); z.set(15, 10, 'J');
  z.rect(13, 8, 2, 2, ':'); z.vline(9, 15, 21, ':'); z.hline(9, 14, 15, ':'); z.vline(14, 8, 15, ':');
  // the shore meadow: a few clumps of marsh grass and small stands of willow, not a speckle over everything
  [[2, 18, 2.6, 1.8], [23, 12, 3.2, 1.6], [22, 19, 3, 1.8], [18, 16, 1.8, 1.2], [1, 11, 1.6, 1.4]].forEach(function (p) {
    for (var yy = 9; yy < 22; yy++) for (var xx = 0; xx < 30; xx++) {
      var dx = (xx - p[0]) / p[2], dy = (yy - p[1]) / p[3];
      if (dx * dx + dy * dy <= 1 && z.get(xx, yy) === '.') z.set(xx, yy, ',');
    }
  });
  [[17, 9], [18, 10], [26, 9], [27, 10], [28, 12], [1, 9], [2, 14], [1, 15], [5, 20], [26, 17], [28, 18], [27, 20], [13, 19], [18, 21]].forEach(function (p) { if ('.,'.indexOf(z.get(p[0], p[1])) >= 0) z.set(p[0], p[1], 'T'); });
  L.clearAround(z, ':', 'T,', '.');
  WM.defMap('zhugui', { name: 'Zhu Gui\'s Tavern, Liangshan Marsh', theme: 'marsh', music: 'field', rows: z.rows(), spawn: [9, 20], battleBg: 'marsh',
    exits: [WM.toWorld('zhugui', 8, 21, 3, 1)] });
  var zi = L.grid(14, 9, 'x');
  var zR = zi.room(1, 1, 12, 7, { wall: 'plank' });
  zi.stamp(2, 3, ['h..L..L.h.', '.¤........', 't...t...t.', '..cc.....j']);   // tables in an even row clear of the shelves
  WM.defEvents('zhugui_in', [{ id: 'zgwaiter', x: 9, y: 4, npc: 'waiter', dir: 'down', text: ['Wine and meat, sir? ...Or is it the other kind of business, across the water? Then you\'ll want the master.'] }]);
  WM.defMap('zhugui_in', { name: 'Zhu Gui\'s Tavern', interior: true, theme: 'marsh', music: 'field', rows: zi.rows(), spawn: [7, 6] });
  L.link({ map: 'zhugui', x: tav.x, y: tav.y }, { map: 'zhugui_in', x: zR.x, y: zR.y });
  WM.data.zhuguiTav = { door: tav, room: zR };
  // the ferry over the marsh: once Liangshan is the brothers' own, its boatman waits at Zhu Gui's pier
  var ferry = async function (s) {
    var k = await s.ask(null, 'A Liangshan boatman sits in the stern of the sampan, his hand on the oar. Cross the marsh to the fortress?', ['Cross over', 'Not now']);
    if (k !== 0) return;
    s.sfx('splash'); await s.warp('liangshan', 24, 44, 'up');
  };
  // the boatman comes once the whistling arrow has been shot for whoever is travelling now (Lin Chong, then Chao
  // Gai's band), so a guest who wanders back out to the tavern can still cross again; and always, once it is ours
  var canCross = function (S2) {
    if (S2.has('castle')) return true;
    var who = WM.state.flags.protagonist;
    return who === 'chaogai' ? S2.has('ev:zhugui_in:ch5_zhugui') : who === 'linchong' ? S2.has('ev:zhugui_in:ch3_zhugui') : false;
  };
  WM.defEvents('zhugui', [
    // walking out to the end of the pier is enough: the boatman is there
    { id: 'zg_pier', x: 13, y: 3, w: 2, h: 1, trigger: 'touch', cond: canCross, run: ferry },
    { id: 'zg_pier0', x: 13, y: 3, w: 2, h: 1, trigger: 'touch', cond: function (S2) { return !canCross(S2); }, run: async function (s) { await s.say(null, '(A sampan is tied at the end of the pier, its mat awning dark. No boatman comes unless the whistling arrow calls him.)'); } },
    { id: 'zg_ferry', x: 15, y: 4, trigger: 'check', cond: canCross, run: async function (s) {
      var k = await s.ask(null, 'A Liangshan boatman sits in the stern of the sampan, his hand on the oar. Cross the marsh to the fortress?', ['Cross over', 'Not now']);
      if (k !== 0) return;
      s.sfx('splash'); await s.warp('liangshan', 24, 44, 'up');
    } },
    { id: 'zg_ferry0', x: 15, y: 4, trigger: 'check', cond: function (S2) { return !canCross(S2); }, text: ['(A sampan is tied at the end of the pier, its mat awning dark. No boatman comes unless the whistling arrow calls him.)'] }
  ]);

  // ---------------- the fortress ----------------
  var W = 78, H = 48;   // (the island, and east of it across a channel the East Hill, where the fortress grows as its keepers join)
  // building slots on the terraces: id -> rect and the facility keeper who opens it
  var SLOTS = {
    store:   { x: 6, y: 27, w: 7, h: 5, door: 3, roof: 'z', always: true },
    smithy:  { x: 14, y: 27, w: 6, h: 5, door: 2, roof: 'z', keeper: 'tanglong' },
    tailor:  { x: 30, y: 27, w: 7, h: 5, door: 3, roof: '^', keeper: 'houjian' },
    barracks:{ x: 38, y: 27, w: 7, h: 5, door: 3, roof: 'z', always: true },
    clinic:  { x: 6, y: 16, w: 7, h: 5, door: 3, roof: '^', keeper: 'andaoquan' },
    engrave: { x: 14, y: 16, w: 6, h: 5, door: 2, roof: 'v', wall: 'R', keeper: 'jindajian' },
    records: { x: 30, y: 16, w: 6, h: 5, door: 3, roof: '^', always: true },
    banquet: { x: 37, y: 16, w: 8, h: 5, door: 4, roof: 'v', keeper: 'songqing' },
    // the East Hill quarter, over the bridge from the upper terrace: staked out as plots until their keepers come
    shrine:  { x: 59, y: 12, w: 7, h: 5, door: 3, roof: 'v', wall: 'R', keeper: 'gongsunsheng', east: true, plot: 'Ground staked out for a Daoist shrine. A master of the rites is wanted to consecrate it.' },
    pavilion:{ x: 54, y: 17, w: 5, h: 4, door: 2, roof: '^', keeper: 'yuehe', east: true, plot: 'Ground staked out for a music pavilion. "Wanted: a singer, a flute, and a quiet evening."' },
    kitchen: { x: 66, y: 16, w: 5, h: 5, door: 2, roof: 'z', keeper: 'sunerniang', east: true, plot: 'Ground staked out for a great kitchen. Someone who knows her way round a cleaver is wanted.' },
    dice:    { x: 54, y: 23, w: 6, h: 4, door: 3, roof: 'z', keeper: 'ruanxiaowu', east: true, plot: 'Ground staked out for a gaming house. (Somebody has already scratched a dice board on the post.)' },
    shipyard:{ x: 59, y: 29, w: 7, h: 4, door: 3, roof: 'z', keeper: 'mengkang', east: true, plot: 'Ground staked out for a shipyard. It needs a master shipwright from the south.' }
  };
  WM.data.lsSlots = SLOTS;

  function level() { return WM.castle ? WM.castle.level() : 1; }
  // a workshop is built once its keeper joins; after the Grand Assembly the building stands even if the keeper is gone
  function open(slot) { var sl = SLOTS[slot]; return sl.always || (WM.castle && WM.castle.has(sl.keeper)) || (S.has('grand_assembly') && S.isRecruited(sl.keeper)); }

  var hallSite = { x: 15, y: 6, w: 20, h: 6 };
  var hallArt = { '^': 'liangshanLodge', v: 'liangshanFortifiedHall', Z: 'liangshanLoyaltyHall' };

  // The East Hill: wild pine wood until the fortress grows (the castle's second stage, or the first keeper of its
  // quarter joining); then a bridge from the upper terrace, a lane up the hill, and a building for each keeper who has
  // come, or a plot staked out with a notice for one who has not.
  var EAST = ['shrine', 'pavilion', 'kitchen', 'dice', 'shipyard'];
  function eastOpen(lv) { return lv >= 2 || EAST.some(open) || (WM.castle && WM.castle.has('lingzhen')); }
  function onHill(x, y) { var ex = (x - 62) / 11, ey = (y - 23) / 13; return ex * ex + ey * ey < 0.8; }
  function eastHill(g, lv, doors) {
    var built = eastOpen(lv);
    for (var y = 9; y < 38; y++) for (var x = 50; x < 75; x++) {
      if (g.get(x, y) !== '.' || !onHill(x, y)) continue;
      var r = U.hash2(x, y, 31);
      if (r < (built ? 0.08 : 0.2)) g.set(x, y, built ? 'T' : 'P'); else if (r < (built ? 0.12 : 0.24)) g.set(x, y, 'f');
    }
    if (!built) return;
    g.rect(45, 21, 7, 2, 'B'); g.set(44, 22, ':');                                       // the bridge over the channel
    g.hline(52, 68, 21, ':'); g.vline(62, 17, 28, ':');                                 // the lane along the hill and up to the shrine
    g.hline(57, 62, 27, ':'); g.vline(57, 27, 33, ':'); g.hline(57, 62, 33, ':');       // round to the gaming house and down to the yard
    EAST.forEach(function (k) {
      var sl = SLOTS[k];
      if (open(k)) {
        doors[k] = g.house(sl.x, sl.y, sl.w, sl.h, { roof: sl.roof, wall: sl.wall, door: sl.door, windows: sl.w > 6 ? [1, sl.w - 2] : [] });
      } else {   // the plot: bare ground the size of the building, and a notice where its door will be
        g.rect(sl.x, sl.y + 1, sl.w, sl.h - 1, ':');
        g.rect(sl.x, sl.y + 1, 2, 2, '架');
        g.set(sl.x + sl.door, sl.y + sl.h - 1, 'I');
      }
    });
    if (open('kitchen')) g.set(65, 19, 'J');                                            // the kitchen's wine flag, beside its front
    if (open('shipyard')) { g.vline(62, 34, 38, 'B'); g.rect(63, 34, 2, 1, '舟'); g.set(61, 38, 'o'); }
    // Ling Zhen's artillery yard: a fenced yard, a fire-cart and the powder shed
    if (WM.castle && WM.castle.has('lingzhen')) {
      g.frame(64, 23, 8, 6, 'F'); g.rect(65, 24, 6, 4, ':'); g.rect(64, 25, 1, 2, ':'); g.set(63, 25, ':'); g.set(63, 26, ':');
      doors.artillery = g.house(66, 24, 4, 3, { roof: 'z', door: 2, wallRows: 1 });
      g.rect(69, 27, 2, 1, '砲'); g.set(70, 24, 'j');
    }
    L.clearAround(g, ':', 'TP', '.');
  }

  function build() {
    var lv = level();
    var g = L.grid(W, H, 'w');
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      var dx = (xx - 25) / 22, dy = (yy - 22) / 20.5;
      var d = dx * dx + dy * dy + (U.hash2(xx, yy, 7) - 0.5) * 0.015;   // (a smooth shore, with only a little wander)
      if (d < 0.88) g.set(xx, yy, '.');
      else if (d < 1.0) g.set(xx, yy, '~');
      else if (d < 1.12 && U.hash2(Math.floor(xx / 3), Math.floor(yy / 3), 8) > 0.6 && U.hash2(xx, yy, 18) > 0.25) g.set(xx, yy, 'r');   // reeds in clumps
    }
    // the East Hill rising out of the marsh across a narrow channel
    for (yy = 0; yy < H; yy++) for (xx = 44; xx < W; xx++) {
      var hx = (xx - 62) / 11, hy = (yy - 23) / 13, he = hx * hx + hy * hy + (U.hash2(xx, yy, 27) - 0.5) * 0.02;
      var here = g.get(xx, yy); if (here !== 'w' && here !== 'r' && here !== '~') continue;
      if (he < 0.88) g.set(xx, yy, '.');
      else if (he < 1.0) g.set(xx, yy, '~');
      else if (he < 1.12 && here === 'w' && U.hash2(Math.floor(xx / 3), Math.floor(yy / 3), 28) > 0.6 && U.hash2(xx, yy, 29) > 0.25) g.set(xx, yy, 'r');
    }
    // mountains and pines to the north
    for (xx = 0; xx < W; xx++) for (yy = 0; yy < 8; yy++) if (g.get(xx, yy) === '.' && (yy < 4 || U.hash2(xx, yy, 9) > 0.55)) g.set(xx, yy, yy < 3 ? 'M' : 'P');
    // shore & jetty
    g.rect(17, 40, 16, 2, 's');
    g.rect(17, 41, 2, 1, '網'); g.rect(31, 41, 2, 1, '簍');
    for (xx = 16; xx <= 33; xx++) { if (g.get(xx, 42) !== 'B') g.set(xx, 42, '~'); if (g.get(xx, 39) === '~' || g.get(xx, 39) === 'r') g.set(xx, 39, '.'); }   // a clean line of shallows along the beach, and grass behind it
    for (xx = 18; xx <= 22; xx++) if (g.get(xx, 44) === 'w') g.set(xx, 44, '~');
    for (xx = 28; xx <= 32; xx++) if (g.get(xx, 44) === 'w') g.set(xx, 44, '~');
    g.rect(23, 42, 4, 5, 'B'); g.set(21, 44, 'o'); g.set(20, 42, 'o');
    g.set(27, 45, '<'); g.set(28, 45, '['); g.set(29, 45, '>'); g.set(30, 45, '>');   // the ferry sampan that plies to Zhu Gui's pier, tied up at the jetty
    // main path
    g.rect(24, 9, 2, 31, ':');   // (down to the shore: the beach itself is sand, no path across it)
    // Duanjin Pavilion near the landing
    // (a proper rest pavilion, entered from the shore path below it; the same path runs west along the drill ground
    // so the practice ground is reachable and the pavilion is not a dead end)
    g.rect(14, 35, 3, 4, '.'); g.stamp(14, 35, ['.=.', '.=.', 'R=R', 'R=R']);   // (only its pillars stand in the way; the roof is overhead, so it can be walked through)
    g.hline(13, 23, 39, ':');
    // first pass (lower wall)
    var wallCh = lv >= 3 ? '#' : 'F';
    g.hline(5, 44, 34, wallCh); g.rect(24, 34, 2, 1, lv >= 3 ? 'G' : ':');
    // second pass
    g.hline(5, 44, 24, wallCh); g.rect(24, 24, 2, 1, lv >= 3 ? 'G' : ':');
    // drill ground (lower terrace, west of the path) and the meadow
    g.rect(6, 35, 8, 4, lv >= 2 ? '=' : ':'); g.set(5, 35, 'Y'); g.set(5, 38, 'Y');   // the practice ground, its banners at the corners
    g.set(7, 35, '靶'); g.set(12, 35, '樁');
    // terraces: buildings
    var doors = {};
    Object.keys(SLOTS).forEach(function (k) {
      var sl = SLOTS[k];
      if (sl.east) return;   // (built with the East Hill, below)
      if (!open(k)) { g.stamp(sl.x, sl.y + sl.h - 2, ['  ']); return; }
      var d = g.house(sl.x, sl.y, sl.w, sl.h, { roof: sl.roof, wall: sl.wall, door: sl.door, windows: sl.w > 6 ? [1, sl.w - 2] : [] });
      doors[k] = d;
      g.hline(Math.min(d.x, 24), Math.max(d.x, 24), d.y + 1, ':');
    });
    // lanes along the terraces
    g.hline(6, 44, 32, ':'); g.hline(6, 44, 21, ':');
    Object.keys(doors).forEach(function (k) { var d = doors[k]; g.set(d.x, d.y + 1, ':'); });
    // the great hall
    var hallRoof = lv >= 3 ? 'Z' : lv >= 2 ? 'v' : '^';
    var hall = g.house(hallSite.x, hallSite.y, hallSite.w, hallSite.h,
      { roof: hallRoof, wall: lv >= 2 ? 'R' : 'W', door: 10, windows: lv >= 2 ? [] : [3, 16] });
    doors.hall = hall; g.set(hall.x - 1, hall.y, 'D'); g.set(hall.x - 1, hall.y + 1, ':');   // (a double door, two tiles wide, in line with the two-tile road up to it)
    g.set(23, 12, 'L'); g.set(26, 12, 'L');
    if (S.has('loyaltyhall')) { g.set(20, 13, 'Y'); g.set(29, 13, 'Y'); }   // "Act on Heaven's behalf"
    if (S.has('grand_assembly') && !S.has('stage:tablet')) g.set(31, 14, 'Q');  // the tablet's permanent courtyard spot
    // stables (Huangfu Duan) on the east meadow
    if (WM.castle && WM.castle.has('huangfuduan')) {
      g.frame(33, 35, 12, 4, 'F'); g.rect(34, 36, 5, 2, '.'); g.set(33, 37, ':');
      g.rect(34, 36, 2, 1, '槽'); g.rect(36, 36, 2, 1, '馬');
      g.house(39, 35, 4, 3, { roof: 'z', door: false, wallRows: 1 });
    }
    // artillery (Ling Zhen) on the lower wall
    if (WM.castle && WM.castle.has('lingzhen')) { g.set(10, 33, 'j'); g.set(39, 33, 'j'); }
    // trees and flowers, more as the fortress grows
    g.scatter('T', 0.07, 161, '.', [4, 8, 42, 30]);
    g.scatter('f', 0.03 + lv * 0.01, 162, '.', [4, 8, 42, 32]);
    L.clearAround(g, ':', 'T', '.');
    Object.keys(doors).forEach(function (k) { var d = doors[k]; g.set(d.x, d.y + 1, ':'); });
    eastHill(g, lv, doors);
    WM.data.lsDoors = doors;
    // the Luotian rite: the hole the fire from heaven made, and the stone tablet dug out of it, set up beside it
    if (S.has('stage:digpit')) { g.set(31, 13, '_'); g.set(32, 13, '_'); }
    if (S.has('stage:tablet')) g.set(33, 13, 'Q');
    return g.rows();
  }

  WM.data.lsOpen = function (k) { return open(k); };
  WM.data.lsEastBuilt = function () { return eastOpen(level()); };

  WM.defMap('liangshan', {
    name: 'Liangshan', theme: 'marsh', rows: build, spawn: [24, 40], entry: [24, 40], battleBg: 'marsh',
    buildingArt: Object.keys(hallArt).map(function (roof) {
      return Object.assign({}, hallSite, { sheet: hallArt[roof], roofOverhang: 1,
        when: function (map) { return map.get(hallSite.x, hallSite.y) === roof; } });
    }).concat([
      { x: 14, y: 35, w: 3, h: 4, sortAtBase: true, sheet: 'wutaiRestPavilion' },
      { x: 31, y: 13, w: 2, h: 1, ground: '.', sheet: 'luotianDugEarth',
        when: function (map) { return map.get(31, 13) === '_' && map.get(32, 13) === '_'; } }
    ]),
    cacheKey: function () { return (S.has('stage:digpit') ? 'pit|' : '') + (S.has('stage:tablet') ? 'tab|' : '') + level() + '|' + Object.keys(SLOTS).filter(open).join(',') + '|' + S.has('loyaltyhall') + S.has('grand_assembly') + (WM.castle && WM.castle.has('huangfuduan')) + (WM.castle && WM.castle.has('lingzhen')); },
    music: function (S2) { return S2.has('lsWangLun') ? 'tense' : S2.has('castle') ? 'stronghold' : 'castle'; },   // once it is the brothers' own, the bustling stronghold tune
    get exits() {
      var out = [];
      // leaving by boat from the jetty
      out.push({ x: 23, y: 46, w: 4, h: 1, to: 'zhugui', tx: 13, ty: 8, dir: 'down', sfx: 'splash' });
      var doors = WM.data.lsDoors || {};
      if (doors.hall) out.push({ x: doors.hall.x - 1, y: doors.hall.y, w: 2, h: 1, to: 'liangshan_in', tx: ROOMS.hall.x, ty: ROOMS.hall.y - 1, dir: 'up' });
      if (doors.artillery && ROOMS.artillery) out.push({ x: doors.artillery.x, y: doors.artillery.y, to: 'liangshan_in', tx: ROOMS.artillery.x, ty: ROOMS.artillery.y - 1, dir: 'up' });
      Object.keys(SLOTS).forEach(function (k) { if (doors[k] && ROOMS[k]) out.push({ x: doors[k].x, y: doors[k].y, to: 'liangshan_in', tx: ROOMS[k].x, ty: ROOMS[k].y - 1, dir: 'up' }); });
      return out;
    }
  });

  // interiors
  var I = L.grid(86, 46, 'x');
  var ROOMS = {};
  ROOMS.hall = I.room(1, 1, 30, 16, { floor: 'N', wall: 'official' });
  I.stamp(2, 3, ['h....L.AA.00..00.AA.L.....h.', '鼓..........KKKK............鼓', '...........KKKK.............', '............................', '..t......................t..', '............................', '............................', '..t......................t..', '............................', '............................', 'j..........................j']);   // two great chairs side by side at the head of the hall, an incense altar either side; the side tables set well apart
  ROOMS.store = I.room(32, 1, 9, 7, { wall: 'plank' }); I.stamp(33, 3, ['hhhhh..', '.......', 'ccc....', '糧....j.']);
  ROOMS.smithy = I.room(42, 1, 9, 7, { wall: 'plank' }); I.stamp(43, 3, ['j...鍛鍛.', '....鍛鍛.', '.cccc..', '......j']);
  ROOMS.tailor = I.room(52, 1, 9, 7, { wall: 'plank' }); I.stamp(53, 3, ['hhhhhh.', '.......', '.cccc..', '箱.....櫃']);
  // the hostel (its own room, apart from the others): four beds evenly along the back wall, corner to corner; the
  // innkeeper behind his long counter, and the recorder at his desk
  ROOMS.barracks = I.room(72, 1, 13, 10, { wall: 'plank' }); I.stamp(73, 3, ['kk.kk.kk.kk', 'kk.kk.kk.kk', '...........', '...........', '.cccc....t.', '...........', 'j.........j']);
  ROOMS.clinic = I.room(32, 10, 9, 7, { wall: 'plank' }); I.stamp(33, 12, ['k.h.k..', '.......', '..t....', '.....櫃.']);
  ROOMS.engrave = I.room(42, 10, 9, 7, { floor: 'N', wall: 'plank' }); I.stamp(43, 12, ['h.A.h..', '.......', '.ccc...', 'j.....j']);
  ROOMS.records = I.room(52, 10, 9, 7, { wall: 'official' }); I.stamp(53, 12, ['hhhhhh.', '.......', '..書....', '櫃.....j']);
  ROOMS.banquet = I.room(1, 18, 20, 10, { floor: 'N' }); I.stamp(2, 20, ['h...L......L...h.', '..................', '.t..t..t..t..t..t.', '..................', '.t..t..t..t..t..t.', 'j................j']);
  // Song Jiang's own chamber, behind the hall: a bed in the corner, his desk and his books (only scenes come here)
  ROOMS.chamber = I.room(22, 18, 10, 8, { floor: 'N' }); I.stamp(23, 20, ['kk...L.h', 'kk.....櫃', '.......書', '...¤t...']);
  // the East Hill's rooms
  ROOMS.shrine = I.room(1, 30, 13, 9, { floor: 'N', wall: 'temple' }); I.stamp(2, 32, ['L...555...L', '....888....', '.....3.....', '...........', '.i..4.4..i.', '鐘.........鼓']);   // the Three Pure Ones, their altar, the censer (two tiles square), cushions to kneel on
  ROOMS.pavilion = I.room(15, 30, 11, 8); I.stamp(16, 32, ['h..L...L.', '.........', '.琴4.4.4鼓.', '.........']);
  ROOMS.kitchen = I.room(27, 30, 13, 9, { wall: 'plank' }); I.stamp(28, 32, ['jj.hh.hh.jj', '...........', '灶灶.........', '.......t.t.', '糧......t.t.']);
  ROOMS.dice = I.room(41, 30, 11, 8, { wall: 'plank' }); I.stamp(42, 32, ['h...L...h', '.........', '..骰骰..t..', '.........']);
  ROOMS.artillery = I.room(68, 30, 10, 7, { floor: 'N', wall: 'stone' }); I.stamp(69, 32, ['jj.hh.jj', '........', '.t....t.']);   // Ling Zhen's powder store: kegs, shelves of fuses, the benches where the bombs are packed
  ROOMS.shipyard = I.room(53, 30, 14, 9, { floor: 'N', wall: 'plank' }); I.stamp(54, 32, ['jj.hhhh.jj..', '............', '.材材.t..t..t.', '............']);
  // the feast of the Double Ninth: a table of wine and dishes set before the chiefs (flag stage:feast) until Li Kui
  // kicks it over
  var hallRows = WM.growBeds(I.rows()), feastRows = hallRows.map(function (r, y) { return y === 9 ? r.slice(0, 17) + 't' + r.slice(18) : r; });
  var feast = function () { return !!(WM.state && WM.state.flags && WM.state.flags['stage:feast']); };
  WM.defMap('liangshan_in', { name: '', interior: true, theme: 'marsh', music: function (S2) { return S2.has('lsWangLun') ? 'tense' : 'castle'; }, rows: function () { return feast() ? feastRows : hallRows; }, walls: I.walls, cacheKey: function () { return feast() ? 'feast' : 'hall'; }, spawn: [16, 15] });
  // exits from rooms back to the fortress (door positions are known only after the fortress is built)
  Object.defineProperty(WM.data.maps.liangshan_in, 'exits', { get: function () {
    var doors = WM.data.lsDoors; if (!doors) { build(); doors = WM.data.lsDoors; }
    var out = [];
    Object.keys(ROOMS).forEach(function (k) { if (doors[k]) out.push({ x: ROOMS[k].x, y: ROOMS[k].y, to: 'liangshan', tx: doors[k].x, ty: doors[k].y + 1, dir: 'down' }); });
    return out;
  } });
  WM.data.lsRooms = ROOMS;

  // ---------------- standing services ----------------
  var C = function () { return WM.castle; };
  var notWL = function (S2) { return !S2.has('lsWangLun'); };
  WM.defEvents('liangshan_in', [
    { id: 'ls_store', x: 34, y: 4, npc: 'outlaw', cond: notWL, run: async function (s) { await s.say('outlaw', 'Supplies for the brothers. Take what you need — the silver goes to the common store.'); await s.shop('liangshan'); } },
    { id: 'ls_smith', x: 45, y: 4, char: 'tanglong', cond: function (S2) { return C().has('tanglong') && WM.state.party.indexOf('tanglong') < 0; }, run: async function (s) { await s.say('tanglong', 'Bring me any blade, brother. The forge of Liangshan will put on as good an edge as your arm can use.'); await s.smith(C().smithMax(), 'tanglong'); } },
    { id: 'ls_tailor', x: 55, y: 4, char: 'houjian', cond: function (S2) { return C().has('houjian') && WM.state.party.indexOf('houjian') < 0; }, run: async function (s) { await s.say('houjian', 'Banners, coats, armour — I sew them all. Have a look.'); await s.shop('liangshan_armor'); } },
    { id: 'ls_rest', x: 75, y: 6, npc: 'innkeep', dir: 'down', cond: notWL, run: async function (s) { await s.inn(0, 'innkeep'); } },
    Object.assign(L.save('ls_innrec', 82, 6), { cond: notWL }),
    { id: 'ls_clinic', x: 36, y: 13, char: 'andaoquan', cond: function (S2) { return C().has('andaoquan'); }, run: async function (s) { await s.say('andaoquan', 'Let me see your wounds. There — all of you, mended.'); s.heal(); WM.S.restoreAll(); } },
    { id: 'ls_engrave', x: 45, y: 13, char: 'jindajian', cond: function (S2) { return C().has('jindajian'); }, run: async function (s) { await s.say('jindajian', 'Seals, tallies, and incense sticks carved with the brothers\' names. Burn one, and the spirit comes back.'); await s.shop('liangshan_t'); } },
    { id: 'ls_records', x: 56, y: 13, char: 'xiaorang', cond: function (S2) { return C().has('xiaorang'); }, run: async function (s) { var k = await s.ask('xiaorang', 'Shall I set down the record of our deeds?', ['Write a record', 'Not now']); if (k === 0) await s.saveMenu(); } },
    { id: 'ls_records2', x: 56, y: 13, npc: 'recorder', cond: function (S2) { return !C().has('xiaorang') && notWL(S2); }, run: async function (s) { var k = await s.ask('recorder', 'Shall I set down the record of our deeds?', ['Write a record', 'Not now']); if (k === 0) await s.saveMenu(); } },
    { id: 'ls_banquet', x: 10, y: 21, char: 'songqing', cond: function (S2) { return C().has('songqing'); }, run: async function (s) {
      var k = await s.ask('songqing', 'A feast for the brothers? It costs 300 taels, but everyone rests, and the cooks pack food for the road.', ['Hold a feast', 'Not now']);
      if (k !== 0) return;
      if (WM.state.gold < 300) { await s.say('songqing', 'The treasury is short, brother. Another time.'); return; }
      WM.state.gold -= 300; await s.fadeOut(0.6); s.music('victory'); WM.S.restoreAll(); await s.wait(1.5); await s.fadeIn(0.6);
      await s.give('beef', 3); await s.give('wine', 2);
    } },
    { id: 'ls_roster', x: 22, y: 7, npc: 'outlaw', cond: function (S2) { return S2.has('castle') && notWL(S2); }, run: async function (s) {
      var k = await s.ask('outlaw', 'Shall I call the brothers together, so you can choose who rides out with you?', ['Choose the party', 'Look at the roll', 'Not now']);
      if (k === 0) await s.roster(); else if (k === 1) await s.tablet();
    } }
  ]);
  WM.defEvents('liangshan', [
    { id: 'ls_boat', x: 22, y: 41, npc: 'boatman', cond: notWL, text: ['The boats can take you across to Zhu Gui\'s tavern on the shore. Just walk to the end of the jetty.'] }
  ]);
})();
