// Everything that stands on the land: the walker with its lantern and carried block, and the brass caret
// under the pointer. Drawn in world pixels, after the cross-section and the dusk.

import { HUD, PLAYER, STONE_KINDS, TILE } from '../config.js';

// A little stone block icon, used for the carried load and the HUD slot.
export function stoneIcon(ctx, x, y, size, kindName) {
  const kind = STONE_KINDS[kindName] ?? STONE_KINDS.slate;

  ctx.fillStyle = kind.seam;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = kind.face;
  ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
  ctx.fillStyle = kind.lid;
  ctx.fillRect(x + 1, y + 1, size - 2, Math.max(2, size * 0.2));

  ctx.fillStyle = kind.fleck;
  ctx.fillRect(x + size * 0.2, y + size * 0.48, size * 0.3, Math.max(1, size * 0.08));
  ctx.fillRect(x + size * 0.58, y + size * 0.66, size * 0.24, Math.max(1, size * 0.08));
}

export function drawWalker(ctx, run, art = null) {
  const walker = run.walker;
  if (!walker || walker.dead) return;

  const px = walker.x * TILE + TILE / 2;
  const foot = walker.y * TILE + TILE - 2;
  const bob = walker.leap
    ? Math.sin((1 - walker.leap.t / 0.26) * Math.PI) * 14
    : Math.sin(run.tick / 9) * (walker.ground ? 0 : 1.5);
  const top = foot - 48 - bob;

  // The lantern's warm pool on the stone.
  const pool = ctx.createRadialGradient(px, top + 16, 6, px, top + 16, 70);
  pool.addColorStop(0, 'rgba(255, 216, 150, 0.3)');
  pool.addColorStop(0.5, 'rgba(255, 200, 130, 0.08)');
  pool.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(px - 74, top - 54, 148, 148);

  ctx.fillStyle = 'rgba(8, 6, 14, 0.4)';
  ctx.fillRect(px - 16, foot - 2, 32, 4);

  const render = art?.walker;

  // The rendered kiln automaton is the walker; the drawn cloak covers a missing render.
  if (render) {
    const height = 54;
    const width = height * (render.width / render.height);

    ctx.save();
    ctx.translate(px, foot);
    ctx.scale(walker.facing < 0 ? -1 : 1, 1);
    ctx.drawImage(render, -width / 2, -height, width, height);
    ctx.restore();
  } else {
    ctx.fillStyle = '#16222a';
    ctx.fillRect(px - 11, foot - 12, 8, 12);
    ctx.fillRect(px + 3, foot - 12, 8, 12);

    ctx.fillStyle = PLAYER.cloakDark;
    ctx.fillRect(px - 15, top + 18, 30, 26);

    ctx.fillStyle = PLAYER.cloak;
    ctx.fillRect(px - 13, top + 16, 26, 24);

    ctx.fillStyle = PLAYER.trim;
    ctx.fillRect(px - 13, top + 34, 26, 3);

    ctx.fillStyle = PLAYER.hood;
    ctx.fillRect(px - 12, top + 2, 24, 16);

    ctx.fillStyle = PLAYER.face;
    ctx.fillRect(px - 9, top + 6, 18, 10);

    ctx.fillStyle = PLAYER.eye;
    const eyeX = walker.facing < 0 ? px - 7 : px + 2;
    ctx.fillRect(eyeX, top + 9, 4, 4);

    ctx.fillStyle = '#b07a48';
    ctx.fillRect(px + (walker.facing < 0 ? -18 : 14), top + 18, 4, 14);

    // The lantern swings a little as the walker moves.
    const swing = Math.sin(run.tick / 8) * 2;
    const lampX = px + (walker.facing < 0 ? -22 : 18) + swing;
    const lampY = top + 32;

    const lampGlow = ctx.createRadialGradient(lampX + 2, lampY + 3, 1, lampX + 2, lampY + 3, 18);
    lampGlow.addColorStop(0, 'rgba(255, 235, 170, 0.85)');
    lampGlow.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(lampX - 16, lampY - 15, 38, 38);

    ctx.fillStyle = '#5c3f1c';
    ctx.fillRect(lampX - 2, lampY - 1, 9, 12);
    ctx.fillStyle = PLAYER.lamp;
    ctx.fillRect(lampX, lampY + 1, 5, 7);
  }

  // A carried block rides above the hood.
  if (walker.hold) {
    const bx = px - 13;
    const by = top - 20;

    ctx.fillStyle = 'rgba(6, 4, 10, 0.35)';
    ctx.fillRect(bx + 2, by + 2, 26, 18);

    stoneIcon(ctx, bx, by, 26, run.world.kinds[walker.x]);
  }

  if (walker.leap) {
    ctx.strokeStyle = 'rgba(255, 232, 190, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px - 15, top - 4, 30, 48);
  }
}

// The pointer's cell: four brass corners, thin enough to leave the art visible.
export function drawCaret(ctx, run) {
  if (!run.aim) return;

  const px = run.aim.x * TILE;
  const py = run.aim.y * TILE;
  const arm = 9;

  ctx.strokeStyle = HUD.brass;
  ctx.lineWidth = 2;

  for (const [cx, cy] of [[px + 1, py + 1], [px + TILE - 1, py + 1], [px + 1, py + TILE - 1], [px + TILE - 1, py + TILE - 1]]) {
    const dx = cx < px + TILE / 2 ? 1 : -1;
    const dy = cy < py + TILE / 2 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  }
}
