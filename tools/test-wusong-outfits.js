'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, ROOT } = require('./headless');

async function run() {
  const { WM } = load();
  WM.S.newGame();
  WM.S.initChar('wusong', 16);
  const { state, sprites, portraits } = WM;
  const assertLook = id => {
    assert.equal(sprites.resolveId('wusong'), id);
    assert.equal(portraits.resolveId('wusong'), id);
    assert.match(portraits.sheetUrl(id, portraits.sheetSpec(id)), new RegExp(`/${id}-expressions\\.webp$`));
  };

  state.chapter = 6;
  assertLook('wusong-traveler');
  state.chapter = 7;
  assertLook('wusong-traveler');

  const event = WM.data.events.crossslope_in.find(entry => entry.id === 'ch7_pilgrim');
  let noticed = false, exited = false;
  const silence = () => {};
  await event.run({
    lie: silence, spawn: silence, fadeIn: silence, face: silence, emote: silence,
    move: silence, jump: silence, despawn: silence, hide: silence, show: silence,
    fadeOut: silence, narrate: silence, warp: silence,
    say(speaker) {
      if (speaker === 'wusong:smile') assertLook('wusong-traveler');
    },
    flag(key) { state.flags[key] = true; },
    notice() {
      assertLook('wusong');
      noticed = true;
    },
    walkTo(actor) {
      if (actor === 'player') {
        assertLook('wusong');
        exited = true;
      }
    }
  });
  assert(noticed && exited, 'The change must be visible before Wu Song walks out');

  state.chapter = 8;
  delete state.flags.ch7_isPilgrim;
  assertLook('wusong');
  state.chapter = 7;
  assertLook('wusong-traveler');

  for (const id of ['wusong', 'wusong-traveler', 'chaijin']) {
    assert(WM.ASSETS.sprites.includes(id));
    assert.equal(WM.ASSETS.spriteScales[id], 8);
    const files = [
      `assets/sprites/${id}.png`,
      `assets/portraits/${id}-expressions.png`,
      `assets/portraits-web/${id}-expressions.webp`
    ];
    for (const file of files) {
      const master = fs.readFileSync(path.join(ROOT, file));
      assert(master.equals(fs.readFileSync(path.join(ROOT, 'docs', file))), file);
    }
    const atlas = fs.readFileSync(path.join(ROOT, files[0]));
    assert.equal(atlas.readUInt32BE(16), 576);
    assert.equal(atlas.readUInt32BE(20), 1024);
  }
  console.log('Wu Song changes outfits at the disguise scene. Both builds contain matching sprites and expression sheets.');
}

run().catch(error => { console.error(error); process.exitCode = 1; });
