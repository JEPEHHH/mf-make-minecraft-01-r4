// One frame, in the only order that reads: dusk sky, the far skyline, the cut land, the gate and the
// dusk arms, the walker, its particles, a soft vignette, then the HUD or a card.

import { STAGE, WORLD_X, WORLD_Y } from '../config.js';
import { MODE } from '../modes.js';
import { drawSky } from './sky.js';
import { drawGateFront, drawWorld } from './blocks.js';
import { drawCaret, drawWalker } from './actors.js';
import { drawHud } from './hud.js';
import { drawCard } from './cards.js';

export function createPainter(canvas, art = null) {
  const ctx = canvas.getContext('2d');

  function vignette() {
    const shade = ctx.createRadialGradient(
      STAGE.w / 2, STAGE.h / 2, STAGE.h * 0.32,
      STAGE.w / 2, STAGE.h / 2, STAGE.w * 0.72,
    );
    shade.addColorStop(0, 'rgba(8, 5, 16, 0)');
    shade.addColorStop(1, 'rgba(8, 5, 16, 0.5)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  }

  function drawFrame(run) {
    const scale = canvas.width / STAGE.w;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;

    drawSky(ctx, run, art);
    drawWorld(ctx, run, art);

    ctx.save();
    ctx.translate(WORLD_X, WORLD_Y);
    drawWalker(ctx, run, art);
    drawGateFront(ctx, run);
    drawCaret(ctx, run);
    run.fx.draw(ctx);
    ctx.restore();

    // The dusk's colour rises from the floor as the clock runs down.
    if (run.night > 0) {
      const heat = ctx.createLinearGradient(0, STAGE.h * 0.45, 0, STAGE.h);
      heat.addColorStop(0, 'rgba(255, 92, 90, 0)');
      heat.addColorStop(1, `rgba(255, 76, 82, ${(0.13 * run.night).toFixed(3)})`);
      ctx.fillStyle = heat;
      ctx.fillRect(0, STAGE.h * 0.45, STAGE.w, STAGE.h * 0.55);
    }

    vignette();

    if (run.hurt > 0) {
      ctx.fillStyle = `rgba(196, 40, 34, ${(run.hurt * 0.32).toFixed(3)})`;
      ctx.fillRect(0, 0, STAGE.w, STAGE.h);
    }

    if (run.mode === MODE.run) drawHud(ctx, run);
    else drawCard(ctx, run);
  }

  return { ctx, drawFrame };
}
