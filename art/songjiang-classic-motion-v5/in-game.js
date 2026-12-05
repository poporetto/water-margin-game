'use strict';
(async function () {
  const facing = document.getElementById('preview-facing');
  const location = document.getElementById('preview-map');
  const status = document.getElementById('preview-status');
  const places = { zhugui_in: [7, 6], liangshan: [25, 32], zhugui: [9, 17] };

  async function loadSheet(src) {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = WM.util.makeCanvas(image.width, image.height);
    canvas.getContext('2d').drawImage(image, 0, 0);
    return Object.assign(canvas, { artScale: 8, isOverride: true, cw: 24, ch: 32 });
  }

  try {
    const [current, candidate] = await Promise.all([
      loadSheet('art/songjiang-classic-motion-v4/songjiang-walking.png'),
      loadSheet('art/songjiang-classic-motion-v5/songjiang-walking.png')
    ]);
    WM.boot();
    WM.S.newGame();
    WM.S.initChar('songjiang', 20);
    WM.S.setParty(['songjiang']);
    WM.state.leader = 'songjiang';
    WM.state.opts.music = 0;
    WM.state.opts.sfx = 0;

    const pause = document.getElementById('preview-pause');
    let paused = false;
    let elapsed = 0;
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.textContent = paused ? 'Play' : 'Pause';
    });

    function showLocation() {
      const field = WM.field;
      field.musicLocked = true;
      field.loadMap(location.value, ...places[location.value], facing.value, true);
      field.pendingAuto = false;
      field.nameBanner = null;

      const player = field.player;
      const original = Object.create(player);
      original.isPlayer = false;
      original.x = player.x - 17;
      original.sheet = () => current;
      player.x += 17;
      player.sheet = () => candidate;
      field.actors = [original];
    }

    location.addEventListener('change', showLocation);
    facing.addEventListener('change', () => {
      WM.field.player.dir = facing.value;
      WM.field.actors[0].dir = facing.value;
    });
    showLocation();
    WM.setScene({
      draw: () => WM.field.draw(),
      update(dt) {
        if (!paused) elapsed += dt;
        const phase = Math.floor(elapsed * 5) % 4;
        WM.field.player.anim = phase;
        WM.field.actors[0].anim = phase;
      }
    }, null, true);
    status.textContent = 'Song Jiang · Previous preview on the left, revised preview on the right';
    document.body.dataset.previewReady = 'true';
  } catch (error) {
    status.textContent = error.message;
    console.error(error);
  }
})();
