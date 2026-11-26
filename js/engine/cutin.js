// Cut-ins: a band across the screen with a hero's portrait and the name of what they do (an order in a great battle), and
// the two halves that meet before a duel. Drawn over a scene; `k` runs 0..1 through the whole of it.
'use strict';
(function () {
  var G = WM.gfx, U = WM.util;
  var X = WM.cutin = {};
  function out(k) { k = U.clamp(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function rgba(rgb, a) { return 'rgba(' + rgb + ',' + U.clamp(a, 0, 1).toFixed(3) + ')'; }
  function portrait(id, expr, x, y, w, h, flip) {
    var c = G.ctx, img = WM.portraits.get(id, expr); if (!img) return;
    c.save();
    if (flip) { c.translate(x + w, 0); c.scale(-1, 1); x = 0; }
    if (img.isOverride) {   // the face is about a third of the way down a painted portrait
      var s = w / img.width, ih = img.height * s;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(img, x, y + h / 2 - ih * 0.4, w, ih);
    } else { c.imageSmoothingEnabled = false; c.drawImage(img, 4, 4, 40, 40 * h / w, x, y, w, h); }
    c.restore();
  }
  // the same, its left and right edges melting into the dark (portraits are painted on paper)
  var soft = {};
  function softPortrait(id, expr, w, h) {
    var img = WM.portraits.get(id, expr); if (!img) return null;
    var key = id + ':' + expr + ':' + w, e = soft[key]; if (e && e.img === img) return e.cv;
    var cv = U.makeCanvas(w, h), c = cv.getContext('2d'), keep = G.ctx;
    G.ctx = c; portrait(id, expr, 0, 0, w, h); G.ctx = keep;
    c.globalCompositeOperation = 'destination-in';
    var g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, '#000'); g.addColorStop(0.72, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (Object.keys(soft).length > 12) soft = {};
    soft[key] = { img: img, cv: cv };
    return cv;
  }
  function streaks(c, x0, y0, w, h, k, n, rgb, dir) {
    for (var i = 0; i < n; i++) {
      var sp = 0.7 + U.hash2(i, 3, 11) * 1.4, p = (U.hash2(i, 7, 11) + k * sp) % 1, len = 60 + U.hash2(i, 5, 11) * 160;
      c.fillStyle = rgba(rgb, 0.10 + U.hash2(i, 9, 11) * 0.22);
      c.fillRect(dir > 0 ? x0 - len + p * (w + len) : x0 + w - p * (w + len), y0 + U.hash2(i, 1, 11) * h, len, 1 + Math.floor(U.hash2(i, 2, 11) * 3));
    }
  }
  // o: { id, name, title, rgb }; a slanted band, the portrait coming in from the left, the words from the right
  X.band = function (o, k) {
    var c = G.ctx, open = out(k / 0.16), shut = U.clamp((k - 0.86) / 0.14, 0, 1), h = 176 * open * (1 - shut * shut), cy = 282, tilt = 18;
    if (h < 2) return;
    c.save();
    c.fillStyle = rgba('4,5,10', 0.5 * open * (1 - shut)); c.fillRect(0, 0, WM.W, WM.H);
    c.beginPath(); c.moveTo(0, cy - h / 2 + tilt); c.lineTo(WM.W, cy - h / 2 - tilt); c.lineTo(WM.W, cy + h / 2 - tilt); c.lineTo(0, cy + h / 2 + tilt); c.closePath();
    c.save(); c.clip();
    var g = c.createLinearGradient(0, 0, WM.W, 0); g.addColorStop(0, '#0c0f1c'); g.addColorStop(0.45, '#1a1626'); g.addColorStop(1, '#0a0c16');
    c.fillStyle = g; c.fillRect(0, 100, WM.W, 380);
    var gl = c.createRadialGradient(230, cy, 10, 230, cy, 420); gl.addColorStop(0, rgba(o.rgb, 0.55)); gl.addColorStop(1, rgba(o.rgb, 0));
    c.fillStyle = gl; c.fillRect(0, 100, WM.W, 380);
    streaks(c, 0, cy - 110, WM.W, 220, k * 1.6, 34, '255,240,210', 1);
    var inn = out((k - 0.05) / 0.22), drift = k * 14;
    c.globalAlpha = inn; var pc = softPortrait(o.id, 'angry', 340, 240); if (pc) c.drawImage(pc, 50 - (1 - inn) * 240 + drift, cy - 120); c.globalAlpha = 1;
    var fl = U.clamp(1 - (k - 0.14) / 0.16, 0, 1); if (k > 0.1 && fl > 0) { c.fillStyle = rgba('255,245,220', fl * 0.5); c.fillRect(0, 100, WM.W, 380); }
    c.restore();
    c.lineWidth = 3; [-1, 1].forEach(function (s) {   // gold edges
      var eg = c.createLinearGradient(0, 0, WM.W, 0); eg.addColorStop(0, 'rgba(216,179,106,0.15)'); eg.addColorStop(0.4, '#f2d68a'); eg.addColorStop(1, 'rgba(216,179,106,0.15)');
      c.strokeStyle = eg; c.beginPath(); c.moveTo(0, cy + s * h / 2 + tilt); c.lineTo(WM.W, cy + s * h / 2 - tilt); c.stroke();
    });
    var tin = out((k - 0.14) / 0.2), ta = tin * (1 - shut), tx = 420 + (1 - tin) * 130 - drift * 0.5;
    c.globalAlpha = ta;
    G.text(o.name, tx, cy - 44, { size: 24, color: '#e6d9bd' });
    var size = 44; while (size > 24 && G.measure(o.title, size, true) > WM.W - 440) size -= 2;
    c.save(); c.shadowColor = rgba(o.rgb, 0.9); c.shadowBlur = 18; G.text(o.title, tx, cy - 12, { size: size, bold: true, color: '#ffeec2' }); c.restore();
    c.fillStyle = rgba('242,214,138', 0.8); c.fillRect(tx, cy + 46, Math.min(440, 440 * out((k - 0.22) / 0.3)), 2);
    c.restore();
  };
  // ---------- the two who meet in a duel ----------
  // o: { left: { id, name }, right: { id, name } }. Black bars close in, the two halves come together along a slanting cut,
  // each half a painted portrait under its own light (the foe's ember red, the hero's moonlit blue); VS is struck between
  // them, their names and by-names are set out below and their names in Chinese on a seal, and then the halves part again.
  var TOP = 48, BOT = 672, SL = 92, HUE = { left: { deep: '42,8,6', mid: '#d98a6c', rim: '255,150,90', seal: '#96281f' }, right: { deep: '6,12,38', mid: '#8fa9e0', rim: '140,185,255', seal: '#24407e' } };
  function half(s, dx) {   // the outline of one side of the cut
    var c = G.ctx; c.beginPath();
    if (s < 0) { c.moveTo(-40 + dx, TOP); c.lineTo(480 + SL + dx, TOP); c.lineTo(480 - SL + dx, BOT); c.lineTo(-40 + dx, BOT); }
    else { c.moveTo(1000 + dx, TOP); c.lineTo(480 + SL + dx, TOP); c.lineTo(480 - SL + dx, BOT); c.lineTo(1000 + dx, BOT); }
    c.closePath();
  }
  function side(o, s, k, dx, lit) {
    var c = G.ctx, H = HUE[s < 0 ? 'left' : 'right'], img = WM.portraits.get(o.id, 'angry'), w = 622 + k * 24, fx = (s < 0 ? 252 + k * 8 : 708 - k * 8) + dx, g;
    c.save(); half(s, dx); c.clip();
    c.fillStyle = 'rgb(' + H.deep + ')'; c.fillRect(-900, TOP, 2800, BOT - TOP);
    if (img) {
      c.save();
      if (s < 0) { c.translate(fx * 2, 0); c.scale(-1, 1); }   // (turned to face the other)
      if (img.isOverride) { var h = img.height * w / img.width; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(img, fx - w / 2, 338 - h * 0.4, w, h); }
      else { c.imageSmoothingEnabled = false; w = 480; c.drawImage(img, 0, 0, img.width, img.height, fx - w / 2, 120, w, w * img.height / img.width); }   // (no painting of them yet)
      c.restore();
    }
    // the light: the paper dyed in its colour, dark gathering at the edges, a rim of light along the cut
    c.globalCompositeOperation = 'multiply'; g = c.createLinearGradient(0, TOP, 0, BOT); g.addColorStop(0, H.mid); g.addColorStop(0.45, '#f2e6d4'); g.addColorStop(1, H.mid); c.fillStyle = g; c.fillRect(-900, TOP, 2800, BOT - TOP);
    c.globalCompositeOperation = 'source-over';
    g = c.createRadialGradient(fx + s * -26, 318, 150, fx + s * -26, 318, 430); g.addColorStop(0, rgba(H.deep, 0)); g.addColorStop(0.55, rgba(H.deep, 0.42)); g.addColorStop(1, rgba(H.deep, 0.96)); c.fillStyle = g; c.fillRect(-900, TOP, 2800, BOT - TOP);
    g = c.createLinearGradient(0, 430, 0, BOT); g.addColorStop(0, 'rgba(4,3,6,0)'); g.addColorStop(0.62, 'rgba(4,3,6,0.86)'); g.addColorStop(1, 'rgba(4,3,6,0.97)'); c.fillStyle = g; c.fillRect(-900, 430, 2800, BOT - 430);
    c.globalCompositeOperation = 'lighter';
    streaks(c, (s < 0 ? -60 : 360) + dx, TOP, 660, BOT - TOP, k * 1.1, 8, H.rim, -s);
    var mx = 480 + dx, nx = s * 130; g = c.createLinearGradient(mx, 360, mx + nx, 360 + nx * 0.29); g.addColorStop(0, rgba(H.rim, 0.5 + 0.5 * lit)); g.addColorStop(1, rgba(H.rim, 0)); c.fillStyle = g; c.fillRect(-900, TOP, 2800, BOT - TOP);
    c.restore();
  }
  function plate(o, s, a, dx, k) {   // by-name, name, and the Chinese name on a seal
    var c = G.ctx, ch = WM.data.chars[o.id] || {}, H = HUE[s < 0 ? 'left' : 'right'], nick = ch.nick || ch.epithet || ch.title, x = (s < 0 ? 46 : 914) + dx + s * (1 - a) * 90, al = s < 0 ? 'left' : 'right';
    c.save(); c.globalAlpha *= a;
    var name = o.name, size = 54; G.font(size, '700', G.FONT_TITLE); while (size > 30 && c.measureText(name).width > 360) G.font(--size, '700', G.FONT_TITLE);
    c.save(); c.shadowColor = rgba(H.rim, 0.75); c.shadowBlur = 16;
    G.text(name, x, 584, { size: size, weight: '700', font: G.FONT_TITLE, align: al, color: '#fff3d6', baseline: 'middle' }); c.restore();
    var wid = 330 * a, g = c.createLinearGradient(x, 0, x - s * wid, 0); g.addColorStop(0, 'rgba(242,214,138,0.95)'); g.addColorStop(1, 'rgba(242,214,138,0)');
    c.fillStyle = g; c.fillRect(s < 0 ? x : x - wid, 617, wid, 2);
    c.save(); c.translate(x + s * -3, 618); c.rotate(Math.PI / 4); c.fillStyle = '#f2d68a'; c.fillRect(-4, -4, 8, 8); c.restore();
    if (nick) G.text(nick, x, 642, { size: 25, italic: true, weight: '600', font: G.FONT_TITLE, align: al, color: '#e8cf9a', baseline: 'middle' });
    if (ch.zh) {
      var n = ch.zh.length, sw = 54, sh = n * 42 + 22, sx = (s < 0 ? 40 : 866) + dx, sy = 84, st = U.clamp((k - 0.4) / 0.07, 0, 1), sc = 1 + (1 - st) * 0.9;   // pressed on last
      if (st > 0) {
        c.save(); c.globalAlpha = st; c.translate(sx + sw / 2, sy + sh / 2); c.rotate(s * 0.02); c.scale(sc, sc); c.translate(-sw / 2, -sh / 2);
        c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 12; c.fillStyle = H.seal; c.fillRect(0, 0, sw, sh); c.shadowBlur = 0;
        c.strokeStyle = 'rgba(255,238,205,0.85)'; c.lineWidth = 2; c.strokeRect(4.5, 4.5, sw - 9, sh - 9);
        for (var i = 0; i < n; i++) { G.font(34, '700', G.FONT_ZH); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff0d4'; c.fillText(ch.zh.charAt(i), sw / 2, 33 + i * 42); }
        for (i = 0; i < 26; i++) { c.fillStyle = 'rgba(30,6,4,0.35)'; c.fillRect(U.hash2(i, 1, 41) * sw, U.hash2(i, 2, 41) * sh, 1 + U.hash2(i, 3, 41) * 3, 1 + U.hash2(i, 4, 41) * 2); }   // (worn ink)
        c.restore();
      }
    }
    c.restore();
  }
  function cut(c, grow, a, time) {   // the slanting stroke between them: torn black ink, a gold edge, a white-hot heart
    var y0 = TOP, y1 = BOT, at = function (t) { return 480 + SL - 2 * SL * t; }, i, t, e = out(grow);
    c.save(); c.globalAlpha *= a;
    c.fillStyle = '#050307'; c.beginPath();
    for (i = 0; i <= 40; i++) { t = i / 40 * e; c.lineTo(at(t) - 9 - U.hash2(i, 1, 23) * 11 * Math.sin(t * Math.PI), y0 + (y1 - y0) * t); }
    for (i = 40; i >= 0; i--) { t = i / 40 * e; c.lineTo(at(t) + 9 + U.hash2(i, 2, 23) * 11 * Math.sin(t * Math.PI), y0 + (y1 - y0) * t); }
    c.closePath(); c.fill();
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    [[14, '255,130,50', 0.22], [6, '255,190,90', 0.5], [2, '255,246,220', 1]].forEach(function (l) { c.strokeStyle = rgba(l[1], l[2] * (0.85 + 0.15 * Math.sin(time * 9))); c.lineWidth = l[0]; c.beginPath(); c.moveTo(at(0), y0); c.lineTo(at(e), y0 + (y1 - y0) * e); c.stroke(); });
    c.restore();
  }
  function vs(c, m, age, a) {
    var sc = 1 + Math.pow(1 - m, 3) * 2.4, i;
    c.save(); c.globalAlpha *= a; c.translate(480, 352);
    // a splash of ink beneath
    c.fillStyle = 'rgba(8,3,4,0.9)';
    for (i = 0; i < 18; i++) { var an = i / 18 * 6.283, r = 62 + U.hash2(i, 5, 31) * 46, d = out(age * 5); c.beginPath(); c.ellipse(Math.cos(an) * r * 0.62 * d, Math.sin(an) * r * 0.42 * d, 34 * d + 1, 24 * d + 1, an, 0, 7); c.fill(); }
    for (i = 0; i < 16; i++) { var a2 = U.hash2(i, 6, 31) * 6.283, r2 = (96 + U.hash2(i, 7, 31) * 70) * out(age * 4); c.beginPath(); c.arc(Math.cos(a2) * r2, Math.sin(a2) * r2 * 0.75, 1.5 + U.hash2(i, 8, 31) * 5, 0, 7); c.fill(); }
    var q = out(age * 1.6); if (q < 1) { c.strokeStyle = rgba('255,220,150', 0.8 * (1 - q)); c.lineWidth = 6 * (1 - q) + 1; c.beginPath(); c.arc(0, 0, 60 + q * 220, 0, 7); c.stroke(); }
    c.scale(sc, sc); c.rotate(-0.05);
    G.font(150, '700', G.FONT_TITLE, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(255,120,40,0.95)'; c.shadowBlur = 34; c.lineWidth = 12; c.strokeStyle = '#2a0c06'; c.strokeText('VS', -4, 6); c.shadowBlur = 0;
    c.lineWidth = 5; c.strokeStyle = '#8a5a1e'; c.strokeText('VS', -4, 6);
    var g = c.createLinearGradient(0, -60, 0, 64); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.42, '#f6d98c'); g.addColorStop(0.52, '#a86a22'); g.addColorStop(0.62, '#f0c060'); g.addColorStop(1, '#fff0c0');
    c.fillStyle = g; c.fillText('VS', -4, 6);
    var sw = (age - 0.22) / 0.4; if (sw > 0 && sw < 1) { var bx = -150 + sw * 300, sh = c.createLinearGradient(bx - 34, 0, bx + 34, 20); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.9)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillText('VS', -4, 6); }   // a gleam passes over it
    c.restore();
  }
  X.VERSUS = { dur: 2.7, meet: 0.24, part: 0.87 };   // (meet, part: when the halves come together and go, as a share of the whole)
  X.versus = function (o, k) {
    var c = G.ctx, V = X.VERSUS, t = k * V.dur, p = U.clamp((k - 0.04) / (V.meet - 0.04), 0, 1), go = U.clamp((k - V.part) / (1 - V.part), 0, 1), gone = go * go * go;
    var off = (1 - Math.pow(p, 0.55)) * 640 + gone * 760, since = t - V.meet * V.dur, met = since > 0, lit = met ? Math.exp(-since * 2.2) : 0, a = 1 - U.clamp(go * 2.2, 0, 1);
    if (met && !go) off -= 7 * Math.exp(-since * 11) * Math.cos(since * 40);   // they jar against one another
    c.save();
    c.fillStyle = rgba('3,2,5', 0.96 * U.clamp(k / 0.05, 0, 1) * (1 - gone)); c.fillRect(0, 0, WM.W, WM.H);
    if (p > 0) { side(o.left, -1, k, -off, lit); side(o.right, 1, k, off, lit); }
    if (met) {
      cut(c, since / 0.14, a, t);
      // embers off the cut
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
      for (var i = 0; i < 46; i++) {
        var l = (since * (0.35 + U.hash2(i, 1, 51) * 0.5) + U.hash2(i, 2, 51)) % 1, y = BOT - U.hash2(i, 3, 51) * (BOT - TOP), x = 480 + SL - 2 * SL * (y - TOP) / (BOT - TOP) + (U.hash2(i, 4, 51) - 0.5) * 300 * l + Math.sin(since * 3 + i) * 6, r = 1 + U.hash2(i, 5, 51) * 2.2;
        c.fillStyle = rgba(i % 3 ? '255,170,80' : '255,235,180', Math.sin(l * Math.PI) * 0.9); c.fillRect(x, y - l * 120, r, r);
      }
      c.restore();
      var pl = out((k - 0.31) / 0.13); if (pl > 0) { c.globalAlpha = a; plate(o.left, -1, pl, -gone * 760, k); plate(o.right, 1, pl, gone * 760, k); c.globalAlpha = 1; }
      var m = U.clamp(since / 0.16, 0, 1); vs(c, m, since, a);
    }
    // the bars, edged in gold
    var bar = out(k / 0.08) * (1 - gone);
    [[0, TOP * bar], [WM.H - (WM.H - BOT) * bar, (WM.H - BOT) * bar]].forEach(function (b, n) {
      c.fillStyle = '#050407'; c.fillRect(0, b[0], WM.W, b[1]);
      var g = c.createLinearGradient(0, 0, WM.W, 0); g.addColorStop(0, 'rgba(216,179,106,0)'); g.addColorStop(0.5, 'rgba(242,214,138,' + (0.95 * bar).toFixed(2) + ')'); g.addColorStop(1, 'rgba(216,179,106,0)');
      c.fillStyle = g; c.fillRect(0, n ? b[0] - 1 : b[1] - 1, WM.W, 2);
    });
    if (lit > 0.02) { c.fillStyle = rgba('255,240,210', 0.9 * Math.exp(-since * 7)); c.fillRect(0, 0, WM.W, WM.H); }
    c.restore();
  };
})();
