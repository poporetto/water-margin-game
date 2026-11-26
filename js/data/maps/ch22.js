// Maps for chapters 22–23: an army camp in the field (used for the campaigns against Tian Hu, Wang Qing and Fang La),
// with the commander's tent, banners, and a river crossing.
'use strict';
(function () {
  var L = WM.mapLib, U = WM.util;
  var c = L.grid(40, 28, '.');
  // Small points and inlets frame the open landing at rows 12–14.
  var shore = [32, 32, 33, 33, 32, 32, 32, 31, 31, 32, 32, 32, 32, 32,
    32, 32, 32, 33, 33, 32, 32, 31, 31, 32, 32, 33, 32, 32];
  shore.forEach(function (edge, y) {
    c.set(edge - 1, y, 's');
    if (edge === 31) c.set(edge - 2, y, 's');
    for (var x = edge; x < c.w; x++) c.set(x, y, x < edge + 2 ? '~' : 'w');
  });
  c.vline(34, 1, 5, '~'); c.vline(34, 9, 13, '~'); c.vline(34, 17, 23, '~'); c.vline(35, 19, 21, '~');
  [[33, 3], [32, 4], [32, 7], [31, 8], [33, 8], [33, 17], [34, 18],
    [32, 21], [31, 22], [33, 25]].forEach(function (p) { c.set(p[0], p[1], 'r'); });
  c.set(33, 11, 'o'); c.set(33, 16, 'o');
  c.frame(4, 3, 26, 20, 'F'); c.rect(15, 22, 4, 1, '.'); c.rect(29, 12, 1, 3, '.');
  c.rect(11, 5, 13, 6, '.'); c.set(13, 6, 'V'); c.set(17, 6, 'V'); c.set(21, 6, 'V');   // the commander's pavilion: tents four tiles apart, so the 1.5x tents never overlap
  c.set(13, 10, 'Y'); c.set(21, 10, 'Y');
  [[6, 9], [10, 9], [6, 13], [10, 13], [25, 9], [6, 18], [10, 18], [22, 18], [26, 18]].forEach(function (p) { c.set(p[0], p[1], 'V'); });
  c.rect(16, 11, 2, 11, ':'); c.rect(18, 13, 11, 2, ':');
  c.scatter('T', 0.06, 572, '.', [0, 0, 32, 3]); c.scatter('T', 0.06, 573, '.', [0, 23, 32, 5]);
  // soldiers of the camp: sentries at the gates and the pavilion, men by their tents (out of sight while a scene
  // borrows the camp as someone else's: the flag 'stage:othercamp')
  var notStaged = function (S2) { return !S2.has('stage:othercamp'); };
  WM.defEvents('armycamp', [
    { id: 'ac_gate1', x: 14, y: 21, npc: 'outlaw', cond: notStaged, dir: 'down', text: ['South gate. Nobody comes in without the night\'s password — not even a general.'] },
    { id: 'ac_gate2', x: 19, y: 21, npc: 'outlaw', cond: notStaged, dir: 'down', text: ['Three nights on this gate. My spear arm has gone to sleep before the rest of me.'] },
    { id: 'ac_east', x: 28, y: 15, npc: 'outlaw', cond: notStaged, dir: 'right', text: ['The boats are drawn up on the river bank. If it comes to it, we can be across before dawn.'] },
    { id: 'ac_pav1', x: 14, y: 10, npc: 'outlaw', cond: notStaged, dir: 'down', text: ['The chiefs are in council. Keep your voice down, brother.'] },
    { id: 'ac_pav2', x: 20, y: 10, npc: 'outlaw', cond: notStaged, dir: 'down', text: ['Brother Song Jiang has not slept. The lamp in the pavilion burns all night.'] },
    { id: 'ac_tent1', x: 8, y: 16, npc: 'outlaw', cond: notStaged, dir: 'right', text: ['Sharpen, oil, wrap the haft. A man who looks after his blade comes home.'] },
    { id: 'ac_tent2', x: 24, y: 16, npc: 'outlaw', cond: notStaged, dir: 'left', text: ['My mother thinks I am a porter in Jizhou. Let her go on thinking it.'] }
  ]);
  WM.defMap('armycamp', { name: 'Song Jiang\'s Camp', theme: 'autumn', music: 'tense', rows: c.rows(), spawn: [16, 20], battleBg: 'field' });

  // Troops on a battlefield, so a fight told in words has its armies on the ground: rank on rank of one kind of
  // soldier at the given tiles (any that are blocked are skipped), all facing one way. Returns their keys.
  WM.data.troop = function (s, prefix, who, cells, dir) {
    var st = WM.state, m = WM.data.maps[st.map], rows = typeof m.rows === 'function' ? m.rows(WM.S) : m.rows, keys = [];
    cells.forEach(function (c, i) { var ch = (rows[c[1]] || '')[c[0]]; if (ch == null || WM.tiles.solid(ch)) return; s.spawn(prefix + i, who, c[0], c[1], dir); keys.push(prefix + i); });
    return keys;
  };
  // a block of tiles, x0..x1 by the given rows
  WM.data.block = function (x0, x1, rowsList) { var out = []; rowsList.forEach(function (y) { for (var x = x0; x <= x1; x++) out.push([x, y]); }); return out; };
  // the field cleared (in the dark, or as the scene moves on)
  WM.data.clear = function (s, keys) { keys.forEach(function (k) { var f = WM.field, a = f && f.actors ? f.findActor(k) : true; if (!a || a === f.player) return; s.hide(k); s.despawn(k); }); };   // (anyone already gone is skipped)

  // A council of war before a great battle, in the commander's pavilion: the leader before his tent with his strategist
  // at his side, the commanders gathered before him; a scout may come running up from the gate with news of the enemy.
  // Then the plan, the war drums, and the commanders go out to their troops.
  //   o.beside: the strategist; o.generals: up to six commanders; o.scout: { who, lines }; o.lines: [[speaker|null, text]]
  //   (null narrates); o.night; o.here: hold the council where the leader already is (no march to the camp)
  WM.data.warCouncil = async function (s, o) {
    o = o || {};
    if (!o.here) { await s.fadeOut(0.6); await s.warp('armycamp', 17, 9, 'down', { noFade: true }); }
    var slots = [[14, 11, 'up'], [20, 11, 'up'], [15, 12, 'up'], [19, 12, 'up'], [13, 12, 'up'], [21, 12, 'up']];
    if (o.beside) s.spawn('cb', o.beside, 16, 9, 'right');
    (o.generals || []).forEach(function (id, i) { if (slots[i]) s.spawn('cg' + i, id, slots[i][0], slots[i][1], slots[i][2]); });
    s.night(!!o.night);
    s.music(o.music || 'tense');
    s.camera(17, 11, 0.01);   // the whole gathering above the words, the pavilion at the top
    if (!o.here) await s.fadeIn(0.8);
    if (o.scout) {
      var sw = o.scout.who || 'soldier';
      s.spawn('scout', sw, 16, 21, 'up');
      await s.moveTo('scout', 17, 13, { run: true, yFirst: true });
      s.face('scout', 'up');
      for (var k = 0; k < o.scout.lines.length; k++) await s.say(sw, o.scout.lines[k]);
      s.despawn('scout', { to: [16, 22] });
    }
    for (var i = 0; i < (o.lines || []).length; i++) {
      var ln = o.lines[i];
      if (typeof ln === 'function') await ln(s); else if (ln[0] === null) await s.narrate(ln[1]); else await s.say(ln[0], ln[1]);
    }
    s.music('war'); s.sfx('drum'); await s.wait(0.25); s.sfx('drum'); await s.wait(0.25); s.sfx('gong');
    // the commanders turn and go out to their troops, every one of them (companions too), and the scene darkens over them;
    // the camp is cleared in the dark, and the battle comes up out of it
    var keys = (o.generals || []).map(function (id, i) { return 'cg' + i; }).filter(function (k, i) { return !!slots[i]; });
    keys.forEach(function (k) { s.moveTo(k, 16, 21, { run: true, wait: false }); });
    await s.wait(0.7);
    await s.fadeOut(0.5);
    keys.concat(o.beside ? ['cb'] : []).forEach(function (k) { s.hide(k); s.despawn(k); });
    s.cameraReset();
  };
})();
