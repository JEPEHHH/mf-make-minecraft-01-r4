// Every picture the game ships with lives under game/assets, loaded through paths relative to this
// module so the folder can be served from any root. A missing file never stops the boot: the painter
// falls back to its own drawn tiles.

const NAMES = {
  blocks: {
    slate: 'block_basalt_moss.png',
    sand: 'block_kintsugi_porcelain.png',
    clay: 'block_terracotta_kiln.png',
  },
  walker: 'char_kiln_automaton.png',
  glyphTablet: 'prop_glyph_tablet.png',
  bonsai: 'prop_lantern_bonsai.png',
  gate: 'prop_portal_gate.png',
  crystal: 'prop_spire_crystal.png',
};

const PLATES = ['bg-1.png', 'bg-2.png', 'bg-3.png', 'bg-4.png'];

function href(name) {
  return new URL(`../assets/${name}`, import.meta.url).href;
}

// Resolve to the loaded image, or to null when it is absent, so a missing plate is just a plain sky.
function load(name) {
  return new Promise((resolve) => {
    const image = new Image();

    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = href(name);
  });
}

export async function loadAssets() {
  const [slate, sand, clay, walker, glyphTablet, bonsai, gate, crystal, ...plates] = await Promise.all([
    ...Object.values(NAMES.blocks).map(load),
    load(NAMES.walker),
    load(NAMES.glyphTablet),
    load(NAMES.bonsai),
    load(NAMES.gate),
    load(NAMES.crystal),
    ...PLATES.map(load),
  ]);

  return {
    blocks: { slate, sand, clay },
    walker,
    glyphTablet,
    bonsai,
    gate,
    crystal,
    plates,
  };
}
