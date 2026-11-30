// The full-screen cards. Each one hangs over a live frame of the spire, so even the cover is a real
// render of the world rather than a painting.

import { HUD, STAGE, TILE } from '../config.js';
import { MODE } from '../modes.js';

const { w: W, h: H } = STAGE;

function frame(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12, 9, 20, 0.88)';
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = HUD.edge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  ctx.fillStyle = HUD.brass;
  const arm = 16;
  for (const [cx, cy, dx, dy] of [
    [x + 9, y + 9, 1, 1],
    [x + w - 9, y + 9, -1, 1],
    [x + 9, y + h - 9, 1, -1],
    [x + w - 9, y + h - 9, -1, -1],
  ]) {
    ctx.fillRect(cx, cy, dx * arm, 2);
    ctx.fillRect(cx, cy, 2, dy * arm);
  }
}

function write(ctx, text, x, y, size, colour, weight = '', family = HUD.font, align = 'left') {
  ctx.font = `${weight} ${size}px ${family}`.trim();
  ctx.textAlign = align;
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

// The cover: a tall card on the left, the spire and its coming dusk on the right.
function title(ctx, run) {
  const x = 40;
  const y = 30;
  const w = 484;
  const h = 420;

  frame(ctx, x, y, w, h);

  write(ctx, 'A VOXEL SPIRE · A TWIST ON THE BLOCK WORLD', x + 30, y + 38, 10, HUD.brass, '700', HUD.mono);
  write(ctx, 'Sandcipher', x + 28, y + 104, 62, HUD.ink, '700', HUD.title);

  ctx.fillStyle = 'rgba(232, 187, 121, 0.55)';
  ctx.fillRect(x + 30, y + 122, w - 60, 1);

  const lines = [
    'Twelve pillars stand over a cracked bed,',
    'each summit holding one crystal.',
    'The dusk eats two heads every thirteen seconds.',
  ];
  lines.forEach((line, index) => write(ctx, line, x + 30, y + 152 + index * 21, 14, '#e8d7bb'));

  const rules = [
    ['RMB', 'spirals a summit loose'],
    ['LMB', 'reads a glyph, or builds with it'],
    ['SPACE', 'spells with four glyphs'],
  ];
  rules.forEach(([key, text], index) => {
    const ry = y + 226 + index * 24;
    write(ctx, key, x + 30, ry, 11, HUD.brass, '700', HUD.mono);
    write(ctx, text, x + 92, ry, 13, HUD.dim);
  });

  write(ctx, 'Build over your own gate and it shuts you out.', x + 30, y + 316, 13, '#ffb39b', '600');

  ctx.fillStyle = 'rgba(232, 187, 121, 0.18)';
  ctx.fillRect(x + 24, y + 336, w - 48, 46);

  write(ctx, 'CLICK OR PRESS SPACE TO OPEN THE SPIRE', x + 30, y + 365, 14, HUD.brass, '700', HUD.mono);
  write(ctx, run.best > 0 ? `BEST SCORE ${run.best}` : 'NO NETWORK · ONE SEED, ONE SPIRE', x + 30, y + 400, 10, HUD.dim, '', HUD.mono);
}

// The small centre plate shared by pause, win and lost.
function centre(ctx, heading, sub, lines, footnote, accent = HUD.brass) {
  const w = 520;
  const h = 236;
  const x = (W - w) / 2;
  const y = (H - h) / 2;

  frame(ctx, x, y, w, h);

  write(ctx, heading, W / 2, y + 58, 32, accent, '700', HUD.title, 'center');
  write(ctx, sub, W / 2, y + 88, 13, HUD.dim, '', HUD.font, 'center');

  lines.forEach((line, index) => {
    write(ctx, line, W / 2, y + 122 + index * 21, 13, HUD.ink, '', HUD.font, 'center');
  });

  write(ctx, footnote, W / 2, y + h - 30, 13, HUD.brass, '700', HUD.mono, 'center');
}

function pause(ctx) {
  centre(ctx, 'The spire waits', 'the dusk is held with you', ['P or SPACE carries on'], 'P');
}

function win(ctx, run) {
  const minutes = Math.floor(run.time / 60);
  const seconds = String(Math.floor(run.time % 60)).padStart(2, '0');

  centre(
    ctx,
    'The ring is wound',
    'every oneicle came home',
    [
      `SCORE ${run.score}   ·   GLYPHS ${run.runed}   ·   SPENT ${run.spent}`,
      `TIME ${minutes}:${seconds}   ·   BEST ${run.best}`,
    ],
    'SPACE STARTS ANOTHER SPIRE',
    '#ffe0a4',
  );
}

function lost(ctx, run) {
  const home = run.goals.total - run.goals.remaining;

  centre(
    ctx,
    'The walker is out',
    run.walker?.why || 'the spire keeps what it takes',
    [
      `${home} OF ${run.goals.total} ONEICLES HOME   ·   ${run.runed} GLYPHS READ`,
      `PILLARS SCARRED ${run.world.chasms.filter(Boolean).length}   ·   BLOCKS SPENT ${run.spent}`,
    ],
    'SPACE STARTS ANOTHER SPIRE',
    '#ff9a86',
  );
}

export function drawCard(ctx, run) {
  if (run.mode === MODE.title) title(ctx, run);
  else if (run.mode === MODE.pause) pause(ctx);
  else if (run.mode === MODE.win) win(ctx, run);
  else if (run.mode === MODE.lost) lost(ctx, run);
}

export const CARD_TILE = TILE;
