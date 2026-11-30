// The HUD frames the world without covering it: the oneicle tally, the dusk countdown and the score down
// the left gutter, the runebook down the right, a round strip across the top, one line of news at the
// foot. Everything is drawn in stage pixels, so the screenshot and the screen agree.

import { DUSK_EVERY, DUSK_WARN, GLYPH_PALETTE, HUD, STAGE, WORDS } from '../config.js';
import { wordOf } from '../spells.js';
import { stoneIcon } from './actors.js';

const { w: W } = STAGE;
const LEFT = 12;
const PANEL = 136;
const RIGHT = W - LEFT - PANEL;

function face(ctx, size, weight = '', family = HUD.font) {
  ctx.font = `${weight} ${size}px ${family}`.trim();
}

function label(ctx, text, x, y, colour = HUD.dim, size = 10) {
  face(ctx, size, '600', HUD.font);
  ctx.textAlign = 'left';
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

function right(ctx, text, x, y, colour = HUD.ink, size = 11) {
  face(ctx, size, '600', HUD.mono);
  ctx.textAlign = 'right';
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

// A dark plate with a brass hairline and a small tab on the top edge.
function panel(ctx, x, y, w, h, edge = HUD.edge) {
  ctx.fillStyle = HUD.panel;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  ctx.fillStyle = HUD.brass;
  ctx.fillRect(x + 7, y, 12, 2);
}

function bar(ctx, x, y, w, h, fill, part, track = HUD.trough) {
  ctx.fillStyle = track;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, part)) * w, h);
}

// One crystal pip: a cut diamond, filled when its oneicle is home.
function pip(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#bff6ff' : HUD.unlit;
  ctx.beginPath();
  ctx.moveTo(x + 5, y);
  ctx.lineTo(x + 10, y + 5);
  ctx.lineTo(x + 5, y + 10);
  ctx.lineTo(x, y + 5);
  ctx.closePath();
  ctx.fill();

  if (filled) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 3, y + 2, 2, 2);
  }
}

function tally(ctx, run) {
  const x = LEFT;
  const y = 12;

  panel(ctx, x, y, PANEL, 214);

  label(ctx, 'ONEICLES HOME', x + 11, y + 22, HUD.dim, 9);
  face(ctx, 30, '700');
  ctx.textAlign = 'left';
  ctx.fillStyle = HUD.ink;

  const home = run.goals.total - run.goals.remaining;
  ctx.fillText(`${home}`, x + 11, y + 54);
  const homeWidth = ctx.measureText(`${home}`).width;

  face(ctx, 15, '600', HUD.mono);
  ctx.fillStyle = HUD.dim;
  ctx.fillText(`/ ${run.goals.total}`, x + 15 + homeWidth, y + 54);

  for (let index = 0; index < run.goals.total; index++) {
    pip(ctx, x + 11 + (index % 6) * 17, y + 64 + Math.floor(index / 6) * 16, index < home);
  }

  ctx.fillStyle = 'rgba(182, 161, 132, 0.28)';
  ctx.fillRect(x + 11, y + 100, PANEL - 22, 1);

  const warning = run.dusk <= DUSK_WARN;
  const seconds = Math.max(0, run.dusk);

  label(ctx, 'DUSK', x + 11, y + 120, warning ? HUD.danger : HUD.dim, 9);
  right(ctx, warning ? `${seconds.toFixed(1)}s` : `${Math.ceil(seconds)}s`, x + PANEL - 11, y + 120, warning ? HUD.danger : HUD.ink, 11);

  bar(ctx, x + 11, y + 128, PANEL - 22, 7, warning ? HUD.danger : '#e0a55e', 1 - seconds / DUSK_EVERY);

  label(ctx, 'TWO HEADS FALL', x + 11, y + 150, warning ? HUD.danger : HUD.dim, 8);

  label(ctx, 'SCORE', x + 11, y + 172, HUD.dim, 9);
  const value = Math.max(0, run.runed * 3 - run.spent + run.goals.remaining * 4);
  face(ctx, 20, '700', HUD.mono);
  ctx.textAlign = 'left';
  ctx.fillStyle = HUD.ink;
  ctx.fillText(String(value), x + 11, y + 196);
  right(ctx, `BEST ${run.best}`, x + PANEL - 11, y + 196, HUD.dim, 9);
}

function gateAndHands(ctx, run) {
  const x = LEFT;
  const y = 236;

  const open = run.goals.gateOpen();
  panel(ctx, x, y, PANEL, 26, open ? HUD.edge : 'rgba(255, 112, 105, 0.8)');

  ctx.fillStyle = open ? HUD.brass : HUD.danger;
  ctx.fillRect(x + 10, y + 9, 7, 7);

  label(ctx, open ? 'GATE OPEN' : 'GATE SHUT', x + 23, y + 17, open ? HUD.brass : HUD.danger, 10);

  const held = run.walker?.hold;
  const carrying = run.carryClock > 0;

  panel(ctx, x, y + 32, PANEL, 54, held ? HUD.brass : HUD.edge);

  ctx.fillStyle = HUD.trough;
  ctx.fillRect(x + 10, y + 42, 32, 32);

  if (held) stoneIcon(ctx, x + 13, y + 45, 26, run.world.kinds[run.walker.x]);
  else if (carrying) pip(ctx, x + 20, y + 51, true);

  label(ctx, held ? 'BLOCK IN HAND' : carrying ? 'ONEICLE IN HAND' : 'HANDS EMPTY', x + 50, y + 56, held ? HUD.brass : HUD.ink, 9);
  label(ctx, held ? 'click to lay it' : 'click to work', x + 50, y + 72, HUD.dim, 9);
}

function strip(ctx, run) {
  const left = 162;
  const width = W - left * 2;

  panel(ctx, left, 8, width, 28);
  label(ctx, 'THE SEALED SPIRE', left + 12, 26, HUD.brass, 11);
  label(ctx, '· ROUND III', left + 132, 26, HUD.dim, 10);

  const minutes = Math.floor(run.time / 60);
  const seconds = String(Math.floor(run.time % 60)).padStart(2, '0');
  right(ctx, `TIME ${minutes}:${seconds}`, left + width - 12, 26, HUD.ink, 10);

  right(ctx, run.mode === 'pause' ? 'PAUSED' : 'P TO PAUSE', left + width - 96, 26, HUD.dim, 9);
}

function book(ctx, run) {
  const x = RIGHT;
  const y = 12;

  panel(ctx, x, y, PANEL, 250, 'rgba(183, 155, 224, 0.6)');

  label(ctx, 'RUNEB00K', x + 11, y + 22, HUD.dim, 10);
  label(ctx, 'FOUR GLYPHS = ONE WORD', x + 11, y + 38, 'rgba(182, 161, 132, 0.8)', 8);

  const runes = run.spells.list();
  // Five rows fit between the header and the ON THE HEAD plate; older runes scroll off the top.
  const first = Math.max(0, runes.length - 5);

  for (let index = first; index < runes.length; index++) {
    const rune = runes[index];
    const row = index - first;
    const ry = y + 52 + row * 27;
    const palette = GLYPH_PALETTE[rune.glyph % GLYPH_PALETTE.length];

    ctx.fillStyle = palette.tint;
    ctx.fillRect(x + 11, ry, 18, 18);

    ctx.fillStyle = palette.ink;
    ctx.fillRect(x + 14, ry + 4, 12, 2);
    ctx.fillRect(x + 14, ry + 9, 12, 2);
    ctx.fillRect(x + 14, ry + 13, 5, 2);

    if (rune.word) {
      face(ctx, 10, '700', HUD.mono);
      ctx.textAlign = 'left';
      ctx.fillStyle = HUD.ink;
      ctx.fillText(rune.word.name, x + 35, ry + 13);
    }

    if (index === runes.length - 1) {
      ctx.strokeStyle = HUD.brass;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 9.5, ry - 1.5, 21, 21);
    }
  }

  if (runes.length === 0) label(ctx, 'EMPTY', x + 11, y + 62, 'rgba(182, 161, 132, 0.6)', 10);

  // The head of the book: what SPACE would fire right now.
  const head = runes.length >= 4 ? wordOf(runes.slice(-4).map((rune) => rune.glyph)) : null;
  const box = y + 194;

  ctx.fillStyle = 'rgba(183, 155, 224, 0.12)';
  ctx.fillRect(x + 11, box, PANEL - 22, 44);

  label(ctx, 'ON THE HEAD', x + 17, box + 13, HUD.dim, 8);
  face(ctx, 13, '700', HUD.mono);
  ctx.textAlign = 'left';
  ctx.fillStyle = head ? HUD.ink : 'rgba(182, 161, 132, 0.65)';
  ctx.fillText(head ? head.name : 'NO WORD', x + 17, box + 31);

  if (run.lastWord) {
    label(ctx, `LAST: ${run.lastWord.name}`, x + 17, box + 41, HUD.brass, 8);
  }

  label(ctx, 'SPACE FIRES', x + 11, y + 250 - 10, HUD.dim, 8);
}

function help(ctx) {
  const lines = ['A D  WALK', 'SPACE  LEAP', 'LMB  READ / BUILD', 'RMB  SPIRAL'];
  const x = LEFT + 4;

  lines.forEach((line, index) => {
    label(ctx, line, x, 432 + index * 12, 'rgba(247, 232, 205, 0.5)', 8);
  });
}

function news(ctx, run) {
  if (run.lineT <= 0 || !run.line) return;

  const width = 620;
  const x = (W - width) / 2;
  const y = 438;

  ctx.save();
  ctx.globalAlpha = Math.min(1, run.lineT * 1.4);
  ctx.fillStyle = 'rgba(14, 10, 22, 0.88)';
  ctx.fillRect(x, y, width, 28);
  ctx.strokeStyle = run.goals.gateOpen() ? HUD.edge : 'rgba(255, 112, 105, 0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 27);

  face(ctx, 13, '600', HUD.font);
  ctx.textAlign = 'center';
  ctx.fillStyle = HUD.ink;
  ctx.fillText(run.line, W / 2, y + 19);
  ctx.restore();
}

export function drawHud(ctx, run) {
  strip(ctx, run);
  tally(ctx, run);
  gateAndHands(ctx, run);
  book(ctx, run);
  help(ctx);
  news(ctx, run);
}

export const WORDS_ALL = WORDS;
