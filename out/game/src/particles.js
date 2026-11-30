// Square motes, the only moving decoration the run owns: dust when the walker lands, pigment sparks when
// a glyph is read, stone chips when a block is cut. Every draw is seeded, so a staged frame is stable.

import { TILE } from './config.js';
import { hash3 } from './random.js';

const LIMIT = 180;
const DUST_LIFE = 0.62;
const SPARK_LIFE = 0.5;

export function createParticles(seed) {
  const motes = [];
  let serial = 0;

  // A fresh draw from the run's own seed, never Math.random.
  function roll() {
    serial += 1;
    return hash3(serial, seed, 91) / 4294967296;
  }

  function add(mote) {
    motes.push({ ...mote, span: mote.life });
    if (motes.length > LIMIT) motes.shift();
  }

  // A low puff that spreads both ways from a pair of feet.
  function dust(column, row) {
    for (let index = 0; index < 10; index++) {
      const side = roll() < 0.5 ? -1 : 1;
      add({
        x: column + 0.5 + (roll() - 0.5) * 0.5,
        y: row + 0.9,
        vx: side * (0.4 + roll() * 1.3),
        vy: -0.3 - roll(),
        life: DUST_LIFE * (0.65 + roll() * 0.5),
        size: 2 + Math.floor(roll() * 3),
        colour: index % 3 === 0 ? '#f0d9b0' : '#b9a07c',
        gravity: 3.2,
        glow: false,
      });
    }
  }

  // A ring of pigment with a hot white core.
  function spark(column, row, tint = '#ffd37a') {
    for (let index = 0; index < 14; index++) {
      const angle = (index / 14) * Math.PI * 2 + (roll() - 0.5) * 0.5;
      const speed = 0.8 + roll() * 1.9;
      add({
        x: column + 0.5,
        y: row + 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.35,
        life: SPARK_LIFE * (0.55 + roll() * 0.65),
        size: 2 + Math.floor(roll() * 2),
        colour: tint,
        gravity: 4.4,
        glow: true,
      });
    }
  }

  // Broken stone: a short, downward spray in the block's own colours.
  function chips(column, row, colours) {
    for (let index = 0; index < 7; index++) {
      add({
        x: column + 0.2 + roll() * 0.6,
        y: row + 0.3 + roll() * 0.4,
        vx: (roll() - 0.5) * 2.4,
        vy: -0.4 - roll() * 1.2,
        life: 0.42 + roll() * 0.3,
        size: 2 + Math.floor(roll() * 3),
        colour: colours[Math.floor(roll() * colours.length)],
        gravity: 6,
        glow: false,
      });
    }
  }

  function update(dt) {
    for (let index = motes.length - 1; index >= 0; index--) {
      const mote = motes[index];
      mote.life -= dt;

      if (mote.life <= 0) {
        motes.splice(index, 1);
        continue;
      }

      mote.vx *= 0.92;
      mote.vy += mote.gravity * dt;
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
    }
  }

  // Motes are drawn in world pixels; the scene has already translated to the world's corner.
  function paint(ctx) {
    for (const mote of motes) {
      const fade = mote.life / mote.span;
      const alpha = Math.min(1, fade * 1.7);
      const left = Math.round(mote.x * TILE - mote.size / 2);
      const top = Math.round(mote.y * TILE - mote.size / 2);

      if (mote.glow) {
        ctx.globalAlpha = alpha * 0.3;
        ctx.fillStyle = mote.colour;
        ctx.fillRect(left - 1, top - 1, mote.size + 2, mote.size + 2);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff2cb';
        ctx.fillRect(left + 1, top + 1, Math.max(1, mote.size - 2), Math.max(1, mote.size - 2));
        continue;
      }

      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = mote.colour;
      ctx.fillRect(left, top, mote.size, mote.size);
    }

    ctx.globalAlpha = 1;
  }

  return { dust, spark, chips, update, draw: paint, count: () => motes.length };
}
