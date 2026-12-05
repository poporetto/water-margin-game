// The dice table: a full-screen view of a wooden table, a red cloth and a blue-and-white porcelain bowl, where three
// dice are thrown, tumble, bounce off the bowl's wall and settle. Dialogue boxes draw over it as usual.
//   var t = WM.diceTable.open({ left: 'Ruan Xiaowu', right: 'Wu Yong', stake: function () { return 'All 120 taels'; } });
//   await t.throw([4, 5, 6], 'top');   // 'top': thrown from the far side of the table, 'bottom': from the near side
//   t.mark('Ruan Xiaowu stands on a point of 5');   t.close();
'use strict';
(function () {
  var G = WM.gfx, U = WM.util;
  var DT = WM.diceTable = {};
  var W = function () { return WM.W; }, H = function () { return WM.H; };
  var BOWL = { x: 480, y: 250, r: 150, inner: 118 };   // (above the message box, which takes the bottom of the screen)
  var DIE = 26;                                        // half the side of a die's top face

  // ---------- the table, the cloth and the bowl, painted once ----------
  var backdrop = null;
  function paintBackdrop() {
    var cv = document.createElement('canvas'); cv.width = W(); cv.height = H();
    var c = cv.getContext('2d');
    // the table: broad planks of dark elm, running left to right, with grain and seams
    var plank = 96;
    for (var py = 0; py < H(); py += plank) {
      var tone = 0.85 + U.hash2(1, py, 41) * 0.25;
      var g = c.createLinearGradient(0, py, 0, py + plank);
      g.addColorStop(0, shade('#5a3418', tone * 1.08)); g.addColorStop(0.5, shade('#4a2a13', tone)); g.addColorStop(1, shade('#3c220f', tone * 0.95));
      c.fillStyle = g; c.fillRect(0, py, W(), plank);
      for (var k = 0; k < 26; k++) {   // grain: long wavering lines
        var gy = py + 4 + U.hash2(k, py, 42) * (plank - 8), amp = 1 + U.hash2(k, py, 43) * 3, ph = U.hash2(k, py, 44) * 6;
        c.strokeStyle = 'rgba(' + (U.hash2(k, py, 45) > 0.5 ? '30,14,4' : '120,74,38') + ',' + (0.12 + U.hash2(k, py, 46) * 0.18) + ')';
        c.lineWidth = 1; c.beginPath();
        for (var gx = 0; gx <= W(); gx += 12) { var yy = gy + Math.sin(gx / (60 + k * 3) + ph) * amp; if (gx) c.lineTo(gx, yy); else c.moveTo(gx, yy); }
        c.stroke();
      }
      for (k = 0; k < 2; k++) {   // a knot or two
        var kx = U.hash2(k, py, 47) * W(), ky = py + 20 + U.hash2(k, py, 48) * (plank - 40);
        c.fillStyle = 'rgba(28,12,4,0.35)'; c.beginPath(); c.ellipse(kx, ky, 9, 4, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(28,12,4,0.18)'; c.beginPath(); c.ellipse(kx, ky, 16, 7, 0, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = 'rgba(15,6,2,0.75)'; c.fillRect(0, py + plank - 2, W(), 2);   // the seam
      c.fillStyle = 'rgba(160,110,60,0.15)'; c.fillRect(0, py, W(), 1);
    }
    // the cloth: a square of red wool laid a little askew, with a soft shadow, a few folds and a stitched hem
    c.save(); c.translate(BOWL.x, BOWL.y + 6); c.rotate(-0.06);
    var cw = 400, ch = 360;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-cw / 2 + 8, -ch / 2 + 10, cw, ch);
    var cg = c.createRadialGradient(-40, -60, 40, 0, 0, 300);
    cg.addColorStop(0, '#b3271d'); cg.addColorStop(0.7, '#8e1b14'); cg.addColorStop(1, '#6a120d');
    c.fillStyle = cg; c.fillRect(-cw / 2, -ch / 2, cw, ch);
    c.save(); c.beginPath(); c.rect(-cw / 2, -ch / 2, cw, ch); c.clip();   // (the folds and the weave stay on the cloth)
    for (var f = 0; f < 7; f++) {   // folds: soft light and dark streaks
      var fx = -cw / 2 + 30 + U.hash2(f, 2, 51) * (cw - 60), fa = (U.hash2(f, 3, 52) - 0.5) * 0.9;
      c.save(); c.translate(fx, 0); c.rotate(fa);
      var fg = c.createLinearGradient(-14, 0, 14, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, f % 2 ? 'rgba(255,170,150,0.10)' : 'rgba(40,0,0,0.18)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = fg; c.fillRect(-14, -ch, 28, ch * 2); c.restore();
    }
    for (var n = 0; n < 1400; n++) {   // the weave
      c.fillStyle = n % 2 ? 'rgba(255,200,180,0.05)' : 'rgba(30,0,0,0.08)';
      c.fillRect(-cw / 2 + U.hash2(n, 5, 53) * cw, -ch / 2 + U.hash2(n, 6, 54) * ch, 2, 1);
    }
    c.restore();
    c.strokeStyle = 'rgba(240,190,120,0.35)'; c.setLineDash([5, 4]); c.lineWidth = 1.5;   // the hem
    c.strokeRect(-cw / 2 + 9, -ch / 2 + 9, cw - 18, ch - 18); c.setLineDash([]);
    c.strokeStyle = 'rgba(40,0,0,0.6)'; c.lineWidth = 2; c.strokeRect(-cw / 2, -ch / 2, cw, ch);
    c.restore();
    // the bowl: blue-and-white porcelain, seen from above; its shadow, the thick rim, the glazed well inside
    var bx = BOWL.x, by = BOWL.y, R = BOWL.r, r = BOWL.inner;
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(bx + 12, by + 16, R + 4, R, 0, 0, Math.PI * 2); c.fill();
    var rg = c.createRadialGradient(bx - 50, by - 60, 20, bx, by, R);
    rg.addColorStop(0, '#fbfcfa'); rg.addColorStop(0.8, '#e2e8e4'); rg.addColorStop(1, '#b9c2be');
    c.fillStyle = rg; c.beginPath(); c.arc(bx, by, R, 0, Math.PI * 2); c.fill();
    // the blue band of scrolling clouds round the outside of the rim
    c.strokeStyle = '#2d4f8c'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, R - 6, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(bx, by, r + 8, 0, Math.PI * 2); c.stroke();
    for (var a = 0; a < 16; a++) {
      var t0 = a / 16 * Math.PI * 2, cr = (R - 6 + r + 8) / 2;
      var cx = bx + Math.cos(t0) * cr, cy = by + Math.sin(t0) * cr;
      c.strokeStyle = 'rgba(45,79,140,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, 6, t0 + 0.6, t0 + 0.6 + Math.PI * 1.4); c.stroke();
      c.beginPath(); c.arc(cx + Math.cos(t0 + 1.6) * 7, cy + Math.sin(t0 + 1.6) * 7, 3, 0, Math.PI * 1.5); c.stroke();
    }
    // the well: the inside wall shading down to the flat bottom
    var wg = c.createRadialGradient(bx + 10, by + 14, 10, bx, by, r);
    wg.addColorStop(0, '#f4f7f3'); wg.addColorStop(0.62, '#e6ece8'); wg.addColorStop(0.9, '#c3ccc8'); wg.addColorStop(1, '#9aa5a1');
    c.fillStyle = wg; c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(45,79,140,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(bx, by, r * 0.55, 0, Math.PI * 2); c.stroke();   // the ring on the bottom
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(bx - 52, by - 58, 30, 12, -0.7, 0, Math.PI * 2); c.fill();   // the glaze catching the lamp
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, R - 1, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
    // the vignette of lamplight
    var vg = c.createRadialGradient(W() / 2, H() * 0.38, 200, W() / 2, H() * 0.45, W() * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    c.fillStyle = vg; c.fillRect(0, 0, W(), H());
    return cv;
  }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = Math.min(255, ((n >> 16) & 255) * k), g = Math.min(255, ((n >> 8) & 255) * k), b = Math.min(255, (n & 255) * k);
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  // ---------- a die ----------
  var PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

  // ---------- a die as a real cube ----------
  // World axes: x to the right, y down the screen (across the bowl), z up out of the table. The cube's faces carry
  // their numbers as a die does, opposite faces summing to seven; each face has two axes (u, v) to lay its pips on.
  var FACES = [
    { v: 1, n: [0, 0, 1], u: [1, 0, 0] }, { v: 6, n: [0, 0, -1], u: [1, 0, 0] },
    { v: 2, n: [1, 0, 0], u: [0, 1, 0] }, { v: 5, n: [-1, 0, 0], u: [0, 1, 0] },
    { v: 3, n: [0, 1, 0], u: [1, 0, 0] }, { v: 4, n: [0, -1, 0], u: [1, 0, 0] }
  ];
  FACES.forEach(function (f) { f.w = cross(f.n, f.u); });
  var TILT = 0.5, CT = Math.cos(TILT), ST = Math.sin(TILT);   // the table seen from a little in front: tops and fronts show
  var VIEW = [0, ST, CT], LIGHT = norm([-0.45, -0.55, 0.75]);
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mul(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mm(A, B) { var R = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) R.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return R; }
  function rot(ax, th) {   // a turn of th about the unit axis ax (Rodrigues)
    var c = Math.cos(th), s = Math.sin(th), t = 1 - c, x = ax[0], y = ax[1], z = ax[2];
    return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  }
  // a resting orientation with `value` on top, turned to any angle on the table
  function restingWith(value) {
    var f = FACES.filter(function (q) { return q.v === value; })[0], up = [0, 0, 1], d = dot(f.n, up), M;
    if (d > 0.99) M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    else if (d < -0.99) M = rot([1, 0, 0], Math.PI);
    else M = rot(norm(cross(f.n, up)), Math.acos(d));
    return mm(rot(up, Math.random() * Math.PI * 2), M);
  }
  function project(d, h, p) {   // a point of the cube (local, -1..1) to the screen
    var w = mul(d.M, p);
    return [d.x + w[0] * h, d.y - d.z * 70 + (w[1] * CT - w[2] * ST) * h];
  }
  function drawDie(c, d) {
    var h = DIE * 0.95;
    // its shadow on the bowl, smaller and fainter the higher it flies
    c.save(); c.globalAlpha = 0.33 * (1 - Math.min(0.8, d.z)); c.fillStyle = '#20302c';
    c.beginPath(); c.ellipse(d.x + 6 + d.z * 18, d.y + h * 0.75 + d.z * 26, h * 1.45, h * 0.95, 0, 0, Math.PI * 2); c.fill(); c.restore();
    // the faces turned towards us, the nearest drawn last
    var vis = FACES.map(function (f) { var n = mul(d.M, f.n); return { f: f, n: n, k: dot(n, VIEW) }; }).filter(function (q) { return q.k > 0.02; });
    vis.sort(function (p, q) { return p.k - q.k; });
    vis.forEach(function (q) {
      var f = q.f, P = function (u, v) { return project(d, h, [f.n[0] + f.u[0] * u + f.w[0] * v, f.n[1] + f.u[1] * u + f.w[1] * v, f.n[2] + f.u[2] * u + f.w[2] * v]); };
      var corners = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
      var lit = 0.62 + 0.38 * Math.max(0, dot(q.n, LIGHT)), r = Math.round(252 * lit), g = Math.round(247 * lit), b = Math.round(232 * lit);
      var col = 'rgb(' + r + ',' + g + ',' + b + ')';
      c.save();
      c.beginPath(); corners.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
      c.fillStyle = col; c.fill();
      c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = col; c.stroke();   // (softens the corners, so the edges read as rounded)
      c.lineWidth = 1; c.strokeStyle = 'rgba(110,90,60,' + (0.25 + 0.3 * (1 - q.k)) + ')'; c.stroke();
      // the pips, laid on the face itself so they turn and shorten with it
      var o = P(0, 0), U = P(1, 0), V = P(0, 1);
      c.transform(U[0] - o[0], U[1] - o[1], V[0] - o[0], V[1] - o[1], o[0], o[1]);
      c.fillStyle = f.v === 1 || f.v === 4 ? '#b81d17' : '#1c140e';   // the one and the four in red, as Chinese dice have them
      PIPS[f.v].forEach(function (p) {
        c.beginPath(); c.arc(p[0] * 0.52, p[1] * 0.52, f.v === 1 ? 0.3 : 0.17, 0, Math.PI * 2); c.fill();
      });
      c.restore();
    });
  }
  WM.diceTable3d = { restingWith: restingWith, FACES: FACES, mul: mul };
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  // ---------- the screen ----------
  DT.open = function (o) {
    o = o || {};
    if (!backdrop || backdrop.width !== W()) backdrop = paintBackdrop();
    var t = { dice: [], mark: null, label: null, labelT: 0, rolling: null, o: o };
    var place = [[-38, -16], [32, -30], [4, 34]];
    t.dice = [5, 6, 4].map(function (f, i) { return { x: BOWL.x + place[i][0], y: BOWL.y + place[i][1], z: 0, M: restingWith(f), face: f }; });
    // The whole roll is worked out when the dice leave the hand (a fixed step, so it is the same at any frame rate):
    // where each die goes, bouncing in the air, off the bowl's wall and off the others; then its turning is worked
    // backwards from the face it must show, so that it rolls along its path the way a cube does and lands on that face.
    var STEP = 1 / 120;
    function simulate(faces, top) {
      var ds = t.dice.map(function (d, i) {
        return { x: BOWL.x + (i - 1) * 46 + (Math.random() - 0.5) * 20, y: BOWL.y + (top ? -BOWL.inner - 70 : BOWL.inner + 70) + (Math.random() - 0.5) * 30,
          z: 0.9 + Math.random() * 0.4, vz: 0.4 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 380, vy: (top ? 1 : -1) * (380 + Math.random() * 220),
          inside: false, path: [], spin: norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), hits: [] };
      });
      for (var n = 0; n < 3.2 / STEP; n++) {
        ds.forEach(function (d) {
          d.x += d.vx * STEP; d.y += d.vy * STEP;
          d.vz -= 4.2 * STEP; d.z += d.vz * STEP;
          if (d.z < 0) { d.z = 0; if (d.vz < -0.35) { d.vz = -d.vz * 0.45; d.hits.push([n, 'step']); } else d.vz = 0; }
          var dx = d.x - BOWL.x, dy = d.y - BOWL.y, dist = Math.sqrt(dx * dx + dy * dy), lim = BOWL.inner - DIE * 1.25;
          if (dist < lim) d.inside = true;
          if (d.inside && dist > lim) {
            var nx = dx / dist, ny = dy / dist, vn = d.vx * nx + d.vy * ny;
            if (vn > 0) { d.vx -= 1.7 * vn * nx; d.vy -= 1.7 * vn * ny; if (vn > 60) d.hits.push([n, 'block']); }
            d.x = BOWL.x + nx * lim; d.y = BOWL.y + ny * lim;
          }
          var fr = d.z > 0 ? 0.25 : 2.6;
          d.vx *= 1 - fr * STEP; d.vy *= 1 - fr * STEP;
        });
        for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) {
          var p = ds[i], q = ds[j], ex = q.x - p.x, ey = q.y - p.y, ed = Math.sqrt(ex * ex + ey * ey) || 1, min = DIE * 2.4;
          if (ed < min && p.z < 0.3 && q.z < 0.3) { var push = (min - ed) / 2, ux = ex / ed, uy = ey / ed; p.x -= ux * push; p.y -= uy * push; q.x += ux * push; q.y += uy * push; var rv = (q.vx - p.vx) * ux + (q.vy - p.vy) * uy; if (rv < 0) { p.vx += rv * ux * 0.8; p.vy += rv * uy * 0.8; q.vx -= rv * ux * 0.8; q.vy -= rv * uy * 0.8; } }
        }
        ds.forEach(function (d) { d.path.push([d.x, d.y, d.z]); });
        if (n > 0.8 / STEP && ds.every(function (d) { return d.z === 0 && Math.abs(d.vx) + Math.abs(d.vy) < 14; })) break;
      }
      // turning, worked backwards from the face it must show
      ds.forEach(function (d, i) {
        var M = restingWith(faces[i]), Ms = new Array(d.path.length), h = DIE * 0.95;
        Ms[d.path.length - 1] = M;
        for (var k = d.path.length - 1; k > 0; k--) {
          var a = d.path[k - 1], b = d.path[k], mx = b[0] - a[0], my = b[1] - a[1], len = Math.sqrt(mx * mx + my * my);
          var air = a[2] > 0.001 || b[2] > 0.001;
          if (len > 1e-4) M = mm(rot(norm([-my, mx, 0]), -len / h * (air ? 1.3 : 1)), M);   // rolling the way it moves
          if (air) M = mm(rot(d.spin, -9 * STEP), M);                                     // and tumbling while it flies
          Ms[k - 1] = M;
        }
        d.Ms = Ms;
      });
      return ds;
    }
    t.throw = function (faces, from) {
      WM.audio.sfx('coins');
      t.label = null;
      t.plan = simulate(faces, from !== 'bottom');
      t.dice.forEach(function (d, i) { d.final = faces[i]; d.face = faces[i]; d.hit = 0; });
      return new Promise(function (res) { t.rolling = { t: 0, done: res }; });
    };
    t.mark = function (txt) { t.markTxt = txt; };
    t.show = function (txt, col) { t.label = txt; t.labelCol = col || '#f4e4b0'; t.labelT = 0; };
    t.close = function () { WM.ui.remove(t); if (DT.cur === t) DT.cur = null; };
    t.tick = function (dt) {
      t.labelT += dt;
      var ro = t.rolling; if (!ro) return;
      ro.t += dt;
      var done = true;
      t.plan.forEach(function (pd, i) {
        var d = t.dice[i], k = Math.min(pd.path.length - 1, Math.floor(ro.t / STEP));
        if (k < pd.path.length - 1) done = false;
        d.x = pd.path[k][0]; d.y = pd.path[k][1]; d.z = pd.path[k][2]; d.M = pd.Ms[k];
        while (d.hit < pd.hits.length && pd.hits[d.hit][0] <= k) { WM.audio.sfx(pd.hits[d.hit][1]); d.hit++; }
      });
      if (done) { t.rolling = null; ro.done(); }
    };
    t.draw = function () {
      var c = G.ctx;
      c.drawImage(backdrop, 0, 0, W(), H());
      t.dice.slice().sort(function (p, q) { return (p.z - q.z) || (p.y - q.y); }).forEach(function (d) { drawDie(c, d); });
      // the players' names at either side of the table, the stake, and what the house stands on
      var plate = function (txt, x, y, align, col) {
        if (!txt) return;
        var w = G.measure(txt, 20, true) + 36, px = align === 'right' ? x - w : x;
        G.window(px, y, w, 40, { top: '#3a2412', bottom: '#1c1008', alpha: 0.9 });
        G.text(txt, px + w / 2, y + 21, { size: 20, bold: true, align: 'center', baseline: 'middle', color: col || G.COL.gold });
      };
      // (in the band between the cloth and the message box: narration takes the top of the screen, dialogue the bottom)
      plate(o.left, 24, 404, 'left', '#f0c8a0');
      plate(o.right, W() - 24, 404, 'right', '#c8e0f0');
      if (o.stake) plate(o.stake(), W() - 24, 450, 'right', '#f4e4b0');
      if (t.markTxt) plate(t.markTxt, 24, 450, 'left', '#e8e0d0');
      if (t.label && !t.rolling) {   // the result, set over the bowl
        var k = Math.min(1, t.labelT * 5), y = BOWL.y + BOWL.r - 6;
        c.save(); c.globalAlpha = k;
        var w = G.measure(t.label, 30, true) + 60;
        G.window(BOWL.x - w / 2, y - 26 + (1 - k) * 10, w, 52, { top: '#4a1a10', bottom: '#220a06', alpha: 0.95 });
        G.text(t.label, BOWL.x, y + (1 - k) * 10, { size: 30, bold: true, align: 'center', baseline: 'middle', color: t.labelCol });
        c.restore();
      }
    };
    WM.ui.push(t);
    DT.cur = t;
    return t;
  };
})();
