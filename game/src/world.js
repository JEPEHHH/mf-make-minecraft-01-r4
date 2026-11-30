// The spire, grown from one seed: a wide cross-section of ochre rock with twelve shafts, each carrying a
// floating glyph stack and a oneicle above it. The grid is the only truth; every rule about light,
// building, biting and scarring is asked of it here.

import {
  BEDROCK, BLANK, BED_ROW, COLS, GLYPH, GRAVE_DEPTH, GRIND_LIMIT, KIND_NAMES, ROWS, SHARD, SKY_ROW,
  STONE, TILE,
} from './config.js';
import { clamp, createRandom, hash3, pick } from './random.js';

const OPEN = new Set([BLANK, GLYPH, SHARD]);
const OUTSIDE = STONE;

export function createWorld(seed) {
  const random = createRandom(seed);

  const grid = [];
  const glyphIds = [];
  const kinds = [];
  const surface = [];
  const origin = [];
  const chasms = [];
  const standing = [];
  const bites = [];
  const shafts = new Set();
  const shardRow = [];

  // A slow wave gives the land its rolling back; two passes keep every step walkable.
  const phase = random() * Math.PI * 2;

  for (let x = 0; x < COLS; x++) {
    const wave = Math.sin(x * 0.62 + phase) * 1.05 + Math.sin(x * 0.23 + phase * 1.7) * 0.6;
    surface[x] = clamp(Math.round(8 + wave), 7, 9);
    kinds[x] = KIND_NAMES[hash3(x, 3, seed) % KIND_NAMES.length];
    chasms[x] = false;
    standing[x] = true;
    bites[x] = 0;
    shardRow[x] = -1;
    grid[x] = new Array(ROWS).fill(BLANK);
    glyphIds[x] = new Array(ROWS).fill(0);
  }

  for (let pass = 0; pass < 3; pass++) {
    for (let x = 1; x < COLS; x++) {
      const gap = surface[x] - surface[x - 1];
      if (gap > 1) surface[x] = surface[x - 1] + 1;
      if (gap < -1) surface[x] = surface[x - 1] - 1;
    }
  }

  // The bed, the stone body, then the floating stack and the oneicle over every other shaft.
  for (let x = 0; x < COLS; x++) {
    origin[x] = surface[x];
    grid[x][BED_ROW] = BEDROCK;

    for (let y = surface[x]; y < BED_ROW; y++) grid[x][y] = STONE;

    if (x % 2 === 1) {
      shafts.add(x);

      const stackLow = surface[x] - 3;
      const stackHigh = surface[x] - 4;

      for (let y = stackHigh; y <= stackLow; y++) {
        grid[x][y] = GLYPH;
        glyphIds[x][y] = hash3(x, y, seed) % 8;
      }

      shardRow[x] = surface[x] - 5;
      grid[x][shardRow[x]] = SHARD;
    }
  }

  function inBounds(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS;
  }

  function at(x, y) {
    return inBounds(x, y) ? grid[x][y] : OUTSIDE;
  }

  function glyphAt(x, y) {
    return inBounds(x, y) ? glyphIds[x][y] : 0;
  }

  function set(x, y, type, glyphId = 0) {
    if (!inBounds(x, y)) return;
    grid[x][y] = type;
    glyphIds[x][y] = glyphId;
  }

  function isOpen(x, y) {
    return OPEN.has(at(x, y));
  }

  // The first stone of a column, ignoring the floating stack.
  function bodyTop(x) {
    for (let y = 0; y < ROWS; y++) {
      if (grid[x][y] === STONE) return y;
    }
    return BED_ROW;
  }

  // The highest cell of any kind: a oneicle, a glyph or the head of the body.
  function headOf(x) {
    for (let y = 0; y < ROWS; y++) {
      if (grid[x][y] !== BLANK && grid[x][y] !== BEDROCK) return y;
    }
    return BED_ROW;
  }

  // Where a walker stands on this column, or -1 when the column is a void.
  function standRow(x) {
    if (chasms[x]) return -1;
    return bodyTop(x) - 1;
  }

  // No stone between the sky and this cell.
  function seesSky(x, y) {
    for (let row = SKY_ROW + 1; row < y; row++) {
      if (!isOpen(x, row)) return false;
    }
    return true;
  }

  // A glyph holds only in a column of open air, and only where the first thing under it is open too.
  function canBind(x, y) {
    if (!inBounds(x, y)) return false;
    if (y <= SKY_ROW || y >= BED_ROW) return false;
    if (grid[x][y] !== BLANK) return false;
    if (chasms[x] || !seesSky(x, y)) return false;

    for (let row = y + 1; row < ROWS; row++) {
      if (grid[x][row] === BLANK) continue;
      return isOpen(x, row);
    }

    return false;
  }

  function canCut(x, y) {
    const type = at(x, y);
    return type !== BLANK && type !== BEDROCK && !chasms[x];
  }

  // Dusk takes the highest stone of a column. Running into the grave line scars the whole shaft; the
  // glyphs and oneicle it was carrying are left hanging in the air.
  function bite(x) {
    if (!standing[x]) return 'lost';
    if (chasms[x]) return 'scared';

    if (bites[x] >= GRIND_LIMIT) {
      scar(x);
      return 'scared';
    }

    const grave = origin[x] - GRAVE_DEPTH;

    for (let y = SKY_ROW + 1; y < ROWS; y++) {
      if (grid[x][y] !== STONE) continue;

      bites[x] += 1;
      grid[x][y] = BLANK;
      glyphIds[x][y] = 0;
      surface[x] = bodyTop(x);

      if (y <= grave) {
        scar(x);
        return 'scared';
      }

      return 'ground';
    }

    return 'none';
  }

  // A scarred column is a hole clean through the land.
  function scar(x) {
    chasms[x] = true;
    standing[x] = false;

    for (let y = 0; y < ROWS; y++) {
      grid[x][y] = BLANK;
      glyphIds[x][y] = 0;
    }
  }

  function revive(x) {
    chasms[x] = false;
    standing[x] = true;
    bites[x] = 0;

    const top = origin[x];
    grid[x][BED_ROW] = BEDROCK;
    for (let y = top; y < BED_ROW; y++) grid[x][y] = STONE;
    surface[x] = top;
  }

  return {
    seed,
    cols: COLS,
    rows: ROWS,
    tile: TILE,
    grid,
    glyphIds,
    kinds,
    surface,
    origin,
    chasms,
    standing,
    bites,
    shafts,
    shardRow,
    active: [...shafts],
    inBounds,
    at,
    glyphAt,
    set,
    isOpen,
    bodyTop,
    headOf,
    standRow,
    seesSky,
    canBind,
    canCut,
    bite,
    scar,
    revive,
    kindOf: (x) => kinds[clamp(x, 0, COLS - 1)],
  };
}
