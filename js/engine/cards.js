// Title screen, chapter cards (the novel's paired-couplet chapter titles), join cards, game over.
'use strict';
(function () {
  var G = WM.gfx, I = WM.input, U = WM.util, S = WM.S, UI = WM.ui;
  var C = WM.cards = {};

  // ---------- the title's picture: the marsh at dusk under the hundred and eight stars ----------
  var HORIZON = 404, MX = 812, MY = 112, PKX = 800;
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function ridgeY(x, base, amp, f, seed) {
    return base - amp * (0.5 + 0.5 * Math.sin(x * f + seed)) - amp * 0.45 * Math.sin(x * f * 2.7 + seed * 1.9) - amp * 0.18 * Math.sin(x * f * 6.3 + seed * 3.1);
  }
  // Liangshan itself: one tall mass on the right, under the moon
  function peakY(x) {
    var d = (x - PKX) / 190, bell = Math.exp(-d * d * 1.9);
    return HORIZON - 4 - bell * 150 - Math.sin(x * 0.045) * 7 * bell - Math.sin(x * 0.11 + 1) * 3 * bell;
  }
  var STARS = [];
  (function () {
    for (var i = 0; i < 108; i++) {
      var big = i < 36;   // thirty-six Heavenly Spirits burn brighter than the seventy-two Earthly Fiends
      STARS.push({ x: 14 + rnd(i * 3 + 1) * 932, y: 12 + Math.pow(rnd(i * 3 + 2), 1.25) * 300, r: big ? 1.5 + rnd(i * 3 + 3) * 1.1 : 0.7 + rnd(i * 3 + 3) * 0.7, big: big, ph: rnd(i + 500) * 6.28, sp: 0.6 + rnd(i + 900) * 1.6 });
    }
  })();
  var backdrop = null, vignette = null;
  function buildBackdrop() {
    var cv = document.createElement('canvas'); cv.width = WM.W; cv.height = WM.H;
    var c = cv.getContext('2d'), i, x;
    // dusk sky: indigo overhead, the last light lying along the hills
    var gr = c.createLinearGradient(0, 0, 0, HORIZON);
    gr.addColorStop(0, '#070b1c'); gr.addColorStop(0.42, '#152244'); gr.addColorStop(0.72, '#3b3a5c'); gr.addColorStop(0.9, '#8a5a56'); gr.addColorStop(1, '#d09a6a');
    c.fillStyle = gr; c.fillRect(0, 0, WM.W, HORIZON);
    // the moon's wide halo
    var mg = c.createRadialGradient(MX, MY, 30, MX, MY, 250);
    mg.addColorStop(0, 'rgba(255,240,205,0.30)'); mg.addColorStop(0.35, 'rgba(240,215,180,0.10)'); mg.addColorStop(1, 'rgba(240,215,180,0)');
    c.fillStyle = mg; c.fillRect(0, 0, WM.W, HORIZON);
    // far ridges, each sinking into mist at its foot
    [['#4a4c70', 'rgba(190,150,130,0.55)', 352, 46, 0.0052, 0.6], ['#33385a', 'rgba(150,125,125,0.5)', 378, 52, 0.0081, 2.3], ['#20264a', 'rgba(110,100,115,0.45)', 398, 40, 0.0118, 4.4]].forEach(function (L) {
      var top = L[2] - L[3] * 1.7;
      var g2 = c.createLinearGradient(0, top, 0, HORIZON + 4); g2.addColorStop(0, L[0]); g2.addColorStop(1, L[1]);
      c.fillStyle = g2; c.beginPath(); c.moveTo(0, HORIZON + 4);
      for (x = 0; x <= WM.W; x += 4) c.lineTo(x, ridgeY(x, L[2], L[3], L[4], L[5]));
      c.lineTo(WM.W, HORIZON + 4); c.closePath(); c.fill();
    });
    // Liangshan
    var pg = c.createLinearGradient(0, 240, 0, HORIZON + 4); pg.addColorStop(0, '#0f1430'); pg.addColorStop(0.75, '#1a1f3c'); pg.addColorStop(1, 'rgba(70,66,90,0.9)');
    c.fillStyle = pg; c.beginPath(); c.moveTo(PKX - 320, HORIZON + 4);
    for (x = PKX - 320; x <= WM.W; x += 3) c.lineTo(x, peakY(x));
    c.lineTo(WM.W, HORIZON + 4); c.closePath(); c.fill();
    // the stockade on its shoulder: palisade, gate tower, the Hall of Loyalty and Righteousness
    c.fillStyle = '#0b0f26';
    for (x = PKX - 78; x < PKX - 26; x += 5) { var py = peakY(x); c.fillRect(x, py - 9, 4, 12); c.beginPath(); c.moveTo(x, py - 9); c.lineTo(x + 2, py - 13); c.lineTo(x + 4, py - 9); c.fill(); }
    function roof(cx, y, w, h) { c.beginPath(); c.moveTo(cx - w / 2 - 7, y + 2); c.quadraticCurveTo(cx - w / 2, y - 1, cx - w / 4, y - h); c.lineTo(cx + w / 4, y - h); c.quadraticCurveTo(cx + w / 2, y - 1, cx + w / 2 + 7, y + 2); c.closePath(); c.fill(); }
    var HX = PKX + 10, hy = peakY(HX); c.fillRect(HX - 20, hy - 22, 40, 26); roof(HX, hy - 22, 46, 11); c.fillRect(HX - 14, hy - 40, 28, 10); roof(HX, hy - 40, 32, 9);
    var TX = PKX - 42, ty = peakY(TX); c.fillRect(TX - 6, ty - 30, 13, 32); roof(TX + 0.5, ty - 30, 15, 8);
    // lit windows
    c.fillStyle = 'rgba(255,196,110,0.95)'; c.fillRect(HX - 11, hy - 14, 4, 6); c.fillRect(HX - 2, hy - 14, 4, 6); c.fillRect(HX + 7, hy - 14, 4, 6); c.fillRect(TX - 2, ty - 22, 4, 5);
    var wg = c.createRadialGradient(HX, hy - 11, 2, HX, hy - 11, 44); wg.addColorStop(0, 'rgba(255,190,100,0.28)'); wg.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = wg; c.fillRect(HX - 52, hy - 60, 110, 100);
    // pines along the ridge
    c.fillStyle = '#0b0f26';
    for (i = 0; i < 26; i++) {
      x = PKX - 250 + rnd(i + 40) * 410; if (x > PKX - 88 && x < PKX + 38) continue;
      var by = peakY(x) + 2, h = 9 + rnd(i + 70) * 9;
      c.beginPath(); c.moveTo(x, by - h); c.lineTo(x + h * 0.36, by); c.lineTo(x - h * 0.36, by); c.fill();
    }
    // the water: it holds the sky's last light at the far shore, and goes to ink at our feet
    var wgr = c.createLinearGradient(0, HORIZON, 0, WM.H);
    wgr.addColorStop(0, '#9a705e'); wgr.addColorStop(0.05, '#55495e'); wgr.addColorStop(0.3, '#1c2444'); wgr.addColorStop(1, '#04060e');
    c.fillStyle = wgr; c.fillRect(0, HORIZON, WM.W, WM.H - HORIZON);
    // the mountain's reflection
    var rg = c.createLinearGradient(0, HORIZON, 0, HORIZON + 130); rg.addColorStop(0, 'rgba(12,16,38,0.6)'); rg.addColorStop(1, 'rgba(12,16,38,0)');
    c.fillStyle = rg; c.beginPath(); c.moveTo(PKX - 300, HORIZON);
    for (x = PKX - 300; x <= WM.W; x += 6) c.lineTo(x, HORIZON + (HORIZON - peakY(x)) * 0.62 + Math.sin(x * 0.21) * 2.5);
    c.lineTo(WM.W, HORIZON); c.closePath(); c.fill();
    // a far shore line and its mist
    var sg = c.createLinearGradient(0, HORIZON - 26, 0, HORIZON + 26);
    sg.addColorStop(0, 'rgba(225,190,160,0)'); sg.addColorStop(0.5, 'rgba(225,190,160,0.34)'); sg.addColorStop(1, 'rgba(225,190,160,0)');
    c.fillStyle = sg; c.fillRect(0, HORIZON - 26, WM.W, 52);
    backdrop = cv;
    // the corners darken, as on an old painting
    var vv = document.createElement('canvas'); vv.width = WM.W; vv.height = WM.H;
    var vc = vv.getContext('2d'), vg = vc.createRadialGradient(480, 330, 300, 480, 360, 660);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    vc.fillStyle = vg; vc.fillRect(0, 0, WM.W, WM.H);
    vignette = vv;
  }
  function titleScene(t) {
    var c = G.ctx, i, x, y;
    if (!backdrop) buildBackdrop();
    c.drawImage(backdrop, 0, 0);
    // the hundred and eight stars
    for (i = 0; i < STARS.length; i++) {
      var s = STARS[i], tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
      var dm = Math.hypot(s.x - MX, s.y - MY); if (dm < 96) continue;   // (the moon outshines its neighbours)
      var fadeLow = U.clamp((330 - s.y) / 90, 0, 1);
      c.globalAlpha = (s.big ? 0.55 + 0.45 * tw : 0.25 + 0.5 * tw) * fadeLow * U.clamp(dm / 240, 0.35, 1);
      c.fillStyle = s.big ? '#fff3d0' : '#cfd8f0';
      c.beginPath(); c.arc(s.x, s.y, s.r * (s.big ? 0.8 + 0.3 * tw : 1), 0, 7); c.fill();
      if (s.big) { c.globalAlpha *= 0.5; c.fillRect(s.x - s.r * 3.2 * tw, s.y - 0.5, s.r * 6.4 * tw, 1); c.fillRect(s.x - 0.5, s.y - s.r * 3.2 * tw, 1, s.r * 6.4 * tw); }
    }
    c.globalAlpha = 1;
    // now and then a star falls to earth, as they did when Marshal Hong opened the hall
    var cyc = 9, ft = t % cyc, fn = Math.floor(t / cyc);
    if (ft < 1.1 && t > 3) {
      var fx = 120 + rnd(fn + 7) * 420, fy = 30 + rnd(fn + 17) * 90, k = ft / 1.1, hx = fx + k * 230, hy2 = fy + k * 120;
      var fg = c.createLinearGradient(hx - 90, hy2 - 47, hx, hy2);
      fg.addColorStop(0, 'rgba(255,240,200,0)'); fg.addColorStop(1, 'rgba(255,240,200,' + (0.9 * Math.sin(k * Math.PI)) + ')');
      c.strokeStyle = fg; c.lineWidth = 2; c.beginPath(); c.moveTo(hx - 90, hy2 - 47); c.lineTo(hx, hy2); c.stroke();
    }
    // the moon, and thin cloud crossing it
    c.fillStyle = '#f6ecd0'; c.beginPath(); c.arc(MX, MY, 50, 0, 7); c.fill();
    c.fillStyle = 'rgba(190,170,140,0.16)';
    c.beginPath(); c.arc(MX - 16, MY - 14, 13, 0, 7); c.fill(); c.beginPath(); c.arc(MX + 18, MY + 16, 9, 0, 7); c.fill(); c.beginPath(); c.arc(MX + 10, MY - 20, 6, 0, 7); c.fill();
    for (i = 0; i < 3; i++) {
      x = ((t * (7 + i * 3) + i * 420) % (WM.W + 700)) - 350; y = MY - 22 + i * 34;
      var cg = c.createLinearGradient(x - 260, 0, x + 260, 0);
      cg.addColorStop(0, 'rgba(30,36,66,0)'); cg.addColorStop(0.5, 'rgba(30,36,66,0.5)'); cg.addColorStop(1, 'rgba(30,36,66,0)');
      c.fillStyle = cg; c.fillRect(x - 260, y, 520, 7 + i * 3);
    }
    // the apricot-yellow banner over the stockade
    var px = PKX + 10, pTop = peakY(px) - 78, pBot = peakY(px) - 40;
    c.strokeStyle = '#0b0f26'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, pBot); c.lineTo(px, pTop); c.stroke();
    c.fillStyle = '#d9a23c'; c.beginPath(); c.moveTo(px, pTop);
    for (i = 0; i <= 8; i++) c.lineTo(px + i * 3.4, pTop + Math.sin(t * 3.2 - i * 0.8) * (i * 0.35));
    for (i = 8; i >= 0; i--) c.lineTo(px + i * 3.4, pTop + 15 + Math.sin(t * 3.2 - i * 0.8 + 0.5) * (i * 0.35));
    c.closePath(); c.fill();
    // moonlight on the water
    for (i = 0; i < 46; i++) {
      var d = i / 46; y = HORIZON + 8 + d * d * 250;
      var wv = (18 + d * 110) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.2 + i * 1.7)));
      x = MX + Math.sin(t * 0.7 + i * 2.3) * (6 + d * 46);
      c.globalAlpha = (0.42 - d * 0.3) * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 0.9));
      c.fillStyle = '#f6e2b8'; c.fillRect(x - wv / 2, y, wv, 1.5 + d * 1.5);
    }
    // long slow ripples
    c.fillStyle = '#c8d0f0';
    for (i = 0; i < 34; i++) {
      d = rnd(i + 200); y = HORIZON + 14 + d * 300;
      x = ((rnd(i + 300) * 1200 + t * (5 + d * 14)) % 1200) - 120;
      c.globalAlpha = 0.03 + 0.07 * d; c.fillRect(x, y, 50 + d * 130, 1 + d);
    }
    c.globalAlpha = 1;
    // mist drifting along the far shore
    for (i = 0; i < 6; i++) {
      x = ((t * (9 + i * 2) + i * 230) % (WM.W + 500)) - 250; y = HORIZON - 6 + (i % 3) * 16;
      var m2 = c.createRadialGradient(x, y, 8, x, y, 230);
      m2.addColorStop(0, 'rgba(220,205,200,0.13)'); m2.addColorStop(1, 'rgba(220,205,200,0)');
      c.save(); c.translate(x, y); c.scale(1, 0.22); c.translate(-x, -y); c.fillStyle = m2; c.fillRect(x - 230, y - 230, 460, 460); c.restore();
    }
    // a fishing boat with its lantern lit: one of the Ruans, perhaps
    var bx = 168 + Math.sin(t * 0.17) * 26, by = 592 + Math.sin(t * 1.1) * 1.5;
    var lg = c.createRadialGradient(bx + 34, by - 20, 1, bx + 34, by - 20, 70);
    lg.addColorStop(0, 'rgba(255,190,96,' + (0.5 + 0.08 * Math.sin(t * 9)) + ')'); lg.addColorStop(1, 'rgba(255,190,96,0)');
    c.fillStyle = lg; c.fillRect(bx - 40, by - 92, 150, 150);
    for (i = 0; i < 7; i++) { c.globalAlpha = 0.34 - i * 0.045; c.fillStyle = '#ffbe60'; var rw = 15 - i * 1.2; c.fillRect(bx + 34 - rw / 2 + Math.sin(t * 2.4 + i) * 3, by + 14 + i * 6, rw, 2); }
    c.globalAlpha = 1; c.fillStyle = '#05070f';
    c.beginPath(); c.moveTo(bx - 66, by - 4); c.quadraticCurveTo(bx, by + 16, bx + 70, by - 6); c.lineTo(bx + 56, by + 6); c.quadraticCurveTo(bx, by + 20, bx - 52, by + 6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(bx - 34, by + 2); c.quadraticCurveTo(bx - 14, by - 26, bx + 8, by + 2); c.fill();   // the mat awning
    c.fillRect(bx - 50, by - 34, 9, 34); c.beginPath(); c.arc(bx - 45.5, by - 39, 5.5, 0, 7); c.fill();   // the boatman
    c.beginPath(); c.moveTo(bx - 60, by - 42); c.lineTo(bx - 45.5, by - 50); c.lineTo(bx - 31, by - 42); c.fill();   // his rain hat
    c.strokeStyle = '#05070f'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 38, by - 58); c.lineTo(bx - 72, by + 22); c.stroke();   // the pole
    c.beginPath(); c.moveTo(bx + 34, by - 2); c.lineTo(bx + 34, by - 30); c.stroke();
    c.fillStyle = '#ffd890'; c.fillRect(bx + 31, by - 25, 6, 9);
    // wild geese going south
    c.strokeStyle = 'rgba(8,10,22,0.8)'; c.lineWidth = 1.6;
    for (i = 0; i < 7; i++) {
      var gx = ((t * 22) % (WM.W + 360)) - 180 + (i < 4 ? i * 22 : (7 - i) * 22) - 40, gy = 262 + Math.abs(i - 3) * 11 + Math.sin(t * 3 + i) * 1.5, fl = Math.sin(t * 7 + i) * 3.5;
      c.beginPath(); c.moveTo(gx - 7, gy - fl); c.lineTo(gx, gy); c.lineTo(gx + 7, gy - fl); c.stroke();
    }
    // reeds in the near shallows
    c.strokeStyle = '#03040a'; c.fillStyle = '#03040a';
    for (i = 0; i < 96; i++) {
      var rx = (i * 41 + rnd(i) * 30) % WM.W, edge = Math.abs(rx - 480) / 480, rh = 26 + rnd(i + 11) * 44 + edge * edge * 120, sway = Math.sin(t * 1.1 + i * 0.7) * (4 + rh * 0.05);
      c.lineWidth = 1.5 + rnd(i + 5) * 1.6;
      c.beginPath(); c.moveTo(rx, 724); c.quadraticCurveTo(rx + sway * 0.4, 724 - rh / 2, rx + sway, 724 - rh); c.stroke();
      if (i % 3 === 0) { c.save(); c.translate(rx + sway, 724 - rh); c.rotate(sway * 0.03 + 0.25); c.fillRect(-2, -13, 4, 15); c.restore(); }
    }
    // fireflies among them
    for (i = 0; i < 14; i++) {
      x = (rnd(i + 30) * WM.W + Math.sin(t * 0.3 + i * 2.1) * 46 + WM.W) % WM.W; y = 610 + rnd(i + 60) * 90 + Math.sin(t * 0.5 + i * 1.3) * 16;
      var fa = Math.max(0, Math.sin(t * (0.8 + rnd(i) * 0.9) + i * 3));
      c.globalAlpha = fa * 0.22; c.fillStyle = '#e8f08a'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
      c.globalAlpha = fa * 0.95; c.fillStyle = '#f6ffb0'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    c.drawImage(vignette, 0, 0);
  }

  // ---------- Title ----------
  var T = WM.scenes.title = {};
  T.enter = function () {
    T.t = 0; T.mode = 'press'; T.list = null; T.menuT = 0;
    WM.audio.play('theme');
    WM.script.running = 0;
    UI.stack.length = 0;
    G.fade = 0;
  };
  T.update = function (dt) {
    T.t += dt;
    if (WM.script.running) return;   // a chapter is being started (debug picker): the title takes no input
    if (T.mode === 'press') {
      if (I.pressed('ok')) {
        I.clear(); WM.audio.unlock(); WM.audio.sfx('ok'); WM.audio.play('theme');
        T.mode = 'menu'; T.menuT = T.t; T.t = Math.max(T.t, REVEAL_END);
        var items = [{ label: 'New Game', v: 'new', help: 'Begin at the beginning: Marshal Hong climbs the Mountain of Dragons and Tigers' }];
        if (S.anySave()) {
          var p = S.peek(latestSlot());
          items.unshift({ label: 'Continue', v: 'cont', help: p ? 'Chapter ' + p.chapter + (p.chapterTitle ? ' · ' + p.chapterTitle : '') + (p.stars ? ' · ' + p.stars + (p.stars === 1 ? ' Star' : ' Stars') : '') + ' · ' + U.fmtTime(p.time) : '' });
          items.push({ label: 'Load', v: 'load', help: 'Choose among the written records' });
        }
        T.list = new UI.List(items, { x: 360, y: 470, w: 240, cancel: false });   // (the list keeps the cursor; the title draws it in its own hand)
      }
    } else if (T.mode === 'menu') {
      var r = T.list.handle(); if (!r) return;
      var v = r.ok.v;
      if (v === 'new') { T.mode = 'busy'; WM.audio.stop(); WM.fadeOut(1).then(function () { WM.newGame(); }); }
      if (v === 'cont') { var best = latestSlot(); T.mode = 'busy'; loadSlot(best); }
      if (v === 'load') { T.mode = 'busy'; WM.menu.saveMenu(true).then(function (slot) { if (slot === false || slot == null) { T.mode = 'menu'; return; } loadSlot(slot); }); }
    }
  };
  function latestSlot() { var b = 0, bt = -1; for (var i = 0; i < S.SLOTS; i++) { var p = S.peek(i); if (p && (p.savedAt || 0) > bt) { bt = p.savedAt || 0; b = i; } } return b; }
  function loadSlot(slot) {
    WM.fadeOut(0.6).then(function () {
      if (!S.load(slot)) { T.mode = 'menu'; WM.fadeIn(0.3); return; }
      WM.audio.setVolumes(WM.state.opts.music, WM.state.opts.sfx);
      WM.script.running = 0;
      WM.setScene(WM.field, { map: WM.state.map, x: WM.state.x, y: WM.state.y, dir: WM.state.dir, noAuto: false });
      WM.fadeIn(0.6);
    });
  }
  var REVEAL_END = 3.4;   // the title has finished writing itself by now
  function ease(k) { k = U.clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  T.draw = function () {
    var c = G.ctx, t = T.t, i;
    titleScene(t);
    // 水滸傳, written one character at a time
    var zh = ['水', '滸', '傳'], zx = [344, 480, 616];
    for (i = 0; i < 3; i++) {
      var k = ease((t - 0.5 - i * 0.42) / 0.7); if (k <= 0) continue;
      c.save(); c.globalAlpha = k; c.translate(zx[i], 142 + (1 - k) * 14);
      G.font(118, '700', G.FONT_ZH); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(4,6,18,0.9)'; c.shadowBlur = 18; c.shadowOffsetY = 4;
      var tg = c.createLinearGradient(0, -60, 0, 60); tg.addColorStop(0, '#fff8e4'); tg.addColorStop(0.55, '#f1dfb4'); tg.addColorStop(1, '#c9a468');
      c.fillStyle = tg; c.fillText(zh[i], 0, 0);
      c.restore();
    }
    // the seal: 替天行道, "to carry out the Way on Heaven's behalf"
    var ks = ease((t - 1.9) / 0.35);
    if (ks > 0) {
      c.save(); c.globalAlpha = ks; c.translate(704, 190); c.rotate(-0.05); c.scale(1 + (1 - ks) * 0.5, 1 + (1 - ks) * 0.5);
      c.fillStyle = '#a8261a'; c.fillRect(-23, -23, 46, 46);
      c.strokeStyle = 'rgba(255,232,200,0.85)'; c.lineWidth = 1.5; c.strokeRect(-19.5, -19.5, 39, 39);
      G.font(16, '700', G.FONT_ZH); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffeed6';
      c.fillText('替', 9, -8); c.fillText('天', 9, 10); c.fillText('行', -9, -8); c.fillText('道', -9, 10);   // (read from the right, downwards)
      c.restore();
    }
    var ke = ease((t - 2.2) / 0.8);
    if (ke > 0) {
      c.globalAlpha = ke;
      lozengeRule(c, 480, 232, 190, 'rgba(226,196,140,0.85)');
      spaced('OUTLAWS OF THE MARSH', 480, 250, { size: 44, weight: '600', font: G.FONT_TITLE, color: '#f6ead0' }, 7);
      G.text('The One Hundred and Eight Stars of Destiny', 480, 306, { size: 23, weight: '500', italic: true, font: G.FONT_TITLE, align: 'center', color: '#d8c49a' });
      c.globalAlpha = 1;
    }
    if (T.mode === 'press' && t > REVEAL_END - 0.6) {
      c.globalAlpha = ease((t - REVEAL_END + 0.6) / 0.6) * (0.72 + 0.28 * Math.sin(t * 2.6));
      spaced(WM.input.lastDevice === 'touch' ? 'TAP  A  TO BEGIN' : 'PRESS  Z  OR  ENTER', 480, 486, { size: 19, weight: '600', font: G.FONT_TITLE, color: '#f6ead0' }, 4);
      c.globalAlpha = 1;
    }
    if (T.list && (T.mode === 'menu' || T.mode === 'busy')) {
      var n = T.list.items.length, y0 = 452 - (n - 1) * 8;
      for (i = 0; i < n; i++) {
        var it = T.list.items[i], on = i === T.list.idx, y = y0 + i * 50;
        c.globalAlpha = ease((t - T.menuT - i * 0.08) / 0.3);
        if (on) {
          var w = 96 + 8 * Math.sin(t * 3);
          var bg = c.createLinearGradient(480 - w - 60, 0, 480 + w + 60, 0);
          bg.addColorStop(0, 'rgba(168,38,26,0)'); bg.addColorStop(0.5, 'rgba(168,38,26,0.7)'); bg.addColorStop(1, 'rgba(168,38,26,0)');
          c.fillStyle = bg; c.fillRect(480 - w - 60, y - 3, (w + 60) * 2, 40);
          c.fillStyle = '#e6c88c';
          [-1, 1].forEach(function (sd) { var lx = 480 + sd * (w + 22); c.beginPath(); c.moveTo(lx, y + 9); c.lineTo(lx + 6, y + 17); c.lineTo(lx, y + 25); c.lineTo(lx - 6, y + 17); c.closePath(); c.fill(); });
        }
        spaced(it.label.toUpperCase(), 480, y + 2, { size: on ? 28 : 25, weight: '600', font: G.FONT_TITLE, color: on ? '#fff6dc' : 'rgba(226,212,180,0.62)' }, on ? 4 : 3);
      }
      c.globalAlpha = 1;
      var cur = T.list.items[T.list.idx];
      if (cur && cur.help) G.text(cur.help, 480, y0 + n * 50 + 8, { size: 18, italic: true, font: G.FONT_TITLE, weight: '500', align: 'center', color: 'rgba(226,212,180,0.8)' });
    }
    G.text(WM.input.lastDevice === 'touch' ? 'A: confirm   B: cancel   Menu: menu   hold Dash to run   L / R: turn pages' : 'Z / Enter: confirm   X / Esc: cancel & menu   Shift: dash   Arrows / WASD: move', 480, 692, { size: 14, align: 'center', color: 'rgba(240,230,200,0.42)' });
    // the picture comes up out of the dark
    if (t < 1.2) { c.globalAlpha = 1 - ease(t / 1.2); c.fillStyle = '#000'; c.fillRect(0, 0, WM.W, WM.H); c.globalAlpha = 1; }
  };

  // ---------- chapter card ----------
  C.chapter = function (n) {
    var ch = WM.data.chapters[n];
    if (!ch) return Promise.resolve();
    return new Promise(function (resolve) {
      var t0 = WM.time;
      var prevFade = G.fade;
      WM.audio.sfx('gong');
      var w = {
        // the card gives way to black, and the chapter's first scene fades in from it (see WM.chapterDark)
        update: function () { if (WM.time - t0 > 1.2 && (I.pressed('ok') || I.pressed('cancel'))) { I.clear(); G.fade = 1; WM.chapterDark = true; UI.remove(w); resolve(); } },
        draw: function () { drawChapterCard(n, ch, WM.time - t0); }
      };
      UI.push(w);
    });
  };

  // The chapter card: a sheet of old paper on a dark ground, as a page of a printed novel opens a chapter — the
  // chapter number set in spaced capitals, the couplet title in Chinese, a rule with a lozenge, the English couplet
  // in an italic book face (one line of it above the other, as couplets are), and the publisher's seal.
  var grain = null;
  function paperGrain() {
    if (grain) return grain;
    grain = document.createElement('canvas'); grain.width = 160; grain.height = 160;
    var g = grain.getContext('2d'), img = g.createImageData(160, 160);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = Math.random(), k = v < 0.5 ? 0 : 255, al = Math.floor(Math.abs(v - 0.5) * 34);
      img.data[i] = k ? 255 : 90; img.data[i + 1] = k ? 250 : 60; img.data[i + 2] = k ? 235 : 30; img.data[i + 3] = al;
    }
    g.putImageData(img, 0, 0);
    return grain;
  }
  function spaced(str, x, y, opt, gap) {   // centred text with its letters spread apart
    G.font(opt.size, opt.weight, opt.font, opt.italic);
    var c = G.ctx, ws = str.split('').map(function (k) { return c.measureText(k).width; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0) + gap * (str.length - 1), cx = x - total / 2;
    for (var i = 0; i < str.length; i++) { G.text(str[i], cx, y, Object.assign({}, opt, { align: 'left' })); cx += ws[i] + gap; }
  }
  function lozengeRule(c, x, y, half, col) {
    c.fillStyle = col;
    c.fillRect(x - half, y, half - 12, 1); c.fillRect(x + 12, y, half - 12, 1);
    c.fillRect(x - half + 6, y + 3, half - 22, 1); c.fillRect(x + 16, y + 3, half - 22, 1);
    c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 6, y + 2); c.lineTo(x, y + 9); c.lineTo(x - 6, y + 2); c.closePath(); c.fill();
    c.fillRect(x - half - 4, y, 2, 4); c.fillRect(x + half + 2, y, 2, 4);
  }
  function corner(c, x, y, sx, sy, col) {   // a fret-work corner, as on a book's border
    c.fillStyle = col;
    c.fillRect(x, y, 26 * sx, 2 * sy); c.fillRect(x, y, 2 * sx, 26 * sy);
    c.fillRect(x + 6 * sx, y + 6 * sy, 12 * sx, 2 * sy); c.fillRect(x + 6 * sx, y + 6 * sy, 2 * sx, 12 * sy);
    c.fillRect(x + 12 * sx, y + 12 * sy, 4 * sx, 4 * sy);
  }
  function drawChapterCard(n, ch, t) {
    var c = G.ctx, W = WM.W, H = WM.H, cx = W / 2;
    // the ground: near black, warmer at the centre
    var bg = c.createRadialGradient(cx, H / 2, 60, cx, H / 2, W * 0.75);
    bg.addColorStop(0, '#2a1f16'); bg.addColorStop(1, '#070504');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var a = U.clamp(t / 0.9, 0, 1), rise = (1 - a) * (1 - a) * 18;
    c.save(); c.globalAlpha = a; c.translate(0, rise);
    var pw = 640, ph = 500, px = cx - pw / 2, py = (H - ph) / 2;
    // the sheet, with a soft shadow under it
    c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; c.shadowOffsetY = 12;
    c.fillStyle = '#e9dcbc'; c.fillRect(px, py, pw, ph); c.restore();
    var gr = c.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#f3e9d0'); gr.addColorStop(0.55, '#eadcb8'); gr.addColorStop(1, '#dccaa0');
    c.fillStyle = gr; c.fillRect(px, py, pw, ph);
    c.fillStyle = c.createPattern(paperGrain(), 'repeat'); c.fillRect(px, py, pw, ph);
    var vg = c.createRadialGradient(cx, py + ph / 2, ph * 0.35, cx, py + ph / 2, pw * 0.72);   // the edges browned with age
    vg.addColorStop(0, 'rgba(120,80,30,0)'); vg.addColorStop(1, 'rgba(120,80,30,0.28)');
    c.fillStyle = vg; c.fillRect(px, py, pw, ph);
    // the printed border: a heavy rule and a hairline inside it, with fret corners
    var ink = '#6e2a18', m = 22;
    c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(px + m, py + m, pw - 2 * m, ph - 2 * m);
    c.lineWidth = 1; c.strokeRect(px + m + 7, py + m + 7, pw - 2 * m - 14, ph - 2 * m - 14);
    var k = m + 13;
    corner(c, px + k, py + k, 1, 1, ink); corner(c, px + pw - k, py + k, -1, 1, ink);
    corner(c, px + k, py + ph - k, 1, -1, ink); corner(c, px + pw - k, py + ph - k, -1, -1, ink);
    // the chapter number
    var label = ch.label || (n === 0 ? 'Prologue' : 'Chapter ' + roman(n));
    spaced(label.toUpperCase(), cx, py + 62, { size: 22, weight: '600', font: G.FONT_TITLE, color: '#8a2a1a', shadow: false }, 6);
    // the Chinese couplet
    if (ch.zh) {
      var halves = ch.zh.split(/\s+/);
      spaced(halves.join('　'), cx, py + 104, { size: 30, weight: '700', font: G.FONT_ZH, color: '#2e1c10', shadow: false }, 3);
    }
    lozengeRule(c, cx, py + 164, 150, '#8a2a1a');
    // the English couplet, a line of it to each half
    var y = py + 196;
    (ch.title || []).forEach(function (ln, i) {
      if (i) { c.fillStyle = 'rgba(138,42,26,0.55)'; c.fillRect(cx - 3, y + 6, 6, 6); y += 30; }   // a small dot between the halves
      var txt = ln.replace(/[;,.]\s*$/, '');
      G.font(31, '500', G.FONT_TITLE, true);
      var wl = wrapWith(txt, pw - 150);
      wl.forEach(function (l2) { G.text(l2, cx, y, { size: 31, weight: '500', italic: true, font: G.FONT_TITLE, align: 'center', color: '#2a1a0e', shadow: false }); y += 38; });
    });
    if (ch.chapters) spaced('AFTER THE NOVEL · CHAPTERS ' + ch.chapters.replace(/[–-]/, ' – '), cx, py + ph - 74, { size: 13, weight: '600', font: G.FONT_TITLE, color: '#7a5a3a', shadow: false }, 2.5);
    // the seal, stamped a little askew, its red uneven where the ink took
    c.save(); c.translate(px + pw - 86, py + ph - 108); c.rotate(-0.06);
    c.fillStyle = 'rgba(168,36,24,0.88)'; c.fillRect(-26, -26, 52, 52);
    c.fillStyle = 'rgba(243,233,208,0.9)'; c.fillRect(-21, -21, 42, 1); c.fillRect(-21, 20, 42, 1); c.fillRect(-21, -21, 1, 42); c.fillRect(20, -21, 1, 42);
    G.text('忠', 0, -19, { size: 18, weight: '700', font: G.FONT_ZH, align: 'center', color: '#f6e6c4', shadow: false });
    G.text('義', 0, 0, { size: 18, weight: '700', font: G.FONT_ZH, align: 'center', color: '#f6e6c4', shadow: false });
    c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.25;
    for (var i = 0; i < 40; i++) c.fillRect(-26 + U.hash2(n, i, 7) * 50, -26 + U.hash2(i, n, 8) * 50, 2, 1);
    c.restore();
    c.restore();
    // a hint to go on, once the card has settled
    if (t > 1.2) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3); G.text('▼', cx, py + ph + 26 - rise, { size: 14, align: 'center', color: '#c8a870', shadow: false }); c.globalAlpha = 1; }
  }
  function wrapWith(text, maxW) {   // wrap in the font already set
    var words = text.split(' '), out = [], cur = '';
    words.forEach(function (wd) { var t2 = cur ? cur + ' ' + wd : wd; if (cur && G.ctx.measureText(t2).width > maxW) { out.push(cur); cur = wd; } else cur = t2; });
    if (cur) out.push(cur);
    return out;
  }
  function roman(n) {
    var map = [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '';
    if (n === 0) return 'Prologue';
    map.forEach(function (m) { while (n >= m[0]) { s += m[1]; n -= m[0]; } });
    return s;
  }
  C.roman = roman;

  // Storyteller's sign-off at the end of each chapter, as the novel closes every chapter.
  C.nextTime = function () {
    // the chapter that ends does not show again: the screen stays black for the next chapter's card
    return C.text('If you would know what happened next, hear the next chapter.', { italic: true, dur: 2.5, dark: true });
  };

  C.text = function (text, opt) {
    opt = opt || {};
    return new Promise(function (resolve) {
      var t0 = WM.time;
      var w = {
        update: function () { if (WM.time - t0 > (opt.min || 0.8) && (I.pressed('ok') || I.pressed('cancel'))) { I.clear(); if (opt.dark) { G.fade = 1; WM.chapterDark = true; } UI.remove(w); resolve(); } },   // opt.dark: black behind it as it goes, not the scene
        draw: function () {
          var c = G.ctx, t = WM.time - t0;
          c.fillStyle = opt.bg || '#0a0806'; c.globalAlpha = opt.overlay ? 0.8 : 1; c.fillRect(0, 0, WM.W, WM.H); c.globalAlpha = 1;
          c.globalAlpha = U.clamp(t / 0.7, 0, 1);
          var ls = G.wrap(text, 760, opt.size || 28);
          ls.forEach(function (l, i) { G.text(l, 480, WM.H / 2 - ls.length * 20 + i * 42, { size: opt.size || 28, align: 'center', color: opt.color || '#e8dcc0' }); });
          c.globalAlpha = 1;
        }
      };
      UI.push(w);
    });
  };

  // The closing roll: all hundred and eight, by rank, each with a portrait, the star, the name, and how their story
  // ended (WM.data.fates), in the manner of the old Suikoden endings. Hold a button to hurry it.
  C.credits = function () {
    var st = WM.state, order = WM.data.charOrder.slice().sort(function (a, b) { return S.def(a).rank - S.def(b).rank; });
    var FATES = WM.data.fates || {}, ROW = 196, HEAD = 200, total = HEAD + order.length * ROW + WM.H + 360;
    var BOX = { top: '#1f3a33', bottom: '#0e1d19' }, lines = {};
    order.forEach(function (id) { lines[id] = G.wrap(FATES[id] || '', 530, 21); });
    return new Promise(function (resolve) {
      var y = 0;
      var w = {
        update: function (dt) {
          y += (I.down('ok') || I.down('cancel') ? 420 : 62) * (dt || 1 / 60);
          if (y > total) { UI.remove(w); resolve(); }
        },
        draw: function () {
          var c = G.ctx; c.fillStyle = '#0a0806'; c.fillRect(0, 0, WM.W, WM.H);
          var top = WM.H - y;
          G.text('The Hundred and Eight Stars', 480, top + 40, { size: 34, bold: true, align: 'center', color: G.COL.gold });
          G.text('天罡三十六 · 地煞七十二', 480, top + 86, { size: 22, align: 'center', color: '#c8b890' });
          order.forEach(function (id, i) {
            var py = top + HEAD + i * ROW; if (py < -ROW || py > WM.H + 20) return;
            var d = S.def(id), fell = !!st.dead[id], col = fell ? '#b8ab98' : '#f0e4c8';
            try { WM.portraits.drawFramed(id, fell ? 'sad' : 'normal', 96, py + 6); } catch (e) {}
            G.window(276, py, 316, 46, BOX); G.window(602, py, 262, 46, BOX);   // the name, then the star
            G.text(d.name + '  ' + d.zh, 290, py + 24, { size: 23, bold: true, color: col, baseline: 'middle' });
            G.text(d.starEn, 616, py + 24, { size: 19, color: '#d8c898', baseline: 'middle' });
            G.window(276, py + 54, 588, 122, BOX);
            (lines[id] || []).slice(0, 4).forEach(function (l, k) { G.text(l, 292, py + 68 + k * 26, { size: 21, color: col }); });
          });
          var ey = top + HEAD + order.length * ROW + 160;
          G.text('The End', 480, ey, { size: 44, bold: true, align: 'center', color: G.COL.gold });
          G.text('水滸傳', 480, ey + 70, { size: 30, align: 'center', color: '#c8b890' });
        }
      };
      UI.push(w);
    });
  };

  // "X has joined" card with portrait and star, struck with a gong.
  UI.joinCard = function (id) {
    var d = WM.data.chars[id];
    return new Promise(function (resolve) {
      var t0 = WM.time;
      var w = {
        update: function () { if (WM.time - t0 > 0.6 && (I.pressed('ok') || I.pressed('cancel'))) { I.clear(); UI.remove(w); resolve(); } },
        draw: function () {
          var t = WM.time - t0, c = G.ctx;
          var a = U.clamp(t / 0.4, 0, 1);
          c.globalAlpha = a * 0.6; c.fillStyle = '#000'; c.fillRect(0, 0, WM.W, WM.H); c.globalAlpha = a;
          G.window(150, 210, 660, 230, { top: '#3a2a12', bottom: '#160e06' });
          WM.portraits.drawFramed(id, 'smile', 176, 236);
          var x = 350;
          G.text(d.name + (d.zh ? '   ' + d.zh : ''), x, 236, { size: 30, bold: true, color: '#ffe0a0' });
          if (d.nick) G.text('“' + d.nick + '”', x, 278, { size: 22, color: '#e8dcc0' });
          if (d.rank && WM.state.flags.grand_assembly) {
            G.text('The ' + d.starEn + ' has appeared.', x, 320, { size: 22, color: '#f0e0b0' });
            G.text(d.star + ' · ' + (d.group === 'heaven' ? 'Heavenly Spirit ' : 'Earthly Fiend ') + d.rank, x, 352, { size: 18, color: '#c8b890' });
          } else if (d.rank) {
            G.text('has joined Liangshan.', x, 320, { size: 22, color: '#f0e0b0' });
            G.text('One of the hundred and eight stars has found its place.', x, 352, { size: 17, color: '#c8b890' });
          } else G.text('has joined the party.', x, 320, { size: 22, color: '#f0e0b0' });
          if (WM.state.flags.castle && d.rank) G.text(S.starCount() + (WM.state.flags.grand_assembly ? ' / 108' : ' heroes'), 790, 400, { size: 18, align: 'right', color: '#c8b890' });
          c.globalAlpha = 1;
        }
      };
      UI.push(w);
    });
  };

  // ---------- game over ----------
  WM.gameOver = function () {
    return new Promise(function (resolve) {
      WM.audio.play('sad');
      var t0 = WM.time;
      UI.stack.length = 0;
      // what the player may do next: load a record, begin the chapter again from its opening, or go to the title
      var snap = null;
      try { snap = JSON.parse(localStorage.getItem('wm-chapterstart') || 'null'); } catch (e) { snap = null; }
      var items = [];
      if (S.anySave()) items.push({ label: 'Load a Record', v: 'load' });
      if (snap && snap.state && WM.data.chapters[snap.n] && WM.data.chapters[snap.n].begin) items.push({ label: 'Restart ' + (snap.n === 0 ? 'the Prologue' : 'Chapter ' + roman(snap.n)), v: 'chapter' });
      items.push({ label: 'Return to Title', v: 'title' });
      var list = new UI.List(items, { x: 110, y: 300, w: 300, cancel: false });
      var busy = false;
      var finish = function () { UI.remove(w); WM.script.running = 0; resolve(); };
      var w = {
        update: function () {
          if (busy || WM.time - t0 < 2) return;
          var r = list.handle(); if (!r || !r.ok) return;
          var v = r.ok.v;
          if (v === 'title') { finish(); WM.setScene(WM.scenes.title); return; }
          if (v === 'load') {
            busy = true;
            WM.menu.saveMenu(true).then(function (slot) {
              if (slot === false || slot == null || !S.load(slot)) { busy = false; return; }
              finish();
              WM.audio.setVolumes(WM.state.opts.music, WM.state.opts.sfx);
              WM.setScene(WM.field, { map: WM.state.map, x: WM.state.x, y: WM.state.y, dir: WM.state.dir, noAuto: false });
              G.fade = 1; WM.fadeIn(0.6);
            });
            return;
          }
          if (v === 'chapter') {
            busy = true; finish();
            var st = snap.state, defaults = S.newGame();
            for (var k in defaults) if (st[k] === undefined) st[k] = defaults[k];
            WM.state = st;
            WM.audio.setVolumes(WM.state.opts.music, WM.state.opts.sfx);
            WM.script.run(function (s) { return WM.data.chapters[snap.n].begin(s); });
          }
        },
        draw: function () {
          var c = G.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, WM.W, WM.H);
          c.globalAlpha = U.clamp((WM.time - t0) / 1.5, 0, 1);
          // Song Jiang alone in a pool of light on the dark ground
          var sx = 640, sy = 560;
          c.save(); c.translate(sx, sy); c.scale(1, 0.42);
          var rg = c.createRadialGradient(0, 0, 20, 0, 0, 230);
          rg.addColorStop(0, 'rgba(236,206,150,0.55)'); rg.addColorStop(0.55, 'rgba(190,150,96,0.32)'); rg.addColorStop(0.85, 'rgba(120,90,50,0.1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = rg; c.beginPath(); c.arc(0, 0, 230, 0, Math.PI * 2); c.fill();
          c.restore();
          var sheet = WM.sprites.get('songjiang'), k = 5;
          c.save(); c.imageSmoothingEnabled = false;
          c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(sx, sy + 4, 34, 9, 0, 0, Math.PI * 2); c.fill();
          c.translate(sx, sy + 4); c.scale(k, k);
          WM.sprites.draw(c, sheet, 'down', 0, 0, 0);
          c.restore();
          G.text('The heroes have fallen.', 480, 120, { size: 36, bold: true, align: 'center', color: '#c04030' });
          G.text('Heaven\'s mandate is not yet fulfilled...', 480, 180, { size: 22, align: 'center', color: '#a09080' });
          c.globalAlpha = 1;
          if (WM.time - t0 >= 2 && !busy) list.draw();
        }
      };
      G.fade = 0;
      UI.push(w);
    });
  };
})();
