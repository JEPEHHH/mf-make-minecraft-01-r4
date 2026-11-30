// The walker: one cell of cloak and lantern that steps along the spine of the land, hops the scars, and
// drops like anything else when the block under its feet is taken. It carries at most one thing, and a
// carried block keeps its feet still until it is laid down.

import {
  BEDROCK, BLANK, FALL_LETHAL, GRAVITY, LEAP_SECONDS, ROWS,
} from './config.js';

export function createWalker(hero) {
  const body = {
    x: hero,
    y: 0,
    vy: 0,
    hold: false,
    facing: 1,
    dead: false,
    why: '',
    leap: null,
    ground: true,
    from: undefined,
    was: undefined,
    drop: 0,
    hp: 3,
  };

  function die(reason) {
    body.dead = true;
    body.why = reason;
  }

  // Stand on top of a column, keeping whatever the walker is holding.
  function stand(world, x) {
    body.x = x;
    body.y = world.standRow(x);
    body.vy = 0;
    body.ground = true;
    body.drop = 0;
    body.leap = null;
  }

  // One deliberate sideways move: level, up one, or down one into a fall.
  function step(world, dir) {
    if (body.dead || body.leap) return { moved: false };
    body.facing = dir;

    if (body.hold && body.ground) return { moved: false, held: true };

    const next = body.x + dir;
    if (!world.inBounds(next, 0) || world.chasms[next]) return { moved: false, chasm: true };

    if (world.at(next, body.y) === BLANK) {
      body.x = next;
      body.ground = world.at(next, body.y + 1) !== BLANK;
      body.vy = 0;
      body.drop = 0;
    } else if (world.at(next, body.y - 1) === BLANK) {
      body.x = next;
      body.y -= 1;
      body.ground = true;
      body.vy = 0;
      body.drop = 0;
    } else {
      return { moved: false, wall: true };
    }

    body.from = body.was;
    body.was = next;
    return { moved: true };
  }

  // Push off the lip of a scar; the arc lasts a fixed span of seconds.
  function leap(world, dir) {
    const next = body.x + dir;

    if (body.leap || body.dead || !world.chasms[next]) return false;

    body.leap = { from: body.x, to: next, t: 0 };
    body.ground = false;
    return true;
  }

  // Finish the arc once its time is up. Returns the landing column, or null while still in the air.
  function leapStep(world, dt) {
    if (!body.leap) return null;

    body.leap.t += dt;
    if (body.leap.t < LEAP_SECONDS) return null;

    const to = body.leap.to;
    body.leap = null;
    body.x = to;
    const top = world.standRow(to);

    if (top < 0) {
      body.y = ROWS - 2;
      body.ground = false;
      body.vy = 0;
      body.drop = 0;
    } else {
      body.y = top;
      body.ground = true;
      body.vy = 0;
      body.drop = 0;
    }

    body.from = body.was;
    body.was = to;
    return to;
  }

  // Gravity in whole cells, at most four a tick. A long fall is fatal; a short one just lands.
  function fall(world, dt) {
    if (body.dead || body.leap) return;

    body.vy = Math.min(body.vy + GRAVITY * dt, 14);

    let cells = 0;
    while (body.vy >= 1 && cells < 4) {
      body.vy -= 1;
      cells += 1;

      const below = body.y + 1 < ROWS ? world.at(body.x, body.y + 1) : BEDROCK;

      if (below !== BLANK) {
        if (body.drop >= FALL_LETHAL) die('the fall broke the walker');
        body.ground = true;
        body.vy = 0;
        body.drop = 0;
        continue;
      }

      body.y += 1;
      body.ground = false;
      body.drop += 1;

      if (body.y >= ROWS - 1) {
        die('dropped off the cracked floor');
        return;
      }
    }
  }

  return {
    body,
    stand,
    step,
    leap,
    leapStep,
    fall,

    relink(world) {
      body.dead = false;
      body.why = '';
      body.hold = false;
      body.facing = 1;
      body.from = undefined;
      body.was = undefined;
      body.drop = 0;
      stand(world, hero);
    },

    // A new column under the feet without a step; the words use this.
    snap(world, x) {
      body.x = Math.max(0, Math.min(world.cols - 1, x));
      body.leap = null;
      const top = world.standRow(body.x);
      body.y = top < 0 ? ROWS - 2 : top;
      body.ground = top >= 0;
      body.vy = 0;
      body.drop = 0;
    },

    hold: (on) => {
      body.hold = on;
    },

    release() {
      body.ground = false;
      body.hold = false;
    },

    kill: die,
    alive: () => !body.dead,
    standing: () => body.ground,
    held: () => body.hold,
    getX: () => body.x,
    getY: () => body.y,
    getFrom: () => body.from,
  };
}
