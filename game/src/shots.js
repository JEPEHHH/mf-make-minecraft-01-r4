// The staged takes behind ?shot=. None of them fake a frame: each one drives the real run through the
// seed, the edits and the pose the shot needs, then lets the painter take over.

import { CARRIED_TIME, DUSK_WARN } from './config.js';
import { MODE } from './modes.js';

// "x:y,x:y" into pairs, ignoring anything malformed.
function pairs(text) {
  const found = [];

  for (const token of (text ?? '').split(',')) {
    if (/^\d+:\d+$/.test(token.trim())) found.push(token.trim().split(':').map(Number));
  }

  return found;
}

function addDust(run) {
  run.fx.dust(run.walker.x, run.walker.y);
}

function poseWalk(run, take) {
  run.walker.facing = take.facing ?? 1;
  run.walker.hold = Boolean(take.carry);
  run.walker.ground = true;
  run.carryClock = take.carry ? CARRIED_TIME : 0;
  run.swing = take.swing ?? 0.2;
}

// Replay one take: seed, hero, book, edits, a block over the gate if the take wants it shut, and the
// pose the painter should hold.
export function stageTake(run, take) {
  run.begin(take.seed, take.hero);

  run.goals.skip(take.won ?? 7);

  for (const digit of (take.runes ?? '').split('')) {
    if (/^\d$/.test(digit)) run.spells.write(Number(digit));
  }

  for (const [x, y] of pairs(take.digs)) {
    if (run.world.inBounds(x, y) && run.world.canCut(x, y)) run.dig(x, y);
  }

  for (const [x, y] of pairs(take.places)) {
    if (run.world.inBounds(x, y) && run.world.canBind(x, y)) run.bind(x, y);
  }

  poseWalk(run, take);

  if (take.shut) run.bind(run.goals.gate.x, run.goals.gate.door);

  run.dusk = take.dusk ?? 2.4;
  run.night = take.night ?? (run.dusk <= DUSK_WARN ? 0.85 : 0.3);
  run.goals.refresh();

  if (take.aim) run.setAim({ x: take.aim[0], y: take.aim[1] });
  else run.setAim(null);

  if (take.line) {
    run.line = take.line;
    run.lineT = 2.4;
  }

  addDust(run);
  run.settle();
  return run;
}

// The cover: the same spire mid-dusk, two arms reaching, two heads already taken, the walker at the gate.
export function stageCover(run, seed) {
  run.begin(seed, 17);
  run.mode = MODE.title;
  run.tick = 210;
  run.goals.skip(7);
  run.dusk = 1.9;
  run.night = 0.82;

  run.threats = [
    { x: 4, y: run.world.headOf(4) },
    { x: 15, y: run.world.headOf(15) },
  ];

  for (const column of [6, 10, 21]) run.world.bite(column);

  run.walker.facing = -1;
  run.walker.hold = false;
  run.setAim(null);
  addDust(run);

  return run;
}
