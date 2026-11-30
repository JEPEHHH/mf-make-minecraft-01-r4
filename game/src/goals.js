// Twelve pillars owe one oneicle each. The gate stands in the air just above the hero's own head: it
// pays only for a walker standing there empty-handed, with an empty book, and only while that cell is
// clear. A block laid over your own head is the one door you can shut from the inside.

import { BLANK, SHARD } from './config.js';

export function createGoals(world, hero) {
  const gate = { x: hero, door: world.standRow(hero) - 1 };
  const settled = new Array(world.cols).fill(false);
  let owed = world.active.length;

  function gateOpen() {
    const cell = world.at(gate.x, gate.door);
    return cell === BLANK || cell === SHARD;
  }

  return {
    gate,
    total: world.active.length,

    get remaining() {
      return owed;
    },

    gateOpen,
    settled: (column) => settled[column] === true,

    // Take the oneicle a walker carried in; a column pays once.
    pay(walker) {
      const home = walker.x === gate.x && walker.y === world.standRow(gate.x) && !walker.hold;
      if (!home || !gateOpen()) return false;

      const column = walker.from ?? gate.x;
      if (settled[column]) return false;

      settled[column] = true;
      owed -= 1;
      walker.hold = false;
      return true;
    },

    // A staged take opens with most of the spire already won.
    skip(count) {
      let left = count;

      for (let x = 0; x < world.cols && left > 0; x++) {
        if (settled[x] || x === gate.x) continue;
        settled[x] = true;
        owed -= 1;
        left -= 1;
      }
    },

    // The gate moves with the hero's head whenever the head itself moves.
    refresh() {
      gate.door = world.standRow(gate.x) - 1;
    },
  };
}
