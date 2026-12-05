// Field scene: tile maps, free 8-direction movement (as in Suikoden II), NPCs, events, exits, encounters.
'use strict';
(function () {
  var G = WM.gfx, I = WM.input, U = WM.util, S = WM.S, T = WM.tiles, SP = WM.sprites;
  var TS = 16;

  var F = WM.field = {};
  WM.scenes.field = F;
  F.countsTime = true;

  // ---------- map loading ----------
  function buildMap(id) {
    var def = WM.data.maps[id];
    if (!def) throw new Error('No map ' + id);
    var rows;
    if (typeof def.rows === 'function') {
      var rk = def.cacheKey ? def.cacheKey() : 'static';
      if (!def._rows || def._rowsKey !== rk) { def._rows = def.rows(); def._rowsKey = rk; }
      rows = def._rows;
    } else rows = def.rows;
    rows = shutDeadDoors(def, rows);
    var w = 0; rows.forEach(function (r) { w = Math.max(w, r.length); });
    var m = {
      id: id, def: def, rows: rows, w: w, h: rows.length, theme: def.theme || 'spring', interior: !!def.interior,
      get: function (x, y) {
        if (y < 0 || y >= this.h || x < 0 || x >= this.w) return this.def.edge || null;
        var ch = this.rows[y][x];
        return ch === undefined || ch === ' ' ? (this.def.fill || '.') : ch;
      }
    };
    var key = (def.cacheKey ? def.cacheKey() : 'static') + '|' + m.theme + '|' + T.artVersion;   // (rebaked when new tile art arrives)
    if (!def._baked || def._bakedKey !== key) { def._baked = T.bake(m); def._bakedKey = key; }
    m.baked = def._baked;
    if (m.interior) m.rooms = rooms(m);
    scanTalls(m);
    return m;
  }
  // A door drawn on a house with nothing behind it (no exit through it) is drawn shut, so no one walks onto the wall.
  function shutDeadDoors(def, rows) {
    if (def.interior || def.world) return rows;
    if (def._shutFor === rows) return def._shutRows;
    var ex = def.exits || [], out = rows.map(function (r, y) {
      if (r.indexOf('D') < 0) return r;
      return r.replace(/D/g, function (ch, x) { return ex.some(function (e) { return x >= e.x && x < e.x + (e.w || 1) && y >= e.y && y < e.y + (e.h || 1); }) ? 'D' : 'd'; });
    });
    def._shutFor = rows; def._shutRows = out;
    return out;
  }
  function scanTalls(m) {
    m.talls = [];
    for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
      var ch = m.get(x, y);
      if (T.hasTall(ch, m, x, y)) m.talls.push({ x: x, y: y, d: T.DEF[ch] || {}, sortY: T.buildingArtSortAt(m, x, y) });
    }
  }
  // tile art finished loading while a map is open: bake it again with the art, and pick up any new tall objects
  T.onArtReady = function () {
    var m = F.map; if (!m) return;
    m.def._baked = m.baked = T.bake(m); m.def._bakedKey = null;
    scanTalls(m);
  };
  F.buildMap = buildMap;
  // the map's tiles changed with the story mid-scene (a map whose rows depend on a flag): build it again in place,
  // everyone standing where they are
  F.refreshMap = function () {
    if (!F.map) return;
    var m = buildMap(F.map.id);
    ['rows', 'w', 'h', 'baked', 'rooms', 'talls'].forEach(function (k) { F.map[k] = m[k]; });
    F.map.signs = null;
  };
  // An interior map holds several rooms side by side, each walled off by void ('x'). Number them, so that only the
  // room the player stands in is drawn: the house next door is not visible through the wall.
  function rooms(m) {
    var id = new Int16Array(m.w * m.h).fill(-1), n = 0;
    for (var sy = 0; sy < m.h; sy++) for (var sx = 0; sx < m.w; sx++) {
      if (id[sy * m.w + sx] >= 0 || m.get(sx, sy) === 'x') continue;
      var q = [sx, sy]; id[sy * m.w + sx] = n;
      while (q.length) {
        var y0 = q.pop(), x0 = q.pop();
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var x1 = x0 + d[0], y1 = y0 + d[1];
          if (x1 < 0 || y1 < 0 || x1 >= m.w || y1 >= m.h || id[y1 * m.w + x1] >= 0 || m.get(x1, y1) === 'x') return;
          id[y1 * m.w + x1] = n; q.push(x1, y1);
        });
      }
      n++;
    }
    return n > 1 ? id : null;
  }
  function roomAt(m, x, y) { return m.rooms && x >= 0 && y >= 0 && x < m.w && y < m.h ? m.rooms[y * m.w + x] : -1; }

  // ---------- actors ----------
  function Actor(o) {
    this.x = o.x; this.y = o.y; this.dir = o.dir || 'down';
    this.sheetId = o.sheetId; this.look = o.look;
    this.anim = 0; this.animT = 0; this.moving = false;
    this.path = []; this.speed = o.speed || 60;
    this.visible = o.visible !== false;
    this.ev = o.ev || null; this.solid = o.solid !== false;
    this.emote = null; this.emoteT = 0;
    this.wander = o.wander; this.wanderT = Math.random() * 3; this.home = { x: o.x, y: o.y };
    this.offY = 0; this.jump = 0;
    this.name = o.name;
    this.static = o.static; // e.g. lying down
  }
  Actor.prototype.sheet = function () { return SP.get(this.sheetId, this.look); };
  Actor.prototype.tile = function () { return { x: Math.floor(this.x / TS), y: Math.floor((this.y - 1) / TS) }; };

  function lookFor(ev) {
    if (ev.char) { var d = WM.data.chars[ev.char]; return { id: ev.char, look: d ? d.look : {} , name: d ? d.name : ev.char }; }
    if (ev.npc) { var n = WM.data.npcs[ev.npc]; if (!n) throw new Error('No npc ' + ev.npc); return { id: 'npc:' + ev.npc, look: n.look, name: n.name }; }
    if (ev.look) return { id: 'ev:' + ev.map + ':' + ev.id, look: ev.look, name: ev.name };
    return null;
  }

  F.evDone = function (ev) { return S.has('ev:' + ev.map + ':' + ev.id); };
  F.evActive = function (ev) {
    if (ev.once && F.evDone(ev)) return false;
    if (ev.cond && !ev.cond(S, WM.state)) return false;
    return true;
  };

  // A governor's chair spans two tiles; its occupant sits between their centres.
  F.seatCenterX = function (map, ev) {
    if (map.get(ev.x, ev.y) !== '0') return ev.x * TS + TS / 2;
    var left = ev.x;
    while (left > 0 && map.get(left - 1, ev.y) === '0') left--;
    return left * TS + TS;
  };

  F.spawnActors = function () {
    F.actors = [];
    var evs = WM.data.events[F.map.id] || [];
    evs.forEach(function (ev) {
      if (!F.evActive(ev)) return;
      var lk = lookFor(ev);
      if (!lk) return;
      var a = new Actor({ x: F.seatCenterX(F.map, ev), y: ev.y * TS + 15, dir: ev.dir || 'down', sheetId: lk.id, look: lk.look, ev: ev, wander: ev.wander, name: lk.name, speed: ev.speed });
      if (ev.hidden) a.visible = false;
      if (ev.lying) a.static = 'down';   // the wounded or the dead, on the ground
      F.actors.push(a);
    });
  };

  // ---------- staging ----------
  // Characters an event places before its first line of dialogue are already in the room when the scene opens, so
  // they are set on the map as soon as the event becomes possible (on arrival, or when the story moves on) instead
  // of appearing when it fires. The event's own spawn() then finds them standing there.
  var SPAWN_RE = /s\.spawn\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*'(\w+)')?\s*\)/g;
  function leadSpawns(ev) {
    if (ev._lead) return ev._lead;
    var src = '', out = [];
    try { src = ev.run.toString(); } catch (e) {}
    var body = src.slice(src.indexOf('{') + 1), cut = body.search(/\bawait\b|s\.warp\(|s\.night\(|s\.tint\(/);
    var lead = cut >= 0 ? body.slice(0, cut) : body, m;
    SPAWN_RE.lastIndex = 0;
    while ((m = SPAWN_RE.exec(lead))) { if (lead.indexOf("'ghost:" + m[2] + "'") >= 0) continue; out.push({ key: m[1], who: m[2], x: +m[3], y: +m[4], dir: m[5] || 'down' }); }
    return (ev._lead = out);
  }
  // could this event fire on this map now, wherever the player stands?
  function couldFire(ev) {
    if (ev.once && F.evDone(ev)) return false;
    if (!ev.cond) return true;
    var st = WM.state, sx = st.x, sy = st.y, ok = false;
    try { ok = !!ev.cond(S, st); } catch (e) {}
    if (!ok && /\.x\b|\.y\b/.test(ev.cond.toString())) {
      for (var y = 0; y < F.map.h && !ok; y++) for (var x = 0; x < F.map.w && !ok; x++) {
        if (tileSolid(x, y)) continue;
        st.x = x; st.y = y; try { ok = !!ev.cond(S, st); } catch (e) {}
      }
      st.x = sx; st.y = sy;
    }
    return ok;
  }
  F.playing = [];   // events whose scripts are running now
  F.stage = function () {
    if (!F.map || F.map.def.world) return;
    var want = {};
    (WM.data.events[F.map.id] || []).forEach(function (ev) {
      if (!ev.run || ev.resident || !(ev.trigger === 'auto' || ev.trigger === 'touch' || ev.trigger === 'check')) return;
      if (F.playing.indexOf(ev) >= 0) return;   // a scene already under way (it may warp back into this room) does not set its stage again
      var lead = leadSpawns(ev); if (!lead.length || !couldFire(ev)) return;
      lead.forEach(function (sp) {
        if (want[sp.key] || (!WM.data.chars[sp.who] && !WM.data.npcs[sp.who])) return;
        want[sp.key] = { key: sp.key, who: sp.who, x: sp.x, y: sp.y, dir: sp.dir, scene: ev };
      });
    });
    // drop staged characters whose scene can no longer happen; add the new ones
    F.actors = F.actors.filter(function (a) { return !(a.ev && a.ev.staged && !want[a.ev.id]); });
    Object.keys(want).forEach(function (k) {
      if (F.findActor(k)) return;
      var sp = want[k], a = F.addActor(k, sp.who, sp.x, sp.y, sp.dir);
      // solid like anyone else, unless they stand on the very ground that sets their scene off (or in a doorway):
      // there they must never stop the player walking up to it
      var sc = sp.scene, onTrigger = sc.trigger === 'touch' && sp.x >= sc.x && sp.x < sc.x + (sc.w || 1) && sp.y >= sc.y && sp.y < sc.y + (sc.h || 1);
      var t0 = F.map.get(sp.x, sp.y);
      a.ev.staged = true; a.sheetWho = sp.who; a.solid = !(onTrigger || t0 === 'D' || t0 === 'G' || sc.trigger === 'auto' && !sc.cond);
      a.ev.idle = sp.scene.idle && sp.scene.idle[k];               // what they say if spoken to before it begins
    });
  };

  F.findActor = function (key) {
    for (var i = 0; i < F.actors.length; i++) {
      var a = F.actors[i];
      if (a.ev && (a.ev.id === key || a.ev.char === key || a.ev.npc === key)) return a;
    }
    if (key === 'player' || key === WM.state.leader) return F.player;
    for (var j = 0; j < F.actors.length; j++) if ((F.actors[j].following || F.actors[j].autoShown) && F.actors[j].sheetWho === key) return F.actors[j];   // (a companion walking behind the leader, or stepped out beside him to speak, by name)
    return null;
  };

  // Temporary actor for cutscenes.
  // Companions the story has walking with the leader (WM.state.followers, e.g. witnesses on the way to court): they
  // come with him from map to map, and fall in behind him in his footsteps
  F.refreshFollowers = function () {
    if (!F.actors || !F.map || !F.player) return;   // (no field yet: the headless walker, or a chapter jump)
    F.actors = F.actors.filter(function (a) { return !(a.ev && /^fol_/.test(a.ev.id)); });
    if (F.map.def.world) return;   // (not on the world map, where the party is one small figure)
    var list = WM.state.followers || [], spots = F.followerSpots(list.length);
    list.forEach(function (who, i) {
      var at = spots[i];
      var a = F.addActor('fol_' + i, who, at[0], at[1], F.player.dir);
      a.sheetWho = who; a.following = true; a.followIdx = i; a.solid = false;
    });
  };
  // where n followers stand: free floor tiles beside or behind the leader (on top of him only if there is none)
  F.followerSpots = function (n) {
    var t = F.player.tile(), taken = {}, out = [];
    var back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[F.player.dir] || [0, 1];
    var spots = [[-1, 0], [1, 0], back, [-1, back[1] || back[0]], [1, back[1] || back[0]], [-2, 0], [2, 0], [0, 0]];
    var spotFor = function () {
      for (var k = 0; k < spots.length; k++) {
        var x = t.x + spots[k][0], y = t.y + spots[k][1];
        if (taken[x + ',' + y] || (spots[k][0] || spots[k][1]) && F.tileSolid(x, y)) continue;
        taken[x + ',' + y] = 1; return [x, y];
      }
      return [t.x, t.y];
    };
    for (var i = 0; i < n; i++) out.push(spotFor());
    return out;
  };
  F.addActor = function (key, charOrLook, tx, ty, dir) {
    var lk;
    if (typeof charOrLook === 'string') {
      if (WM.data.chars[charOrLook]) lk = { id: charOrLook, look: WM.data.chars[charOrLook].look };
      else if (WM.data.npcs[charOrLook]) lk = { id: 'npc:' + charOrLook, look: WM.data.npcs[charOrLook].look };
      else throw new Error('addActor: unknown ' + charOrLook);
    } else lk = { id: 'tmp:' + key, look: charOrLook };
    var a = new Actor({ x: tx * TS + 8, y: ty * TS + 15, dir: dir || 'down', sheetId: lk.id, look: lk.look, ev: { id: key, map: F.map.id, temp: true } });
    F.actors.push(a);
    return a;
  };
  F.addBeast = function (key, art, tx, ty, dir, params) {
    var a = new Actor({ x: tx * TS + 8, y: ty * TS + 15, dir: dir || 'right', sheetId: null, look: {}, ev: { id: key, map: F.map.id, temp: true } });
    a.img = WM.sprites.beastArt(art, params) || WM.monsters.get(art, params);
    F.actors.push(a);
    return a;
  };
  F.removeActor = function (key) {
    F.actors = F.actors.filter(function (a) { return !(a.ev && (a.ev.id === key || a.ev.char === key || a.ev.npc === key)); });
  };

  // ---------- enter ----------
  F.enter = function (arg) {
    arg = arg || {};
    var st = WM.state;
    F.loadMap(arg.map || st.map, arg.x != null ? arg.x : st.x, arg.y != null ? arg.y : st.y, arg.dir || st.dir, arg.noAuto);
  };

  F.loadMap = function (id, tx, ty, dir, noAuto) {
    var st = WM.state;
    if(WM.centeredEntry){var arrival=WM.centeredEntry(id,tx,ty);tx=arrival.x;ty=arrival.y;}
    F.map = buildMap(id);
    F.map.propEntry = {x:tx,y:ty};
    // World feature placement protects this arrival point; rebuild its matching artwork.
    if(F.map.def.world)F.map.baked=T.bake(F.map);
    st.map = id;
    var world = F.map.def.world;
    // A save can arrive inside a redrawn world tile or the top of a taller notice board.
    if ((world || T.noticeBoardBaseY(F.map, tx, ty) !== ty) && tileSolid(tx, ty)) {
      var seen = {}, q = [[tx, ty]], hit = null;
      while (q.length && !hit) { var p = q.shift(); [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) { var nx = p[0] + d[0], ny = p[1] + d[1], k = nx + ',' + ny; if (hit || seen[k] || F.map.get(nx, ny) === null) return; seen[k] = 1; if (!tileSolid(nx, ny) && (!world || F.map.get(nx, ny) === ':')) hit = [nx, ny]; else q.push([nx, ny]); }); }
      if (hit) { tx = hit[0]; ty = hit[1]; }
    }
    var leader = st.leader || st.party[0];
    F.player = new Actor({ x: tx * TS + 8, y: ty * TS + 15, dir: dir || 'down', sheetId: leader, look: WM.data.chars[leader] ? WM.data.chars[leader].look : {} });
    F.player.isPlayer = true;
    st.x = tx; st.y = ty; st.dir = dir;
    F.spawnActors();
    F.stage();
    F.cam = { x: 0, y: 0 };
    F.updateCamera(true);
    F.encSteps = 0;
    F.nameBanner = { text: F.map.def.name, t: F.map.def.name ? 2.6 : 0 };
    F.snow = [];
    F.lastTile = F.player.tile();
    F.trail = [];
    F.refreshFollowers();
    F.exitLock = true; // don't immediately re-trigger the exit we arrived on
    var mus = typeof F.map.def.music === 'function' ? F.map.def.music(S) : F.map.def.music;
    if (mus && !F.musicLocked) WM.audio.play(mus);
    if (!noAuto) F.pendingAuto = true;
    if (WM.state.party.length) F.player.sheetId = WM.state.leader;
  };

  F.setLeader = function (id) {
    WM.state.leader = id;
    if (F.player) { F.player.sheetId = id; F.player.look = WM.data.chars[id].look; }
  };

  // ---------- collision ----------
  function tileSolid(tx, ty) {
    var ch = F.map.get(tx, ty);
    if (ch === null) return true;
    if (ch === 'G' && ((F.map.def.shutGates && F.map.def.shutGates.indexOf(ty) >= 0) || (WM.state.flags && WM.state.flags['shut:' + F.map.id]))) return true;   // a gate drawn shut is shut
    return T.solidAt(F.map, tx, ty);
  }
  F.tileSolid = function (tx, ty) { return tileSolid(tx, ty); };
  F.roomAt = function (tx, ty) { return F.map ? roomAt(F.map, tx, ty) : -1; };
  var HB_W = 5, HB_H = 4; // half-width, height of feet hitbox
  function blockedAt(a, x, y) {
    var x0 = Math.floor((x - HB_W) / TS), x1 = Math.floor((x + HB_W - 1) / TS);
    var y0 = Math.floor((y - HB_H) / TS), y1 = Math.floor((y - 1) / TS);
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) if (tileSolid(tx, ty)) return true;
    if (a.isPlayer || a.solidVsActors) {
      for (var i = 0; i < F.actors.length; i++) {
        var o = F.actors[i];
        if (o === a || !o.visible || !o.solid) continue;
        if (Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 8) {
          // already pressed against someone (they wandered into us): stepping away from them is always allowed
          var now = Math.abs(o.x - a.x) < 11 && Math.abs(o.y - a.y) < 8;
          if (now && Math.abs(o.x - x) + Math.abs(o.y - y) > Math.abs(o.x - a.x) + Math.abs(o.y - a.y)) continue;
          return true;
        }
      }
    }
    // a passer-by never walks into the player (only a scene may move someone up close)
    if (!a.isPlayer && F.player && a.solid && (!a.path.length || !WM.script.running)) {
      if (Math.abs(F.player.x - x) < 11 && Math.abs(F.player.y - y) < 8) return true;
    }
    return false;
  }

  function tryMove(a, dx, dy) {
    var moved = false;
    if (dx) {
      if (!blockedAt(a, a.x + dx, a.y)) { a.x += dx; moved = true; }
      else if (!dy) { // corner assist: nudge around tile corners
        for (var k = 1; k <= 6; k++) {
          if (!blockedAt(a, a.x + dx, a.y - k) && !blockedAt(a, a.x, a.y - 1)) { a.y -= 1; moved = true; break; }
          if (!blockedAt(a, a.x + dx, a.y + k) && !blockedAt(a, a.x, a.y + 1)) { a.y += 1; moved = true; break; }
        }
      }
    }
    if (dy) {
      if (!blockedAt(a, a.x, a.y + dy)) { a.y += dy; moved = true; }
      else if (!dx) {
        for (k = 1; k <= 6; k++) {
          if (!blockedAt(a, a.x - k, a.y + dy) && !blockedAt(a, a.x - 1, a.y)) { a.x -= 1; moved = true; break; }
          if (!blockedAt(a, a.x + k, a.y + dy) && !blockedAt(a, a.x + 1, a.y)) { a.x += 1; moved = true; break; }
        }
      }
    }
    return moved;
  }

  // ---------- update ----------
  // heroes the story has raised during a scene: told when it is over, for those in the party (s.level)
  F.growth = [];
  F.noteGrowth = function (id, from, lv, skills) {
    var g = F.growth.filter(function (x) { return x.id === id; })[0];
    if (g) { g.lv = lv; g.skills = g.skills.concat(skills); } else F.growth.push({ id: id, from: from, lv: lv, skills: skills });
  };
  function tellGrowth() {
    F.growth.forEach(function (g) {
      if (WM.state.party.indexOf(g.id) < 0) return;
      WM.ui.toast(S.def(g.id).name + '   LV ' + g.from + ' → ' + g.lv + (g.skills.length ? '   New skill: ' + g.skills.map(function (k) { return k.name; }).join(', ') : ''), '#ffe080');
      WM.ui.toasts[WM.ui.toasts.length - 1].t = 5;
    });
    F.growth = []; F.newcomers = {};
  }
  F.newcomers = {};

  function facingBed() {
    if (!F.map.interior) return null;
    var p = F.player, t = p.tile();
    var step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir];
    var bed = T.bedAt(F.map, t.x + step[0], t.y + step[1]);
    if (!bed || F.actors.some(function (a) {
      return a.visible && a.bed && a.bed.x === bed.x && a.bed.y === bed.y;
    })) return null;
    return bed;
  }

  F.update = function (dt) {
    var st = WM.state;
    var scripting = WM.script.running;
    if (F.growth.length && !scripting && !F.transitioning) tellGrowth();
    if (F.pendingAuto && !scripting) { F.pendingAuto = false; if (F.checkAuto()) return; }
    if (WM.chapterDark && !scripting && !F.transitioning) { WM.chapterDark = false; if (WM.gfx.fade > 0.5) WM.fadeIn(0.6); }   // a chapter that opens on the map itself

    // player control
    var p = F.player;
    p.moving = false; F.divineRun = false;
    if (!scripting && !F.transitioning && p.bed) {
      if (I.pressed('ok') || I.pressed('cancel')) { I.clear(); p.bed = null; }
    } else if (!scripting && !F.transitioning) {
      if (I.pressed('menu') || I.pressed('cancel')) { I.clear(); WM.menu.open(); return; }
      if (I.pressed('debug') && WM.debug) { I.clear(); WM.debug.open(); return; }
      var mx = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      var my = (I.down('down') ? 1 : 0) - (I.down('up') ? 1 : 0);
      if (mx || my) {
        var spd = (I.down('dash') ? 128 : 72) * (F.map.def.world ? 0.8 : 1);
        // the Magic Traveller's Divine March: running, his charms carry twice as fast as any other man — and with Dai Zong
        // in the party he ties them on the others' legs too, so whoever leads has the March
        var divine = I.down('dash') && (WM.state.leader === 'daizong' || (WM.state.party || []).indexOf('daizong') >= 0);
        if (divine) spd *= 2;
        var len = Math.sqrt(mx * mx + my * my);
        var vx = mx / len * spd * dt, vy = my / len * spd * dt;
        if (mx && !my) p.dir = mx > 0 ? 'right' : 'left';
        else if (my && !mx) p.dir = my > 0 ? 'down' : 'up';
        else if (p.dir === 'up' || p.dir === 'down') p.dir = my > 0 ? 'down' : 'up';
        else p.dir = mx > 0 ? 'right' : 'left';
        // sub-pixel accumulation
        p.fx = (p.fx || 0) + vx; p.fy = (p.fy || 0) + vy;
        var ix = Math.trunc(p.fx), iy = Math.trunc(p.fy);
        p.fx -= ix; p.fy -= iy;
        var moved = false;
        var sx = Math.sign(ix), sy = Math.sign(iy);
        for (var i = 0; i < Math.max(Math.abs(ix), Math.abs(iy)); i++) {
          var ddx = i < Math.abs(ix) ? sx : 0, ddy = i < Math.abs(iy) ? sy : 0;
          if (tryMove(p, ddx, ddy)) moved = true;
        }
        p.moving = true;
        p.animSpeed = I.down('dash') ? (divine ? 2.4 : 1.6) : 1;
        F.divineRun = moved && divine;
        if (moved && divine && !F.map.def.world) kickDust(p, dt);
        if (moved) {
          st.steps += 1 / 16;
          F.encSteps += Math.abs(ix) + Math.abs(iy);
          var t = p.tile();
          if (t.x !== F.lastTile.x || t.y !== F.lastTile.y) {
            F.trail.unshift(F.lastTile); if (F.trail.length > 12) F.trail.pop();   // where the leader has been, for anyone following
            F.lastTile = t; F.exitLock = false;
            if (F.onTileEnter(t)) return;
          }
          if (F.encSteps >= 16) { F.encSteps -= 16; if (F.rollEncounter()) return; }
        }
      }
      if (I.pressed('ok')) { I.clear(); F.interact(); }
    }

    // actors
    F.updateActors(dt);
    F.updateCamera();
  };
  F.updateBackground = function (dt) { F.updateActors(dt, true); if (F.map && F.player) F.updateCamera(); };   // the view keeps up while someone is talking

  F.updateActors = function (dt, frozen) {
    var all = F.actors.concat([F.player]);
    for (var i = 0; i < all.length; i++) {
      var a = all[i];
      if (a.hold > 0) { a.hold -= dt; a.moving = false; continue; }   // waiting to come in behind someone
      // someone following the leader (an escort on the road) walks in his footsteps, a place apart each
      if (a.following && !a.path.length && !WM.script.running && !frozen && F.trail) {
        var ft = F.trail[a.followIdx], at = a.tile();
        if (ft && (ft.x !== at.x || ft.y !== at.y)) {
          var far = Math.abs(ft.x - at.x) + Math.abs(ft.y - at.y) > 1;
          if (far && Math.abs(ft.x - at.x) && Math.abs(ft.y - at.y)) a.path.push({ x: ft.x * TS + 8, y: at.y * TS + 15 });   // round the corner, never through it
          a.path.push({ x: ft.x * TS + 8, y: ft.y * TS + 15 });
          a.speed = F.divineRun ? 260 : far ? 110 : 80;   // (on the Divine March they keep pace, charms and dust and all)
        }
      }
      if (a.path.length) {
        var tgt = a.path[0];
        var dx = tgt.x - a.x, dy = tgt.y - a.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        var step = a.speed * dt;
        if (Math.abs(dx) > Math.abs(dy)) a.dir = dx > 0 ? 'right' : 'left'; else if (dy) a.dir = dy > 0 ? 'down' : 'up';
        if (d <= step) { a.x = tgt.x; a.y = tgt.y; a.path.shift(); if (!a.path.length && a.onArrive) { var cb = a.onArrive; a.onArrive = null; cb(); } }
        else { a.x += dx / d * step; a.y += dy / d * step; }
        a.moving = true;
        if (a.speed >= 200 && !F.map.def.world) kickDust(a, dt);   // (anyone sent running on the charms raises the same dust as the Divine March)
      } else if (a.wander && !WM.script.running && !frozen && !a.isPlayer) {
        a.moving = false;   // (a wanderer between steps stands: it used to keep treading the spot once its last step was done)
        a.wanderT -= dt;
        if (a.wanderT <= 0) {
          a.wanderT = 1.5 + Math.random() * 3;
          var dirs = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']];
          var pick = U.pick(dirs);
          var nx = a.x + pick[0] * TS, ny = a.y + pick[1] * TS;
          if (Math.abs(nx - a.home.x) <= TS * 2 && Math.abs(ny - a.home.y) <= TS * 2 && !blockedAt(a, nx, ny) && !blockedAt(a, (a.x + nx) / 2, (a.y + ny) / 2)) {
            a.path.push({ x: nx, y: ny }); a.speed = 30;
          } else a.dir = pick[2];
        }
      } else if (!a.isPlayer || frozen || WM.script.running) a.moving = false;   // the player stands still while a dialogue or event runs
      if (a.moving) { a.animT += dt * 6.5 * (a.animSpeed || 1) * (a.isPlayer ? 1 : U.clamp(a.speed / 60, 0.35, 3));   // (the stride keeps pace with the ground covered: a slow wanderer no longer treads the spot)
         a.anim = Math.floor(a.animT) & 3; }
      else { a.anim = 0; a.animT = 0; }
      if (a.emoteT > 0) { a.emoteT -= dt; if (a.emoteT <= 0) a.emote = null; }
      if (a.emoteT <= 0 && a.ev && a.ev.ambientEmote) a.emote = (WM.script.running || WM.ui.busy() || (WM.time % 3.5) >= 2.2) ? null : a.ev.ambientEmote;   // someone humming or muttering as they stand about
      if (a.jumpT > 0) { a.jumpT -= dt; a.offY = -Math.sin((1 - a.jumpT / a.jumpDur) * Math.PI) * a.jumpH; if (a.jumpT <= 0) a.offY = 0; }
    }
  };

  F.updateCamera = function (snap) {
    var p = F.player;
    var tw = F.map.w * TS, th = F.map.h * TS;
    var cx = F.camTarget ? F.camTarget.x : p.x, cy = F.camTarget ? F.camTarget.y : p.y - 8;
    var tx = tw <= WM.LOW_W ? (tw - WM.LOW_W) / 2 : U.clamp(cx - WM.LOW_W / 2, 0, tw - WM.LOW_W);
    var ty = th <= WM.LOW_H ? (th - WM.LOW_H) / 2 : U.clamp(cy - WM.LOW_H / 2, 0, th - WM.LOW_H);
    if (snap || !F.camTarget) { F.cam.x = tx; F.cam.y = ty; }
    else { F.cam.x += (tx - F.cam.x) * 0.12; F.cam.y += (ty - F.cam.y) * 0.12; }
  };

  // ---------- triggers ----------
  F.onTileEnter = function (t) {
    // exits
    var exits = F.map.def.exits || [];
    for (var i = 0; i < exits.length; i++) {
      var e = exits[i];
      var w = e.w || 1, h = e.h || 1;
      if (t.x >= e.x && t.x < e.x + w && t.y >= e.y && t.y < e.y + h) {
        if (e.cond && !e.cond(S, WM.state)) {
          // a locked place on the world map may sit on the only road: say so, but let the traveller walk on
          if (e.passable) { var m0 = typeof e.blocked === 'function' ? e.blocked(S) : e.blocked; if (m0) WM.ui.toast((m0 && m0.text) || m0); continue; }
          if (e.blocked) { F.bump(e); return true; }
          continue;
        }
        F.useExit(e, t);
        return true;
      }
    }
    // touch events
    var evs = WM.data.events[F.map.id] || [];
    for (i = 0; i < evs.length; i++) {
      var ev = evs[i];
      if (ev.trigger !== 'touch') continue;
      var ew = ev.w || 1, eh = ev.h || 1;
      if (t.x >= ev.x && t.x < ev.x + ew && t.y >= ev.y && t.y < ev.y + eh && F.evActive(ev)) { F.runEvent(ev); return true; }
    }
    return false;
  };

  F.bump = function (e) {
    // Push player back one step and show a message (used for story-locked exits).
    var p = F.player;
    var back = { up: [0, 6], down: [0, -6], left: [6, 0], right: [-6, 0] }[p.dir] || [0, 0];
    p.x += back[0]; p.y += back[1];
    var bt = p.tile(); p.x = bt.x * TS + 8; p.y = bt.y * TS + 15; p.path = [];   // standing square in front of the closed way, not half in it
    F.lastTile = p.tile();
    var msg = typeof e.blocked === 'function' ? e.blocked(S) : e.blocked;
    if (msg) WM.script.run(function (s) { return s.say(msg.who || null, msg.text || msg); });
  };

  F.useExit = function (e, t) {
    if (F.transitioning) return;
    F.transitioning = true;
    WM.audio.sfx(e.sfx || (F.map.interior || (WM.data.maps[e.to] && WM.data.maps[e.to].interior) ? 'door' : 'step'));
    var tx = e.tx, ty = e.ty;
    if (e.keepX) tx = e.tx + (t.x - e.x);
    if (e.keepY) ty = e.ty + (t.y - e.y);
    WM.fadeOut(0.25).then(function () {
      F.loadMap(e.to, tx, ty, e.dir || F.player.dir);
      return WM.fadeIn(0.25);
    }).then(function () { F.transitioning = false; });
  };

  F.checkAuto = function () {
    var evs = WM.data.events[F.map.id] || [];
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      if (ev.trigger === 'auto' && F.evActive(ev)) { F.runEvent(ev); return true; }
    }
    return false;
  };

  F.interact = function () {
    var p = F.player;
    var fx = { left: -1, right: 1, up: 0, down: 0 }[p.dir], fy = { up: -1, down: 1, left: 0, right: 0 }[p.dir];
    // probe two points in front of the player (near and a little further) so facing an object is forgiving
    var probes = [10, 20].map(function (d) { return { x: p.x + fx * d, y: p.y - 4 + fy * d }; });
    var best = null, bd = 999;
    probes.forEach(function (pt, pi) {
      if (best) return;
      for (var i = 0; i < F.actors.length; i++) {
        var a = F.actors[i];
        if (!a.visible || !a.ev || (a.ev.temp && !a.ev.idle) || a.leavingKey || a.entering) continue;
        var d = Math.abs(a.x - pt.x) + Math.abs(a.y - 4 - pt.y);
        if (d < 14 && d < bd) { best = a; bd = d; }
      }
    });
    // across counters and tables
    if (!best) {
      var pt0 = probes[0], tx0 = Math.floor(pt0.x / TS), ty0 = Math.floor(pt0.y / TS);
      var tx1 = Math.floor(probes[1].x / TS), ty1 = Math.floor(probes[1].y / TS);
      var over = ['c', 't'];
      var ctx = over.indexOf(F.map.get(tx0, ty0)) >= 0 ? [tx0, ty0] : over.indexOf(F.map.get(tx1, ty1)) >= 0 ? [tx1, ty1] : null;
      if (ctx) {
        var px2 = ctx[0] * TS + 8 + fx * 16, py2 = ctx[1] * TS + 11 + fy * 16;
        for (var i = 0; i < F.actors.length; i++) {
          var a = F.actors[i];
          if (!a.visible || !a.ev || (a.ev.temp && !a.ev.idle) || a.leavingKey || a.entering) continue;
          var d = Math.abs(a.x - px2) + Math.abs(a.y - 4 - py2);
          if (d < 14 && d < bd) { best = a; bd = d; }
        }
      }
    }
    if (best) {
      if (best.ev.trigger === 'touch' || best.ev.trigger === 'auto') return;
      var dirTo = { left: 'right', right: 'left', up: 'down', down: 'up' }[p.dir];
      if (!best.ev.fixedDir) best.dir = dirTo;
      // someone waiting for their scene, or still standing where one left them: a line of their own
      if (best.ev.temp) { var said = best.ev.idle, who = best.sheetWho || best.ev.id; F.runEvent({ id: best.ev.id, map: F.map.id, run: async function (s) { await s.say(who, said); } }, best); return; }
      F.runEvent(best.ev, best);
      return;
    }
    // tile events (signs, caches, objects)
    var evs = WM.data.events[F.map.id] || [];
    for (var k = 0; k < probes.length; k++) {
      var ttx = Math.floor(probes[k].x / TS), tty = Math.floor(probes[k].y / TS);
      var boardY = T.noticeBoardBaseY(F.map, ttx, tty);
      for (var i2 = 0; i2 < evs.length; i2++) {
        var ev = evs[i2];
        if ((ev.trigger === 'talk' || ev.trigger === 'check' || !ev.trigger) && !lookFor(ev) && F.evActive(ev)) {
          var ew = ev.w || 1, eh = ev.h || 1;
          var probeY = ev.trigger === 'check' && ev.x === ttx && ev.y === boardY ? boardY : tty;
          if (ttx >= ev.x && ttx < ev.x + ew && probeY >= ev.y && probeY < ev.y + eh) { F.runEvent(ev); return; }
        }
      }
    }
    // something lying on the very tile they stand on
    var on = p.tile(), under = evs.filter(function (e) { return e.treasure && e.x === on.x && e.y === on.y && F.evActive(e); })[0];
    if (under) { F.runEvent(under); return; }
    var bed = facingBed();
    if (bed) { p.bed = bed; return; }
    // a shut door: someone else's house
    for (k = 0; k < probes.length; k++) {
      var dtx = Math.floor(probes[k].x / TS), dty = Math.floor(probes[k].y / TS), dd = WM.tiles.DEF[F.map.get(dtx, dty)];
      if (dd && dd.shut) { var line = SHUT[Math.floor(WM.util.hash2(dtx, dty, 7) * SHUT.length)]; F.runEvent({ id: 'door', map: F.map.id, run: async function (s) { await s.say(null, line); } }); return; }
    }
  };
  var SHUT = ['(The door is barred from the inside.)', '(You knock. Nobody comes.)', '(A dog barks behind the door, but no one opens it.)',
    '(The door is shut. Through the crack comes the smell of millet porridge.)', '(You knock. A voice inside calls, "We have nothing to sell!")',
    '(The door is shut, and a pair of paper door-gods glare out from its leaves.)'];

  F.runEvent = function (ev, actor) {
    var fn = ev.run;
    if (!fn && ev.text) {
      var lines = Array.isArray(ev.text) ? ev.text : [ev.text];
      var who = ev.char || (ev.npc ? ev.npc : (ev.name ? { name: ev.name } : null));
      fn = async function (s) { for (var i = 0; i < lines.length; i++) await s.say(who, lines[i]); };
    }
    if (!fn) return;
    var body = fn;
    // mark once-events done as soon as their script finishes (before actors refresh)
    WM.script.run(async function (s) {
      F.playing.push(ev);
      try { await body(s); } finally { F.playing = F.playing.filter(function (e) { return e !== ev; }); }
      if (ev.once) S.flag('ev:' + ev.map + ':' + ev.id, true);
    }, { ev: ev, actor: actor });
  };

  // Keep existing actors' positions but add/remove according to current conditions.
  F.refreshActors = function () {
    var evs = WM.data.events[F.map.id] || [];
    var keep = [];
    F.actors.forEach(function (a) {
      if (a.ev && a.ev.temp) { if (!a.ev.dismiss) keep.push(a); return; }
      if (a.ev && F.evActive(a.ev)) keep.push(a);
    });
    evs.forEach(function (ev) {
      if (!F.evActive(ev)) return;
      if (keep.some(function (a) { return a.ev === ev; })) return;
      var lk = lookFor(ev); if (!lk) return;
      var a = new Actor({ x: F.seatCenterX(F.map, ev), y: ev.y * TS + 15, dir: ev.dir || 'down', sheetId: lk.id, look: lk.look, ev: ev, wander: ev.wander, name: lk.name });
      if (ev.hidden) a.visible = false;
      keep.push(a);
    });
    // someone left standing after a scene gives way to the map's own standing version of the same person
    var resident = {};
    keep.forEach(function (a) { if (a.ev && !a.ev.temp && a.visible) { if (a.ev.npc) resident[a.ev.npc] = 1; if (a.ev.char) resident[a.ev.char] = 1; } });
    keep = keep.filter(function (a) { return !(a.lingering && a.sheetWho && resident[a.sheetWho]); });
    F.actors = keep;
    F.stage();
  };

  // ---------- encounters ----------
  F.rollEncounter = function () {
    var enc = F.map.def.encounters;
    if (!enc || WM.state.flags.noEncounters || (WM.debug && WM.debug.noEnc)) return false;   // story calm, or switched off in the debug panel
    if (enc.cond && !enc.cond(S)) return false;
    if (Math.random() > (enc.rate || 0.06)) return false;
    var troops = typeof enc.troops === 'function' ? enc.troops(S) : enc.troops;
    var troop = U.pick(troops);
    // a hero travelling alone (or in a pair) meets as many foes as they have companions, not a full band
    var n = WM.state.party.length;
    if (n && n < 3 && troop.length > n) troop = troop.slice(0, n);
    F.startBattle(troop, { bg: F.map.def.battleBg || F.map.theme, canRun: true, foeLv: S.roadLv() });
    return true;
  };

  F.startBattle = function (troop, opt) {
    WM.audio.sfx('encounter');
    F.transitioning = true;
    return WM.battle.start(troop, opt).then(function (res) {
      F.transitioning = false;
      if (res === 'lose') return WM.gameOver().then(function () { return res; });
      return res;
    });
  };

  // ---------- drawing ----------
  F.draw = function () {
    var c = G.lctx;
    var cam = F.cam;
    var cx = Math.round(cam.x), cy = Math.round(cam.y);
    c.fillStyle = '#000'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H);
    c.drawImage(F.map.baked, -cx, -cy, F.map.w * TS, F.map.h * TS);
    T.animateWater(c, F.map, cx, cy, WM.time);
    T.animateArt(c, F.map, cx, cy, WM.time);

    // in an interior, only the player's own room is drawn
    var pt = F.player.tile(), room = roomAt(F.map, pt.x, pt.y);
    var elsewhere = function (x, y) { var r = roomAt(F.map, x, y); return room >= 0 && r >= 0 && r !== room; };

    drawSigns(c, cx, cy);

    // y-sorted pass
    var list = [];
    var th = T.THEMES[F.map.theme] || T.THEMES.spring;
    for (var i = 0; i < F.map.talls.length; i++) {
      var tt = F.map.talls[i];
      var sx = tt.x * TS - cx, sy = tt.y * TS - cy;
      var sideBleed = tt.d.sortAt ? 48 : 32;
      if (sx < -sideBleed || sy < -48 || sx > WM.LOW_W + sideBleed || sy > WM.LOW_H + (tt.d.sortAt || tt.sortY != null ? 80 : 32)) continue;   // tall gates and shelters can extend well above their bases
      if (elsewhere(tt.x, tt.y)) continue;
      var prop=T.propLayout(F.map).anchors[tt.x+','+tt.y];
      var at=tt.sortY!=null?tt.sortY:!prop&&tt.d.sortAt?tt.d.sortAt(F.map,tt.x,tt.y):null;
      var sortY=prop?prop.bottom*TS-2-(F.map.get(tt.x,tt.y)==='k'?TS:0):at!=null?at:tt.y*TS+(tt.d.sortDy!=null?tt.d.sortDy:14);
      list.push({ y: sortY, kind: 't', t: tt, sx: sx, sy: sy });
    }
    var all = F.actors.concat([F.player]);
    for (i = 0; i < all.length; i++) {
      var a = all[i];
      if (!a.visible) continue;
      if (a.hiddenPlayer || a.hold > 0) continue;
      if (!a.isPlayer && elsewhere(Math.floor(a.x / TS), Math.floor((a.y - 1) / TS))) continue;
      var depth = (a.bed ? a.bed.y + a.bed.h - 2 : a.y) + (a.layer || 0);
      list.push({ y: depth, kind: 'a', a: a });
      // A single foreground hull covers everyone seated alongside its owner.
      if (a.boat && a.boat !== 'ride') list.push({ y: depth + 10, kind: 'b', a: a });
    }
    list.sort(function (p, q) { return p.y - q.y; });
    drawDust(c, cx, cy);   // (under the people)
    drawTreasures(c, cx, cy);   // (under the people too)
    for (i = 0; i < list.length; i++) {
      var it = list[i];
      if (it.kind === 't') T.drawTall(c, it.sx, it.sy, it.t.x, it.t.y, th, F.map, F.map.get(it.t.x, it.t.y));
      else if (it.kind === 'b') {
        var boat = it.a;
        T.drawBoatHull(c, Math.round(boat.x - cx), Math.round(boat.y - cy) + boatBob(boat), typeof boat.boat === 'number' ? boat.boat : 1);
      }
      else drawActor(c, it.a, cx, cy);
    }
    // emotes on top
    for (i = 0; i < all.length; i++) if (all[i].emote && all[i].visible) drawEmote(c, all[i], cx, cy);
    // a place that calls for a visit (crows singing in a tree): an event's markEmote, drawn over its markAt tile while the event waits
    if (!WM.script.running && (WM.time % 3.5) < 2.2) (WM.data.events[F.map.id] || []).forEach(function (ev) {
      if (ev.markEmote && ev.markAt && F.evActive(ev)) drawEmote(c, { x: ev.markAt[0] * TS + 8, y: ev.markAt[1] * TS + 15, offY: 0, emote: ev.markEmote }, cx, cy);
    });
    drawMarks(c, cx, cy);
    drawSplashes(c, cx, cy);
    drawFlames(c, cx, cy);
    drawShots(c, cx, cy);   // (a thrown stone in flight, over everyone)
    drawClouds(c, cx, cy);
    if (room >= 0) {
      c.fillStyle = '#000';
      var x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS));
      for (var ty = y0; ty <= y0 + Math.ceil(WM.LOW_H / TS) && ty < F.map.h; ty++)
        for (var tx = x0; tx <= x0 + Math.ceil(WM.LOW_W / TS) && tx < F.map.w; tx++)
          if (elsewhere(tx, ty)) c.fillRect(tx * TS - cx, ty * TS - cy, TS, TS);
    }

    // weather & lighting
    if (!F.map.interior) {   // no weather under a roof
      if (F.map.def.weather === 'snow' || WM.state.flags.weather === 'snow') drawSnow(c);
      if (F.map.def.weather === 'rain' || WM.state.flags.weather === 'rain') drawRain(c);
    }
    var tov = WM.state.flags.tintOverride, tint = ((!F.map.interior || tov === 'dream') && tov) || F.map.def.tint || (WM.state.flags.night && !F.map.interior ? 'night' : null);   // (a dream reaches indoors too)
    // night comes on (and goes off) gradually while the scene stays on one map; arriving somewhere it is simply night
    var nightGoal = tint === 'night' ? 1 : 0, nowT = WM.time || 0;
    if (F.nightMap !== F.map || F.nightK == null) { F.nightK = nightGoal; F.nightMap = F.map; }
    else F.nightK = nightGoal > F.nightK ? Math.min(nightGoal, F.nightK + (nowT - F.nightT) / 1.5) : Math.max(nightGoal, F.nightK - (nowT - F.nightT) / 1.5);
    F.nightT = nowT;
    if (F.nightK > 0 && (tint === 'night' || !tint)) {
      c.fillStyle = 'rgba(10,20,60,' + (0.42 * F.nightK).toFixed(3) + ')'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H);
      c.globalAlpha = F.nightK; drawLanternGlow(c, cx, cy); c.globalAlpha = 1;
    }
    else if (tint === 'dusk') { c.fillStyle = 'rgba(120,50,20,0.18)'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H); }
    else if (tint === 'fire') { c.fillStyle = 'rgba(160,40,10,' + (0.22 + Math.sin(WM.time * 7) * 0.04).toFixed(3) + ')'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H); }
    else if (tint === 'burnt') { c.fillStyle = 'rgba(40,24,14,0.5)'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H); c.fillStyle = 'rgba(90,90,90,0.18)'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H); }   // the morning after a fire: everything charred and grey
    else if (tint === 'dream') {   // a dream: a pale blue haze that breathes, brighter at the edges like mist
      c.fillStyle = 'rgba(170,190,255,' + (0.26 + Math.sin(WM.time * 1.6) * 0.06).toFixed(3) + ')'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H);
      var gv = c.createRadialGradient(WM.LOW_W / 2, WM.LOW_H / 2, WM.LOW_H * 0.25, WM.LOW_W / 2, WM.LOW_H / 2, WM.LOW_W * 0.7); gv.addColorStop(0, 'rgba(255,255,255,0)'); gv.addColorStop(1, 'rgba(235,240,255,0.55)'); c.fillStyle = gv; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H);
    }
    else if (tint === 'dark') { c.fillStyle = 'rgba(0,0,10,0.5)'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H); }
    G.present();

    // location banner (hi-res)
    if (F.nameBanner && F.nameBanner.t > 0 && F.nameBanner.text) {
      F.nameBanner.t -= 1 / 60;
      var al = U.clamp(F.nameBanner.t, 0, 1);
      G.ctx.globalAlpha = al;
      var tw = G.measure(F.nameBanner.text, 26, true) + 70;
      G.window((WM.W - tw) / 2, 40, tw, 58, { top: '#2a1e12', bottom: '#120c06' });
      G.text(F.nameBanner.text, WM.W / 2, 40 + 29 + 1, { size: 26, bold: true, align: 'center', baseline: 'middle', color: G.COL.gold });   // centred in the plate
      G.ctx.globalAlpha = 1;
    }
    if (F.map.def.world) { drawWorldGoal(cx, cy); drawWorldLabel(); } else drawSignLabel(cx, cy);
    if (F.draw.hook) F.draw.hook();
    if (!WM.script.running && !WM.ui.busy() && !F.transitioning && (F.player.bed || facingBed())) {
      var key = I.lastDevice === 'touch' || I.lastDevice === 'pad' ? 'A' : 'Z / Enter';
      var prompt = key + (F.player.bed ? '  Get up' : '  Lie down');
      var width = G.measure(prompt, 20) + 36;
      G.window((WM.W - width) / 2, WM.H - 60, width, 40);
      G.text(prompt, WM.W / 2, WM.H - 51, { size: 20, align: 'center', color: G.COL.text });
    }
    if (WM.state.chapter === 0 && WM.state.flags.pro_climb && !WM.state.flags.pro_met && WM.state.steps < 4 &&
        !WM.script.running && !WM.ui.busy() && I.lastDevice !== 'touch') {
      G.window(166, 614, 628, 82);
      G.text('Move: Arrows / WASD    Talk / examine: Z or Enter', 186, 630, { size: 19, color: G.COL.text });
      G.text('Menu: C or Esc    Hold Shift to dash', 186, 660, { size: 19, color: G.COL.text });
    }
  };

  // ---------- what each building is ----------
  // A door that leads into a room with an innkeeper, a smith or a shopkeeper gets that trade's signboard hung on the
  // wall beside it, and its name shown when the player comes near. Worked out from the events inside the room.
  var SIGN_NAME = { smith: 'Smithy', inn: 'Inn', tavern: 'Tavern', armour: 'Armourer & Tailor', goods: 'General Store', talis: 'Incense Shop' };
  var SIGN_ORDER = ['smith', 'inn', 'tavern', 'armour', 'goods', 'talis'];
  function tradeOf(ev) {
    if (ev.sign) return ev.sign;   // what the house is, when its stock would say otherwise (a tavern selling a few caps)
    if (ev.kind === 'shop') {
      var sh = WM.data.shops[ev.shop], its = (sh && sh.items) || [];
      var gear = its.filter(function (id) { var it = WM.data.items[id]; return it && it.type !== 'use'; }).length;
      return gear * 2 > its.length ? 'armour' : 'goods';
    }
    if (ev.kind) return ev.kind;
    var src = ev.run ? String(ev.run) : '';
    if (/s\.smith\(/.test(src)) return 'smith';
    if (/s\.inn\(/.test(src)) return 'inn';
    if (/s\.shop\(/.test(src)) return 'goods';
    return null;
  }
  function signsOf(map) {
    if (map.signs) return map.signs;
    var out = map.signs = [];
    if (map.interior || map.def.world) return out;
    (map.def.exits || []).forEach(function (e) {
      var to = WM.data.maps[e.to];
      if (!to || !to.interior || map.get(e.x, e.y) !== 'D') return;
      var rows = typeof to.rows === 'function' ? (to._rows || []) : to.rows;
      var at = function (x, y) { return (rows[y] || '')[x]; };
      var seen = {}, q = [[e.tx, e.ty]]; seen[e.tx + ',' + e.ty] = 1;
      while (q.length && q.length < 2000) {
        var p = q.pop();
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nx = p[0] + d[0], ny = p[1] + d[1], ch = at(nx, ny), k = nx + ',' + ny;
          if (seen[k] || ch == null || ch === 'X' || ch === 'x' || ch === 'D') return;
          seen[k] = 1; q.push([nx, ny]);
        });
      }
      var kinds = (WM.data.events[e.to] || []).filter(function (ev) { return seen[ev.x + ',' + ev.y]; }).map(tradeOf);
      var kind = SIGN_ORDER.filter(function (k) { return kinds.indexOf(k) >= 0; })[0];
      if (!kind) return;
      var side = T.isWallChar(map.get(e.x + 1, e.y)) && map.get(e.x + 1, e.y) !== 'D' ? 1 : -1;
      out.push({ x: e.x, y: e.y, bx: e.x + side, kind: kind });
    });
    return out;
  }
  function drawSigns(c, cx, cy) {
    signsOf(F.map).forEach(function (sg) {
      var x = sg.bx * TS - cx, y = sg.y * TS - cy;
      if (x < -16 || y < -16 || x > WM.LOW_W || y > WM.LOW_H + 16) return;
      var px = function (a, b, w, h, col) { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
      var bg = { smith: '#3a2a20', inn: '#7a2a20', tavern: '#2a3a5a', armour: '#34384a', goods: '#2a4a36', talis: '#4a2a3e' }[sg.kind];
      px(7, -3, 2, 2, '#3a2412'); px(4, -2, 8, 1, '#3a2412');                // the iron bracket under the eave
      px(5, -1, 1, 2, '#3a2412'); px(10, -1, 1, 2, '#3a2412');
      px(3, 1, 10, 13, '#c8a050'); px(4, 2, 8, 11, bg);                       // the board, with a gilt edge
      var ix = 5, iy = 3, t = WM.time || 0;
      if (sg.kind === 'smith') {          // hammer over an anvil, and a spark now and then
        px(ix + 3, iy, 1, 4, '#8a6a3a'); px(ix + 1, iy, 4, 2, '#c8c8d0');
        px(ix, iy + 5, 6, 2, '#a8a8b4'); px(ix + 2, iy + 7, 2, 1, '#8a8a94'); px(ix + 1, iy + 8, 4, 1, '#8a8a94');
        if (Math.sin(t * 5 + sg.x) > 0.6) { px(ix + 5, iy + 3, 1, 1, '#ffd060'); px(ix - 1, iy + 4, 1, 1, '#ff9030'); }
      } else if (sg.kind === 'inn') {     // a crescent moon over a pillow: a bed for the night
        px(ix + 2, iy, 3, 1, '#e8c860'); px(ix + 1, iy + 1, 1, 3, '#e8c860'); px(ix + 2, iy + 4, 3, 1, '#e8c860'); px(ix + 2, iy + 1, 1, 1, '#e8c860'); px(ix + 2, iy + 3, 1, 1, '#e8c860');
        px(ix, iy + 6, 6, 2, '#e8e0cc'); px(ix, iy + 8, 6, 1, '#a8a08c');
      } else if (sg.kind === 'tavern') {  // a wine jar with a red paper seal
        px(ix + 1, iy, 4, 2, '#c8302a'); px(ix, iy + 2, 6, 1, '#8a5a3a'); px(ix, iy + 3, 6, 5, '#a86a3a'); px(ix + 1, iy + 8, 4, 1, '#7a4a2a'); px(ix + 1, iy + 4, 1, 2, '#c88a5a');
      } else if (sg.kind === 'armour') {  // a helmet with a red tassel, over a coat
        px(ix + 2, iy, 2, 1, '#c8302a'); px(ix + 1, iy + 1, 4, 3, '#b8b8c4'); px(ix, iy + 4, 6, 1, '#8a8a96');
        px(ix + 1, iy + 6, 4, 3, '#8a5a3a'); px(ix, iy + 6, 1, 2, '#8a5a3a'); px(ix + 5, iy + 6, 1, 2, '#8a5a3a');
      } else if (sg.kind === 'goods') {   // a tied sack and a string of cash
        px(ix + 2, iy, 2, 1, '#8a6a3a'); px(ix + 1, iy + 1, 4, 5, '#d8b888'); px(ix + 1, iy + 1, 4, 1, '#b89868');
        px(ix, iy + 7, 6, 1, '#c8a050'); px(ix + 1, iy + 6, 1, 3, '#e8c860'); px(ix + 4, iy + 6, 1, 3, '#e8c860');
      } else if (sg.kind === 'talis') {   // three sticks of incense, smoking
        px(ix + 1, iy + 4, 1, 5, '#c84a2a'); px(ix + 3, iy + 3, 1, 6, '#c84a2a'); px(ix + 5, iy + 4, 1, 5, '#c84a2a'); px(ix, iy + 8, 7, 1, '#a88a40');
        var wv = Math.round(Math.sin(t * 2 + sg.x));
        px(ix + 3 + wv, iy + 1, 1, 2, '#c8c8c8'); px(ix + 1 - wv, iy + 2, 1, 1, '#a8a8a8');
      }
    });
  }
  function drawSignLabel(cx, cy) {
    var p = F.player.tile(), best = null, bd = 3;
    signsOf(F.map).forEach(function (sg) { var d = Math.abs(sg.x - p.x) + Math.abs(sg.y - p.y); if (d < bd) { bd = d; best = sg; } });
    if (!best || WM.ui.stack.length || WM.script.running) return;
    var k = WM.W / WM.LOW_W, name = SIGN_NAME[best.kind];
    var sx = (best.x * TS + 8 - cx) * k, sy = (best.y * TS - cy) * k - 52;
    var tw = G.measure(name, 18, true) + 28;
    G.window(sx - tw / 2, sy, tw, 34, { top: '#2a1e12', bottom: '#120c06' });
    G.text(name, sx, sy + 17 + 1, { size: 18, bold: true, align: 'center', baseline: 'middle', color: G.COL.gold });   // centred in the plate
  }

  // ---------- where the story goes next ----------
  // A scene can mark the way on (s.mark): a doorway, an exit, a person. Twinkling motes show there until the flag
  // that ends that step of the story is set.
  // something lying on the ground (js/data/treasures.js): a glint now and then, easy to pass by. Drawn on the ground,
  // before the people, so whoever stands on it covers it.
  function drawTreasures(c, cx, cy) {
    var t = WM.time || 0;
    (WM.data.treasures || []).forEach(function (tr, n) {
      if (tr.map !== F.map.id || S.has('ev:' + tr.map + ':' + tr.id)) return;
      var gx = tr.x * TS + 8 - cx, gy = tr.y * TS + 9 - cy;
      if (gx < -8 || gy < -8 || gx > WM.LOW_W + 8 || gy > WM.LOW_H + 8) return;
      c.globalAlpha = 0.8; c.fillStyle = '#6a4a28'; c.fillRect(gx - 3, gy, 6, 4); c.fillStyle = '#c8a050'; c.fillRect(gx - 2, gy - 1, 4, 2);
      var k = Math.sin(Math.min(1, ((t * 0.6 + n * 0.37) % 1) * 2.2) * Math.PI);
      if (k > 0.05) {
        var r = Math.round(1 + k * 3); c.globalAlpha = k; c.fillStyle = '#e8f4ff';
        c.fillRect(gx - r, gy - 2, r * 2 + 1, 1); c.fillRect(gx, gy - 2 - r, 1, r * 2 + 1);
      }
      c.globalAlpha = 1;
    });
  }
  function drawMarks(c, cx, cy) {
    var marks = (WM.state && WM.state.marks) || [];
    var t = WM.time || 0;
    marks.forEach(function (mk, n) {
      if (mk.map !== F.map.id || (mk.until && S.has(mk.until))) return;
      for (var dx = 0; dx < (mk.w || 1); dx++) {
        var x0 = (mk.x + dx) * TS - cx, y0 = mk.y * TS - cy;
        if (x0 < -16 || y0 < -32 || x0 > WM.LOW_W || y0 > WM.LOW_H) continue;
        // a soft golden glow on the ground, breathing
        var pulse = 0.5 + 0.5 * Math.sin(t * 3 + dx);
        c.globalAlpha = 0.18 + 0.17 * pulse; c.fillStyle = '#ffe070';
        c.beginPath(); c.ellipse(x0 + 8, y0 + 12, 7, 3, 0, 0, Math.PI * 2); c.fill();
        for (var i = 0; i < 4; i++) {
          var ph = (t * 0.7 + i / 4 + dx * 0.37 + n * 0.21) % 1;              // each mote rises and fades, then starts again
          var sx = Math.round(x0 + 2 + U.hash2(mk.x + dx, i, 31) * 12), sy = Math.round(y0 + 14 - ph * 22);
          var a = Math.sin(ph * Math.PI);
          c.globalAlpha = a; c.fillStyle = '#ffd860';
          c.fillRect(sx - 2, sy, 5, 1); c.fillRect(sx, sy - 2, 1, 5);          // a four-pointed star
          c.fillStyle = '#ffffff'; c.fillRect(sx, sy, 1, 1);
        }
      }
      if (mk.sparks) {   // a smithy at work: sparks fly off the anvil, in time with the hammer, so it is plain where to go
        var hx = Math.round((mk.x + 0.5) * TS - cx), hy = Math.round(mk.y * TS - cy - 22), beat = (t * 1.6) % 1;
        if (hx > -20 && hy > -20 && hx < WM.LOW_W + 20 && hy < WM.LOW_H + 20 && beat < 0.7) {
          var k = beat / 0.7;
          for (var j = 0; j < 6; j++) {
            var ang = -Math.PI * (0.1 + 0.8 * j / 5), r = 3 + k * 11, px0 = Math.round(hx + Math.cos(ang) * r), py0 = Math.round(hy + Math.sin(ang) * r + k * k * 6);
            c.globalAlpha = 1 - k; c.fillStyle = j % 2 ? '#ffd860' : '#fff4c0';
            c.fillRect(px0 - 1, py0, 3, 1); c.fillRect(px0, py0 - 1, 1, 3);
          }
          c.globalAlpha = Math.max(0, 1 - k * 2); c.fillStyle = '#ffffff';
          c.fillRect(hx - 5, hy, 11, 1); c.fillRect(hx, hy - 5, 1, 11);
        }
      }
      c.globalAlpha = 1;
    });
  }

  // ---------- where the story waits, on the world map ----------
  // The places whose maps (or the rooms reached through them) hold this chapter's next scene. Worked out from the
  // story's own events, so it is never out of step with them: a marker bobs over the place, and an arrow at the
  // edge of the screen points the way when it is out of sight.
  var regionOf = null;
  function regions() {
    if (regionOf) return regionOf;
    regionOf = {};
    var LOC = WM.data.locations, q = [];
    for (var id in LOC) if (LOC[id].map && WM.data.maps[LOC[id].map] && !regionOf[LOC[id].map]) { regionOf[LOC[id].map] = id; q.push(LOC[id].map); }
    while (q.length) {
      var m = q.shift();
      (WM.data.maps[m].exits || []).forEach(function (e) { if (e.to && e.to !== 'world' && WM.data.maps[e.to] && !regionOf[e.to]) { regionOf[e.to] = regionOf[m]; q.push(e.to); } });
    }
    return regionOf;
  }
  var goalCache = { at: -1, list: [] };
  F.storyGoals = function () {
    if (goalCache.at >= 0 && (WM.time || 0) - goalCache.at < 0.5) return goalCache.list;
    goalCache.at = WM.time || 0;
    return (goalCache.list = findGoals());
  };
  var SPOTS = []; for (var gy = 0; gy <= 96; gy += 6) for (var gx = 0; gx <= 96; gx += 3) SPOTS.push([gx, gy]);
  function findGoals() {
    var st = WM.state, ch = st.chapter || 0, out = [], R = regions(), evs = WM.data.events || {}, sm = st.map;
    for (var map in evs) {
      if (map === 'world' || !R[map]) continue;
      evs[map].forEach(function (ev) {
        var cm = /^ch(\d+)_/.exec(ev.id);
        if (!ev.run || ev.aside || !cm || +cm[1] !== ch || (ev.once ? S.has('ev:' + map + ':' + ev.id) : !(ev.cond && /!\s*\w+\.has\(/.test(ev.cond.toString())))) return;   // a repeatable scene counts only while flags of its own keep it open (it closes when the story moves on)
        // a scene that waits for the player to reach part of its map counts if it would fire anywhere there
        var sx0 = st.x, sy0 = st.y, ok = false, spots = ev.cond && /\.x\b|\.y\b/.test(ev.cond.toString()) ? SPOTS.concat([[sx0, sy0]]) : [[sx0, sy0]];   // (spread over the map, so a scene that waits in one room of an interior is found too)
        st.map = map;
        for (var i = 0; i < spots.length && !ok; i++) { st.x = spots[i][0]; st.y = spots[i][1]; try { ok = !ev.cond || !!ev.cond(S, st); } catch (e2) { ok = false; } }
        st.map = sm; st.x = sx0; st.y = sy0;
        if (ok && out.indexOf(R[map]) < 0) out.push(R[map]);
      });
    }
    return out;
  }
  function drawWorldGoal(cx, cy) {
    if (WM.script.running || WM.ui.busy()) return;
    var LOC = WM.data.locations, k = WM.W / WM.LOW_W, t = WM.time || 0;
    F.storyGoals().forEach(function (id) {
      var L = LOC[id]; if (!L || !S.has('loc:' + id)) return;
      var sx = (L.x * TS + 8 - cx) * k, sy = ((L.y - 1) * TS - cy) * k;
      var M = 48, onScreen = sx > M && sx < WM.W - M && sy > M + 60 && sy < WM.H - M;
      var c = G.ctx;
      if (onScreen) {   // a gold arrow bobbing over the place, with a glow on the ground before its gate
        var by = sy - 30 + Math.sin(t * 4) * 7, gl = 0.35 + 0.2 * Math.sin(t * 4);
        c.globalAlpha = gl; c.fillStyle = '#ffe070'; c.beginPath(); c.ellipse(sx, sy + TS * k * 2 - 6, 26, 9, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
        c.fillStyle = '#2a1608'; c.beginPath(); c.moveTo(sx - 22, by - 26); c.lineTo(sx + 22, by - 26); c.lineTo(sx, by + 4); c.closePath(); c.fill();
        c.fillStyle = '#ffd860'; c.beginPath(); c.moveTo(sx - 16, by - 22); c.lineTo(sx + 16, by - 22); c.lineTo(sx, by - 2); c.closePath(); c.fill();
        c.fillStyle = '#fff4c0'; c.beginPath(); c.moveTo(sx - 10, by - 20); c.lineTo(sx - 2, by - 20); c.lineTo(sx - 4, by - 12); c.closePath(); c.fill();
        return;
      }
      // out of sight: an arrow at the screen's edge, pointing the way, with the place's name
      var mx = WM.W / 2, my = WM.H / 2, dx = sx - mx, dy = sy - my, a = Math.atan2(dy, dx);
      var sc = Math.min((WM.W / 2 - M) / Math.abs(dx || 1e-6), (WM.H / 2 - M - 30) / Math.abs(dy || 1e-6));
      var ex = mx + dx * sc, ey = my + dy * sc + 15, pulse = 1 + 0.12 * Math.sin(t * 5);
      c.save(); c.translate(ex, ey); c.rotate(a); c.scale(pulse, pulse);
      c.fillStyle = '#2a1608'; c.beginPath(); c.moveTo(26, 0); c.lineTo(-14, -20); c.lineTo(-6, 0); c.lineTo(-14, 20); c.closePath(); c.fill();
      c.fillStyle = '#ffd860'; c.beginPath(); c.moveTo(19, 0); c.lineTo(-9, -13); c.lineTo(-2, 0); c.lineTo(-9, 13); c.closePath(); c.fill();
      c.restore();
      var tw = G.measure(L.name, 18, true) + 24, lx = U.clamp(ex - Math.cos(a) * 46 - tw / 2, 8, WM.W - tw - 8), ly = U.clamp(ey - Math.sin(a) * 46 - 16, 70, WM.H - 40);
      G.window(lx, ly, tw, 32, { top: '#2a1e12', bottom: '#120c06' });
      G.text(L.name, lx + tw / 2, ly + 17, { size: 18, bold: true, align: 'center', baseline: 'middle', color: G.COL.gold });
    });
  }

  function drawWorldLabel() {
    var p = F.player.tile(), best = null, bd = 4;   // name the place you are standing beside
    var LOC = WM.data.locations;
    for (var id in LOC) {
      var L = LOC[id];
      if (L.cond && !L.cond(S)) continue;   // every place is named on the map, open or not
      var d = Math.abs(L.x - p.x) + Math.abs(L.y - p.y);
      if (d < bd) { bd = d; best = L; }
    }
    if (!best) return;
    var tw = G.measure(best.name, 22, true) + 50;
    G.window((WM.W - tw) / 2, 16, tw, 48, { top: '#2a1e12', bottom: '#120c06' });
    G.text(best.name, WM.W / 2, 16 + 24 + 1, { size: 22, bold: true, align: 'center', baseline: 'middle', color: G.COL.gold });   // centred in the plate
  }

  function drawSleeper(c, a, cx, cy) {
    var b = a.bed, center = Math.round(b.x + b.w / 2 - cx), top = b.y - cy;
    var sh = a.sheet(), cw = sh.isOverride ? sh.cw : SP.CW, ch = sh.isOverride ? sh.ch : SP.CH;
    var bodyWidth = Math.min(1, (b.w - 3) / cw), bodyHeight = (b.deck - 1) / ch;
    c.save();
    c.beginPath(); c.rect(b.x + 1 - cx, top + 1, b.w - 2, b.deck - 1); c.clip();
    c.translate(center, top);
    c.scale(bodyWidth, bodyHeight);
    SP.draw(c, sh, 'down', 0, 0, sh.isOverride ? ch - 2 : SP.FOOT - 1);
    c.restore();

    T.drawBedCover(c, b, b.x - cx, top);
  }

  function drawActor(c, a, cx, cy) {
    if (a.bed) { drawSleeper(c, a, cx, cy); return; }
    var x = Math.round(a.x - cx), y = Math.round(a.y - cy + a.offY);
    y -= 5;   // everyone is drawn a few pixels up the tile, so the feet sit inside it and not on its lower border
    if (a.img) {
      var iw = a.img.width / (a.img.artScale || 1) * (a.scale || 1), ih = a.img.height / (a.img.artScale || 1) * (a.scale || 1);
      SP.shadow(c, x, Math.round(a.y - cy) - 5, iw * 0.4 / 2.1, 5);   // (soft and blurred, like everyone's)
      if (a.alpha != null) c.globalAlpha = a.alpha;
      c.save();
      if (a.dir === 'left') { c.translate(x + iw / 2, y - ih); c.scale(-1, 1); c.drawImage(a.img, 0, 0, iw, ih); }
      else c.drawImage(a.img, Math.round(x - iw / 2), Math.round(y - ih), iw, ih);
      c.restore();
      c.globalAlpha = 1;
      return;
    }
    if (a.static === 'down') { // lying (wounded / dead)
      var at = a.tile && a.tile();   // on a prisoner's pallet, along the middle of the two-tile mat
      if (at && F.map.get(at.x, at.y) === '-' && F.map.get(at.x + 1, at.y) === '-' && F.map.get(at.x - 1, at.y) !== '-') x += 8;
      SP.shadow(c, x, y - a.offY, 8);
      var lyR = a.dir === 'right';   // the side view tipped 90 degrees: head to the facing side, face up
      c.save(); c.translate(x, y - 4); c.rotate(lyR ? Math.PI / 2 : -Math.PI / 2);
      SP.draw(c, a.sheet(), lyR ? 'left' : 'right', 0, 0, 12);   // (the opposite side view, so the face turns up to the sky)
      c.restore();
      return;
    }
    if (a.static === 'swim') { // in the water to the shoulders, bobbing, a ring of ripples round him
      var by = Math.round(Math.sin(WM.time * 3 + a.x * 0.1) * 1.2);
      c.save(); c.beginPath(); c.rect(x - 24, y - 80, 48, 76 + by); c.clip();
      SP.draw(c, a.sheet(), a.dir, 0, x, y + 9 + by);
      c.restore();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x - 7, y - 4 + by, 14, 1); c.fillRect(x - 9, y - 2 + by, 3, 1); c.fillRect(x + 6, y - 2 + by, 3, 1);
      return;
    }
    if (a.static === 'sit') { // seated cross-legged on a cushion or a chair: the figure sinks and its legs fold out of sight
      var sh = a.sheet(), robe = robeColour(sh);
      SP.shadow(c, x, y - a.offY, 9);
      c.fillStyle = '#5a2a1a'; c.fillRect(x - 10, y - 4, 20, 4); c.fillStyle = '#8a4428'; c.fillRect(x - 10, y - 4, 20, 1);   // the cushion
      c.save(); c.beginPath(); c.rect(x - 24, y - 80, 48, 75); c.clip();
      SP.draw(c, sh, a.dir, 0, x, y + 3);
      c.restore();
      c.fillStyle = robe; c.fillRect(x - 8, y - 7, 16, 3); c.fillRect(x - 7, y - 8, 14, 1);   // the crossed knees under the robe
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x - 8, y - 5, 16, 1); c.fillRect(x, y - 7, 1, 2);
      return;
    }
    if (a.boat) y += boatBob(a);
    else SP.shadow(c, x, Math.round(a.y - cy) - 5, a.big ? 7 : 5);
    if (a.alpha != null) c.globalAlpha = a.alpha;
    if (a.boat === 'ride') { c.save(); c.beginPath(); c.rect(x - 24, y - 80, 48, 74); c.clip(); }   // (riding in someone else's sampan: his hull hides the legs)
    SP.draw(c, a.sheet(), a.dir, a.anim, x, y, a.moving);
    if (a.boat === 'ride') c.restore();
    c.globalAlpha = 1;
  }
  function boatBob(a) { return Math.round(Math.sin(WM.time * 2 + a.x) * 0.8); }
  // the colour of a figure's robe at the waist (front-facing frame), for drawing them seated
  function robeColour(sh) {
    if (sh.robeColour) return sh.robeColour;
    var col = '#6a5a48';
    try {
      var k = sh.artScale || 1, cw = (sh.isOverride ? sh.cw : SP.CW) * k, ch = (sh.isOverride ? sh.ch : SP.CH) * k;
      var d = sh.getContext('2d').getImageData(Math.round(cw * 1.5), Math.round(ch * 0.72), 1, 1).data;   // (middle column, down row)
      if (d[3] > 200) col = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
    } catch (e) {}
    return (sh.robeColour = col);
  }
  var EMOTES = {
    '!': function (c, x, y) { c.fillStyle = '#e03a2a'; c.fillRect(x - 1, y - 6, 2, 5); c.fillRect(x - 1, y, 2, 2); },
    '?': function (c, x, y) { c.fillStyle = '#2a5ae0'; c.fillRect(x - 2, y - 6, 4, 1); c.fillRect(x + 1, y - 5, 1, 2); c.fillRect(x, y - 3, 1, 1); c.fillRect(x - 1, y - 2, 1, 1); c.fillRect(x - 1, y, 1, 1); },
    '...': function (c, x, y) { c.fillStyle = '#333'; c.fillRect(x - 4, y - 2, 2, 2); c.fillRect(x - 1, y - 2, 2, 2); c.fillRect(x + 2, y - 2, 2, 2); },
    'note': function (c, x, y) { c.fillStyle = '#2a8a3a'; c.fillRect(x, y - 6, 1, 6); c.fillRect(x - 2, y - 1, 3, 2); c.fillRect(x + 1, y - 6, 2, 1); },
    'anger': function (c, x, y) { c.fillStyle = '#e03a2a'; c.fillRect(x - 3, y - 5, 2, 2); c.fillRect(x + 1, y - 5, 2, 2); c.fillRect(x - 3, y - 1, 2, 2); c.fillRect(x + 1, y - 1, 2, 2); },
    'sweat': function (c, x, y) { c.fillStyle = '#5aa0e0'; c.fillRect(x, y - 4, 2, 3); c.fillRect(x - 1, y - 2, 4, 2); },
    'heart': function (c, x, y) { c.fillStyle = '#e04a7a'; c.fillRect(x - 3, y - 5, 2, 2); c.fillRect(x + 1, y - 5, 2, 2); c.fillRect(x - 3, y - 4, 6, 2); c.fillRect(x - 2, y - 2, 4, 1); c.fillRect(x - 1, y - 1, 2, 1); },
    'tears': function (c, x, y) {   // weeping: two drops that fall and fall again
      var k = Math.floor(Date.now() / 110) % 5; c.fillStyle = '#5aa0e0';
      c.fillRect(x - 4, y - 6 + k, 2, 2); c.fillRect(x - 4, y - 5 + k, 1, 2);
      c.fillRect(x + 2, y - 6 + (k + 2) % 5, 2, 2); c.fillRect(x + 3, y - 5 + (k + 2) % 5, 1, 2);
    },
    'zzz': function (c, x, y) { c.fillStyle = '#5a5a8a'; c.fillRect(x - 3, y - 5, 4, 1); c.fillRect(x - 1, y - 4, 1, 1); c.fillRect(x - 2, y - 3, 1, 1); c.fillRect(x - 3, y - 2, 4, 1); }
  };
  // the Divine March: Dai Zong running on his charms kicks up a trail of dust behind his heels
  F.dust = [];
  function kickDust(p, dt) {
    if (p.boat || p.static === 'swim') return;
    p.dustT = (p.dustT || 0) - dt; if (p.dustT > 0) return;
    p.dustT = 0.025;
    var back = { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }[p.dir] || [0, 0];
    for (var i = 0; i < 3; i++) {
      F.dust.push({ x: p.x + back[0] * 5 + (Math.random() - 0.5) * 6, y: p.y - 1 + back[1] * 3 + (Math.random() - 0.5) * 3,
        vx: back[0] * (14 + Math.random() * 16) + (Math.random() - 0.5) * 10, vy: back[1] * (10 + Math.random() * 10) - 6 - Math.random() * 10,
        t: 0, life: 0.45 + Math.random() * 0.35, s: Math.random() < 0.4 ? 4 : 3 });
    }
    if (F.dust.length > 120) F.dust.splice(0, F.dust.length - 120);
  }
  function drawDust(c, cx, cy) {
    for (var i = F.dust.length - 1; i >= 0; i--) {
      var d = F.dust[i]; d.t += 1 / 60;
      if (d.t > d.life) { F.dust.splice(i, 1); continue; }
      var k = d.t / d.life, x = Math.round(d.x + d.vx * d.t - cx), y = Math.round(d.y + d.vy * d.t + 30 * d.t * d.t - cy);
      var sz = d.s + (k > 0.4 ? 1 : 0) + (k > 0.7 ? 1 : 0);   // a puff grows a little as it thins
      c.globalAlpha = k < 0.45 ? 1 : k < 0.75 ? 0.65 : 0.35;   // in hard steps, like the pixels themselves
      c.fillStyle = k < 0.3 ? '#efe2c0' : '#c8b088';
      c.fillRect(x, y, sz, sz);
      if (sz > 2) { c.fillStyle = '#a89068'; c.fillRect(x, y + sz - 1, sz, 1); }
    }
    c.globalAlpha = 1;
  }
  // a magic cloud under someone's feet (Luo Zhenren's handkerchief): soft white puffs that follow them as they rise
  F.clouds = [];
  function drawClouds(c, cx, cy) {
    if (!F.clouds.length) return;
    var t = WM.time || 0;
    F.clouds = F.clouds.filter(function (cl) { return F.actors && F.actors.indexOf(cl.a) >= 0 && cl.a.visible !== false; });
    F.clouds.forEach(function (cl) {
      var x = Math.round(cl.a.x - cx), y = Math.round(cl.a.y - cy + (cl.a.offY || 0));
      [[-9, 1, 6], [-3, 3, 7], [4, 2, 7], [10, 0, 5], [0, -1, 6]].forEach(function (p, i) {
        var bob = Math.sin(t * 3 + i) * 1.2, r = p[2] + Math.sin(t * 2 + i * 1.7) * 0.8;
        c.fillStyle = 'rgba(200,210,235,0.75)'; c.beginPath(); c.ellipse(x + p[0], y + p[1] + bob + 1, r + 1, (r + 1) * 0.55, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.ellipse(x + p[0], y + p[1] + bob - 1, r, r * 0.55, 0, 0, Math.PI * 2); c.fill();
      });
      if (Math.sin(t * 9) > 0.7) { c.fillStyle = '#fff8c0'; c.fillRect(x - 12 + Math.round((t * 37) % 24), y - 4, 1, 1); }   // a glint of magic
    });
  }
  // a building on fire: tongues of flame licking up over a rectangle of tiles, sparks and smoke rising (s.flames)
  // thrown things in flight (Zhang Qing's stones): a small pixel pebble on an arc from one point to another
  F.shots = [];
  F.throwShot = function (x0, y0, x1, y1, dur, done) { F.shots.push({ x0: x0, y0: y0, x1: x1, y1: y1, t: 0, dur: dur || 0.35, done: done }); };
  function drawShots(c, cx, cy) {
    for (var i = F.shots.length - 1; i >= 0; i--) {
      var sh = F.shots[i]; sh.t += 1 / 60;
      var k = Math.min(1, sh.t / sh.dur), x = Math.round(sh.x0 + (sh.x1 - sh.x0) * k - cx), y = Math.round(sh.y0 + (sh.y1 - sh.y0) * k - Math.sin(k * Math.PI) * 6 - cy);
      c.fillStyle = '#5a5a5a'; c.fillRect(x - 1, y - 1, 3, 3); c.fillStyle = '#b8b8b0'; c.fillRect(x - 1, y - 1, 1, 1);
      if (k >= 1) { F.shots.splice(i, 1); if (sh.done) sh.done(); }
    }
  }
  F.flames = [];
  function drawFlames(c, cx, cy) {
    if (!F.flames.length) return;
    var t = WM.time || 0;
    F.flames.forEach(function (fl) {
      if (fl.map !== F.map.id) return;
      for (var ty = fl.y; ty < fl.y + fl.h; ty++) for (var tx = fl.x; tx < fl.x + fl.w; tx++) {
        var h0 = U.hash2(tx, ty, 77), x = tx * TS - cx, y = ty * TS - cy;
        if (x < -16 || y < -40 || x > WM.LOW_W || y > WM.LOW_H + 16) continue;
        for (var k = 0; k < 3; k++) {
          var ph = t * (5 + k) + h0 * 9 + k * 2.1, fh = 8 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 9), fx = x + 2 + k * 5 + Math.round(Math.sin(ph * 1.7) * 1);
          c.fillStyle = '#c8301a'; c.fillRect(fx, y + 14 - fh, 4, fh);
          c.fillStyle = '#f08a1a'; c.fillRect(fx + 1, y + 14 - fh + 3, 2, fh - 3);
          c.fillStyle = '#ffe070'; c.fillRect(fx + 1, y + 12 - Math.round(fh / 3), 2, Math.round(fh / 3));
        }
        var sp = (t * 22 + h0 * 40) % 30;   // a spark drifting up
        c.fillStyle = 'rgba(255,200,90,' + (1 - sp / 30).toFixed(2) + ')'; c.fillRect(x + 6 + Math.round(Math.sin(t * 3 + h0 * 6) * 3), y - sp, 1, 1);
        if (h0 > 0.6) { var sm = (t * 10 + h0 * 50) % 40; c.fillStyle = 'rgba(40,30,30,' + (0.35 * (1 - sm / 40)).toFixed(2) + ')'; c.fillRect(x + 4, y - 6 - sm, 6, 4); }   // and smoke
      }
    });
  }
  // someone going into the water: a ring spreading on the surface, and spray thrown up and falling back
  F.splashes = [];
  F.splash = function (x, y) { F.splashes.push({ x: x, y: y, t: 0 }); };
  function drawSplashes(c, cx, cy) {
    for (var i = F.splashes.length - 1; i >= 0; i--) {
      var sp = F.splashes[i]; sp.t += 1 / 60;
      if (sp.t > 1.3) { F.splashes.splice(i, 1); continue; }
      var x = sp.x - cx, y = sp.y - cy, t = sp.t;
      c.globalAlpha = Math.max(0, 1 - t / 1.3); c.strokeStyle = '#f0f8ff'; c.lineWidth = 1;
      if (t < 0.35) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - 4), Math.round(y - 10 * (1 - t / 0.35)) - 2, 8, Math.round(10 * (1 - t / 0.35)) + 2); }   // the first white burst
      c.beginPath(); c.ellipse(x, y, 4 + t * 18, (4 + t * 18) * 0.35, 0, 0, Math.PI * 2); c.stroke();
      if (t > 0.25) { c.beginPath(); c.ellipse(x, y, 3 + (t - 0.25) * 14, (3 + (t - 0.25) * 14) * 0.35, 0, 0, Math.PI * 2); c.stroke(); }
      c.fillStyle = '#ffffff';
      for (var k = 0; k < 9; k++) {
        var a = Math.PI * (0.1 + k * 0.8 / 8), v = 34 + (k % 3) * 8, dx = Math.cos(a) * v * t, dy = -(Math.sin(a) * v * t) + 70 * t * t;
        if (dy < 2) { c.fillRect(Math.round(x + dx), Math.round(y + dy), 2, 2); c.fillRect(Math.round(x - dx), Math.round(y + dy), 2, 2); }   // falling back on both sides
      }
      c.globalAlpha = 1;
    }
  }

  function drawEmote(c, a, cx, cy) {
    var x = a.bed ? Math.round(a.bed.x + a.bed.w / 2 - cx) : Math.round(a.x - cx);
    var y = a.bed ? Math.round(a.bed.y - cy - 3) : Math.round(a.y - cy - 32 + a.offY);
    var b = Math.sin(WM.time * 10) > 0 ? 0 : -1;
    c.fillStyle = '#fff'; c.fillRect(x - 6, y - 8 + b, 12, 11); c.fillRect(x - 5, y - 9 + b, 10, 13);
    c.fillStyle = '#1b130e'; c.fillRect(x - 6, y - 9 + b, 1, 1);
    c.fillRect(x - 1, y + 4 + b, 2, 2);
    var fn = EMOTES[a.emote]; if (fn) fn(c, x, y + 1 + b);
  }

  function drawSnow(c) {
    if (F.snow.length < 90) for (var i = 0; i < 3; i++) F.snow.push({ x: Math.random() * WM.LOW_W, y: -4, v: 18 + Math.random() * 22, s: Math.random() < 0.3 ? 2 : 1, ph: Math.random() * 6 });
    c.fillStyle = '#ffffff';
    for (i = F.snow.length - 1; i >= 0; i--) {
      var f = F.snow[i];
      f.y += f.v / 60; f.x += Math.sin(WM.time * 1.5 + f.ph) * 0.4 - 0.2;
      if (f.y > WM.LOW_H) { F.snow.splice(i, 1); continue; }
      c.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
  }
  function drawRain(c) {
    c.strokeStyle = 'rgba(180,200,230,0.5)'; c.lineWidth = 1; c.beginPath();
    for (var i = 0; i < 70; i++) {
      var x = (U.hash2(i, 1, 5) * WM.LOW_W + WM.time * 60) % WM.LOW_W, y = (U.hash2(i, 2, 5) * WM.LOW_H + WM.time * 300) % WM.LOW_H;
      c.moveTo(x, y); c.lineTo(x - 2, y + 6);
    }
    c.stroke();
    c.fillStyle = 'rgba(20,30,50,0.18)'; c.fillRect(0, 0, WM.LOW_W, WM.LOW_H);
  }
  function drawLanternGlow(c, cx, cy) {
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < F.map.talls.length; i++) {
      var t = F.map.talls[i];
      if (F.map.get(t.x, t.y) !== 'L') continue;
      var x = t.x * TS + 8 - cx, y = t.y * TS - 6 - cy;
      var g = c.createRadialGradient(x, y, 1, x, y, 26);
      g.addColorStop(0, 'rgba(255,170,80,0.45)'); g.addColorStop(1, 'rgba(255,120,40,0)');
      c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52);
    }
    c.globalCompositeOperation = 'source-over';
  }

  F.Actor = Actor;
})();
