// Boot. It owns the canvas, turns pointers and keys into run actions, advances the run in fixed steps,
// and paints. `?shot=title|play|word|gate` replays a staged take, paints two frames and raises
// window.__shotReady for the screenshot runner.

import { STAGE, STEP, TILE, TAKES, WORLD_X, WORLD_Y } from './config.js';
import { createRun } from './run.js';
import { MODE } from './modes.js';
import { createPainter } from './paint/scene.js';
import { stageCover, stageTake } from './shots.js';
import { openAudio, quietAudio } from './audio.js';
import { loadAssets } from './assets.js';

const MAX_FRAME = 0.25;

const canvas = document.getElementById('view');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

// A fixed seed unless the URL names one, so two renders of one commit are the same picture.
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam >>> 0 : 31;

const run = createRun(seed);
const art = await loadAssets();
const paint = createPainter(canvas, art);
const held = new Set();

window.__run = run;
window.__shotReady = false;

// A pointer in stage pixels, and the cell under it.
function cellAt(event) {
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * STAGE.w;
  const y = ((event.clientY - box.top) / box.height) * STAGE.h;

  return {
    px: x,
    py: y,
    cell: {
      x: Math.floor((x - WORLD_X) / TILE),
      y: Math.floor((y - WORLD_Y) / TILE),
    },
  };
}

function onKey(event) {
  if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
  if (event.repeat) return;

  openAudio();

  switch (event.code) {
    case 'KeyA':
    case 'ArrowLeft':
      run.walk(-1);
      break;

    case 'KeyD':
    case 'ArrowRight':
      run.walk(1);
      break;

    case 'Space':
      if (run.mode === MODE.run) run.jump();
      else run.confirm();
      break;

    case 'KeyP':
      if (run.mode === MODE.run) run.mode = MODE.pause;
      else if (run.mode === MODE.pause) run.mode = MODE.run;
      break;

    default:
      break;
  }
}

function onPointerDown(event) {
  openAudio();

  const { cell } = cellAt(event);
  run.setAim(cell);

  if (run.mode !== MODE.run) {
    run.confirm();
    return;
  }

  if (event.button === 0) run.attack(cell);
  if (event.button === 2) run.spiral(cell);
}

function onPointerMove(event) {
  run.setAim(cellAt(event).cell);
}

function paintFrame() {
  paint.drawFrame(run);
}

function bindInput() {
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', () => run.setAim(null));
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keyup', (event) => held.delete(event.code));
}

function startLoop() {
  let previous = performance.now();
  let accumulator = 0;

  function frame(now) {
    requestAnimationFrame(frame);

    accumulator += Math.min((now - previous) / 1000, MAX_FRAME);
    previous = now;

    while (accumulator >= STEP) {
      run.step(STEP);
      accumulator -= STEP;
    }

    paintFrame();
  }

  requestAnimationFrame(frame);
}

// A staged take: replay the recipe, then paint exactly two real frames and tell the runner.
function playShot(name) {
  quietAudio(true);
  run.stage = name;

  if (name === 'title') stageCover(run, TAKES.title.seed);
  else stageTake(run, TAKES[name] ?? TAKES.play);

  let painted = 0;

  function paintTwo() {
    paintFrame();
    painted += 1;

    if (painted < 2) requestAnimationFrame(paintTwo);
    else window.__shotReady = true;
  }

  requestAnimationFrame(paintTwo);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && run.mode === MODE.run) run.mode = MODE.pause;
});

const loader = document.getElementById('loader');
if (loader) loader.classList.add('gone');

bindInput();

if (shotName) {
  playShot(shotName);
} else {
  run.stage = 'play';
  run.toTitle(seed);
  startLoop();
}

export { run, canvas };
