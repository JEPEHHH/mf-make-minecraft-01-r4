// Every number the spire obeys lives here: the grid, the pigments, the eight words, the clocks, and the
// recipes behind the staged takes. The simulation, the painter and the screenshot stager all read this
// sheet, so the world and its picture can never disagree.

// --- the frame -------------------------------------------------------------------------------------
export const STAGE = { w: 1280, h: 480 };
export const TILE = 40;
export const COLS = 24;
export const ROWS = 12;

export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;
export const WORLD_X = (STAGE.w - WORLD_W) / 2;
export const WORLD_Y = (STAGE.h - WORLD_H) / 2;

export const STEP = 1 / 60;

// Rows 1 and up are sky the player may build in; row 0 is the ceiling line, row 11 the cracked bed.
export const SKY_ROW = 0;
export const BED_ROW = ROWS - 1;

// --- what a cell can hold --------------------------------------------------------------------------
export const BLANK = 0;
export const STONE = 1;
export const GLYPH = 2;
export const SHARD = 3;
export const BEDROCK = 4;

// A oneicle sits on every other pillar; twelve pillars owe one each.
export const ONEICLES = Math.ceil(COLS / 2);

// --- the palette -----------------------------------------------------------------------------------
// Warm ochre and clay under a violet dusk: near-Minecraft blockiness, nothing of its green-and-blue skin.
export const STONE_KINDS = {
  slate: { face: '#3a465e', lid: '#7d94b4', seam: '#1b2230', fleck: '#4d5f7d', moss: '#6fae9c' },
  sand: { face: '#ab855c', lid: '#eccb9c', seam: '#4c3624', fleck: '#8d6a44', moss: '#a8c69a' },
  clay: { face: '#93503f', lid: '#dd8f70', seam: '#3f211a', fleck: '#723b2d', moss: '#c08f74' },
};

export const KIND_NAMES = ['slate', 'sand', 'clay'];
export const BEDROCK_TINT = '#2b2333';

// One pigment pair per glyph: the face of the tile, then the ink cut into it.
export const GLYPH_PALETTE = [
  { tint: '#e0603f', ink: '#ffe9d2' },
  { tint: '#e0ac3c', ink: '#2a1d0b' },
  { tint: '#47aba4', ink: '#082221' },
  { tint: '#9a6cd6', ink: '#f4e9ff' },
  { tint: '#7fbe5b', ink: '#10240d' },
  { tint: '#e8e1c9', ink: '#26211a' },
  { tint: '#e5884a', ink: '#2b1408' },
  { tint: '#7f93ad', ink: '#0e1620' },
];

export const CRYSTAL = {
  body: '#9fe8ef',
  light: '#d9fbff',
  mid: '#62c6d8',
  deep: '#2f8ba3',
  glint: '#ffffff',
  halo: 'rgba(150, 240, 255, 0.34)',
};

export const SUN = '#ffd7a3';
export const EMBER = ['#ffbf6e', '#ff8a6a', '#ffe1a8'];
export const DUSK_RED = '#ff5d64';
export const DUSK_PALE = '#ffb09a';
export const GATE_GOLD = '#ffce78';

export const HUD = {
  ink: '#f7e8cd',
  dim: '#b6a184',
  brass: '#e8bb79',
  danger: '#ff7069',
  panel: 'rgba(14, 10, 22, 0.82)',
  edge: 'rgba(232, 187, 121, 0.62)',
  trough: '#2a2032',
  unlit: 'rgba(247, 232, 205, 0.2)',
  font: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  title: 'Georgia, "Times New Roman", serif',
};

export const PLAYER = {
  cloak: '#47b3a4',
  cloakDark: '#1e5c56',
  hood: '#2b6d66',
  trim: '#e8bb79',
  face: '#f6e4c6',
  eye: '#141a24',
  lamp: '#ffd98a',
  pack: '#8d5a2f',
};

// --- words -----------------------------------------------------------------------------------------
// Four glyphs spell one word. The column empties when a word is fired.
export const WORDS = [
  { id: 'breach', name: 'BREACH', spell: '1010', cost: 2, hint: 'breaks the head beside you' },
  { id: 'mend', name: 'MEND', spell: '2121', cost: 1, hint: 'lifts your gate out of its pile' },
  { id: 'lift', name: 'LIFT', spell: '3232', cost: 3, hint: 'climbs three blocks' },
  { id: 'pierce', name: 'PIERCE', spell: '4343', cost: 0, hint: 'drills four blocks down' },
  { id: 'plank', name: 'PLANK', spell: '5454', cost: 1, hint: 'sets a block underfoot and holds it' },
  { id: 'purge', name: 'PURGE', spell: '6565', cost: 4, hint: 'hurls you back to your pillar' },
  { id: 'blaze', name: 'BLAZE', spell: '7676', cost: 3, hint: 'drops your column into the void' },
  { id: 'quench', name: 'QUENCH', spell: '0101', cost: 2, hint: 'seals the void underfoot' },
];

// --- clocks and allowances -------------------------------------------------------------------------
export const DUSK_EVERY = 13; // seconds from one dusk to the next
export const DUSK_WARN = 3.6; // the last seconds before a bite, when the arms reach
export const CARRIED_TIME = 14;
export const RUNE_LIFE = 10;
export const MAX_RUNES = 7;
export const SPELL_WINDOW = 78;
export const CHASM_MARK = 3;
export const GRIND_LIMIT = 9;
export const GRAVE_DEPTH = 2; // bites through this much of the body scar the column
export const SCAR_GRACE = 2;

// --- the walker ------------------------------------------------------------------------------------
export const GRAVITY = 30;
export const FALL_LETHAL = 5;
export const LEAP_SECONDS = 0.26;
export const WALK_ANIM = 0.16;

export const LAMP_REACH = 3;
export const LIGHT_DEPTH = 0.085;

// --- staging ---------------------------------------------------------------------------------------
// A staged take replays the real run: seed, hero, glyphs, digs, placements, then lets the walker settle.
// Coordinates are column:row in the new grid. They are rewritten once the first render shows the frame.
export const TAKES = {
  title: { seed: 31 },
  play: {
    seed: 31, hero: 7, won: 7, runes: '0121', carry: true, facing: -1, dusk: 2.1,
    line: 'the summit turns: read its cap, then carry the oneicle home',
  },
  word: {
    seed: 31, hero: 11, won: 7, runes: '524343', dusk: 4.4,
    line: 'PIERCE is on the head: SPACE drills four blocks down',
  },
  gate: {
    seed: 31, hero: 13, won: 7, runes: '0121', carry: true, facing: -1, dusk: 1.2, shut: true,
    line: 'a glyph over your own gate: it is shut, and the dusk is close',
  },
};
