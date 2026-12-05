// One-on-one duels, Suikoden II rules: Attack beats Defend, Brute Attack beats Attack, Defend beats Brute Attack.
// The opponent's line before each exchange hints at their next move.
'use strict';
(function () {
  var G = WM.gfx, I = WM.input, U = WM.util, S = WM.S, UI = WM.ui;
  var D = WM.duel = {};
  var SCN = { countsTime: true };
  WM.scenes.duel = SCN;
  var MOVES = ['attack', 'wild', 'defend'];
  var MOVE_NAME = { attack: 'Attack', wild: 'Brute Attack', defend: 'Defend' };

  D.start = function (id, opt) {
    var d = WM.data.duels[id];
    if (!d) throw new Error('Unknown duel ' + id);
    return new Promise(function (resolve) {
      var prev = WM.scene, prevMusic = WM.audio.current;
      var heroId = opt.hero || d.hero;
      if (!WM.state.chars[heroId]) S.initChar(heroId, S.partyAvgLv());
      var hs = S.stats(heroId);
      var foeIsChar = !!WM.data.chars[d.foe];
      var du = D.cur = {
        d: d, opt: opt, heroId: heroId,
        hero: { name: S.def(heroId).name, hp: d.heroHp || Math.max(hs.mhp, 200), mhp: d.heroHp || Math.max(hs.mhp, 200), atk: d.heroAtk || Math.round(hs.atk * 0.9 + 10), x: 600, ox: 0, oy: 0, lean: 0, flash: 0, pose: 'idle', dir: -1, trail: [] },
        foe: { name: d.foeName || (foeIsChar ? WM.data.chars[d.foe].name : (WM.data.npcs[d.foe] || {}).name), hp: d.foeHp, mhp: d.foeHp, atk: d.foeAtk, x: 360, ox: 0, oy: 0, lean: 0, flash: 0, pose: 'idle', dir: 1, trail: [] },
        bg: WM.battle.makeBg(d.bg || 'plains'),
        pops: [], fx: [], cam: { z: 1, x: 480, y: 300, to: 1 }, round: 0, foeId: d.foe, heroSheet: WM.sprites.get(heroId),
        foeSheet: foeIsChar ? WM.sprites.get(d.foe) : WM.sprites.get('npc:' + d.foe, (WM.data.npcs[d.foe] || {}).look)
      };
      WM.fadeOut(0.4).then(function () {
        WM.setScene(SCN);
        WM.audio.play(d.music || 'duel');
        return WM.fadeIn(0.4);
      }).then(function () { return run(du); }).then(function (res) {
        return WM.fadeOut(0.4).then(function () {
          D.cur = null;
          if (prev) WM.setScene(prev, null, true);
          if (prevMusic) WM.audio.play(prevMusic);
          if (res !== 'lose' || opt.canLose) WM.fadeIn(0.4);
          resolve(res);
        });
      });
    });
  };

  // 'hero' and 'foe' stand for the two fighters, with or without an expression ('hero:sad', 'foe:shock')
  function who(du, sp) {
    if (typeof sp !== 'string') return sp;
    var p = sp.split(':'), id = p[0] === 'hero' ? du.heroId : p[0] === 'foe' ? du.foeId : p[0];
    return p.length > 1 ? id + ':' + p[1] : id;
  }
  function speaker(du) { return WM.data.chars[du.foeId] ? du.foeId : du.foeId; }

  async function run(du) {
    var d = du.d;
    du.hero.shown = du.hero.hp; du.foe.shown = du.foe.hp;
    await versus(du);
    for (var i = 0; i < (d.intro || []).length; i++) {
      var ln = d.intro[i];
      await UI.message(who(du, ln[0]), ln[1]);
    }
    // a teaching duel opens with lessons: the opponent shows his move, the hero says how to answer it, and that answer
    // is marked in the menu (the player may still choose otherwise). Real exchanges, so the damage stands.
    var lessons = du.opt.noLessons ? [] : (d.lessons || []);
    for (i = 0; i < lessons.length; i++) {
      var L = lessons[i];
      du.round++; du.next = L.move;
      await UI.message(who(du, 'foe'), L.foe);
      var pick = await chooseMove(du, L.tip, { name: du.hero.name, advice: L.answer });
      await exchange(du, pick, L.move);
      if (L.after) await outro(du, pick === L.answer ? L.after : L.missed || []);
      if (du.foe.hp <= 0) { await outro(du, d.win); return 'win'; }
      if (du.hero.hp <= 0) { await outro(du, d.lose); return 'lose'; }
    }
    if (lessons.length) await outro(du, d.afterLessons);
    var pattern = d.pattern ? d.pattern.slice() : null;
    while (true) {
      du.round++;
      // opponent picks a move (scripted pattern first, then weighted random)
      var foeMove = pattern && pattern.length ? pattern.shift() : weighted(d.weights || { attack: 0.45, wild: 0.25, defend: 0.3 });
      var line = U.pick(d.lines[foeMove]);
      du.next = foeMove; // (exposed for automated tests)
      var choice = await chooseMove(du, line);
      await exchange(du, choice, foeMove);
      if (du.foe.hp <= 0) { await outro(du, d.win); return 'win'; }
      if (du.hero.hp <= 0) { await outro(du, d.lose); return 'lose'; }
      if (d.drawAfter && du.round >= d.drawAfter) { await outro(du, d.draw); return 'draw'; }
    }
  }
  // the two portraits that open a duel (js/engine/cutin.js); a press goes straight to the parting
  function versus(du) {
    var V = WM.cutin.VERSUS, struck = false;
    du.vs = { t: 0, dur: V.dur, o: { left: { id: du.foeId, name: du.foe.name }, right: { id: du.heroId, name: du.hero.name } } };
    WM.audio.sfx('drum');
    return new Promise(function (resolve) {
      var w = { update: function () {
        if (!du.vs) { UI.remove(w); resolve(); return; }
        var k = du.vs.t / V.dur;
        if (!struck && k >= V.meet) { struck = true; WM.audio.sfx('gong'); WM.audio.sfx('crit'); G.shake = 7; }
        if (k > V.meet + 0.1 && k < V.part && (I.pressed('ok') || I.pressed('cancel'))) { I.clear(); du.vs.t = V.part * V.dur; }
      }, draw: function () {} };
      UI.push(w);
    });
  }
  async function outro(du, lines) {
    for (var i = 0; i < (lines || []).length; i++) {
      var ln = lines[i];
      await UI.message(who(du, ln[0]), ln[1]);
    }
  }
  function weighted(w) {
    var r = Math.random(), acc = 0;
    for (var k in w) { acc += w[k]; if (r < acc) return k; }
    return 'attack';
  }

  // tip (in a lesson): { name: who is speaking, advice: the move he advises, marked in the menu with the cursor on it }
  function chooseMove(du, line, tip) {
    return new Promise(function (resolve) {
      var adv = tip && tip.advice;
      var list = new UI.List(MOVES.map(function (m) { return { label: MOVE_NAME[m], v: m, color: m === adv ? G.COL.gold : null, right: m === adv ? '◀' : null, rightColor: G.COL.gold }; }),
        { x: 690, y: 330, w: 250, cancel: false, index: adv ? MOVES.indexOf(adv) : 0 });
      var w = {
        isDuelChoice: true,
        update: function () { var r = list.handle(); if (r && r.ok) { UI.remove(w); resolve(r.ok.v); } },
        draw: function () {
          // the same dialogue box as everywhere else: portrait, name, then his words
          var boxX = 24, boxW = WM.W - 48, boxH = 196, boxY = WM.H - boxH - 18;
          var sid = tip ? (tip.name === du.foe.name ? du.foeId : du.heroId) : du.foeId;
          var sp = UI.resolveSpeaker(sid), textX = boxX + 190;
          G.window(boxX, boxY, boxW, boxH);
          WM.portraits.drawFramed(sp.portrait, sp.expr, boxX + 20, boxY + 14);
          G.text(tip ? tip.name : du.foe.name, textX, boxY + 14, { size: 22, bold: true, color: G.COL.gold });
          var ls = G.wrap('“' + line + '”', boxW - 214, 25);
          for (var i = 0; i < ls.length; i++) G.text(ls[i], textX, boxY + 60 + i * 33, { size: 25 });
          // read his words for his next move: the rule, for anyone new to duels
          if (adv) G.text(du.foe.name + ' will ' + { attack: 'attack', wild: 'make a Brute Attack', defend: 'defend' }[du.next] + '  →  answer with ' + MOVE_NAME[adv], textX, boxY + boxH - 36, { size: 17, color: G.COL.gold });
          else G.text('Attack beats Defend  ·  Brute beats Attack  ·  Defend beats Brute', textX, boxY + boxH - 36, { size: 17, color: G.COL.dim });
          list.draw();
        }
      };
      UI.push(w);
    });
  }

  // ---------- the exchange: a drawing-back, a rush with its after-images, the blow (the world stops for an instant, the
  // view closes in), and the one who is struck thrown back ----------
  var GROUND = 380, CHEST = 300, BASE = 1.3;   // (BASE: how near the view stands to begin with)
  function move(f, to, dur, easeIn) {
    var s = f.ox;
    return WM.tween(dur, function (k) { var e = easeIn ? k * k * k : 1 - Math.pow(1 - k, 3); f.ox = s + (to - s) * e; });
  }
  function pop(f, text, col, big) { if (D.cur) D.cur.pops.push({ x: f.x + f.ox, y: 205 - (D.cur.pops.filter(function (p) { return p.f === f; }).length * 36), text: String(text), col: col || '#fff', t: 0, big: big, f: f }); }
  function fx(kind, x, y, o) { if (D.cur) D.cur.fx.push(Object.assign({ kind: kind, x: x, y: y, t: 0, dur: 0.5, seed: Math.floor(Math.random() * 997) }, o || {})); }
  function style(du, kind, x, y, o) { o = o || {}; fx(kind, x, y, { bfx: true, dur: WM.bfx.dur(kind), opt: { seed: 1 + Math.floor(Math.random() * 997), scale: o.scale || 1, dir: o.dir || 1, col: o.col } }); }
  function zoom(du, z, x) { du.cam.to = z; if (x != null) du.cam.x = x; }
  function weaponLook(du, f) {
    var id = f === du.hero ? du.heroId : du.foeId, ch = WM.data.chars[id], npc = WM.data.npcs[id];
    var name = f === du.hero ? S.weapon(id).name : ch && ch.weapon ? ch.weapon.name : (npc && npc.look && npc.look.weapon) || '';
    return WM.bfx.strikeOf(name, ch && ch.weapon && ch.weapon.fx);
  }
  // blow: 'light' (an attack), 'heavy' (a brute attack or a counter)
  function hit(du, f, from, dmg, big) {
    var dir = from.dir, x = f.x + f.ox - dir * 12;
    f.hp = Math.max(0, f.hp - dmg); f.flash = big ? 0.34 : 0.22;
    pop(f, dmg, big ? '#ffd040' : '#ffffff', big);
    style(du, weaponLook(du, from), x, CHEST, { dir: dir, scale: big ? 1.6 : 1.15 });
    fx('burst', x, CHEST, { dur: big ? 0.5 : 0.36, big: big, dir: dir });
    fx('ring', x, GROUND, { dur: big ? 0.6 : 0.42, big: big });
    WM.audio.sfx('hit'); if (big) { WM.audio.sfx('crit'); G.flash = 0.35; }
    G.shake = big ? 7 : 3;
    zoom(du, big ? 1.16 : 1.07, x);
  }
  async function stop(sec) { if (D.cur) D.cur.stop = sec; await WM.wait(sec); if (D.cur) D.cur.stop = 0; }   // the instant of impact, held
  // the one struck is thrown back, and comes on again (or, beaten, sinks to a knee)
  async function thrown(du, f, dir, big) {
    fx('dust', f.x + f.ox, GROUND, { dur: 0.5, dir: dir, big: big });
    await Promise.all([move(f, f.ox + dir * (big ? 92 : 42), big ? 0.2 : 0.14), WM.tween(big ? 0.2 : 0.14, function (k) { f.lean = dir * (big ? 0.22 : 0.1) * Math.sin(k * Math.PI / 2); f.oy = -Math.sin(k * Math.PI) * (big ? 18 : 6); })]);
    if (f.hp <= 0) return;
    await WM.wait(big ? 0.12 : 0.04);
    await WM.tween(0.16, function (k) { f.lean *= 1 - k; });
  }
  async function home(du) {
    zoom(du, 1, 480);
    await Promise.all([du.hero, du.foe].map(function (f) { return f.hp <= 0 ? null : move(f, 0, 0.28); }));
    du.hero.lean = du.hero.hp > 0 ? 0 : du.hero.lean; du.foe.lean = du.foe.hp > 0 ? 0 : du.foe.lean;
  }
  async function windUp(du, f, big) {
    if (big) { fx('aura', f.x, CHEST, { dur: 0.5, f: f }); WM.bfx.sound('charge', 'hit'); }
    await Promise.all([move(f, -f.dir * (big ? 44 : 22), big ? 0.26 : 0.14), WM.tween(big ? 0.26 : 0.14, function (k) { f.lean = -f.dir * (big ? 0.14 : 0.07) * k; })]);
    if (big) await WM.wait(0.1);
  }
  async function rush(du, f, to, big) {
    f.trailing = big ? 2 : 1; fx('dust', f.x + f.ox, GROUND, { dur: 0.45, dir: -f.dir });
    if (big) du.lines = { t: 0, dur: 0.4, dir: f.dir };
    WM.audio.sfx('run');
    f.lean = f.dir * 0.12;
    await move(f, to, big ? 0.13 : 0.12, true);
    f.trailing = 0;
  }
  function guardArc(f, col, broken) { fx(broken ? 'shards' : 'guard', f.x + f.ox + f.dir * 34, CHEST, { dur: broken ? 0.55 : 0.6, dir: f.dir, col: col || '150,210,255' }); }
  async function finish(du, f, dir) {   // the last blow: everything slows
    du.finish = { t: 0, dur: 1.5 };
    zoom(du, 1.3, f.x + f.ox); WM.audio.sfx('gong'); G.flash = 0.7; G.shake = 9;
    fx('burst', f.x + f.ox, CHEST, { dur: 0.9, big: true, dir: dir }); fx('ring', f.x + f.ox, GROUND, { dur: 1, big: true });
    var l = f.lean;
    await WM.tween(0.9, function (k) { var e = 1 - Math.pow(1 - k, 2); f.lean = l + (dir * 0.34 - l) * e; f.oy = 14 * e; });
    await WM.wait(0.35);
    zoom(du, 1, 480); await WM.wait(0.3);
  }

  async function exchange(du, me, foe) {
    var h = du.hero, f = du.foe;
    h.pose = me; f.pose = foe;
    var dmgH = function (mult) { return Math.round(f.atk * mult * (0.88 + Math.random() * 0.24)); };
    var dmgF = function (mult) { return Math.round(h.atk * mult * (0.88 + Math.random() * 0.24)); };
    if (me === foe) {
      if (me === 'defend') {   // they circle, and neither comes on
        guardArc(h); guardArc(f); WM.audio.sfx('block');
        pop(h, 'Guard', '#a0d0ff'); pop(f, 'Guard', '#a0d0ff');
        await Promise.all([move(h, -16, 0.3), move(f, 16, 0.3)]); await WM.wait(0.25); await home(du);
      } else {   // blade meets blade, and then flesh
        var big = me === 'wild';
        await Promise.all([windUp(du, h, big), windUp(du, f, big)]);
        await Promise.all([rush(du, h, -84, big), rush(du, f, 84, big)]);
        fx('clash', 480, CHEST - 10, { dur: big ? 0.6 : 0.45, big: big }); WM.audio.sfx('block'); G.shake = big ? 7 : 4; zoom(du, big ? 1.16 : 1.1, 480); if (big) G.flash = 0.4;
        await stop(big ? 0.2 : 0.14);
        hit(du, f, h, dmgF(big ? 1.6 : 0.8), big); hit(du, h, f, dmgH(big ? 1.6 : 0.8), big);
        await stop(big ? 0.14 : 0.08);
        await Promise.all([thrown(du, h, 1, big), thrown(du, f, -1, big)]);
        if (f.hp <= 0) await finish(du, f, -1); else if (h.hp <= 0) await finish(du, h, 1);
        await WM.wait(0.12); await home(du);
      }
    } else {
      var heroWins = (me === 'attack' && foe === 'defend') || (me === 'wild' && foe === 'attack') || (me === 'defend' && foe === 'wild');
      var winner = heroWins ? h : f, loser = heroWins ? f : h, winMove = heroWins ? me : foe, dir = winner.dir;
      var dmg = function (m) { return heroWins ? dmgF(m) : dmgH(m); }, heavy = winMove !== 'attack';
      if (winMove === 'defend') {
        // the loser charges wildly; the guard turns it aside in a shower of sparks, and the answer comes
        await windUp(du, loser, true);
        await rush(du, loser, loser.dir * 168, true);
        guardArc(winner); fx('clash', winner.x + winner.dir * 46, CHEST - 10, { dur: 0.6, big: true }); WM.audio.sfx('block'); G.shake = 5; zoom(du, 1.14, winner.x);
        pop(winner, 'Parry!', '#a0d0ff');
        await stop(0.22);
        await Promise.all([move(loser, loser.dir * 130, 0.16), WM.tween(0.16, function (k) { loser.lean = -loser.dir * 0.2 * k; }), move(winner, dir * 14, 0.16)]);   // staggered, wide open
        await rush(du, winner, dir * 40, true);
        hit(du, loser, winner, dmg(1.7), true);
      } else if (winMove === 'wild') {
        // the attack is already on its way; the greater blow goes straight through it
        await Promise.all([windUp(du, winner, true), windUp(du, loser, false)]);
        await Promise.all([rush(du, winner, dir * 150, true), move(loser, loser.dir * 30, 0.13, true)]);
        hit(du, loser, winner, dmg(2.0), true);
      } else {
        guardArc(loser);
        await windUp(du, winner, false);
        await rush(du, winner, dir * 160, false);
        guardArc(loser, '200,200,200', true); WM.audio.sfx('block'); pop(loser, 'Guard broken', '#e0d8c0');
        hit(du, loser, winner, dmg(1.0), false);
      }
      await stop(heavy ? 0.17 : 0.09);
      await thrown(du, loser, dir, heavy);
      if (loser.hp <= 0) await finish(du, loser, dir);
      await WM.wait(0.15); await home(du);
    }
    h.pose = f.pose = 'idle';
  }

  SCN.update = SCN.updateBackground = function (dt) {
    var du = D.cur; if (!du) return;
    du.pops.forEach(function (p) { p.t += dt; });
    du.pops = du.pops.filter(function (p) { return p.t < 1.1; });
    var fxdt = du.stop > 0 ? dt * 0.25 : du.finish ? dt * 0.5 : dt;   // sparks hang in the air while the blow is held
    du.fx.forEach(function (p) { p.t += fxdt; }); du.fx = du.fx.filter(function (p) { return p.t < p.dur; });
    var cam = du.cam; cam.z += (cam.to - cam.z) * Math.min(1, dt * (cam.to > cam.z ? 26 : 7));
    if (cam.px == null) cam.px = cam.x; cam.px += (cam.x - cam.px) * Math.min(1, dt * 14);
    if (du.vs && (du.vs.t += dt) >= du.vs.dur) du.vs = null;
    if (du.lines && (du.lines.t += dt) >= du.lines.dur) du.lines = null;
    if (du.finish && (du.finish.t += dt) >= du.finish.dur) du.finish = null;
    [du.hero, du.foe].forEach(function (f) {
      if (f.flash > 0) f.flash -= dt;
      f.trail.forEach(function (g) { g.t += dt; }); f.trail = f.trail.filter(function (g) { return g.t < 0.22; });
      if (f.trailing) f.trail.push({ ox: f.ox, oy: f.oy, lean: f.lean, t: 0, hot: f.trailing > 1 });
      if (f.shown == null) f.shown = f.hp;
      f.hold = f.shown > f.hp ? (f.hold || 0) + dt : 0;   // the bar's lost part lingers, then drains
      if (f.hold > 0.45) f.shown = Math.max(f.hp, f.shown - f.mhp * dt * 0.7);
    });
  };

  SCN.draw = function () {
    var du = D.cur; if (!du) return;
    var c = G.ctx;
    c.imageSmoothingEnabled = false;
    c.save();
    var cam = du.cam, z = BASE * Math.max(1, cam.z), fxx = cam.px == null ? 480 : cam.px, hw = 480 / z, cx = Math.max(hw, Math.min(960 - hw, 480 + (fxx - 480) * Math.min(1, (cam.z - 1) * 6)));   // (the view never leaves the stage)
    c.translate(480, 330); c.scale(z, z); c.translate(-cx, -330);
    WM.battle.drawBackground(c,du.bg);
    // a fight in the dark: the painted day scene is washed over with night blue (the fighters stay readable)
    if (du.opt.night || (du.opt.night !== false && WM.state.flags.night)) {
      c.fillStyle = 'rgba(8,16,52,0.58)'; c.fillRect(0, 0, WM.W, WM.H);
      var vg = c.createRadialGradient(WM.W / 2, 420, 120, WM.W / 2, 420, 620);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,12,0.45)');
      c.fillStyle = vg; c.fillRect(0, 0, WM.W, WM.H);
    }
    if (du.finish) { var fk = Math.min(1, du.finish.t / 0.1) * Math.min(1, (du.finish.dur - du.finish.t) / 0.4); c.fillStyle = 'rgba(4,2,8,' + (0.72 * fk).toFixed(3) + ')'; c.fillRect(-200, -200, 1400, 1200); }
    if (du.lines) drawLines(c, du.lines);
    drawFighter(du.foeSheet, du.foe, 2, du.foe.x, GROUND, du);
    drawFighter(du.heroSheet, du.hero, 1, du.hero.x, GROUND, du);
    WM.bfx.drawLayer(c, du.fx.filter(function (p) { return p.bfx; }));
    du.fx.forEach(function (p) { if (!p.bfx) drawFx(c, p, Math.min(1, p.t / p.dur)); });
    du.pops.forEach(function (p) {
      var r = Math.min(1, p.t / 0.12), sc = (1 + (1 - r) * (p.big ? 1.4 : 0.6)), y = p.y - Math.min(1, p.t * 1.6) * 34, size = p.big ? 40 : 28;
      c.save(); c.globalAlpha = U.clamp((1.1 - p.t) * 2.2, 0, 1); c.translate(p.x, y); c.scale(sc, sc);
      G.font(size, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = p.big ? 8 : 6; c.strokeStyle = 'rgba(20,8,4,0.9)';
      c.strokeText(p.text, 0, 0); c.fillStyle = p.col; c.fillText(p.text, 0, 0); c.restore();
    });
    c.restore();
    // HP bars
    [[du.foe, 40, 'left'], [du.hero, 560, 'right']].forEach(function (zz) {
      var f = zz[0], x = zz[1], jolt = f.flash > 0 ? Math.round((Math.random() - 0.5) * 8) : 0;
      x += jolt;
      G.window(x, 20, 360, 70);
      G.text(f.name, x + 20, 30, { size: 22, bold: true, color: G.COL.gold });
      G.text(Math.max(0, Math.round(f.hp)) + ' / ' + f.mhp, x + 340, 32, { size: 18, align: 'right', color: G.hpColor(f.hp / f.mhp) });
      G.bar(x + 20, 62, 320, 14, f.hp / f.mhp, G.hpColor(f.hp / f.mhp));
      if (f.shown > f.hp) { c.fillStyle = f.flash > 0 ? '#ffffff' : '#e0573f'; c.fillRect(x + 21 + 318 * Math.max(0, f.hp) / f.mhp, 63, 318 * (f.shown - Math.max(0, f.hp)) / f.mhp, 12); }
    });
    G.text('VS', 480, 40, { size: 34, bold: true, align: 'center', color: '#e0573f' });
    if (du.vs) WM.cutin.versus(du.vs.o, du.vs.t / du.vs.dur);
  };
  function drawLines(c, l) {   // the rush of a great blow
    var k = l.t / l.dur; c.save(); c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 26; i++) {
      var y = 110 + U.hash2(i, 1, 7) * 330, len = 120 + U.hash2(i, 2, 7) * 320, p = (U.hash2(i, 3, 7) + k * 2.2) % 1;
      c.fillStyle = 'rgba(255,240,210,' + (0.28 * (1 - k) * (0.4 + U.hash2(i, 4, 7))).toFixed(3) + ')';
      c.fillRect(l.dir > 0 ? -len + p * (960 + len) : 960 - p * (960 + len), y, len, 2);
    }
    c.restore();
  }
  function drawFx(c, p, k) {
    var i, e = 1 - Math.pow(1 - k, 3), n;
    c.save();
    if (p.kind === 'burst' || p.kind === 'clash') {   // a spiked star of light, and sparks thrown out of it
      c.globalCompositeOperation = 'lighter';
      var R = (p.big ? 92 : 56) * (0.5 + 0.5 * e), a = Math.pow(1 - k, 1.6), spikes = p.kind === 'clash' ? 10 : 8;
      c.translate(p.x, p.y); c.save(); c.rotate(U.hash2(p.seed, 1, 3) * 3);
      c.fillStyle = 'rgba(255,' + (p.kind === 'clash' ? '250,235,' : '226,150,') + a.toFixed(3) + ')';
      c.beginPath(); for (i = 0; i < spikes * 2; i++) { var an = i / (spikes * 2) * 6.283, rr = i % 2 ? R * 0.22 : R * (0.6 + U.hash2(i, p.seed, 4) * 0.5); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; c.beginPath(); c.arc(0, 0, R * 0.2 * (1 - k), 0, 7); c.fill();
      c.restore();
      n = p.big ? 22 : 12;
      for (i = 0; i < n; i++) {
        var dirBias = p.dir ? (p.dir > 0 ? 0 : Math.PI) : U.hash2(i, p.seed, 9) * 6.283, sa = dirBias + (U.hash2(i, p.seed, 5) - 0.5) * (p.dir ? 2.2 : 1), sd = (50 + U.hash2(i, p.seed, 6) * (p.big ? 190 : 100)) * e;
        var sx = Math.cos(sa) * sd, sy = Math.sin(sa) * sd * 0.8 + k * k * 70, l = 4 + (1 - k) * 16;
        c.strokeStyle = 'rgba(255,' + (200 + Math.floor(U.hash2(i, p.seed, 7) * 55)) + ',120,' + (1 - k).toFixed(3) + ')'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - Math.cos(sa) * l, sy - Math.sin(sa) * l); c.stroke();
      }
    } else if (p.kind === 'ring') {
      var rr2 = 14 + (p.big ? 150 : 86) * e; c.strokeStyle = 'rgba(255,236,200,' + (0.8 * (1 - k)).toFixed(3) + ')'; c.lineWidth = (p.big ? 8 : 5) * (1 - k) + 1;
      c.beginPath(); c.ellipse(p.x, p.y + 2, rr2, rr2 * 0.24, 0, 0, 7); c.stroke();
    } else if (p.kind === 'dust') {
      n = p.big ? 12 : 7;
      for (i = 0; i < n; i++) { var dx = p.dir * (U.hash2(i, p.seed, 1) * (p.big ? 120 : 70)) * e, dy = -U.hash2(i, p.seed, 2) * 26 * e, s = 6 + U.hash2(i, p.seed, 3) * 12 + e * 8; c.fillStyle = 'rgba(200,180,150,' + (0.4 * (1 - k)).toFixed(3) + ')'; c.fillRect(Math.round((p.x + dx - s / 2) / 4) * 4, Math.round((p.y + dy - s / 2) / 4) * 4, Math.round(s / 4) * 4, Math.round(s / 4) * 4); }
    } else if (p.kind === 'guard') {   // a crescent of steel held between
      c.globalCompositeOperation = 'lighter'; var ga = Math.sin(Math.min(1, k * 1.3) * Math.PI);
      var a0 = p.dir > 0 ? -1.15 : Math.PI - 1.15;
      for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(' + p.col + ',' + (ga * (0.9 - i * 0.28)).toFixed(3) + ')'; c.lineWidth = 8 - i * 2; c.lineCap = 'round'; c.beginPath(); c.arc(p.x - p.dir * 46, p.y, 62 + i * 9 + k * 6, a0 + 0.1 * i, a0 + 2.3 - 0.1 * i); c.stroke(); }
    } else if (p.kind === 'shards') {
      for (i = 0; i < 14; i++) { var ang = U.hash2(i, p.seed, 1) * 6.283, d2 = (30 + U.hash2(i, p.seed, 2) * 110) * e; c.save(); c.translate(p.x + Math.cos(ang) * d2, p.y + Math.sin(ang) * d2 + k * k * 90); c.rotate(ang + k * 8); c.fillStyle = 'rgba(190,220,245,' + (1 - k).toFixed(3) + ')'; c.beginPath(); c.moveTo(-9, -4); c.lineTo(9, 0); c.lineTo(-5, 6); c.fill(); c.restore(); }
    } else if (p.kind === 'aura') {   // strength gathered before a great blow
      c.globalCompositeOperation = 'lighter'; var fx0 = p.f.x + p.f.ox;
      var gr = c.createRadialGradient(fx0, p.y, 6, fx0, p.y, 110); gr.addColorStop(0, 'rgba(255,150,60,' + (0.55 * Math.sin(k * Math.PI)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = gr; c.fillRect(fx0 - 120, p.y - 120, 240, 240);
      for (i = 0; i < 14; i++) { var q = (U.hash2(i, p.seed, 1) + k) % 1, qa = U.hash2(i, p.seed, 2) * 6.283, qd = 110 * (1 - q); c.fillStyle = 'rgba(255,200,110,' + (q * 0.9).toFixed(3) + ')'; c.fillRect(fx0 + Math.cos(qa) * qd - 2, p.y + Math.sin(qa) * qd - 2, 4, 4); }
    }
    c.restore();
  }
  function drawFighter(sheet, f, row, x, y, du) {
    var c = G.ctx, P = 5;
    var fr = Math.abs(f.ox) > 4 ? 1 : 0;
    if (sheet.battle) { sheet = sheet.battle; row = row === 1 ? 0 : 1; }   // the weapon in hand; row 0 faces west, row 1 east
    var cw = sheet.isOverride ? sheet.cw : WM.sprites.CW, ch = sheet.isOverride ? sheet.ch : WM.sprites.CH;
    var isPose = sheet.battleFoot != null;
    var top = (isPose ? sheet.battleFoot : sheet.isOverride ? ch : WM.sprites.FOOT) * P;
    if (isPose) fr = 0;
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x + f.ox, y, 40, 10, 0, 0, 7); c.fill();
    function body(ox, oy, lean) {
      c.save(); c.translate(x + ox, y + oy); c.rotate(lean);   // leaning from the feet
      WM.util.drawArt(c, sheet, fr * cw, row * ch, cw, ch, -cw * P / 2, isPose ? -top : -top + 5, cw * P, ch * P);
      c.restore();
    }
    f.trail.forEach(function (g) { c.save(); c.globalAlpha = 0.34 * (1 - g.t / 0.22); if (g.hot) c.globalCompositeOperation = 'lighter'; body(g.ox, g.oy, g.lean); c.restore(); });
    var jit = du.stop > 0 && f.flash > 0 ? (Math.floor((WM.time || 0) * 60) % 2 ? 5 : -5) : 0;   // it shudders while the blow is held
    var breathe = !isPose && f.pose === 'idle' && f.hp > 0 && !f.ox ? Math.sin((WM.time || 0) * 2.6 + x) * 1.5 : 0;
    body(f.ox + jit, f.oy + breathe, f.lean);
    if (f.flash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, f.flash * 4); body(f.ox + jit, f.oy, f.lean); body(f.ox + jit, f.oy, f.lean); c.restore(); }
    if (f.pose !== 'idle' && !du.finish) G.text(MOVE_NAME[f.pose], x + f.ox - (Math.abs(f.ox) > 50 ? f.dir * 56 : 0), y - top - 6, { size: 18, bold: true, align: 'center', color: f.pose === 'wild' ? '#ffb070' : f.pose === 'defend' ? '#a0d0ff' : '#ffffff' });
  }
})();
