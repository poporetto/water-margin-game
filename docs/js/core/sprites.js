// Procedural character sprites (32x48 artwork, 4 directions x 3 frames)
// built from a "look" descriptor, with a dark outline pass for a clean pixel-art read.
// Generated padded frames: 48x64; sheet 144x256. Logical coordinates remain 24x32.
// Overrides: three columns, four rows (down, left, right, up); set spriteScales[id]=2 for native 32px art.
'use strict';
(function () {
  var U = WM.util;
  var SP = WM.sprites = { cache: {}, overrides: {} };
  var W = 16, H = 24;
  var OUTLINE = '#1b130e';

  function Grid(w, h) { this.w = w; this.h = h; this.p = new Array(w * h); }
  Grid.prototype.set = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; };
  Grid.prototype.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; return this.p[y * this.w + x]; };
  Grid.prototype.rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c); };
  Grid.prototype.hline = function (x0, x1, y, c) { for (var x = x0; x <= x1; x++) this.set(x, y, c); };
  Grid.prototype.vline = function (x, y0, y1, c) { for (var y = y0; y <= y1; y++) this.set(x, y, c); };
  Grid.prototype.line = function (x0, y0, x1, y1, c) {
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (var n = 0; n < 200; n++) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; var e2 = 2 * err; if (e2 > -dy) { err -= dy; x0 += sx; } if (e2 < dx) { err += dx; y0 += sy; } }
  };
  Grid.prototype.outline = function (col) {
    var add = [];
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(x, y);
    }
    for (var i = 0; i < add.length; i += 2) this.p[add[i + 1] * this.w + add[i]] = col;
  };
  Grid.prototype.toCanvas = function (cv, ox, oy, flip) {
    var c = cv.getContext('2d');
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      var col = this.p[y * this.w + x];
      if ((cv.artScale || 1) === 2) {
        // Refine contours on the physical 32px grid; retain palette colours and hard alpha.
        // Subpixel highlights follow material boundaries, rather than adding noisy texture to every pixel.
        var b = this.get(x, y - 1), d = this.get(x - 1, y), f = this.get(x + 1, y), h = this.get(x, y + 1);
        var parts = [col, col, col, col];
        if (b !== h && d !== f) parts = [d === b ? d : col, b === f ? f : col, d === h ? d : col, h === f ? f : col];
        for (var q = 0; q < 4; q++) {
          var value = parts[q]; if (!value) continue;
          if (value === col && col !== OUTLINE && d === col && f === col) {
            if (q < 2 && b && b !== col && b !== OUTLINE) value = U.shade(col, 0.07);
            else if (q >= 2 && h && h !== col && h !== OUTLINE) value = U.shade(col, -0.07);
          }
          var sx = x * 2 + (q % 2), sy = y * 2 + Math.floor(q / 2);
          c.fillStyle = value;
          c.fillRect(ox + (flip ? this.w * 2 - 1 - sx : sx) / 2, oy + sy / 2, 0.5, 0.5);
        }
      } else if (col) {
        c.fillStyle = col;
        c.fillRect(ox + (flip ? this.w - 1 - x : x), oy + y, 1, 1);
      }
    }
  };
  SP.Grid = Grid;

  var DEFAULT = { skin: '#e8b48a', hair: '#1c1612', hairStyle: 'topknot', beard: 'none', body: '#4a6a9a', trim: '#d8c49a', pants: '#3a3028', shoes: '#2a1e16', build: 'normal', weapon: 'none' };

  function look(l) { var o = {}; for (var k in DEFAULT) o[k] = DEFAULT[k]; for (k in l) o[k] = l[k]; return o; }

  // ---- body parts ----
  function drawHead(g, L, dir, ox, oy) {
    var sk = L.skin, skD = U.shade(sk, -0.18), hr = L.hair, hrL = U.shade(hr, 0.25);
    var bald = L.hairStyle === 'bald' || L.hairStyle === 'monk';
    // head block 8x8 at (4..11, 2..9)
    var x0 = 4 + ox, y0 = 2 + oy;
    g.rect(x0, y0 + 1, 8, 7, sk);
    g.hline(x0 + 1, x0 + 6, y0, sk);
    g.vline(x0 + 7, y0 + 2, y0 + 7, skD);
    if (dir === 'down') {
      // eyes, brows
      var eye = L.eyeColor || '#1a1410';
      g.set(x0 + 2, y0 + 5, eye); g.set(x0 + 5, y0 + 5, eye);
      if (L.fierce) { g.set(x0 + 1, y0 + 4, hr); g.set(x0 + 2, y0 + 4, hr); g.set(x0 + 5, y0 + 4, hr); g.set(x0 + 6, y0 + 4, hr); }
      g.set(x0 + 3, y0 + 7, skD); g.set(x0 + 4, y0 + 7, skD);
      if (L.mark === 'blue') { g.set(x0 + 1, y0 + 5, '#4a6a9a'); g.set(x0 + 1, y0 + 6, '#4a6a9a'); g.set(x0 + 2, y0 + 6, '#5a7aaa'); }
      if (L.mark === 'tattooFace') { g.set(x0 + 1, y0 + 6, '#4a5a7a'); g.set(x0 + 6, y0 + 6, '#4a5a7a'); }
    } else if (dir === 'left') {
      g.set(x0 + 1, y0 + 5, L.eyeColor || '#1a1410');
      g.set(x0 - 1, y0 + 6, sk); // nose
      if (L.fierce) { g.set(x0 + 1, y0 + 4, hr); g.set(x0 + 2, y0 + 4, hr); }
      g.set(x0 + 6, y0 + 5, skD); // ear
      if (L.mark === 'blue') { g.set(x0 + 2, y0 + 5, '#4a6a9a'); g.set(x0 + 2, y0 + 6, '#4a6a9a'); g.set(x0 + 3, y0 + 6, '#5a7aaa'); }
    }
    // hair / headwear
    var hs = L.hairStyle;
    if (!bald) {
      if (dir === 'up') { g.rect(x0, y0, 8, 7, hr); g.hline(x0 + 1, x0 + 6, y0 - 1, hr); g.hline(x0 + 2, x0 + 4, y0 + 1, hrL); }
      else if (dir === 'down') { g.rect(x0, y0, 8, 3, hr); g.set(x0, y0 + 3, hr); g.set(x0 + 7, y0 + 3, hr); g.set(x0, y0 + 4, hr); g.set(x0 + 7, y0 + 4, hr); g.hline(x0 + 1, x0 + 6, y0 - 1, hr); g.hline(x0 + 2, x0 + 3, y0, hrL); }
      else { g.rect(x0 + 2, y0, 6, 3, hr); g.rect(x0 + 4, y0 + 3, 4, 3, hr); g.hline(x0 + 1, x0 + 6, y0 - 1, hr); g.set(x0 + 3, y0, hrL); }
    }
    if (hs === 'topknot' || hs === 'headband' || hs === 'scarf') {
      g.rect(x0 + 3, y0 - 3, 2, 2, hr); g.set(x0 + 3, y0 - 3, hrL);
      g.hline(x0 + 2, x0 + 5, y0 - 1, hr);
    }
    if (hs === 'headband') {
      var hb = L.band || '#b02a1e';
      if (dir === 'down') g.hline(x0, x0 + 7, y0 + 2, hb);
      else if (dir === 'up') { g.hline(x0, x0 + 7, y0 + 2, hb); g.set(x0 + 3, y0 + 3, hb); g.set(x0 + 4, y0 + 4, hb); }
      else { g.hline(x0, x0 + 7, y0 + 2, hb); g.set(x0 + 8, y0 + 3, hb); g.set(x0 + 9, y0 + 4, hb); }
    }
    if (hs === 'scarf') { // scholar's cloth cap
      var sc = L.band || '#2a3a5a';
      g.rect(x0, y0 - 1, 8, 3, sc); g.rect(x0 + 2, y0 - 3, 4, 2, sc);
      if (dir !== 'down') { g.set(x0 + (dir === 'left' ? 8 : 3), y0 + 2, sc); g.set(x0 + (dir === 'left' ? 9 : 4), y0 + 4, sc); }
    }
    if (hs === 'long' || hs === 'pilgrim') { // loose long hair (Wu Song as pilgrim: hair to shoulders with metal band)
      if (dir === 'up') g.rect(x0, y0 + 5, 8, 4, hr);
      else if (dir === 'left') g.rect(x0 + 4, y0 + 4, 4, 5, hr);
      else { g.vline(x0, y0 + 3, y0 + 8, hr); g.vline(x0 + 7, y0 + 3, y0 + 8, hr); }
      if (hs === 'pilgrim') { g.hline(x0, x0 + 7, y0 + 1, '#c8c0a0'); g.set(x0 + 3, y0 + 1, '#f0e8c0'); }
    }
    if (hs === 'wild') { // spiky unkempt (Li Kui, Liu Tang)
      g.set(x0 - 1, y0 + 1, hr); g.set(x0 + 8, y0 + 1, hr); g.set(x0 + 1, y0 - 2, hr); g.set(x0 + 4, y0 - 2, hr); g.set(x0 + 6, y0 - 2, hr); g.set(x0 - 1, y0 + 3, hr); g.set(x0 + 8, y0 + 3, hr);
    }
    if (hs === 'bun' || hs === 'woman') { // women's high bun with hairpin
      g.rect(x0 + 2, y0 - 4, 4, 3, hr); g.hline(x0 + 3, x0 + 4, y0 - 5, hr);
      g.set(x0 + 6, y0 - 3, L.pin || '#d8b36a'); g.set(x0 + 7, y0 - 4, L.pin || '#d8b36a');
      if (dir !== 'up') { g.vline(x0, y0 + 3, y0 + 6, hr); g.vline(x0 + 7, y0 + 3, y0 + 6, hr); }
      else g.rect(x0, y0 + 5, 8, 3, hr);
    }
    if (hs === 'hat') { // wide straw/travel hat
      var hc = L.hatColor || '#8a6a3a';
      g.hline(x0 - 2, x0 + 9, y0 + 1, hc); g.hline(x0 - 1, x0 + 8, y0 + 2, U.shade(hc, -0.25)); g.rect(x0 + 1, y0 - 2, 6, 3, hc); g.hline(x0 + 2, x0 + 5, y0 - 3, U.shade(hc, 0.2));
    }
    if (hs === 'futou') { // an official's black gauze cap (幞头): a rounded crown behind, and long straight wings out to either side
      g.rect(x0, y0 - 2, 8, 4, '#16161c'); g.rect(x0 + 1, y0 - 4, 6, 2, '#16161c'); g.hline(x0 + 2, x0 + 5, y0 - 5, '#16161c');
      g.hline(x0 + 1, x0 + 6, y0 - 1, '#2a2a34');   // the band
      if (dir === 'down' || dir === 'up') { g.hline(x0 - 6, x0 - 1, y0, '#16161c'); g.hline(x0 + 8, x0 + 13, y0, '#16161c'); g.set(x0 - 6, y0 - 1, '#16161c'); g.set(x0 + 13, y0 - 1, '#16161c'); }
      else { g.hline(x0 + 8, x0 + 12, y0, '#16161c'); g.set(x0 - 1, y0, '#16161c'); }
    }
    if (hs === 'helmet') { // general's helmet with tassel
      var hm = L.helmColor || '#7a7a86';
      g.rect(x0 - 1, y0 - 1, 10, 4, hm); g.hline(x0 - 1, x0 + 8, y0 + 2, U.shade(hm, -0.3)); g.rect(x0 + 2, y0 - 3, 4, 2, hm); g.set(x0 + 3, y0 - 3, U.shade(hm, 0.3));
      g.vline(x0 + 4, y0 - 6, y0 - 4, L.tassel || '#c8302a'); g.set(x0 + 3, y0 - 6, L.tassel || '#c8302a'); g.set(x0 + 5, y0 - 5, L.tassel || '#c8302a');
      if (dir !== 'up') { g.vline(x0 - 1, y0 + 3, y0 + 6, hm); g.vline(x0 + 8, y0 + 3, y0 + 6, hm); }
    }
    if (hs === 'daoist') { // Daoist crown (Gongsun Sheng, Fan Rui)
      g.rect(x0 + 2, y0 - 3, 4, 3, L.crown || '#d8b36a'); g.set(x0 + 1, y0 - 2, L.crown || '#d8b36a'); g.set(x0 + 6, y0 - 2, L.crown || '#d8b36a'); g.vline(x0 + 3, y0 - 5, y0 - 3, '#8a7040');
    }
    if (hs === 'monk' && dir !== 'up') { g.set(x0 + 2, y0 + 1, U.shade(sk, 0.25)); g.set(x0 + 3, y0 + 1, U.shade(sk, 0.25)); }
    if (hs === 'monk') { g.set(x0 + 5, y0, '#8a6a5a'); g.set(x0 + 2, y0 + 1, '#8a6a5a'); } // ordination marks
    // beard
    if (dir !== 'up' && L.beard !== 'none') {
      var bd = L.beardColor || hr;
      if (dir === 'down') {
        if (L.beard === 'stubble') { g.hline(x0 + 1, x0 + 6, y0 + 7, U.mix(sk, bd, 0.55)); g.set(x0 + 1, y0 + 6, U.mix(sk, bd, 0.55)); g.set(x0 + 6, y0 + 6, U.mix(sk, bd, 0.55)); }
        else if (L.beard === 'short') { g.hline(x0 + 1, x0 + 6, y0 + 7, bd); g.hline(x0 + 2, x0 + 5, y0 + 8, bd); }
        else if (L.beard === 'full') { g.vline(x0, y0 + 4, y0 + 7, bd); g.vline(x0 + 7, y0 + 4, y0 + 7, bd); g.hline(x0, x0 + 7, y0 + 7, bd); g.hline(x0 + 1, x0 + 6, y0 + 8, bd); g.hline(x0 + 2, x0 + 5, y0 + 9, bd); g.set(x0 + 3, y0 + 6, bd); g.set(x0 + 4, y0 + 6, bd); }
        else if (L.beard === 'long') { g.hline(x0 + 2, x0 + 5, y0 + 7, bd); g.rect(x0 + 2, y0 + 8, 4, 3, bd); g.hline(x0 + 3, x0 + 4, y0 + 11, bd); g.set(x0 + 2, y0 + 6, bd); g.set(x0 + 5, y0 + 6, bd); }
        else if (L.beard === 'mustache') { g.hline(x0 + 2, x0 + 5, y0 + 6, bd); }
      } else {
        if (L.beard === 'stubble') g.hline(x0, x0 + 3, y0 + 7, U.mix(sk, bd, 0.55));
        else if (L.beard === 'short') { g.hline(x0, x0 + 3, y0 + 7, bd); g.hline(x0 + 1, x0 + 2, y0 + 8, bd); }
        else if (L.beard === 'full') { g.rect(x0, y0 + 6, 5, 2, bd); g.hline(x0 + 1, x0 + 4, y0 + 8, bd); g.vline(x0 + 4, y0 + 4, y0 + 6, bd); }
        else if (L.beard === 'long') { g.rect(x0, y0 + 7, 3, 4, bd); g.set(x0 + 1, y0 + 11, bd); }
        else if (L.beard === 'mustache') g.hline(x0, x0 + 2, y0 + 6, bd);
      }
    }
  }

  function drawBody(g, L, dir, frame, ox, oy) {
    var big = L.build === 'big', slim = L.build === 'slim', small = L.build === 'small';
    var bd = L.body, bdD = U.shade(bd, -0.28), bdL = U.shade(bd, 0.18), tr = L.trim, sk = L.skin;
    // an official (wearing the 幞头 cap) wears the round-collared robe of rank, long to the feet, with a loose belt of
    // gold plaques and wide sleeves; a civil one (no weapon) holds his ivory court tablet before him
    var official = L.hairStyle === 'futou' && L.robe !== false;
    var skirt = L.dress || official;
    var top = 10 + oy, legTop = (small ? 17 : 18) + oy, bottom = 23 + oy;
    var bw = big ? 10 : slim ? 6 : 8, bx = 8 - bw / 2 + ox;
    var step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    if (dir === 'down' || dir === 'up') {
      // torso
      g.rect(bx, top, bw, legTop - top, bd);
      g.vline(bx + bw - 1, top, legTop - 1, bdD);
      g.vline(bx, top, legTop - 1, bdL);
      if (dir === 'down') {
        // crossed collar (jiaoling)
        g.set(bx + bw / 2 - 1, top, tr); g.set(bx + bw / 2, top + 1, tr); g.set(bx + bw / 2 + 1, top + 2, tr); g.set(bx + bw / 2 - 2, top + 1, tr);
        if (L.chest) { g.set(bx + bw / 2 - 1, top + 1, sk); g.set(bx + bw / 2, top + 2, sk); }
        if (L.mark === 'dragons') { g.set(bx + bw / 2 - 1, top + 1, '#3a5a9a'); g.set(bx + bw / 2, top + 2, '#3a5a9a'); }
        if (L.beads) for (var i = 0; i < bw - 2; i++) g.set(bx + 1 + i, top + 2 + (i % 2), i % 2 ? '#3a2014' : '#6a3a1e');
      }
      g.hline(bx, bx + bw - 1, top + 5, L.belt || bdD); // belt
      if (official) {
        if (dir === 'down') {   // the round collar, in place of the crossed one
          var cx0 = bx + bw / 2;
          g.set(cx0 - 2, top, tr); g.set(cx0 + 1, top, tr); g.set(cx0 - 1, top + 1, tr); g.set(cx0, top + 1, tr); g.set(cx0 - 1, top, bd); g.set(cx0, top, bd);
        }
        g.hline(bx - 1, bx + bw, top + 6, '#2a1a10'); for (var pq = bx; pq < bx + bw; pq += 2) g.set(pq, top + 6, '#d8b36a');   // the belt of plaques, worn low
        g.vline(bx - 2, top + 3, top + 7, bdD); g.vline(bx + bw + 1, top + 3, top + 7, bdD);                                    // wide sleeves
      }
      // arms
      var aOff = dir === 'down' ? step : -step;
      g.vline(bx - 1, top + 1, top + 5 + aOff, bd); g.vline(bx - 2, top + 2, top + 5 + aOff, bdD); g.set(bx - 1, top + 6 + aOff, sk); g.set(bx - 2, top + 6 + aOff, sk);
      g.vline(bx + bw, top + 1, top + 5 - aOff, bd); g.vline(bx + bw + 1, top + 2, top + 5 - aOff, bdD); g.set(bx + bw, top + 6 - aOff, sk); g.set(bx + bw + 1, top + 6 - aOff, sk);
      // lower robe + legs
      if (skirt) {
        g.rect(bx - 1, legTop, bw + 2, bottom - legTop, bd); g.hline(bx - 1, bx + bw, bottom - 1, tr);
        g.set(bx + 1 + (step > 0 ? 1 : 0), bottom, L.shoes); g.set(bx + bw - 2 - (step < 0 ? 1 : 0), bottom, L.shoes);
      } else {
        g.rect(bx + 1, legTop, bw - 2, 2, bd); // robe hem
        var lx = bx + 1, rx = bx + bw - 3;
        var lY = bottom - (step > 0 ? 1 : 0), rY = bottom - (step < 0 ? 1 : 0);
        g.rect(lx, legTop + 2, 2, lY - legTop - 2, L.pants); g.rect(rx, legTop + 2, 2, rY - legTop - 2, L.pants);
        g.hline(lx, lx + 1, lY, L.shoes); g.hline(rx, rx + 1, rY, L.shoes);
        g.set(lx, legTop + 2, tr); g.set(rx + 1, legTop + 2, tr); // leg wraps
      }
      if (official && dir === 'down' && (!L.weapon || L.weapon === 'none')) {   // the court tablet (笏), held in both hands
        var hx2 = bx + bw / 2;
        g.vline(hx2 - 1, top + 1, top + 5, '#ece4cc'); g.vline(hx2, top + 1, top + 5, '#d8d0b8');
        g.set(hx2 - 2, top + 5, sk); g.set(hx2 + 1, top + 5, sk);
      }
      if (dir === 'up' && L.mark === 'flowers') { g.set(bx + 2, top + 2, '#c84a6a'); g.set(bx + bw - 3, top + 3, '#c84a6a'); }
    } else { // left-facing profile
      var sw = big ? 8 : slim ? 5 : 6, sx = 8 - sw / 2 + ox;
      g.rect(sx, top, sw, legTop - top, bd);
      g.vline(sx + sw - 1, top, legTop - 1, bdD);
      g.set(sx, top, tr); g.set(sx + 1, top + 1, tr);
      g.hline(sx, sx + sw - 1, top + 5, L.belt || bdD);
      if (official) { g.hline(sx - 1, sx + sw - 1, top + 6, '#2a1a10'); g.set(sx + 1, top + 6, '#d8b36a'); g.set(sx + sw - 2, top + 6, '#d8b36a'); }   // the belt of plaques
      // arm swings
      var ax = sx + Math.floor(sw / 2) - 1 - step;
      g.vline(ax, top + 1, top + 5, bdL); g.vline(ax + 1, top + 1, top + 5, bd); g.set(ax, top + 6, sk); g.set(ax + 1, top + 6, sk);
      if (official) { g.vline(ax - 1, top + 3, top + 7, bdD); g.vline(ax + 2, top + 4, top + 7, bd); }   // a wide sleeve
      if (skirt) {
        g.rect(sx - 1, legTop, sw + 1, bottom - legTop, bd); g.hline(sx - 1, sx + sw - 1, bottom - 1, tr);
        g.set(sx - 1 - (step > 0 ? 1 : 0), bottom, L.shoes); g.set(sx + sw - 2, bottom, L.shoes);
      } else {
        g.rect(sx, legTop, sw, 2, bd);
        // scissor legs
        var f1 = 3 + ox - step * 1, f2 = 3 + ox + step * 1;
        var la = sx + 1 - step, lb = sx + sw - 3 + step;
        g.rect(la, legTop + 2, 2, bottom - legTop - 2, L.pants);
        g.rect(lb, legTop + 2, 2, bottom - legTop - 2, U.shade(L.pants, -0.2));
        g.hline(la - 1, la + 1, bottom, L.shoes); g.hline(lb - 1, lb + 1, bottom, U.shade(L.shoes, -0.2));
      }
    }
  }

  function drawWeapon(g, L, dir, frame, ox, oy, behind) {
    var w = L.weapon; if (!w || w === 'none' || w === 'fists') return;
    var metal = '#c8ccd4', metalD = '#7a808c', wood = '#7a4a28', gold = '#d8b36a';
    var top = 10 + oy;
    if (dir === 'down' || dir === 'up') {
      var hx = dir === 'down' ? 13 + ox : 2 + ox; // right hand side in front view
      if ((dir === 'up') !== !!behind) return;
      switch (w) {
        case 'spear': case 'halberd': case 'staff': case 'lance': case 'hooklance': case 'trident': case 'fork': case 'guandao':
          g.vline(hx, top - 9, top + 12, wood);
          if (w === 'spear' || w === 'lance' || w === 'hooklance') { g.vline(hx, top - 12, top - 10, metal); g.set(hx, top - 9, '#c8302a'); if (w === 'hooklance') g.set(hx + 1, top - 10, metal); }
          if (w === 'halberd') { g.vline(hx, top - 12, top - 10, metal); g.rect(hx + 1, top - 10, 2, 3, metal); }
          if (w === 'guandao') { g.rect(hx, top - 14, 2, 5, metal); g.set(hx + 1, top - 15, metal); g.set(hx - 1, top - 9, gold); }
          if (w === 'staff') { g.rect(hx - 1, top - 11, 3, 2, metalD); g.set(hx, top - 12, metal); }
          if (w === 'trident' || w === 'fork') { g.vline(hx, top - 12, top - 10, metal); g.vline(hx - 1, top - 11, top - 10, metal); g.vline(hx + 1, top - 11, top - 10, metal); }
          break;
        case 'sword': case 'dao': case 'saber': case 'twindao':
          g.vline(hx, top + 3, top + 10, metal); g.set(hx, top + 2, gold); if (w !== 'sword') g.vline(hx + 1, top + 5, top + 9, metalD);
          if (w === 'twindao') { g.vline(hx - 11, top + 3, top + 10, metal); g.set(hx - 11, top + 2, gold); }
          break;
        case 'axes': g.vline(hx, top + 2, top + 9, wood); g.rect(hx + 1, top + 2, 2, 3, metal); g.vline(hx - 11, top + 2, top + 9, wood); g.rect(hx - 13, top + 2, 2, 3, metal); break;
        case 'clubs': case 'whips': g.vline(hx, top + 1, top + 9, metalD); g.set(hx, top, metal); g.vline(hx - 11, top + 1, top + 9, metalD); break;
        case 'bow': g.line(hx - 1, top - 2, hx + 1, top + 3, wood); g.line(hx + 1, top + 3, hx - 1, top + 9, wood); g.vline(hx - 1, top - 2, top + 9, '#e8e0d0'); break;
        case 'fan': g.rect(hx - 1, top + 3, 3, 3, '#e8e0d0'); g.set(hx, top + 6, wood); break;
        case 'flute': g.vline(hx, top + 2, top + 8, '#4a4a52'); break;
        case 'stones': g.set(hx, top + 6, '#9a9a92'); g.set(hx + 1, top + 6, '#9a9a92'); break;
        case 'shield': g.rect(hx - 1, top + 1, 4, 6, '#8a5a2c'); g.set(hx, top + 3, gold); break;
        case 'chain': g.set(hx, top + 6, metalD); g.set(hx + 1, top + 7, metal); g.set(hx, top + 8, metalD); break;
        case 'pole': g.vline(hx, top - 8, top + 12, wood); break;
      }
    } else {
      if (behind) return;
      var fx = 5 + ox, fy = top + 5;
      switch (w) {
        case 'spear': case 'halberd': case 'staff': case 'lance': case 'hooklance': case 'trident': case 'fork': case 'guandao': case 'pole':
          g.line(fx + 6, fy + 6, fx - 2, fy - 14, wood);
          if (w === 'spear' || w === 'lance' || w === 'hooklance') { g.line(fx - 2, fy - 14, fx - 3, fy - 17, metal); g.set(fx - 1, fy - 12, '#c8302a'); }
          if (w === 'halberd') { g.line(fx - 2, fy - 14, fx - 3, fy - 17, metal); g.rect(fx - 4, fy - 14, 2, 2, metal); }
          if (w === 'guandao') { g.rect(fx - 4, fy - 19, 2, 6, metal); g.set(fx - 5, fy - 18, metal); }
          if (w === 'staff') { g.rect(fx - 3, fy - 16, 3, 2, metalD); }
          if (w === 'trident' || w === 'fork') { g.line(fx - 2, fy - 14, fx - 3, fy - 17, metal); g.set(fx - 4, fy - 16, metal); g.set(fx - 1, fy - 17, metal); }
          break;
        case 'sword': case 'dao': case 'saber': case 'twindao':
          g.line(fx, fy + 1, fx - 3, fy - 5, metal); g.set(fx + 1, fy + 2, gold); if (w !== 'sword') g.set(fx - 2, fy - 3, metalD);
          break;
        case 'axes': g.line(fx, fy + 2, fx - 2, fy - 4, wood); g.rect(fx - 4, fy - 5, 2, 3, metal); break;
        case 'clubs': case 'whips': g.line(fx, fy + 2, fx - 3, fy - 5, metalD); break;
        case 'bow': g.vline(fx - 1, fy - 6, fy + 6, wood); g.set(fx - 2, fy - 4, wood); g.set(fx - 2, fy + 4, wood); g.vline(fx, fy - 5, fy + 5, '#e8e0d0'); break;
        case 'fan': g.rect(fx - 2, fy - 2, 3, 3, '#e8e0d0'); break;
        case 'flute': g.line(fx, fy, fx - 3, fy - 3, '#4a4a52'); break;
        case 'shield': g.rect(fx - 2, fy - 3, 3, 7, '#8a5a2c'); g.set(fx - 1, fy, gold); break;
        case 'chain': g.set(fx - 1, fy + 1, metal); g.set(fx - 2, fy + 2, metalD); break;
      }
    }
  }

  function renderFrame(L, dir, frame) {
    var g = new Grid(W + 8, H + 8); // padded for weapons that stick out; cropped by offsets
    var ox = 4, oy = 6;
    var bob = frame === 0 ? 0 : 0;
    drawWeapon(g, L, dir, frame, ox, oy, true);
    drawBody(g, L, dir, frame, ox, oy);
    drawHead(g, L, dir, ox, oy + (L.build === 'small' ? 1 : 0) + bob);
    drawWeapon(g, L, dir, frame, ox, oy, false);
    g.outline(OUTLINE);
    return g;
  }

  // Sheet: frames are 24x32 cells (16x24 sprite + hats above + the feet's outline and shadow row below).
  // rows: down,left,right,up; cols: stand, step1, step2. FOOT is the row the feet stand on, for anchoring.
  SP.CW = 24; SP.CH = 32; SP.OX = 4; SP.OY = 6; SP.FOOT = 30;
  // People go about unarmed; only those on duty carry their weapon about town. In battle everyone has it (SP.battleOf).
  var ON_DUTY = { 'npc:soldier': 1, 'npc:guard': 1, 'npc:officer': 1, 'npc:constable': 1, 'npc:hongguard': 1, 'npc:erlongguard': 1, 'npc:executioner': 1, 'npc:liaosoldier': 1, 'npc:bandit': 1, 'npc:outlaw': 1 };
  SP.build = function (id, lk, armed) {
    var L = look(lk || {});
    if (!armed && !ON_DUTY[id]) L = Object.assign({}, L, { weapon: 'none' });
    var cv = U.makeWorldCanvas(SP.CW * 3, SP.CH * 4);
    var dirs = ['down', 'left', 'right', 'up'];
    for (var r = 0; r < 4; r++) for (var f = 0; f < 3; f++) {
      var d = dirs[r] === 'right' ? 'left' : dirs[r];
      var g = renderFrame(L, d, f);
      g.toCanvas(cv, f * SP.CW, r * SP.CH, dirs[r] === 'right');
    }
    return cv;
  };

  // The battle sheet has two facing rows. Painted single poses use one column and an exact foot anchor.
  // Legacy sheets and procedural art retain three columns for stand and step frames.
  SP.get = function (id, lk) {
    var sh = SP.getWalk(id, lk);
    if (!Object.prototype.hasOwnProperty.call(sh, 'battle')) Object.defineProperty(sh, 'battle', { configurable: true, get: function () { return SP.battleOf(id, lk); } });
    return sh;
  };
  SP.battles = {};
  // Resolve on every lookup so exile, save loading and chapter selection update existing actors too.
  SP.resolveId = function (id) {
    var state = WM.state;
    if (id === 'wusong') {
      return state && state.chapter <= 7 && !(state.flags && state.flags.ch7_isPilgrim)
        ? 'wusong-traveler' : 'wusong';
    }
    if (id !== 'linchong') return id;
    return state && ((state.flags && state.flags.ch3_exiled) || state.chapter > 3)
      ? 'linchong-exile' : 'linchong-official';
  };
  SP.battleOf = function (id, lk) {
    var variant = SP.resolveId(id), key = variant + '|battle';
    if (SP.cache[key]) return SP.cache[key];
    var art = SP.battles[variant] || SP.battles[id], cv;
    if (art) {
      cv = U.makeCanvas(art.width, art.height * 2);
      var g = cv.getContext('2d'); g.drawImage(art, 0, 0);
      // Flip the frame in place so both directions share the same body and foot anchors.
      var frames = art.battleFoot == null ? 3 : 1, w = art.width / frames;
      for (var f = 0; f < frames; f++) {
        g.save(); g.translate((f + 1) * w, art.height); g.scale(-1, 1);
        g.drawImage(art, f * w, 0, w, art.height, 0, 0, w, art.height); g.restore();
      }
      cv.artScale = art.artScale; cv.isOverride = true; cv.cw = art.cw; cv.ch = art.ch;
      cv.battleFoot = art.battleFoot;
    } else {
      var walk = SP.overrides[variant] || SP.overrides[id], src = walk || SP.build(id, lk || (WM.data.chars[id] && WM.data.chars[id].look) || {}, true);
      var cw = walk ? walk.cw * (walk.artScale || 1) : SP.CW, ch = walk ? walk.ch * (walk.artScale || 1) : SP.CH;
      cv = walk ? U.makeCanvas(cw * 3, ch * 2) : U.makeWorldCanvas(cw * 3, ch * 2);
      var k = walk ? 1 : (src.artScale || 1);   // (source in physical pixels; a world canvas draws in logical units)
      cv.getContext('2d').drawImage(src, 0, ch * k, cw * 3 * k, ch * 2 * k, 0, 0, cw * 3, ch * 2);
      if (walk) { cv.artScale = walk.artScale; cv.isOverride = true; cv.cw = walk.cw; cv.ch = walk.ch; }
    }
    return (SP.cache[key] = cv);
  };
  SP.getWalk = function (id, lk) {
    var variant = SP.resolveId(id);
    if (SP.overrides[variant]) return SP.overrides[variant];
    if (SP.overrides[id]) return SP.overrides[id];
    // a change of clothes the story has given someone (s.costume): their look with those parts changed
    var cos = WM.state && WM.state.costume && WM.state.costume[id];
    if (cos) {
      var key = id + '|' + JSON.stringify(cos);
      if (!SP.cache[key]) SP.cache[key] = SP.build(id, Object.assign({}, lk || (WM.data.chars[id] && WM.data.chars[id].look) || {}, cos));
      return SP.cache[key];
    }
    if (!SP.cache[id]) SP.cache[id] = SP.build(id, lk || (WM.data.chars[id] && WM.data.chars[id].look) || {});
    return SP.cache[id];
  };

  // Draw a sprite on the low-res context. x,y = feet position (bottom-centre of the tile).
  var DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };
  var WALK = [0, 1, 0, 2];
  SP.draw = function (c, sheet, dir, animStep, x, y, moving) {
    var row = DIR_ROW[dir] || 0;
    var col = WALK[animStep & 3];
    if (sheet.hasPassingFrame && moving && col === 0) col = 3;
    var cw = SP.CW, ch = SP.CH;
    if (sheet.isOverride) { cw = sheet.cw; ch = sheet.ch; }
    var dx = Math.round(x - cw / 2), dy = Math.round(sheet.isOverride ? y - ch + 2 : y - SP.FOOT + 1);   // (the painted sheets have a little air below the feet: set them down level with the drawn figures)
    U.drawArt(c, sheet, col * cw, row * ch, cw, ch, dx, dy, cw, ch);
  };

  // Shadow ellipse under actors.
  // A soft shadow on the ground under a figure: darkest beneath the feet and fading out at the edge, as if blurred, and
  // thrown a little to the right by light from the upper left. Drawn once into a small image and scaled to each figure.
  var shadowImg = null;
  function softShadow() {
    if (shadowImg) return shadowImg;
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    var g = cv.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(0,0,0,0.5)'); rg.addColorStop(0.4, 'rgba(0,0,0,0.36)'); rg.addColorStop(0.75, 'rgba(0,0,0,0.12)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    return (shadowImg = cv);
  }
  SP.shadow = function (c, x, y, w, h) {
    var rx = (w || 5) * 2.1, ry = h || 4, sm = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = true;   // (the fade is meant to be smooth on the pixel-art canvas)
    c.drawImage(softShadow(), x - rx + 1, y + 1 - ry, rx * 2, ry * 2);
    c.imageSmoothingEnabled = sm;
  };

  // Static battle art for enemies (WM.ASSETS.foes): one pose facing screen-left, drawn mirrored so the foe faces the party.
  SP.foeImgs = {};
  SP.tryFoe = function (file) {
    if (SP.foeImgs[file] !== undefined) return;
    SP.foeImgs[file] = null;
    var img = new Image();
    img.onload = function () {
      var cv = U.makeCanvas(img.width, img.height), g = cv.getContext('2d');
      g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
      cv.artScale = 6.4; cv.isStatic = true;   // (256px tall = 40 logical units: a person stands 32, a beast a little shorter)
      SP.foeImgs[file] = cv;
    };
    img.onerror = function () {};
    img.src = 'assets/sprites/' + file + '.png';
  };
  // Static art for creatures that walk in the field (WM.ASSETS.beasts): drawn facing right, mirrored by the field for left.
  SP.beastImgs = {};
  SP.tryBeast = function (file, mirror) {
    if (SP.beastImgs[file] !== undefined) return;
    SP.beastImgs[file] = null;
    var img = new Image();
    img.onload = function () {
      var cv = U.makeCanvas(img.width, img.height), g = cv.getContext('2d');
      if (mirror) { g.translate(img.width, 0); g.scale(-1, 1); }
      g.drawImage(img, 0, 0);
      cv.artScale = 6; cv.isStatic = true;   // (256px tall = 43 logical units, the figure itself about 28)
      SP.beastImgs[file] = cv;
    };
    img.onerror = function () {};
    img.src = 'assets/sprites/' + file + '.png';
  };
  SP.beastArt = function (art, params) {
    var b = WM.ASSETS && WM.ASSETS.beasts; if (!b) return null;
    var body = params && params.body ? String(params.body).replace('#', '').toLowerCase() : '';
    var e = (body && b[art + ':' + body]) || b[art];
    return (e && SP.beastImgs[e.file]) || null;
  };
  SP.foeArt = function (eid) { var f = WM.ASSETS && WM.ASSETS.foes && WM.ASSETS.foes[eid]; return (f && SP.foeImgs[f]) || null; };

  // Load optional PNG override for a sprite sheet.
  SP.tryOverride = function (id) {
    var img = new Image();
    img.onload = function () {
      var cv = U.makeCanvas(img.width, img.height);
      cv.getContext('2d').drawImage(img, 0, 0);
      // 32px art is twice the 24-wide sheet the code draws (144 wide for three columns): known by its width
      var density = (WM.ASSETS.spriteScales && WM.ASSETS.spriteScales[id]) || Math.max(1, Math.round(img.width / 72));
      cv.artScale = density;
      // Wide Classic sheets append a passing frame after idle and the two contact poses.
      cv.hasPassingFrame = img.width === SP.CW * 4 * density && img.height === SP.CH * 4 * density;
      cv.isOverride = true; cv.cw = img.width / ((cv.hasPassingFrame ? 4 : 3) * density); cv.ch = img.height / (4 * density);
      SP.overrides[id] = cv; if (!SP.battles[id]) delete SP.cache[id + '|battle'];
    };
    img.onerror = function () {};
    img.src = 'assets/sprites/' + id.replace(':', '-') + '.png';   // ('en:bandit' is en-bandit.png, 'npc:villager' npc-villager.png)
    // The pose manifest supplies the foot anchor in native 8x pixels. Other battle files use the legacy three-frame layout.
    var footY = WM.ASSETS.battlePoses && WM.ASSETS.battlePoses[id];
    var bimg = new Image();
    bimg.onload = function () {
      var cv = U.makeCanvas(bimg.width, bimg.height);
      cv.getContext('2d').drawImage(bimg, 0, 0);
      var isPose = footY != null;
      var density = isPose ? 8 : Math.max(1, Math.round(bimg.width / 72));
      cv.artScale = density; cv.isOverride = true;
      cv.cw = bimg.width / (density * (isPose ? 1 : 3)); cv.ch = bimg.height / density;
      if (isPose) cv.battleFoot = footY / density;
      SP.battles[id] = cv; delete SP.cache[id + '|battle'];
    };
    bimg.onerror = function () {};
    bimg.src = 'assets/sprites/' + id.replace(':', '-') + '-battle.png';
  };
})();
