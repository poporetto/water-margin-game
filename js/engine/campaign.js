// Righteous Expeditions: the board of battles Zhu Wu keeps, the muster (generals and troops hired with the captain's own
// silver), the battle itself on the war engine, and the spoils. The battles are in js/data/campaigns.js.
'use strict';
(function () {
  var G = WM.gfx, I = WM.input, U = WM.util, S = WM.S, UI = WM.ui;
  var X = WM.expedition = {};

  // ---------- what things cost ----------
  // A general's tier is what they are worth in an army battle: their attack and defence, and a deed or art of their own.
  X.TIERS = { S: { name: 'Legend', fee: 420, col: '#ffd860' }, A: { name: 'Champion', fee: 260, col: '#f0a070' }, B: { name: 'Captain', fee: 160, col: '#a8c8f0' }, C: { name: 'Officer', fee: 90, col: '#a0d8a0' }, D: { name: 'Hand', fee: 50, col: '#c8c0b0' } };
  var ART = { stratagem: 3, thunder: 3, cannon: 2, heal: 2, sorcery: 2, fire: 2, water: 2, arrows: 1, morale: 1, infiltrate: 1 };
  function sigOf(id) { var SIG = WM.war.SIG; return Object.keys(SIG).filter(function (k) { return SIG[k].hero === id; })[0]; }
  X.tier = function (id) {
    var w = (WM.data.chars[id] || {}).war || {}, sc = (w.atk || 4) + (w.def || 4) + (ART[w.ability] || 0) + (sigOf(id) ? 2 : 0);
    return sc >= 17 ? 'S' : sc >= 14 ? 'A' : sc >= 11 ? 'B' : sc >= 9 ? 'C' : 'D';
  };
  // Troops: bought by the regiment. Anyone can lead foot, horse or archers; a general leads his own kind best. Sorcerers
  // and water warriors only follow one of their own.
  X.TROOPS = { inf: { name: 'Infantry', cost: 90 }, arch: { name: 'Archers', cost: 130 }, cav: { name: 'Cavalry', cost: 160 }, naval: { name: 'Navy', cost: 140 }, mage: { name: 'Sorcery', cost: 220 } };
  X.GRADES = [{ name: 'Levies', mult: 0.88, cost: 0.6 }, { name: 'Regulars', mult: 1, cost: 1 }, { name: 'Veterans', mult: 1.12, cost: 1.8 }];
  // Renown: victories bring the fees down, for men will follow a captain who brings them home
  X.RENOWN = [[0, 'Untried', 0], [3, 'Known', 5], [6, 'Trusted', 10], [10, 'Renowned', 15], [15, 'Righteous', 20]];
  X.st = function () { var st = WM.state; return st.exped || (st.exped = { won: {}, rest: {}, wins: 0, fought: 0, last: null }); };
  X.renown = function () { var w = X.st().wins; return X.RENOWN.filter(function (r) { return w >= r[0]; }).pop(); };
  function round5(n) { return Math.round(n / 5) * 5; }
  X.fee = function (id, support) { return round5(X.TIERS[X.tier(id)].fee * (support ? 0.5 : 1) * (1 - X.renown()[2] / 100)); };
  X.troopCost = function (sl) { return round5(X.TROOPS[sl.type].cost * X.GRADES[sl.grade].cost); };
  X.naturalType = function (id) { return (((WM.data.chars[id] || {}).war || {}).type) || 'inf'; };
  X.typesFor = function (id, e) { var n = X.naturalType(id), t = ['inf', 'arch', 'cav']; if (n === 'mage') t.push('mage'); if (n === 'naval' && e.water) t.push('naval'); return t; };
  X.defaultType = function (id, e) { var n = X.naturalType(id); return n === 'naval' && !e.water ? 'inf' : n; };
  X.slotCost = function (sl, e) { return !sl.leader || e.drill ? 0 : X.fee(sl.leader) + sl.support.reduce(function (n, id) { return n + X.fee(id, true); }, 0) + X.troopCost(sl); };
  X.total = function (slots, e) { return slots.reduce(function (n, sl) { return n + X.slotCost(sl, e); }, 0); };
  // who can be hired: every brother on the roll who is alive and at the fortress
  X.generals = function () {
    return WM.state.recruited.filter(function (id) { return !WM.state.dead[id] && !WM.state.flags['away:' + id] && WM.data.chars[id]; })
      .map(function (id) { var w = WM.data.chars[id].war || {}; return { id: id, t: 'SABCD'.indexOf(X.tier(id)), p: (w.atk || 4) + (w.def || 4) }; })
      .sort(function (a, b) { return a.t - b.t || b.p - a.p; }).map(function (g) { return g.id; });
  };
  X.open = function (e) { return !e.open || !!e.open(S); };
  X.list = function () { return WM.data.expeditions.filter(X.open); };
  X.resting = function (e) { var r = X.st().rest[e.id]; return r != null && X.st().fought < r ? r - X.st().fought : 0; };   // (battles elsewhere before they stir again)
  X.pay = function (e) { return X.st().won[e.id] ? round5(e.pay * 0.75) : e.pay; };

  // ---------- the battle as the war engine wants it ----------
  X.build = function (e, slots) {
    var lead = slots.filter(function (sl) { return sl.leader; }), n = 0, sum = 0;
    lead.forEach(function (sl) { var c = WM.state.chars[sl.leader]; sum += c ? c.lv : 25; n++; });
    var lv = n ? sum / n : 28, foe = U.clamp((90 + 2 * lv) / 146, 0.92, 1.22);   // (the world grows as the brothers do)
    var cmd = lead[0].leader, say = function (lines) { return (lines || []).map(function (l) { var w = l[0]; if (typeof w === 'string') w = w.replace(/^cmd(?=:|$)/, cmd); return [w, l[1]]; }); };
    WM.data.warBalance = WM.data.warBalance || {};
    WM.data.warBalance['exp_' + e.id] = { foe: foe * (e.k || 1), guard: e.guard || 0, ours: e.ours == null ? 1 : e.ours };
    WM.data.wars['exp_' + e.id] = {
      name: e.name, goal: e.goal || 'rout', turns: e.turns, music: e.music || 'war', map: e.map,
      player: lead.map(function (sl, i) {
        var p = e.start[i], own = X.naturalType(sl.leader) === sl.type || sl.type === 'inf';
        return { leader: sl.leader, support: sl.support.slice(), type: sl.type, x: p[0], y: p[1], commander: i === 0, mult: (e.drill ? 1 : X.GRADES[sl.grade].mult) * (own ? 1 : 0.92) };
      }),
      enemy: e.enemy.map(function (u) { return Object.assign({ name: u[0], type: u[1], atk: u[2], def: u[3], x: u[4], y: u[5] }, u[6] || {}); }),
      intro: say(e.intro), win: say(e.win), lose: say(e.lose), events: e.events || []
    };
    return 'exp_' + e.id;
  };

  // ---------- faces and figures ----------
  function face(id, x, y, w, h, expr) {
    var c = G.ctx, img = WM.portraits.get(id, expr || 'normal'); if (!img) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3a4660'); g.addColorStop(1, '#1a2032'); c.fillStyle = g; c.fillRect(x, y, w, h);
    if (img.isOverride) WM.portraits.drawOverride(img, x, y, w, h); else { c.imageSmoothingEnabled = false; c.drawImage(img, 8, 4, 32, 32 * h / w, x, y, w, h); }
    c.restore();
  }
  function frame(x, y, w, h, col, lw) { var c = G.ctx; c.strokeStyle = col || G.COL.goldD; c.lineWidth = lw || 2; c.strokeRect(x, y, w, h); }
  function troop(type, side, x, y, s, flip) { var c = G.ctx, spr = WM.war.troopSprite(type, { side: side }, Math.floor(WM.time * 3) % 2); c.save(); c.imageSmoothingEnabled = false; if (flip) { c.translate(x + s, y); c.scale(-1, 1); x = 0; y = 0; } c.drawImage(spr, x, y, s, s); c.restore(); }
  function stars(n, x, y, size) { for (var i = 0; i < 5; i++) G.text('★', x + i * size * 0.95, y, { size: size, color: i < n ? '#ffd860' : 'rgba(255,255,255,0.14)', shadow: i < n }); }
  function seal(t, x, y, s) { var c = G.ctx, T = X.TIERS[t]; c.fillStyle = 'rgba(8,10,20,0.9)'; c.fillRect(x, y, s, s); frame(x + 0.5, y + 0.5, s - 1, s - 1, T.col, 1.5); G.text(t, x + s / 2, y + s / 2 + 1, { size: s * 0.72, bold: true, align: 'center', baseline: 'middle', color: T.col }); }
  function purse(x, y, w, extra) { G.window(x, y, w, extra ? 78 : 50); G.text('Silver', x + 18, y + 14, { size: 19, color: G.COL.dim }); G.text(WM.state.gold + ' taels', x + w - 18, y + 12, { size: 22, bold: true, align: 'right', color: G.COL.gold }); if (extra) { G.text(extra[0], x + 18, y + 44, { size: 19, color: G.COL.dim }); G.text(extra[1], x + w - 18, y + 43, { size: 20, align: 'right', color: extra[2] || G.COL.text }); } }
  function backdrop() { var c = G.ctx; c.fillStyle = 'rgba(8,6,4,0.88)'; c.fillRect(0, 0, WM.W, WM.H); }
  function title(t, sub) { G.text(t, 32, 20, { size: 34, weight: '700', font: G.FONT_TITLE, color: '#f2d68a' }); if (sub) G.text(sub, 34, 60, { size: 19, italic: true, font: G.FONT_TITLE, color: '#c8b890' }); }
  function keys(t) { G.text(t, 480, 694, { size: 16, align: 'center', color: G.COL.dim }); }
  var FOE = { drill: ['Drill', '#a0d8a0'], bandits: ['Unrighteous bandits', '#e0a070'], government: ['Government troops', '#8fb0f0'], rebels: ['Rebel hold-outs', '#e0c060'], raiders: ['Raiders', '#d08060'] };
  function objective(e) { return (e.goal === 'commander' ? 'Rout the enemy commander' : e.goal && e.goal.survive ? 'Hold out' : 'Rout every enemy unit') + (e.turns ? ' within ' + e.turns + ' turns' : ''); }
  function spoilsText(e) { return (e.spoils || []).map(function (s) { return WM.data.items[s[0]].name + (s[1] > 1 ? ' ×' + s[1] : ''); }).join(', '); }

  // ---------- the board ----------
  X.board = function () {
    return new Promise(function (resolve) {
      var L = X.list(), idx = Math.max(0, L.findIndex(function (e) { return e.id === X.st().lastId; })), top = 0, ROWS = 10;
      var w = {
        update: function () {
          if (I.pressed('up')) { idx = (idx + L.length - 1) % L.length; WM.audio.sfx('cursor'); }
          if (I.pressed('down')) { idx = (idx + 1) % L.length; WM.audio.sfx('cursor'); }
          if (idx < top) top = idx; if (idx >= top + ROWS) top = idx - ROWS + 1;
          if (I.pressed('cancel')) { I.clear(); WM.audio.sfx('cancel'); UI.remove(w); resolve(null); return; }
          if (I.pressed('ok')) {
            I.clear(); var e = L[idx];
            if (X.resting(e)) { WM.audio.sfx('buzz'); UI.toast('All is quiet there for now.'); return; }
            WM.audio.sfx('ok'); X.st().lastId = e.id; UI.remove(w); resolve(e);
          }
        },
        draw: function () {
          backdrop(); title('Righteous Expeditions', 'Act on Heaven\'s behalf: battles of our own choosing');
          purse(612, 16, 290, ['Renown: ' + X.renown()[1], X.renown()[2] ? 'fees −' + X.renown()[2] + '%' : X.st().wins + ' victories']);
          G.window(16, 104, 356, 560);
          for (var r = 0; r < ROWS; r++) {
            var i = top + r, e = L[i]; if (!e) break;
            var y = 120 + r * 54, q = X.resting(e);
            if (i === idx) { G.ctx.fillStyle = G.COL.select; G.ctx.fillRect(26, y - 4, 336, 50); G.cursor(32, y + 20); }
            var sz = 20; while (sz > 14 && G.measure(e.name, sz, true) > 270) sz--;
            G.text(e.name, 52, y, { size: sz, bold: true, color: q ? G.COL.dim : G.COL.text });
            if (e.drill) G.text('Practice', 52, y + 25, { size: 15, color: '#a0d8a0' }); else stars(e.stars, 52, y + 24, 15);
            if (X.st().won[e.id]) G.text('✓', 350, y + 2, { size: 20, bold: true, align: 'right', color: '#a0d8a0' });
            if (q) G.text('quiet', 350, y + 25, { size: 15, align: 'right', color: G.COL.dim }); else if (!e.drill) G.text(X.pay(e) + ' taels', 350, y + 25, { size: 15, align: 'right', color: G.COL.gold });
          }
          if (top > 0) G.text('▲', 194, 106, { size: 13, align: 'center', color: G.COL.gold });
          if (top + ROWS < L.length) G.text('▼', 194, 648, { size: 13, align: 'center', color: G.COL.gold });
          var e2 = L[idx], f = FOE[e2.foe] || FOE.bandits, cap = e2.enemy.filter(function (u) { return u[6] && u[6].portrait; })[0], x = 388;
          G.window(x, 104, 556, 560);
          if (cap) { face(cap[6].portrait, x + 22, 126, 132, 154, 'angry'); frame(x + 22, 126, 132, 154); }
          G.text(e2.name, x + 172, 122, { size: 29, weight: '700', font: G.FONT_TITLE, color: '#ffeec2' });
          G.text(f[0], x + 172, 160, { size: 18, color: f[1] }); G.text('At ' + e2.where, x + 172, 184, { size: 17, color: G.COL.dim });
          if (!e2.drill) stars(e2.stars, x + 172, 208, 20);
          G.text(cap ? cap[0] : '', x + 172, 238, { size: 18, color: '#e8c0a0' });
          G.text(e2.slots + ' units may march', x + 172, 262, { size: 17, color: G.COL.dim });
          G.wrap(e2.desc, 510, 19).forEach(function (l, n) { G.text(l, x + 22, 298 + n * 26, { size: 19, color: '#e0d8c8' }); });
          G.text('The enemy', x + 22, 432, { size: 18, color: G.COL.gold });
          e2.enemy.forEach(function (u, n) { var ux = x + 22 + n * 84; G.ctx.fillStyle = 'rgba(255,255,255,0.05)'; G.ctx.fillRect(ux, 458, 76, 70); troop(u[1], 'enemy', ux + 14, 458, 48, true); G.text((WM.war.TYPE_NAME || {})[u[1]] || X.TROOPS[u[1]].name, ux + 38, 508, { size: 14, align: 'center', color: u[6] && u[6].commander ? '#ffd860' : G.COL.dim }); });
          G.text('Objective', x + 22, 546, { size: 17, color: G.COL.dim }); G.text(objective(e2), x + 122, 546, { size: 17 });
          G.text('Reward', x + 22, 574, { size: 17, color: G.COL.dim });
          G.text(e2.drill ? 'none (and no cost)' : X.pay(e2) + ' taels, and back pay for men brought home', x + 122, 574, { size: 17, color: G.COL.gold });
          var sp = spoilsText(e2);
          if (sp) { var got = X.st().won[e2.id]; G.text('First win', x + 22, 602, { size: 17, color: G.COL.dim }); G.text(sp + (got ? ' (taken)' : ''), x + 122, 602, { size: 17, color: got ? G.COL.dim : '#bfe0ff' }); }
          var q2 = X.resting(e2); if (q2) G.text('All is quiet there. It will stir again after ' + q2 + ' more battle' + (q2 > 1 ? 's' : '') + '.', x + 22, 632, { size: 17, color: '#e0a070' });
          keys('↑↓ choose    Z: plan this battle    X: leave');
        }
      };
      UI.push(w);
    });
  };

  // ---------- choosing a general ----------
  X.pick = function (opt) {   // opt: { taken: [ids], support: bool, budget: n }; resolves to an id, '' for none, or null to go back
    return new Promise(function (resolve) {
      var TABS = ['All', 'S', 'A', 'B', 'C', 'D'], tab = opt.tab || 0, idx = 0, top = 0, COLS = 6, ROWS = 4, all = X.generals().filter(function (id) { return opt.taken.indexOf(id) < 0; }), L = all;
      function filter() { L = tab ? all.filter(function (id) { return X.tier(id) === TABS[tab]; }) : all; idx = 0; top = 0; }
      filter();
      var w = {
        update: function () {
          if (I.pressed('pageR')) { tab = (tab + 1) % TABS.length; filter(); WM.audio.sfx('cursor'); }
          if (I.pressed('pageL')) { tab = (tab + TABS.length - 1) % TABS.length; filter(); WM.audio.sfx('cursor'); }
          if (L.length) {
            if (I.pressed('right')) { idx = Math.min(L.length - 1, idx + 1); WM.audio.sfx('cursor'); }
            if (I.pressed('left')) { idx = Math.max(0, idx - 1); WM.audio.sfx('cursor'); }
            if (I.pressed('down')) { if (idx + COLS < L.length) idx += COLS; else if (Math.floor(idx / COLS) < Math.floor((L.length - 1) / COLS)) idx = L.length - 1; WM.audio.sfx('cursor'); }
            if (I.pressed('up')) { if (idx - COLS >= 0) idx -= COLS; WM.audio.sfx('cursor'); }
          }
          var row = Math.floor(idx / COLS); if (row < top) top = row; if (row >= top + ROWS) top = row - ROWS + 1;
          if (I.pressed('cancel')) { I.clear(); WM.audio.sfx('cancel'); UI.remove(w); resolve(null); return; }
          if (I.pressed('menu') && opt.none) { I.clear(); WM.audio.sfx('cancel'); UI.remove(w); resolve(''); return; }
          if (I.pressed('ok') && L.length) {
            I.clear();
            if (!opt.free && X.fee(L[idx], opt.support) > opt.budget) { WM.audio.sfx('buzz'); UI.toast('Not enough silver.'); return; }
            WM.audio.sfx('ok'); UI.remove(w); resolve(L[idx]);
          }
        },
        draw: function () {
          backdrop(); title(opt.support ? 'Hire a supporting general' : 'Hire a general', opt.support ? 'Half pay: he lends the unit his arm and his arts' : 'He leads the unit, and his own kind of troops best');
          purse(612, 16, 290, ['After this hire', opt.free ? '—' : String(opt.budget - (L.length ? X.fee(L[idx], opt.support) : 0)) + ' left', !opt.free && L.length && X.fee(L[idx], opt.support) > opt.budget ? G.COL.red : G.COL.text]);
          TABS.forEach(function (t, i) { var tx = 20 + i * 92; G.window(tx, 100, 86, 40, i === tab ? { top: '#5a3a10', bottom: '#2a1a08' } : {}); G.text(t === 'All' ? 'All' : t + '  ' + round5(X.TIERS[t].fee * (opt.support ? 0.5 : 1) * (1 - X.renown()[2] / 100)), tx + 43, 120, { size: 17, bold: i === tab, align: 'center', baseline: 'middle', color: t === 'All' ? G.COL.text : X.TIERS[t].col }); });
          G.window(16, 146, 620, 522);
          for (var r = 0; r < ROWS; r++) for (var k = 0; k < COLS; k++) {
            var i = (top + r) * COLS + k, id = L[i]; if (!id) continue;
            var x = 30 + k * 100, y = 160 + r * 126, fee = X.fee(id, opt.support), poor = !opt.free && fee > opt.budget;
            if (i === idx) { G.ctx.fillStyle = 'rgba(255,220,140,0.2)'; G.ctx.fillRect(x - 5, y - 5, 98, 122); }
            G.ctx.globalAlpha = poor ? 0.4 : 1; face(id, x, y, 88, 84); G.ctx.globalAlpha = 1;
            frame(x, y, 88, 84, i === idx ? '#ffe9b0' : G.COL.goldD, i === idx ? 3 : 2); seal(X.tier(id), x + 2, y + 2, 20);
            var nm = WM.data.chars[id].name, sz = 15; while (sz > 11 && G.measure(nm, sz) > 92) sz--;
            G.text(nm, x + 44, y + 86, { size: sz, align: 'center', color: poor ? G.COL.dim : G.COL.text });
            G.text(opt.free ? '' : String(fee), x + 44, y + 102, { size: 14, align: 'center', color: poor ? G.COL.red : G.COL.gold });
          }
          if (top > 0) G.text('▲', 326, 148, { size: 13, align: 'center', color: G.COL.gold });
          if ((top + ROWS) * COLS < L.length) G.text('▼', 326, 652, { size: 13, align: 'center', color: G.COL.gold });
          G.window(648, 146, 296, 522);
          var sel = L[idx];
          if (!sel) { G.text('Nobody of this tier is free.', 796, 200, { size: 18, align: 'center', color: G.COL.dim }); }
          else {
            var d = WM.data.chars[sel], wr = d.war || {}, T = X.TIERS[X.tier(sel)], lv = WM.state.chars[sel] ? WM.state.chars[sel].lv : 25, c2 = WM.war.charWar(sel), sg = sigOf(sel);
            face(sel, 668, 164, 112, 130); frame(668, 164, 112, 130, T.col);
            var ns = 22; while (ns > 15 && G.measure(d.name, ns, true) > 140) ns--;
            G.text(d.name, 794, 166, { size: ns, bold: true, color: G.COL.gold }); var nk = G.wrap(d.nick || '', 140, 16); nk.slice(0, 2).forEach(function (l, n) { G.text(l, 794, 196 + n * 20, { size: 16, italic: true, color: '#d8cca8' }); });
            G.text(T.name, 794, 240, { size: 17, color: T.col }); G.text('LV ' + lv, 794, 264, { size: 17, color: G.COL.dim });
            G.text('ATK ' + Math.round(c2.atk * (opt.support ? 0.45 : 1)) + '    DEF ' + Math.round(c2.def * (opt.support ? 0.45 : 1)) + (opt.support ? '  (lent)' : ''), 668, 308, { size: 18 });
            troop(X.naturalType(sel), 'player', 668, 334, 40); G.text(X.TROOPS[X.naturalType(sel)].name, 716, 346, { size: 18 });
            var y2 = 388; if (wr.ability && WM.war.ABIL[wr.ability]) { G.wrap(WM.war.ABIL[wr.ability], 256, 16).forEach(function (l) { G.text(l, 668, y2, { size: 16, color: '#a0e0a0' }); y2 += 21; }); y2 += 6; }
            if (sg) G.wrap('★ ' + WM.war.SIG[sg].desc, 256, 16).slice(0, 9).forEach(function (l) { G.text(l, 668, y2, { size: 16, color: '#ffe080' }); y2 += 21; });
          }
          keys('Arrows choose    Q / E: tier    Z: hire    X: back' + (opt.none ? '    C: leave the post empty' : ''));
        }
      };
      UI.push(w);
    });
  };

  // ---------- the muster ----------
  function emptySlot() { return { leader: null, support: [], type: 'inf', grade: 1 }; }
  function taken(slots) { var t = []; slots.forEach(function (sl) { if (sl.leader) t.push(sl.leader); t = t.concat(sl.support); }); return t; }
  // the men of the last muster who are still here and can still be paid
  X.recall = function (e) {
    var free = X.generals(), slots = [], money = WM.state.gold;
    (X.st().last || []).slice(0, e.slots).forEach(function (o) {
      if (!o.leader || free.indexOf(o.leader) < 0) return;
      var sl = { leader: o.leader, support: (o.support || []).filter(function (id) { return free.indexOf(id) >= 0; }), type: o.type, grade: o.grade };
      if (X.typesFor(sl.leader, e).indexOf(sl.type) < 0) sl.type = X.defaultType(sl.leader, e);
      var cost = X.slotCost(sl, e); if (cost > money) return;
      money -= cost; slots.push(sl);
    });
    while (slots.length < e.slots) slots.push(emptySlot());
    return slots;
  };
  // Zhu Wu's suggestion: a balanced company within the purse (a little kept back)
  X.suggest = function (e, purseTo) {
    var left = e.drill ? 1e9 : Math.min(purseTo == null ? WM.state.gold : purseTo, Math.max(600, e.pay * 0.8)), slots = [], pool = X.generals(), kinds = {};
    var perSlot = left / e.slots;
    for (var i = 0; i < e.slots; i++) {
      var room = left - (e.slots - 1 - i) * Math.min(perSlot * 0.75, 200);
      var best = pool.map(function (id) { var t = X.defaultType(id, e), w = WM.data.chars[id].war || {}, v = (w.atk || 4) + (w.def || 4) + (ART[w.ability] || 0) - (kinds[t] || 0) * 1.5 + (e.water && t === 'naval' ? 5 : 0) + (i === 0 ? (w.def || 4) * 0.6 : 0); return { id: id, t: t, v: v, c: (e.drill ? 0 : X.fee(id) + X.TROOPS[t].cost) }; })
        .filter(function (o) { return o.c <= Math.min(room, perSlot * 1.35); }).sort(function (a, b) { return b.v - a.v; })[0];
      if (!best) { slots.push(emptySlot()); continue; }
      kinds[best.t] = (kinds[best.t] || 0) + 1; pool.splice(pool.indexOf(best.id), 1); left -= best.c;
      slots.push({ leader: best.id, support: [], type: best.t, grade: 1 });
    }
    for (var round = 0; round < 2; round++) slots.forEach(function (sl) {   // what is left hires seconds, and thirds
      if (!sl.leader) return;
      var sup = pool.map(function (id) { var w = WM.data.chars[id].war || {}; return { id: id, c: e.drill ? 0 : X.fee(id, true), v: (w.atk || 4) + (w.def || 4) + (ART[w.ability] || 0) }; }).filter(function (o) { return o.c <= left; }).sort(function (a, b) { return b.v / (b.c + 40) - a.v / (a.c + 40); })[0];
      if (sup) { sl.support.push(sup.id); left -= sup.c; pool.splice(pool.indexOf(sup.id), 1); }
    });
    return slots;
  };
  X.muster = function (e) {
    return new Promise(function (resolve) {
      var slots = X.recall(e), idx = 0, N = e.slots, BTN = ['Ask Zhu Wu', 'Dismiss all', 'March out'];
      function left() { return WM.state.gold - X.total(slots, e); }
      async function editSlot(i) {
        var sl = slots[i];
        if (!sl.leader) return hire(i);
        var items = [{ label: 'Change the general', v: 'lead' }];
        for (var s = 0; s < 2; s++) items.push({ label: sl.support[s] ? 'Support: ' + WM.data.chars[sl.support[s]].name : 'Hire a support', v: 'sup' + s, disabled: s > sl.support.length });
        items.push({ label: 'Troops: ' + X.TROOPS[sl.type].name, v: 'type' });
        if (!e.drill) items.push({ label: 'Quality: ' + X.GRADES[sl.grade].name, v: 'grade' });
        if (i > 0) items.push({ label: 'Make commander', v: 'cmd' });
        items.push({ label: 'Dismiss', v: 'out' });
        var k = await UI.choose(items, { x: 560, y: 110, w: 360, title: WM.data.chars[sl.leader].name });
        if (k < 0) return;
        var v = items[k].v;
        if (v === 'lead') return hire(i);
        if (v === 'out') { slots[i] = emptySlot(); if (i === 0) { var j = slots.findIndex(function (q) { return q.leader; }); if (j > 0) { slots[0] = slots[j]; slots[j] = emptySlot(); } } return; }
        if (v === 'cmd') { var t = slots[0]; slots[0] = slots[i]; slots[i] = t; return; }
        if (v === 'type') {
          var types = X.typesFor(sl.leader, e), nat = X.naturalType(sl.leader);
          var ti = await UI.choose(types.map(function (tt) { return { label: X.TROOPS[tt].name + (tt === nat ? '  (his own)' : tt === 'inf' ? '' : '  (−8%)'), right: e.drill ? '' : round5(X.TROOPS[tt].cost * X.GRADES[sl.grade].cost) }; }), { x: 520, y: 180, w: 400, title: 'Troops' });
          if (ti < 0) return; var old = sl.type; sl.type = types[ti]; if (left() < 0) { sl.type = old; WM.audio.sfx('buzz'); UI.toast('Not enough silver.'); } return;
        }
        if (v === 'grade') {
          var gi = await UI.choose(X.GRADES.map(function (g) { return { label: g.name + (g.mult !== 1 ? '  (' + (g.mult > 1 ? '+' : '−') + Math.abs(Math.round((g.mult - 1) * 100)) + '%)' : ''), right: round5(X.TROOPS[sl.type].cost * g.cost) }; }), { x: 520, y: 180, w: 400, title: 'Quality' });
          if (gi < 0) return; var og = sl.grade; sl.grade = gi; if (left() < 0) { sl.grade = og; WM.audio.sfx('buzz'); UI.toast('Not enough silver.'); } return;
        }
        var sn = +v.slice(3), had = sl.support[sn];
        var got = await X.pick({ taken: taken(slots).filter(function (id) { return id !== had; }), support: true, free: e.drill, none: !!had, budget: left() + (had ? X.fee(had, true) : 0) });
        if (got === null) return;
        if (got === '') sl.support.splice(sn, 1); else sl.support[sn] = got;
      }
      async function hire(i) {
        var sl = slots[i], refund = sl.leader ? X.fee(sl.leader) + X.troopCost(sl) : 0;
        var got = await X.pick({ taken: taken(slots).filter(function (id) { return id !== sl.leader; }), free: e.drill, none: false, budget: left() + refund });
        if (!got) return;
        var old = Object.assign({}, sl); sl.leader = got; sl.type = X.defaultType(got, e);
        if (!old.leader) sl.grade = 1;
        while (left() < 0 && sl.grade > 0) sl.grade--;   // (as good a regiment as the purse allows)
        if (left() < 0 && sl.type !== 'inf') sl.type = 'inf';
        if (left() < 0) { slots[i] = old; WM.audio.sfx('buzz'); UI.toast('Not enough silver for his troops.'); }
        else WM.audio.sfx('coins');
      }
      var w = {
        isMuster: true,
        slots: function () { return slots; },
        update: function () {
          var total = N + BTN.length;
          if (I.pressed('up')) { idx = (idx + total - 1) % total; WM.audio.sfx('cursor'); }
          if (I.pressed('down')) { idx = (idx + 1) % total; WM.audio.sfx('cursor'); }
          if (idx >= N) { if (I.pressed('left')) { idx = Math.max(N, idx - 1); WM.audio.sfx('cursor'); } if (I.pressed('right')) { idx = Math.min(total - 1, idx + 1); WM.audio.sfx('cursor'); } }
          if (I.pressed('cancel')) { I.clear(); WM.audio.sfx('cancel'); UI.remove(w); resolve(null); return; }
          if (!I.pressed('ok')) return;
          I.clear();
          if (idx < N) { WM.audio.sfx('ok'); UI.remove(w); var under = { draw: w.draw }; UI.push(under);   // (the muster stays in sight behind the menus)
            editSlot(idx).then(function () { UI.remove(under); UI.push(w); }); return; }
          var b = idx - N;
          if (b === 0) { slots = X.suggest(e); if (!slots.some(function (sl) { return sl.leader; })) { WM.audio.sfx('buzz'); UI.toast('There is not enough silver for anyone.'); } else WM.audio.sfx('ok'); return; }
          if (b === 1) { slots = []; while (slots.length < N) slots.push(emptySlot()); WM.audio.sfx('cancel'); return; }
          if (!slots[0].leader) { WM.audio.sfx('buzz'); UI.toast('Someone must command: fill the first post.'); return; }
          if (left() < 0) { WM.audio.sfx('buzz'); UI.toast('Not enough silver.'); return; }
          WM.audio.sfx('ok'); UI.remove(w); resolve(slots);
        },
        draw: function () {
          backdrop(); title(e.name, objective(e) + (e.drill ? '' : '   ·   reward ' + X.pay(e) + ' taels'));
          var cost = X.total(slots, e);
          purse(612, 16, 290, ['This muster', e.drill ? 'free' : cost + ' taels', cost > WM.state.gold ? G.COL.red : G.COL.text]);
          var rh = Math.min(96, Math.floor(540 / N));
          for (var i = 0; i < N; i++) {
            var sl = slots[i], y = 104 + i * rh, on = i === idx;
            G.window(16, y, 928, rh - 6, on ? { top: '#3a3020', bottom: '#1a140c' } : {});
            if (on) G.cursor(22, y + rh / 2 - 6);
            G.text(i === 0 ? 'Commander' : 'Unit ' + (i + 1), 44, y + rh / 2 - 3, { size: 16, baseline: 'middle', color: i === 0 ? '#ffd860' : G.COL.dim });
            if (!sl.leader) { G.text('— hire a general —', 150, y + rh / 2 - 3, { size: 20, baseline: 'middle', color: G.COL.dim }); continue; }
            var ph = rh - 18, d = WM.data.chars[sl.leader], cw = WM.war.charWar(sl.leader), atk = cw.atk, def = cw.def;
            sl.support.forEach(function (id) { var q = WM.war.charWar(id); atk += Math.round(q.atk * 0.45); def += Math.round(q.def * 0.45); });
            var mul = (e.drill ? 1 : X.GRADES[sl.grade].mult) * (X.naturalType(sl.leader) === sl.type || sl.type === 'inf' ? 1 : 0.92);
            face(sl.leader, 150, y + 6, ph, ph); frame(150, y + 6, ph, ph, X.TIERS[X.tier(sl.leader)].col); seal(X.tier(sl.leader), 152, y + 8, 18);
            var nx = 162 + ph; G.text(d.name, nx, y + 8, { size: 21, bold: true, color: G.COL.gold });
            G.text('ATK ' + Math.round(atk * mul) + '   DEF ' + Math.round(def * mul), nx, y + 36, { size: 17 });
            var sup = sl.support.map(function (id) { return WM.data.chars[id].name; }).join(', ');
            if (rh > 80) G.text(sl.support.length ? 'with ' + sup : 'no support', nx, y + 60, { size: 16, color: sl.support.length ? '#c0d0e0' : G.COL.dim });
            sl.support.forEach(function (id, n) { face(id, 480 + n * 54, y + 12, 46, Math.min(46, ph)); frame(480 + n * 54, y + 12, 46, Math.min(46, ph), X.TIERS[X.tier(id)].col, 1.5); });
            if (rh <= 80 && !sl.support.length) G.text('no support', 480, y + rh / 2 - 3, { size: 15, baseline: 'middle', color: G.COL.dim });
            troop(sl.type, 'player', 610, y + (rh - 54) / 2, 48);
            G.text(X.TROOPS[sl.type].name, 668, y + rh / 2 - 22, { size: 18 }); G.text(e.drill ? 'padded spears' : X.GRADES[sl.grade].name, 668, y + rh / 2 + 2, { size: 16, color: sl.grade === 2 ? '#ffd860' : sl.grade === 0 ? '#c09080' : G.COL.dim });
            if (!e.drill) G.text(X.slotCost(sl, e) + '', 924, y + rh / 2 - 3, { size: 22, bold: true, align: 'right', baseline: 'middle', color: G.COL.gold });
          }
          BTN.forEach(function (b, n) { var on = idx === N + n, bx = 250 + n * 160 + (n === 2 ? 20 : 0), by = 644; G.window(bx, by, n === 2 ? 200 : 150, 42, on ? { top: '#6a4414', bottom: '#2e1c08' } : {}); G.text(b, bx + (n === 2 ? 100 : 75), by + 21, { size: 19, bold: on || n === 2, align: 'center', baseline: 'middle', color: n === 2 ? '#ffe9b0' : on ? G.COL.gold : G.COL.text }); });
          keys('↑↓ choose    Z: change    X: back to the board');
        }
      };
      UI.push(w);
    });
  };

  // ---------- what came of it ----------
  function report(R) {
    return new Promise(function (resolve) {
      var t0 = WM.time, rows = R.rows, h = 190 + rows.length * 38 + (R.spoils.length ? 34 : 0) + (R.renown ? 34 : 0) + (R.ups.length ? 30 + R.ups.length * 24 : 0);
      var w = {
        update: function () { if (WM.time - t0 > 0.8 && (I.pressed('ok') || I.pressed('cancel'))) { I.clear(); UI.remove(w); resolve(); } },
        draw: function () {
          var t = WM.time - t0, y = Math.max(20, 360 - h / 2), c = G.ctx;
          backdrop(); G.window(190, y, 580, h, { top: '#2a2418', bottom: '#14100a' });
          c.save(); c.shadowColor = R.win ? 'rgba(255,200,90,0.8)' : 'rgba(90,120,200,0.6)'; c.shadowBlur = 20;
          G.text(R.win ? 'Victory' : 'Defeat', 480, y + 22, { size: 46, weight: '700', font: G.FONT_TITLE, align: 'center', color: R.win ? '#ffe9b0' : '#b8c4e0' }); c.restore();
          G.text(R.name, 480, y + 76, { size: 20, italic: true, font: G.FONT_TITLE, align: 'center', color: '#c8b890' });
          y += 116;
          rows.forEach(function (r, i) {
            var a = U.clamp((t - 0.25 - i * 0.16) / 0.2, 0, 1); c.globalAlpha = a;
            if (r.line) { c.fillStyle = 'rgba(216,179,106,0.5)'; c.fillRect(230, y + i * 38 - 4, 500, 1); }
            G.text(r.label, 234, y + i * 38, { size: r.line ? 22 : 19, bold: !!r.line, color: r.line ? G.COL.gold : '#e0d8c8' });
            G.text((r.n > 0 ? '+' : r.n < 0 ? '−' : '') + Math.abs(r.n), 726, y + i * 38, { size: r.line ? 24 : 20, bold: !!r.line, align: 'right', color: r.n < 0 ? '#e08070' : r.line ? G.COL.gold : G.COL.green });
            c.globalAlpha = 1;
          });
          y += rows.length * 38 + 8;
          if (R.spoils.length) { G.text('Found: ' + R.spoils.join(', '), 480, y, { size: 19, align: 'center', color: '#bfe0ff' }); y += 34; }
          if (R.renown) { G.text('Your renown grows: ' + R.renown[1] + ' (fees −' + R.renown[2] + '%)', 480, y, { size: 19, align: 'center', color: '#ffe080' }); y += 34; }
          if (R.ups.length) { G.text('Seasoned by the battle', 480, y, { size: 17, align: 'center', color: G.COL.dim }); R.ups.forEach(function (u, i) { G.text(u, 480, y + 26 + i * 24, { size: 18, align: 'center', color: '#a0e0a0' }); }); }
        }
      };
      UI.push(w); WM.audio.sfx(R.win ? 'levelup' : 'gong');
    });
  }
  X.EXP = [0, 220, 300, 380, 460, 550];
  X.fight = async function (e, slots) {
    var st = X.st(), cost = X.total(slots, e), lead = slots.filter(function (sl) { return sl.leader; });
    WM.state.gold -= cost; st.last = slots.map(function (sl) { return { leader: sl.leader, support: sl.support.slice(), type: sl.type, grade: sl.grade }; });
    taken(slots).forEach(function (id) { if (!WM.state.chars[id]) S.initChar(id, Math.max(1, S.partyAvgLv() - 2)); });
    var id = X.build(e, slots), p = WM.war.start(id, { canLose: true }), wr = WM.war.cur;
    var res = await p, win = res === 'win';
    var R = { name: e.name, win: win, rows: [], spoils: [], ups: [], renown: null };
    // silver back: half of what was paid for the troops of a unit that was not routed (a third if it lost men)
    var back = 0;
    lead.forEach(function (sl) { var u = wr.units.filter(function (q) { return q.side === 'player' && q.leader === sl.leader; })[0]; if (u && u.losses < 2 && !e.drill) back += X.troopCost(sl) * (u.losses ? 0.33 : 0.5) * (win ? 1 : 0.5); });
    back = round5(back);
    if (!e.drill) {
      st.fought++;
      R.rows.push({ label: 'Paid to generals and troops', n: -cost });
      var pay = 0;
      if (win) { pay = X.pay(e); R.rows.push({ label: st.won[e.id] ? 'Spoils of victory' : 'Spoils of victory (first time)', n: pay }); }
      R.rows.push({ label: 'Back pay for men brought home', n: back });
      R.rows.push({ label: 'In all', n: pay + back - cost, line: true });
      WM.state.gold += pay + back;
      if (win) {
        var was = X.renown();
        if (!st.won[e.id]) (e.spoils || []).forEach(function (s) { S.give(s[0], s[1]); R.spoils.push(WM.data.items[s[0]].name + (s[1] > 1 ? ' ×' + s[1] : '')); });
        st.won[e.id] = (st.won[e.id] || 0) + 1; st.wins++; st.rest[e.id] = st.fought + 2;
        if (X.renown()[0] !== was[0]) R.renown = X.renown();
        taken(slots).forEach(function (cid) { var c = WM.state.chars[cid], lv = c.lv, mm = S.maxMp(cid); if (S.gainExp(cid, X.EXP[e.stars] || 0)) { var sk = S.newSkills(cid, mm); R.ups.push(WM.data.chars[cid].name + '   LV ' + lv + ' → ' + c.lv + (sk.length ? '   New skill: ' + sk.map(function (k) { return k.name; }).join(', ') : '')); } });
        R.ups = R.ups.slice(0, 8);
      }
      await report(R);
    }
    return res;
  };
  // ---------- Zhu Wu's table ----------
  X.run = async function (s) {
    for (;;) {
      var e = await X.board(); if (!e) return;
      var slots = await X.muster(e); if (!slots) continue;
      var res = await X.fight(e, slots);
      if (s) await s.say('zhuwu', res === 'win' ? U.pick(['Well fought. The map is a little cleaner today.', 'The formation held. I will write it down.', 'Every man you brought home will tell ten others. That is how an army grows.']) : U.pick(['No one was lost who cannot be mended. Pay again, and we try another way.', 'A lost battle is a map of what not to do. Sit. Let us draw it.']));
      WM.state.gold = Math.max(0, WM.state.gold);
    }
  };
})();
