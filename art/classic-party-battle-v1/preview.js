'use strict';
const {poses, total} = window.BATTLE_POSES;
const byId = Object.fromEntries(poses.map(pose => [pose.id, pose]));
const $ = (id) => document.getElementById(id);
const canvas = $('battlefield');
const context = canvas.getContext('2d');
const assets = '../../assets/';
const standingScale = 5;
const loaded = new Map();
let revision = 0;

function image(url) {
  if (!loaded.has(url)) {
    const img = new Image();
    img.src = url;
    loaded.set(url, img.decode().then(() => img));
  }
  return loaded.get(url);
}

function label(pose) {
  return pose.name + (pose.outfit ? ' (' + pose.outfit + ')' : '');
}

function sprite(img, x, y, scale, footprint, flip = false) {
  const width = img.width * scale;
  const height = img.height * scale;
  context.save();
  context.translate(x, y);
  if (flip) context.scale(-1, 1);
  context.drawImage(img, -width / 2, -footprint * scale, width, height);
  context.restore();
}

async function draw() {
  const stamp = ++revision;
  const pose = byId[$('character').value];
  if (!pose) return;
  const mode = $('compare').value;
  try {
    const [bg, candidate, comparison] = await Promise.all([
      image(assets + 'backgrounds-web/' + $('background').value + '.webp'),
      image('candidates/' + pose.id + '.png'),
      mode === 'opponent' ? image(assets + 'sprites/en-bandit-battle.png') :
        mode === 'neutral' ? image('../../' + pose.standing) : Promise.resolve(null),
    ]);
    if (stamp !== revision) return;
    const y = 338;
    const x = comparison ? 618 : 480;
    context.imageSmoothingEnabled = false;
    context.drawImage(bg, 0, 0, canvas.width, canvas.height);
    if (mode === 'opponent') sprite(comparison, 342, y, 4 / 6.4, comparison.height - 7, true);
    if (mode === 'neutral') {
      const w = comparison.width / 3, h = comparison.height / 4;
      const logicalW = 24 * standingScale, logicalH = 32 * standingScale;
      context.drawImage(comparison, 0, h, w, h, 342 - logicalW / 2, y - logicalH + 3, logicalW, logicalH);
    }
    sprite(candidate, x, y, standingScale / pose.artScale, pose.footY);
    $('subject').textContent = label(pose);
    $('weapon').textContent = pose.weapon;
    $('chapter').hidden = !pose.chapter;
    if (pose.chapter) {
      $('chapter').href = pose.chapter;
      $('chapter').textContent = {direct:'Novel reference', shared:'Group equipment in the novel',
        role:'Character role in the novel'}[pose.evidence];
    }
    canvas.setAttribute('aria-label', label(pose) + ' in a left-facing combat stance');
    for (const button of $('lineup').children) {
      button.setAttribute('aria-current', button.value === pose.id ? 'true' : 'false');
    }
  } catch (error) {
    if (stamp !== revision) return;
    $('weapon').textContent = 'Could not load the battlefield or sprite.';
    console.error(error);
  }
}

$('progress').textContent = poses.length + ' of ' + total + ' poses ready for review';
for (const pose of poses) {
  $('character').add(new Option(label(pose), pose.id));
  const button = document.createElement('button');
  button.type = 'button';
  button.value = pose.id;
  button.title = label(pose);
  const thumbnail = document.createElement('span');
  thumbnail.className = 'thumbnail';
  const img = document.createElement('img');
  img.src = 'candidates/' + pose.id + '.png';
  img.alt = '';
  img.loading = 'lazy';
  img.width = pose.width;
  img.height = pose.height;
  thumbnail.append(img);
  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = label(pose);
  const weapon = document.createElement('span');
  weapon.className = 'weapon';
  weapon.textContent = pose.weapon;
  button.append(thumbnail, name, weapon);
  button.addEventListener('click', () => {
    $('character').value = pose.id;
    draw();
  });
  $('lineup').append(button);
}
for (const id of ['character', 'background', 'compare']) $(id).addEventListener('change', draw);
const requested = new URLSearchParams(location.search).get('character');
if (requested && byId[requested]) $('character').value = requested;
if (!poses.length) $('chapter').hidden = true;
draw();
