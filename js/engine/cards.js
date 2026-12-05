// Title screen, chapter cards (the novel's paired-couplet chapter titles), join cards, game over.
'use strict';
(function () {
  var G = WM.gfx, I = WM.input, U = WM.util, S = WM.S, UI = WM.ui;
  var C = WM.cards = {};

  // ---------- Title ----------
  var T = WM.scenes.title = {};
  var titleArt, titleBoat, titleWordmark, titleLayers;
  var TITLE_CENTER = WM.W / 2, TITLE_ACTION_Y = 438;

  function titleLayout() {
    var compact = G.canvas.clientWidth < 560;
    var width = compact ? 356 : 296, height = compact ? 62 : 51;
    return { x: TITLE_CENTER - width / 2, width: width, height: height, stride: height + 10, text: compact ? 33 : 30 };
  }

  function titleClick(event) {
    if (WM.scene !== T || WM.script.running || UI.busy()) return;
    if (T.mode !== 'press' && T.mode !== 'menu') return;
    var rect = G.canvas.getBoundingClientRect(), layout = titleLayout();
    var x = (event.clientX - rect.left) * WM.W / rect.width - layout.x;
    var y = (event.clientY - rect.top) * WM.H / rect.height - TITLE_ACTION_Y;
    var index = Math.floor(y / layout.stride);
    var count = T.mode === 'press' ? 1 : T.list.items.length;
    if (x < 0 || x > layout.width || index < 0 || index >= count || y % layout.stride >= layout.height) return;
    if (T.mode === 'menu') T.list.idx = index;
    I.press('ok', event.pointerType === 'touch' ? 'touch' : 'mouse');
    I.release('ok');
  }

  function titleLayer(x, y, width, height) {
    var mask = U.makeCanvas(width, height), ctx = mask.getContext('2d');
    var horizontal = ctx.createLinearGradient(0, 0, width, 0);
    horizontal.addColorStop(0, 'transparent');
    horizontal.addColorStop(0.14, '#fff');
    horizontal.addColorStop(0.86, '#fff');
    horizontal.addColorStop(1, 'transparent');
    ctx.fillStyle = horizontal;
    ctx.fillRect(0, 0, width, height);
    var vertical = ctx.createLinearGradient(0, 0, 0, height);
    vertical.addColorStop(0, 'transparent');
    vertical.addColorStop(0.24, '#fff');
    vertical.addColorStop(0.79, '#fff');
    vertical.addColorStop(1, 'transparent');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = vertical;
    ctx.fillRect(0, 0, width, height);
    var image = U.makeCanvas(width, height);
    return { x: x, y: y, image: image, ctx: image.getContext('2d'), mask: mask };
  }

  function titleGlow(rgb) {
    var image = U.makeCanvas(64, 64), c = image.getContext('2d');
    var glow = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgb(' + rgb + ')');
    glow.addColorStop(0.48, 'rgba(' + rgb + ',0.3)');
    glow.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, 64, 64);
    return image;
  }

  function titleMist(seed, height) {
    var image = U.makeCanvas(WM.W, height), c = image.getContext('2d');
    var rand = U.rng(seed), glow = titleGlow('166,198,214');
    c.imageSmoothingEnabled = true;
    // Let wisps cross the texture edges so the layer can drift continuously.
    for (var i = 0; i < 27; i++) {
      var x = (i + rand()) * WM.W / 27;
      var y = height * (0.5 + Math.sin(i * Math.PI * 4 / 27) * 0.12 + (rand() - 0.5) * 0.22);
      var width = 85 + rand() * 245, depth = height * (0.13 + rand() * 0.48);
      c.globalAlpha = 0.09 + rand() * 0.30;
      c.drawImage(glow, x - width / 2, y - depth / 2, width, depth);
      if (x < width / 2) c.drawImage(glow, x + WM.W - width / 2, y - depth / 2, width, depth);
      if (x + width / 2 > WM.W) c.drawImage(glow, x - WM.W - width / 2, y - depth / 2, width, depth);
    }
    return image;
  }

  function drawTitleMist(c, image, t, y, speed, offset, opacity) {
    var x = ((offset + t * speed) % WM.W + WM.W) % WM.W - WM.W;
    var top = y - image.height / 2 + Math.sin(t * 0.24 + offset) * 3;
    c.globalAlpha = opacity;
    c.drawImage(image, x, top);
    c.drawImage(image, x + WM.W, top);
  }

  function titleFlame(t, phase) {
    return 0.68 + Math.sin(t * 2.1 + phase) * 0.19 + Math.sin(t * 3.7 + phase * 1.3) * 0.09;
  }

  function drawTitleLamp(c, x, y, radius, strength, flame) {
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = strength * flame;
    c.drawImage(titleLayers.lamp, x - radius, y - radius, radius * 2, radius * 2);
    c.globalAlpha = strength * flame * 0.85;
    c.drawImage(titleLayers.flame, x - radius * 0.23, y - radius * 0.34, radius * 0.46, radius * 0.68);
    c.restore();
  }

  // The water masks leave the painted shore and foreground reeds stationary.
  function titleRipples(c, layer, t) {
    var image = layer.image, ctx = layer.ctx, width = image.width, height = image.height;
    var sx = titleArt.naturalWidth / WM.W, sy = titleArt.naturalHeight / WM.H;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    for (var y = 0; y < height; y += 6) {
      var h = Math.min(6, height - y);
      var ripple = Math.sin(t * 1.2 + y * 0.19) * 1.15 + Math.sin(t * 0.62 - y * 0.095) * 0.85;
      ctx.drawImage(titleArt, (layer.x + ripple) * sx, (layer.y + y) * sy, width * sx, h * sy, 0, y, width, h);
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(layer.mask, 0, 0);
    c.drawImage(image, layer.x, layer.y);
  }

  function drawTitleCloud(c, layer, t, phase) {
    var image = layer.image, ctx = layer.ctx;
    var sx = titleArt.naturalWidth / WM.W, sy = titleArt.naturalHeight / WM.H;
    var x = layer.x + Math.sin(t * 0.15 + phase) * 28;
    var y = layer.y + Math.sin(t * 0.10 + phase) * 3;
    ctx.clearRect(0, 0, image.width, image.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(titleArt, x * sx, y * sy, image.width * sx, image.height * sy, 0, 0, image.width, image.height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(layer.mask, 0, 0);
    c.drawImage(image, layer.x, layer.y);
  }

  function drawTitleBoat(c, t) {
    if (!titleBoat.naturalWidth) return;
    var width = 236, height = width * titleBoat.naturalHeight / titleBoat.naturalWidth;
    var x = 789 + Math.sin(t * 0.18) * 40, waterline = 571 + Math.sin(t * 1.12) * 2.4;
    var tilt = Math.sin(t * 0.84) * 0.013, lanternX = -width * 0.33, lanternY = -height * 0.63;
    var lampX = x + lanternX * Math.cos(tilt) - lanternY * Math.sin(tilt);
    var flame = titleFlame(t, 0.7);

    // The broken reflection follows the lantern, with extra spread toward the viewer.
    c.globalAlpha = flame * 0.20;
    c.drawImage(titleLayers.lamp, lampX - 21, waterline + 1, 42, 91);
    c.fillStyle = '#f6bb72';
    for (var i = 0; i < 16; i++) {
      var wave = Math.sin(t * 1.8 + i * 1.7);
      var spread = (6 + i * 1.45) * (0.75 + wave * 0.25);
      var rippleX = lampX + Math.sin(t * 0.84 + i * 0.82) * (3 + i * 0.7);
      c.globalAlpha = flame * (0.56 + wave * 0.17) * (1 - i * 0.051);
      c.fillRect(rippleX - spread / 2, waterline + 4 + i * 4.4, spread, 0.9 + i * 0.035);
    }

    c.save();
    c.globalAlpha = 1;
    c.translate(x, waterline);
    c.rotate(tilt);
    c.drawImage(titleBoat, -width / 2, -height, width, height);
    drawTitleLamp(c, lanternX, lanternY, 25, 0.54, flame);
    c.restore();
  }

  var TITLE_LAMPS = [
    [834, 271, 24, 0.48], [881, 267, 24, 0.48], // Gate lanterns
    [806, 336, 17, 0.42], [761, 366, 18, 0.44], // Steps
    [845, 216, 12, 0.27], [877, 211, 12, 0.25], [900, 208, 12, 0.24], [755, 275, 13, 0.22] // Windows
  ];
  var TITLE_STARS = [[458, 33, true], [849, 23, true]];
  for (var i = 0; i < 62; i++) {
    var starX = 31 + U.hash2(i, 4, 13) * 898;
    // Leave room for the moon, the ridgeline, and the title itself.
    var skyDepth = starX < 260 ? 176 : starX < 690 ? 62 : 29;
    TITLE_STARS.push([starX, 28 + U.hash2(i, 9, 41) * skyDepth, i % 7 === 0]);
  }

  function drawTitleLayers(c, t) {
    if (!titleLayers) {
      titleLayers = {
        lake: titleLayer(134, 510, 530, 120),
        reflection: titleLayer(673, 576, 166, 72),
        clouds: [titleLayer(35, 46, 370, 111), titleLayer(418, 43, 180, 53)],
        shoreMist: titleMist('shore', 138),
        lakeMist: titleMist('lake', 104),
        lamp: titleGlow('255,153,62'),
        flame: titleGlow('255,216,150')
      };
    }
    titleLayers.clouds.forEach(function (cloud, i) { drawTitleCloud(c, cloud, t, i * 2.1); });
    titleRipples(c, titleLayers.lake, t);
    titleRipples(c, titleLayers.reflection, t);

    c.save();
    c.imageSmoothingEnabled = true;
    TITLE_STARS.forEach(function (star, i) {
      var x = star[0], y = star[1], bright = star[2];
      var glimmer = Math.pow(0.5 + 0.5 * Math.sin(t * (0.65 + i % 5 * 0.17) + i * 2.8), 3);
      if (bright) {
        c.globalAlpha = glimmer * 0.45;
        c.drawImage(titleLayers.lamp, x - 6, y - 6, 12, 12);
        c.fillStyle = '#f3dfb6';
        var reach = 1.7 + glimmer * 2.6;
        c.fillRect(x - reach, y - 0.4, reach * 2, 0.8);
        c.fillRect(x - 0.4, y - reach, 0.8, reach * 2);
      }
      var size = bright ? 1.65 : 1.05;
      c.globalAlpha = 0.14 + glimmer * (bright ? 0.72 : 0.43);
      c.fillStyle = bright ? '#fff0cb' : '#c2dae8';
      c.fillRect(x - size / 2, y - size / 2, size, size);
    });
    c.globalAlpha = 1;
    TITLE_LAMPS.forEach(function (lamp, i) {
      drawTitleLamp(c, lamp[0], lamp[1], lamp[2], lamp[3], titleFlame(t, i * 2.1));
    });
    drawTitleMist(c, titleLayers.shoreMist, t, 481, 6, 100, 0.75);
    drawTitleMist(c, titleLayers.lakeMist, t, 508, 11, 425, 0.64);
    drawTitleBoat(c, t);
    // Foreground mist passes over the hull and the lantern reflection.
    drawTitleMist(c, titleLayers.shoreMist, t, 550, 17, 250, 0.53);
    drawTitleMist(c, titleLayers.lakeMist, t, 580, 23, 540, 0.55);
    c.restore();
  }

  function titleBackdrop(c) {
    c.fillStyle = '#102638';
    c.fillRect(0, 0, WM.W, WM.H);
    if (titleArt.naturalWidth) {
      c.imageSmoothingEnabled = true;
      c.drawImage(titleArt, 0, 0, WM.W, WM.H);
      c.imageSmoothingEnabled = false;
      drawTitleLayers(c, T.reducedMotion ? 0 : WM.time);
    }
    var shade = c.createRadialGradient(TITLE_CENTER, 238, 54, TITLE_CENTER, 242, 470);
    shade.addColorStop(0, 'rgba(3,11,18,0.67)');
    shade.addColorStop(0.54, 'rgba(3,11,18,0.47)');
    shade.addColorStop(1, 'rgba(3,11,18,0)');
    c.fillStyle = shade;
    c.fillRect(0, 0, WM.W, WM.H);
    c.strokeStyle = 'rgba(220,194,145,0.33)';
    c.lineWidth = 1;
    c.strokeRect(20.5, 20.5, WM.W - 41, WM.H - 41);
  }

  function titleSeal(c) {
    c.save();
    c.translate(TITLE_CENTER + 211, 182);
    c.rotate(-0.05);
    c.fillStyle = '#932e22';
    c.fillRect(-22, -22, 44, 44);
    c.strokeStyle = '#e0b58d';
    c.lineWidth = 1;
    c.strokeRect(-18.5, -18.5, 37, 37);
    G.font(15, '700', G.FONT_ZH);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fae4bc';
    c.fillText('替', 8, -8); c.fillText('天', 8, 8);
    c.fillText('行', -8, -8); c.fillText('道', -8, 8);
    c.restore();
  }

  function titleAction(c, layout, row, label, selected) {
    var x = layout.x, y = TITLE_ACTION_Y + row * layout.stride, mid = y + layout.height / 2;
    var lacquer = c.createLinearGradient(0, y, 0, y + layout.height);
    lacquer.addColorStop(0, selected ? '#9b4030' : 'rgba(18,39,48,0.94)');
    lacquer.addColorStop(1, selected ? '#572019' : 'rgba(6,20,29,0.94)');
    c.save();
    c.shadowColor = 'rgba(3,9,16,0.75)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 3;
    c.fillStyle = lacquer;
    G.roundRect(c, x, y, layout.width, layout.height, 8);
    c.fill();
    c.restore();
    c.strokeStyle = selected ? '#e5bd7b' : 'rgba(228,197,145,0.5)';
    c.lineWidth = selected ? 1.5 : 1;
    G.roundRect(c, x + 0.5, y + 0.5, layout.width - 1, layout.height - 1, 8);
    c.stroke();
    c.strokeStyle = selected ? 'rgba(238,188,120,0.51)' : 'rgba(221,189,135,0.16)';
    c.lineWidth = 1;
    G.roundRect(c, x + 5, y + 5, layout.width - 10, layout.height - 10, 5);
    c.stroke();
    G.text(label, TITLE_CENTER, mid, {
      size: layout.text, weight: '700', font: G.FONT_TITLE, align: 'center', baseline: 'middle', color: '#fff1d3'
    });
    if (selected) {
      c.fillStyle = '#e8c68d';
      [x + 29, x + layout.width - 29].forEach(function (edge) {
        c.beginPath(); c.moveTo(edge, mid - 4); c.lineTo(edge + 4, mid);
        c.lineTo(edge, mid + 4); c.lineTo(edge - 4, mid); c.closePath(); c.fill();
      });
    }
  }
  function startTitleAudio(event) {
    if (WM.scene === T && (!event || event.type === 'DOMContentLoaded' || event.isTrusted)) WM.audio.unlock();
  }

  T.enter = function () {
    if (!titleArt) {
      titleArt = new Image(); titleArt.src = 'assets/backgrounds-web/title-liangshan-clean.webp';
      titleBoat = new Image(); titleBoat.src = 'assets/backgrounds-web/title-liangshan-skiff.webp';
      titleWordmark = new Image(); titleWordmark.src = 'assets/backgrounds-web/title-liangshan-calligraphy.webp';
    }
    G.canvas.addEventListener('click', titleClick);
    T.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    T.t = 0; T.mode = 'press'; T.list = null;
    WM.audio.play('theme');
    // Restore the saved sound setting before attempting playback on the first load.
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startTitleAudio, { once: true });
    else startTitleAudio();
    window.addEventListener('click', startTitleAudio, true);
    window.addEventListener('keydown', startTitleAudio, true);
    WM.script.running = 0;
    UI.stack.length = 0;
    G.fade = 0;
  };
  T.exit = function () {
    G.canvas.removeEventListener('click', titleClick);
    window.removeEventListener('click', startTitleAudio, true);
    window.removeEventListener('keydown', startTitleAudio, true);
  };
  function startNewGame() {
    T.mode = 'busy';
    WM.audio.stop();
    WM.fadeOut(1).then(function () { WM.newGame(); });
  }
  T.update = function (dt) {
    T.t += dt;
    if (WM.script.running) return;   // a chapter is being started (debug picker): the title takes no input
    if (T.mode === 'press') {
      if (I.pressed('ok')) {
        I.clear(); WM.audio.sfx('ok');
        if (!S.anySave()) { startNewGame(); return; }
        T.mode = 'menu';
        var items = [{ label: 'New Game', v: 'new', help: 'Begin with Marshal Hong at Mount Longhu.' }];
        var p = S.peek(latestSlot());
        items.unshift({ label: 'Continue', v: 'cont', help: p ? 'Chapter ' + p.chapter + (p.chapterTitle ? ' · ' + p.chapterTitle : '') + (p.stars ? ' · ' + p.stars + (p.stars === 1 ? ' Star' : ' Stars') : '') + ' · ' + U.fmtTime(p.time) : '' });
        items.push({ label: 'Load', v: 'load', help: 'Choose a saved game.' });
        T.list = new UI.List(items, { cancel: false });
      }
    } else if (T.mode === 'menu') {
      var r = T.list.handle(); if (!r) return;
      var v = r.ok.v;
      if (v === 'new') startNewGame();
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
  T.draw = function () {
    var c = G.ctx, layout = titleLayout();
    c.save();
    titleBackdrop(c);
    c.save();
    c.shadowColor = 'rgba(3,9,17,0.82)';
    c.shadowBlur = 13;
    c.shadowOffsetY = 4;
    if (titleWordmark.naturalWidth) {
      var width = 367, height = width * titleWordmark.naturalHeight / titleWordmark.naturalWidth;
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(titleWordmark, TITLE_CENTER - width / 2, 155 - height / 2, width, height);
    } else {
      G.font(111, '700', G.FONT_ZH);
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillStyle = '#f2dbac';
      c.fillText('水滸傳', TITLE_CENTER, 96);
    }
    c.restore();
    titleSeal(c);
    lozengeRule(c, TITLE_CENTER, 246, 160, 'rgba(221,184,122,0.91)');
    G.text('Outlaws of the Marsh', TITLE_CENTER, 270, {
      size: 69, weight: '700', font: G.FONT_TITLE, align: 'center', color: '#fff4dd'
    });
    G.text('The One Hundred and Eight Stars of Destiny', TITLE_CENTER, 357, {
      size: 25, weight: '500', italic: true, font: G.FONT_TITLE, align: 'center', color: '#eed6aa'
    });
    if (T.mode === 'press') {
      titleAction(c, layout, 0, 'Begin', true);
      var prompt = I.lastDevice === 'touch' || I.lastDevice === 'pad' ? 'A to confirm' : 'Z or Enter to begin';
      G.text(prompt, TITLE_CENTER, TITLE_ACTION_Y + layout.height + 16, { size: 19, align: 'center', color: '#ede0c9' });
    } else if (T.list) {
      T.list.items.forEach(function (item, row) {
        titleAction(c, layout, row, item.label, row === T.list.idx);
      });
      var current = T.list.items[T.list.idx];
      if (current && current.help) {
        var helpY = TITLE_ACTION_Y + layout.stride * T.list.items.length + 8;
        G.wrap(current.help, 390, 17).forEach(function (line, row) {
          G.text(line, TITLE_CENTER, helpY + row * 19, { size: 17, align: 'center', color: '#e9d9bc' });
        });
      }
    }
    if (!T.reducedMotion && T.t < 0.6 && T.mode === 'press') {
      c.globalAlpha = 1 - T.t / 0.6;
      c.fillStyle = '#07121b';
      c.fillRect(0, 0, WM.W, WM.H);
    }
    c.restore();
  };

  // ---------- chapter card ----------
  var chapterInk = new Image(), chapterSeal = new Image();
  chapterInk.src = 'assets/backgrounds-web/chapter-woodcut.jpg';
  chapterSeal.src = 'assets/backgrounds-web/chapter-zhongyi-seal.png';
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

  // A hanging-paper chapter leaf, framed like a restrained Song woodblock page.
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
  function verticalCouplet(text, x, top) {
    var chars = Array.from(text), step = 31;
    for (var i = 0; i < chars.length; i++) G.text(chars[i], x, top + i * step, {
      size: 27, weight: '700', font: G.FONT_ZH, align: 'center', color: '#29251e', shadow: false
    });
  }
  function drawChapterCard(n, ch, t) {
    var c = G.ctx, W = WM.W, H = WM.H, cx = W / 2;
    var bg = c.createRadialGradient(cx, H / 2, 60, cx, H / 2, W * 0.75);
    bg.addColorStop(0, '#202526'); bg.addColorStop(1, '#080b0d');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var a = U.clamp(t / 0.9, 0, 1), rise = (1 - a) * (1 - a) * 18;
    c.save(); c.globalAlpha = a; c.translate(0, rise);
    var pw = 700, ph = 510, px = cx - pw / 2, py = (H - ph) / 2;
    // The paper hangs between two dark lacquered rollers.
    c.save(); c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 28; c.shadowOffsetY = 14;
    c.fillStyle = '#d9c7a3'; c.fillRect(px, py, pw, ph); c.restore();
    var gr = c.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#f2e9d4'); gr.addColorStop(0.55, '#e9dec4'); gr.addColorStop(1, '#d8c8a8');
    c.fillStyle = gr; c.fillRect(px, py, pw, ph);
    if (chapterInk.complete && chapterInk.naturalWidth) {
      var sw = chapterInk.naturalHeight * pw / ph;
      c.save(); c.globalAlpha = 0.20; c.globalCompositeOperation = 'multiply';
      c.drawImage(chapterInk, (chapterInk.naturalWidth - sw) / 2, 0, sw, chapterInk.naturalHeight, px, py, pw, ph);
      c.restore();
    }
    c.fillStyle = c.createPattern(paperGrain(), 'repeat'); c.fillRect(px, py, pw, ph);
    var vg = c.createRadialGradient(cx, py + ph / 2, ph * 0.3, cx, py + ph / 2, pw * 0.75);
    vg.addColorStop(0, 'rgba(89,63,39,0)'); vg.addColorStop(1, 'rgba(89,63,39,0.24)');
    c.fillStyle = vg; c.fillRect(px, py, pw, ph);
    c.fillStyle = '#3c2119'; c.fillRect(px - 12, py - 10, pw + 24, 13); c.fillRect(px - 12, py + ph - 3, pw + 24, 15);
    c.fillStyle = '#9b734a'; c.fillRect(px - 12, py - 10, pw + 24, 2); c.fillRect(px - 12, py + ph + 10, pw + 24, 2);
    c.fillStyle = '#a78355'; [-12, pw + 4].forEach(function (side) {
      c.fillRect(px + side, py - 14, 8, 21); c.fillRect(px + side, py + ph - 7, 8, 23);
    });
    // Ink frame and two narrow vertical couplet panels.
    var ink = '#574132';
    c.strokeStyle = ink; c.lineWidth = 1.5; c.strokeRect(px + 25, py + 28, pw - 50, ph - 56);
    c.strokeStyle = 'rgba(87,65,50,0.42)'; c.lineWidth = 1;
    c.strokeRect(px + 31, py + 34, pw - 62, ph - 68);
    c.beginPath(); c.moveTo(px + 127, py + 105); c.lineTo(px + 127, py + ph - 91);
    c.moveTo(px + pw - 127, py + 105); c.lineTo(px + pw - 127, py + ph - 91); c.stroke();
    var label = ch.label || (n === 0 ? 'Prologue' : 'Chapter ' + roman(n));
    if (ch.zh) {
      var halves = ch.zh.split(/\s+/);
      verticalCouplet(halves[0], px + pw - 79, py + 130);
      if (halves[1]) verticalCouplet(halves[1], px + 79, py + 130);
    } else {
      verticalCouplet('水滸傳', px + pw - 79, py + 130);
      verticalCouplet('忠義', px + 79, py + 130);
    }
    var titleSize = ch.short.length > 20 ? 32 : 39;
    G.font(titleSize, '700', G.FONT_TITLE);
    var shortLines = wrapWith(ch.short, pw - 300), storyLines = (ch.title || []).map(function (ln) {
      var txt = ln.replace(/[;,.]\s*$/, '');
      G.font(25, '500', G.FONT_TITLE);
      return wrapWith(txt, pw - 302);
    });
    var lineCount = storyLines.reduce(function (sum, lines) { return sum + lines.length; }, 0);
    var blockHeight = 34 + 20 + shortLines.length * 38 + 10 + 24 + lineCount * 29 + Math.max(0, storyLines.length - 1) * 18;
    var blockTop = py + 75 + (346 - blockHeight) / 2;
    c.fillStyle = '#8f3025'; c.fillRect(cx - 82, blockTop, 164, 34);
    spaced(label.toUpperCase(), cx, blockTop + 7, { size: 16, weight: '700', font: G.FONT_TITLE, color: '#f6e9cd', shadow: false }, 3.5);
    var shortY = blockTop + 54;
    shortLines.forEach(function (line, i) {
      G.text(line, cx, shortY + i * 38, { size: titleSize, weight: '700', font: G.FONT_TITLE, align: 'center', color: '#30251b', shadow: false });
    });
    var ruleY = shortY + shortLines.length * 38 + 10;
    lozengeRule(c, cx, ruleY, 117, '#9a3a2d');
    var y = ruleY + 24;
    storyLines.forEach(function (lines, i) {
      if (i) { c.fillStyle = '#a34332'; c.fillRect(cx - 2, y + 3, 4, 4); y += 18; }
      lines.forEach(function (line) {
        G.text(line, cx, y, { size: 25, weight: '500', font: G.FONT_TITLE, align: 'center', color: '#3b3025', shadow: false });
        y += 29;
      });
    });
    c.strokeStyle = 'rgba(87,65,50,0.5)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx - 115, py + ph - 73); c.lineTo(cx + 115, py + ph - 73); c.stroke();
    if (ch.chapters) spaced('AFTER THE NOVEL · CHAPTERS ' + ch.chapters.replace(/[–-]/, ' – '), cx, py + ph - 56, { size: 12, weight: '700', font: G.FONT_TITLE, color: '#715741', shadow: false }, 1.5);
    if (chapterSeal.complete && chapterSeal.naturalWidth) {
      c.save(); c.translate(px + pw - 105, py + ph - 118); c.rotate(-0.055);
      c.drawImage(chapterSeal, 0, 0, 64, 64);
      c.restore();
    }
    c.restore();
    if (t > 1.2) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3); G.text('▼', cx, py + ph + 30 - rise, { size: 14, align: 'center', color: '#c8a870', shadow: false }); c.globalAlpha = 1; }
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
