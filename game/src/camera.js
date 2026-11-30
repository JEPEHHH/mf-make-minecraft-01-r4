// The spire is watched from a fixed gallery seat: the hero's column stays centred, the rest of the
// ten pillars spread left and right, and the HUD gutters frame the view.
import { TILE, COLS, VIEW_W } from './config.js';

const HERO_STAGE = VIEW_W / 2;

export const GUTTER = 0;

export function createCamera() {
  // A cell coordinate to a stage pixel. The whole world is shifted so the hero column lands at the centre.
  function toStage(x, hero) {
    const worldCenter = (COLS - 1) * TILE / 2;
    const offset = HERO_STAGE - (hero * TILE + TILE / 2);
    return x * TILE + offset;
  }

  // A stage pixel back to the cell under it.
  function toCell(stageX, stageY, hero) {
    const worldCenter = (COLS - 1) * TILE / 2;
    const offset = HERO_STAGE - (hero * TILE + TILE / 2);
    return {
      x: Math.floor((stageX - offset) / TILE),
      y: Math.floor(stageY / TILE),
    };
  }

  // The current horizontal shift so the HUD gutters can mirror it.
  function pan(hero) {
    const worldCenter = (COLS - 1) * TILE / 2;
    return HERO_STAGE - (hero * TILE + TILE / 2) - worldCenter;
  }

  return {
    gutter: GUTTER,
    toStage,
    toCell,
    pan,
  };
}
