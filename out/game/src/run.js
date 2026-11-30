// The run itself. It owns one world, one walker and one book, and turns clicks, keys and the dusk clock
// into changes on the grid. Nothing here paints; the scene reads this object and its particles.

import {
  BLANK, CARRIED_TIME, COLS, DUSK_EVERY, DUSK_WARN, GLYPH, GLYPH_PALETTE, GRIND_LIMIT, KIND_NAMES,
  MAX_RUNES, ROWS, SHARD, SKY_ROW, STONE, TILE, CHASM_MARK,
} from './config.js';
import { hash3 } from './random.js';
import { createWorld } from './world.js';
import { createWalker } from './walker.js';
import { createSpells } from './spells.js';
import { createGoals } from './goals.js';
import { createParticles } from './particles.js';
import { MODE } from './modes.js';
import { sound } from './audio.js';

const BEST_KEY = 'sandcipher.best.v2';
const FINISH_BONUS = 40;
const GLYPH_VALUE = 3;

// The nearest shaft to a wished-for column, so a take can name any column and still start on a pillar.
function nearestShaft(world, column) {
  return world.active.reduce((best, x) => (
    Math.abs(x - column) < Math.abs(best - column) ? x : best
  ), world.active[0]);
}

export function createRun(seed = 31) {
  const run = {
    seed,
    mode: MODE.title,
    tick: 0,
    time: 0,
    hero: 0,
    heroKind: 'slate',
    world: null,
    walker: null,
    mover: null,
    spells: null,
    goals: null,
    dusk: DUSK_EVERY,
    night: 0,
    threats: [],
    rune: 0,
    carryClock: 0,
    swing: 9,
    sway: 0,
    runed: 0,
    spent: 0,
    casts: 0,
    lastWord: null,
    line: '',
    lineT: 0,
    aim: null,
    hurt: 0,
    binds: 0,
    score: 0,
    best: 0,
    fx: createParticles(seed),
  };

  function note(text) {
    run.line = text;
    run.lineT = 2.1;
  }

  // Two targets for the coming dusk, rolled from a rotating index so every pillar is reached in time.
  function rollThreats() {
    const first = (run.rune * 5 + 3) % COLS;
    const second = (first + 9 + (run.rune % 3)) % COLS;

    run.threats = [
      { x: first, y: run.world.headOf(first) },
      { x: second, y: run.world.headOf(second) },
    ];
  }

  function refreshThreats() {
    for (const threat of run.threats) threat.y = run.world.headOf(threat.x);
  }

  // --- the actions on the world ------------------------------------------------------------------

  function readGlyph(x, y) {
    run.spells.write(run.world.glyphAt(x, y));
    run.world.set(x, y, BLANK);
    run.runed += 1;
    run.fx.spark(x, y, GLYPH_PALETTE[run.world.glyphAt(x, y) % GLYPH_PALETTE.length].tint);
    sound.read();
  }

  // A oneicle is lifted straight out of its cell; a hole under your feet is a hole you fall through.
  function takeOneicle(x, y) {
    run.world.set(x, y, BLANK);
    run.carryClock = CARRIED_TIME;
    run.fx.spark(x, y, '#bdf6ff');
    note('the oneicle comes free: reach a bare gate with it');

    if (run.walker.x === x && run.walker.y + 1 === y) {
      run.walker.y += 1;
      run.walker.ground = false;
    }

    sound.oneicle();
  }

  function bindGlyph(x, y) {
    const id = x === run.hero
      ? hash3(x, y, run.seed) % 8
      : hash3(x, y, run.seed) % 8;

    run.world.set(x, y, GLYPH, id);
    run.binds += 1;
    run.sway = 0.07;
    sound.bind();
  }

  function placeGlyph(x, y) {
    if (x !== run.hero && !run.world.canBind(x, y)) {
      note('a glyph only holds in open sky');
      sound.refuse();
      return;
    }

    bindGlyph(x, y);
  }

  // Cut one block. Anything written or carried on it comes down with it.
  function breakBlock(x, y) {
    if (!run.world.canCut(x, y)) return;

    const above = run.world.at(x, y - 1);
    run.world.set(x, y, BLANK);
    run.fx.chips(x, y, ['#8d6a44', '#5c4a35', '#c9a374']);

    if (above === GLYPH) breakBlock(x, y - 1);
    else if (above === SHARD) run.world.set(x, y - 1, BLANK);

    if (run.walker.x === x && run.walker.y + 1 === y) run.mover.release();
    sound.bite();
  }

  // Left click: read, take, place, stack a glyph on a block, or mine.
  function attack(cell) {
    if (run.mode !== MODE.run || run.walker.dead || !cell) return;
    run.swing = 0;

    const { x, y } = cell;
    if (!run.world.inBounds(x, y) || y <= SKY_ROW) return;

    const type = run.world.at(x, y);

    if (type === GLYPH) {
      const tint = GLYPH_PALETTE[run.world.glyphAt(x, y) % GLYPH_PALETTE.length].tint;
      run.spells.write(run.world.glyphAt(x, y));
      run.world.set(x, y, BLANK);
      run.runed += 1;
      run.fx.spark(x, y, tint);
      sound.read();
      return;
    }

    if (type === SHARD) {
      takeOneicle(x, y);
      return;
    }

    if (type === BLANK) {
      placeGlyph(x, y);
      return;
    }

    if (run.world.at(x, y - 1) === BLANK) {
      const tint = GLYPH_PALETTE[hash3(x, y, run.seed) % 8].tint;
      bindGlyph(x, y - 1);
      run.fx.spark(x, y - 1, tint);
      return;
    }

    breakBlock(x, y);
  }

  // Right click: spiral the highest thing off a column.
  function spiral(cell) {
    if (run.mode !== MODE.run || run.walker.dead || !cell) return;
    run.swing = 0;

    const x = cell.x;
    if (!run.world.inBounds(x, 0)) return;

    if (run.world.chasms[x]) {
      note('scarred through: nothing left to turn');
      sound.refuse();
      return;
    }

    const head = run.world.headOf(x);
    const type = run.world.at(x, head);

    if (type === GLYPH) {
      note('a glyph caps it: read the cap first');
      sound.refuse();
      return;
    }

    if (type === SHARD) {
      takeOneicle(x, head);
      note('the spiral turns and the oneicle is in hand');
      return;
    }

    breakBlock(x, head);
    note(`the head of pillar ${x + 1} comes off`);
  }

  // Coming to rest sets a foot block under the walker when there is none.
  function settle() {
    if (run.mode !== MODE.run || run.walker.dead) return;

    const w = run.walker;
    if (!w.ground || w.leap) return;

    const under = w.y + 1;
    const type = under < ROWS ? run.world.at(w.x, under) : BLANK;
    if (type === BLANK || type === GLYPH) {
      run.world.set(w.x, under, STONE, 0);
      run.world.surface[w.x] = run.world.bodyTop(w.x);
    }
  }

  // The gate checks for a walker home, empty-handed with an empty book, under a clear door.
  function giveAtGate() {
    const w = run.walker;
    if (run.mode !== MODE.run || w.dead) return false;

    const home = w.x === run.goals.gate.x && w.y === run.world.standRow(run.goals.gate.x);
    if (home && !w.hold && run.spells.size() === 0) {
      const wasOpen = run.goals.gateOpen();
      const paid = run.goals.pay(w);

      if (paid) {
        run.fx.spark(run.goals.gate.x, run.goals.gate.door, '#ffe1a0');
        sound.home();
        note(`${run.goals.total - run.goals.remaining} of ${run.goals.total} oneicles home`);
        if (run.goals.remaining === 0) close('win');

        return true;
      }

      if (!wasOpen) note('a block sits over the gate: lift it out');
    }

    return false;
  }

  // --- the clocks --------------------------------------------------------------------------------

  // The dusk countdown. The last seconds glow, then two pillar heads are bitten.
  function duskClock(dt) {
    run.dusk -= dt;

    const warning = run.dusk > 0 && run.dusk <= DUSK_WARN;
    run.night = warning
      ? Math.min(1, (1 - run.dusk / DUSK_WARN) * 1.4)
      : Math.max(0, run.night - dt * 1.8);

    if (run.dusk > 0) return;

    run.dusk += DUSK_EVERY;
    run.rune += 1;
    sound.bite();

    for (const threat of run.threats) {
      const outcome = run.world.bite(threat.x);

      if (outcome === 'scared') note(`pillar ${threat.x + 1} is scarred through`);
      else if (outcome === 'ground') note(`dusk: the head of pillar ${threat.x + 1} falls`);
      else if (outcome === 'lost') note(`dusk: pillar ${threat.x + 1} was already a hole`);
    }

    rollThreats();
    run.goals.refresh();
  }

  // --- walking and the words ---------------------------------------------------------------------

  function walk(dir) {
    if (run.mode === MODE.pause) run.mode = MODE.run;
    if (run.mode !== MODE.run || run.walker.dead || run.walker.leap) return;

    if (run.walker.hold && run.walker.ground) {
      note('a block in hand: lay it down before walking');
      return;
    }

    const result = run.mover.step(run.world, dir);
    run.sway = 0.12;

    if (result.chasm) note('a scar in the way: SPACE leaps it');
    if (result.moved) giveAtGate();
  }

  function jump() {
    if (run.mode !== MODE.run || run.walker.dead || run.walker.leap) return;

    const ahead = run.walker.x + run.walker.facing;

    if (run.world.chasms[ahead]) {
      run.walker.hold = false;
      run.mover.leap(run.world, run.walker.facing);
      sound.leap();
      return;
    }

    run.walker.facing = run.walker.facing || 1;
    const result = run.mover.step(run.world, run.walker.facing);
    if (result.moved) run.sway = 0.16;
    giveAtGate();
  }

  // One word, one change. The table keeps the eight effects beside their names.
  const EFFECTS = {
    breach() {
      for (const column of [run.walker.x + run.walker.facing, run.walker.x - run.walker.facing]) {
        if (!run.world.inBounds(column, 0)) continue;
        const head = run.world.headOf(column);
        if (run.world.at(column, head) === BLANK) continue;
        breakBlock(column, head);
        return;
      }
    },

    mend() {
      const door = run.goals.gate.door;
      for (let y = door; y > SKY_ROW; y--) {
        const type = run.world.at(run.hero, y);
        if (type === GLYPH || type === SHARD) run.world.set(run.hero, y, BLANK);
      }
      run.goals.refresh();
    },

    lift() {
      run.walker.y = Math.max(SKY_ROW + 1, run.walker.y - 3);
      run.walker.vy = 0;
    },

    pierce() {
      const w = run.walker;
      for (let y = w.y + 2; y < Math.min(ROWS, w.y + 6); y++) {
        if (run.world.at(w.x, y) === SHARD) {
          run.world.set(w.x, y, BLANK);
          run.carryClock = CARRIED_TIME;
        } else if (run.world.canCut(w.x, y)) {
          run.world.set(w.x, y, BLANK);
        }
      }
    },

    plank() {
      run.world.set(run.walker.x, run.walker.y + 1, STONE, 0);
      run.walker.hold = true;
      run.walker.ground = true;
      run.carryClock = CARRIED_TIME;
    },

    purge() {
      run.mover.snap(run.world, run.hero);
    },

    blaze() {
      run.world.scar(run.walker.x);
      run.goals.refresh();
    },

    quench() {
      const w = run.walker;
      if (!run.world.chasms[w.x]) {
        note('no chasm underfoot');
        return;
      }

      run.world.revive(w.x);
      run.mover.snap(run.world, w.x);
    },
  };

  function press() {
    if (run.mode !== MODE.run) return;

    run.spells.prune();
    if (run.spells.size() < 4) {
      note(`a word is four glyphs; the book holds ${run.spells.size()}`);
      sound.fizzle();
      return;
    }

    const word = run.spells.cast();
    if (word === null) {
      note('those four glyphs spell nothing');
      sound.fizzle();
      return;
    }

    run.casts += 1;
    run.spent += word.cost + 4;
    run.lastWord = word;
    run.swing = 0;
    sound.spell();

    EFFECTS[word.id]?.();
    note(`${word.name}: ${word.hint}`);
  }

  // --- the fixed step ----------------------------------------------------------------------------

  function close(how) {
    if (how === 'win') {
      run.mode = MODE.win;
      run.score = Math.max(0, run.runed * GLYPH_VALUE - run.spent + FINISH_BONUS);
      if (run.score > run.best) {
        run.best = run.score;
        try {
          window.localStorage.setItem(BEST_KEY, String(run.score));
        } catch {
          note('score not kept, storage is off');
        }
      }
      sound.win();
      return;
    }

    run.mode = MODE.lost;
    sound.fall();
  }

  function step(dt) {
    run.tick += 1;
    if (run.mode !== MODE.run) return;

    if (run.walker.dead) {
      run.hurt = Math.min(1, run.hurt + dt / 0.45);
      if (run.hurt >= 1) close('lost');
      return;
    }

    run.swing = Math.min(9, run.swing + dt);
    run.sway *= 0.88;
    if (run.lineT > 0) run.lineT -= dt;

    duskClock(dt);
    if (run.mode !== MODE.run) return;

    if (run.carryClock > 0) {
      run.carryClock -= dt;
      if (run.carryClock <= 0 && run.walker.hold) {
        run.walker.hold = false;
        note('the block slips out of your hands');
      }
    }

    run.spells.prune();

    const airborne = !run.walker.ground || run.walker.leap;

    run.mover.leapStep(run.world, dt);
    run.mover.fall(run.world, dt);

    if (airborne && run.walker.ground && !run.walker.dead) {
      run.fx.dust(run.walker.x, run.walker.y);
    }

    settle();
    refreshThreats();
    run.fx.update(dt);
  }

  // --- a new spire -------------------------------------------------------------------------------

  function begin(worldSeed, wishedHero) {
    const world = createWorld(worldSeed);
    const hero = nearestShaft(world, wishedHero ?? worldSeed % COLS);
    const mover = createWalker(hero);

    run.world = world;
    run.hero = hero;
    run.heroKind = world.kinds[hero];
    run.walker = mover.body;
    run.mover = mover;
    run.spells = createSpells(() => run.tick);
    run.goals = createGoals(world, hero);

    mover.relink(world);
    run.goals.refresh();

    // The hero's own oneicle is taken before the first frame: the first walk home pays for it.
    const shard = world.shardRow[hero];
    if (shard >= 0 && world.at(hero, shard) === SHARD) world.set(hero, shard, BLANK);

    run.world.surface[hero] = world.bodyTop(hero);

    run.mode = MODE.run;
    run.tick = 0;
    run.time = 0;
    run.dusk = DUSK_EVERY;
    run.night = 0;
    run.rune = 0;
    run.carryClock = CARRIED_TIME;
    run.swing = 9;
    run.sway = 0;
    run.runed = 0;
    run.spent = 0;
    run.casts = 0;
    run.lastWord = null;
    run.line = '';
    run.lineT = 0;
    run.aim = null;
    run.hurt = 0;
    run.binds = 0;
    run.score = 0;
    run.goals.refresh();
    rollThreats();

    note('carry the oneicles home through the bare gate');
    return run;
  }

  function toTitle(worldSeed) {
    begin(worldSeed, worldSeed % COLS);
    run.mode = MODE.title;
    run.dusk = 2.2;
    run.night = 0.7;
    return run;
  }

  function confirm() {
    if (run.mode === MODE.title || run.mode === MODE.win || run.mode === MODE.lost) {
      begin((run.seed * 7 + 13) >>> 0, undefined);
      return;
    }

    if (run.mode === MODE.pause) run.mode = MODE.run;
  }

  function readBest() {
    try {
      run.best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      run.best = 0;
    }
  }

  run.note = note;
  run.begin = begin;
  run.toTitle = toTitle;
  run.confirm = confirm;
  run.readBest = readBest;
  run.attack = attack;
  run.spiral = spiral;
  run.walk = walk;
  run.jump = jump;
  run.press = press;
  run.step = step;
  run.settle = settle;
  run.bind = bindGlyph;
  run.dig = breakBlock;
  run.refreshGoals = () => run.goals.refresh();
  run.readBest();

  run.input = (action) => {
    if (run.mode !== MODE.run) {
      if (action.click === 1) confirm();
      return;
    }

    if (run.walker.dead) return;
    if (action.click === 1) attack(action.cell);
    if (action.click === 2) spiral(action.cell);
  };

  run.setAim = (cell) => {
    run.aim = cell;
  };

  return run;
}

export const RUNE_CAP = MAX_RUNES;
export const GRIND = GRIND_LIMIT;
export const KINDS = KIND_NAMES;
export const CHASM_HP = CHASM_MARK;
export const WORLD_ROWS = ROWS;
export const CELL = TILE;
