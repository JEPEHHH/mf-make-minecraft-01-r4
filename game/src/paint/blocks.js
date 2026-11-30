// The near half of the picture: the land in cross-section. Every block is a square of cut stone with a
// lit lid, dark seams and its own flecks; every shaft carries a floating glyph stack and oneicle; the
// dusk reaches up out of the floor for the next two heads.

import {
  BEDROCK, BED_ROW, BLANK, CRYSTAL, DUSK_PALE, DUSK_RED, GATE_GOLD, GLYPH, GLYPH_PALETTE, ROWS, SHARD,
  STONE, STONE_KINDS, TILE, WORLD_X,
} from '../config.js';
import { hash3 } from '../random.js';

const SIGILS = [
  ['..#..', '..#..', '#####', '..#..', '..#..'],
  ['#####', '#...#', '#...#', '#...#', '#####'],
  ['..#..', '.###.', '#####', '..#..', '..#..'],
  ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  ['#####', '..#..', '..#..', '..#..', '#####'],
  ['.#.#.', '#####', '.###.', '..#..', '..#..'],
  ['###..', '#..##', '###.#', '#...#', '###..'],
  ['..#..', '.#.#.', '#...#', '.#.#.', '..#..'],
];

const FACE_ONLY = 0.8;

// A stone tile: base face, its rendered material, lit lid, seams, flecks. `depth` is how many cells below
// the surface it sits.
function stoneTile(ctx, x, y, kindName, depth, exposed, art) {
  const kind = STONE_KINDS[kindName] ?? STONE_KINDS.slate;
  const px = x * TILE;
  const py = y * TILE;

  ctx.fillStyle = kind.face;
  ctx.fillRect(px, py, TILE, TILE);

  // The render's own clay, moss or glaze, cropped past its transparent margin.
  const texture = art?.blocks?.[kindName];
  if (texture) {
    ctx.globalAlpha = 0.58;
    ctx.drawImage(texture, 44, 40, 168, 172, px, py, TILE, TILE);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = kind.lid;
  ctx.fillRect(px, py, TILE, 5);

  ctx.fillStyle = kind.seam;
  ctx.fillRect(px, py, TILE, 2);
  ctx.fillRect(px, py + TILE - 2, TILE, 2);
  ctx.fillRect(px, py, 2, TILE);
  ctx.fillRect(px + TILE - 2, py, 2, TILE);

  // Corner chips and three flecks from the cell's own hash.
  const hash = hash3(x, y, 21);
  ctx.fillStyle = kind.fleck;
  for (let fleck = 0; fleck < 3; fleck++) {
    const fx = px + 5 + ((hash >> (fleck * 5)) % 26);
    const fy = py + 9 + ((hash >> (fleck * 3)) % 24);
    ctx.fillRect(fx, fy, 3 + (fleck % 2) * 2, 2);
  }

  ctx.fillStyle = kind.seam;
  ctx.fillRect(px + 5, py + TILE - 8, 7, 2);
  ctx.fillRect(px + TILE - 13, py + TILE - 8, 6, 2);

  if (exposed) {
    ctx.fillStyle = kind.moss;
    ctx.fillRect(px + 2, py, TILE - 4, 5);
    ctx.fillRect(px + 4, py + 5, 5, 4);
    ctx.fillRect(px + 19, py + 5, 7, 3);
    ctx.fillRect(px + 30, py + 5, 4, 5);
  }

  // Deep blocks lose the sky a little more with every cell.
  if (depth > 0) {
    ctx.fillStyle = `rgba(12, 8, 22, ${Math.min(0.5, depth * 0.1).toFixed(3)})`;
    ctx.fillRect(px, py, TILE, TILE);
  }
}

// One glyph tile: pigment face, ink sigil, gloss, and a warm crown when the pointer is on it.
function glyphTile(ctx, x, y, id, aimed) {
  const palette = GLYPH_PALETTE[id % GLYPH_PALETTE.length];
  const px = x * TILE;
  const py = y * TILE;

  const glow = ctx.createRadialGradient(px + 20, py + 20, 6, px + 20, py + 20, 34);
  glow.addColorStop(0, `${palette.tint}55`);
  glow.addColorStop(1, `${palette.tint}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(px - 16, py - 16, TILE + 32, TILE + 32);

  ctx.fillStyle = palette.tint;
  ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);

  ctx.fillStyle = 'rgba(255, 250, 235, 0.26)';
  ctx.fillRect(px + 2, py + 2, TILE - 4, 6);

  ctx.fillStyle = 'rgba(12, 8, 18, 0.5)';
  ctx.fillRect(px + 2, py + 2, 2, TILE - 4);
  ctx.fillRect(px + 2, py + TILE - 4, TILE - 4, 2);
  ctx.fillRect(px + TILE - 4, py + 2, 2, TILE - 4);

  const sigil = SIGILS[id % SIGILS.length];
  ctx.fillStyle = palette.ink;
  sigil.forEach((line, row) => {
    for (let col = 0; col < 5; col++) {
      if (line[col] !== '#') continue;
      ctx.fillRect(px + 10 + col * 4, py + 11 + row * 4, 4, 4);
    }
  });

  ctx.strokeStyle = aimed ? '#fff4d6' : 'rgba(16, 10, 8, 0.6)';
  ctx.lineWidth = aimed ? 2 : 1;
  ctx.strokeRect(px + 2.5, py + 2.5, TILE - 5, TILE - 5);
}

// A oneicle: the rendered spire crystal, bobbing on its own phase over a cold halo.
function crystal(ctx, x, y, tick, art) {
  const bob = Math.sin(tick / 15 + x * 0.8) * 3;
  const cx = x * TILE + TILE / 2;
  const cy = y * TILE + TILE / 2 + bob;

  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
  halo.addColorStop(0, 'rgba(150, 240, 255, 0.4)');
  halo.addColorStop(0.55, 'rgba(120, 220, 245, 0.12)');
  halo.addColorStop(1, 'rgba(120, 220, 245, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 44, cy - 44, 88, 88);

  const render = art?.crystal;

  if (render) {
    // The top of the render is the crystal over its ring; the pedestal stays out of the cell.
    const sw = render.width * 0.92;
    const sh = render.height * 0.56;
    const height = TILE * 1.12;
    const width = height * (sw / sh);
    ctx.drawImage(
      render,
      (render.width - sw) / 2, 0, sw, sh,
      cx - width / 2, cy - height * 0.55, width, height,
    );
  } else {
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = CRYSTAL.deep;
    ctx.fillRect(-10, 12, 20, 5);

    ctx.fillStyle = CRYSTAL.mid;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(13, -4);
    ctx.lineTo(9, 14);
    ctx.lineTo(-9, 14);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = CRYSTAL.body;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(9, -3);
    ctx.lineTo(5, 12);
    ctx.lineTo(-2, 12);
    ctx.lineTo(-4, -3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = CRYSTAL.light;
    ctx.fillRect(-3, -14, 5, 12);
    ctx.fillRect(3, 2, 3, 6);
    ctx.fillStyle = CRYSTAL.glint;
    ctx.fillRect(-2, -12, 2, 4);

    ctx.restore();
  }

  // A thread of light tying the crystal to the stack below it.
  const thread = ctx.createLinearGradient(0, cy + 20, 0, y * TILE + TILE);
  thread.addColorStop(0, 'rgba(160, 240, 255, 0.22)');
  thread.addColorStop(1, 'rgba(160, 240, 255, 0)');
  ctx.fillStyle = thread;
  ctx.fillRect(cx - 2, cy + 18, 4, 34);
}

// A chasm: the land cut clean through, with a red heat far below and a jagged lip.
function chasm(ctx, x, world) {
  const px = x * TILE;
  const lip = (world.origin[x] - 1) * TILE;
  const gradient = ctx.createLinearGradient(0, lip, 0, ROWS * TILE);
  gradient.addColorStop(0, '#0b0916');
  gradient.addColorStop(0.72, '#120b1d');
  gradient.addColorStop(1, 'rgba(120, 40, 54, 0.42)');
  ctx.fillStyle = gradient;
  ctx.fillRect(px, lip, TILE, ROWS * TILE - lip);

  ctx.fillStyle = '#1a1426';
  for (let tooth = 0; tooth < 4; tooth++) {
    const side = tooth % 2 === 0 ? px : px + TILE - 6;
    ctx.fillRect(side, lip, 6, 8 + (hash3(x, tooth, 3) % 12));
  }

  ctx.fillStyle = 'rgba(255, 94, 92, 0.22)';
  ctx.fillRect(px + 8, ROWS * TILE - 12, TILE - 16, 3);
}

// The gate: a rendered portal arch around the cell above the hero's head. It burns gold when clear and
// goes red across the door when a block is sitting in it.
function gate(ctx, run, art) {
  const { x, door } = run.goals.gate;
  const px = x * TILE;
  const py = door * TILE;
  const open = run.goals.gateOpen();
  const ink = open ? GATE_GOLD : DUSK_RED;

  const light = ctx.createRadialGradient(px + 20, py + 20, 4, px + 20, py + 20, 62);
  light.addColorStop(0, open ? 'rgba(255, 210, 130, 0.3)' : 'rgba(255, 92, 92, 0.26)');
  light.addColorStop(1, 'rgba(255, 180, 110, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(px - 44, py - 44, TILE + 88, TILE + 88);

  const render = art?.gate;

  if (render) {
    const size = TILE * 2.15;
    ctx.drawImage(render, px + TILE / 2 - size / 2, py + TILE / 2 - size / 2, size, size);

    // The door cell itself: gold when open, a red lattice when something blocks it.
    if (open) {
      ctx.fillStyle = 'rgba(255, 226, 160, 0.14)';
      ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
      ctx.fillStyle = 'rgba(255, 245, 210, 0.75)';
      ctx.fillRect(px + 14, py + 8, 3, 3);
      ctx.fillRect(px + 26, py + 22, 2, 2);
    } else {
      ctx.fillStyle = 'rgba(255, 80, 84, 0.16)';
      ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
      ctx.strokeStyle = 'rgba(255, 109, 105, 0.85)';
      ctx.lineWidth = 2;
      for (let bar = 0; bar < 3; bar++) ctx.strokeRect(px + 8 + bar * 11, py + 5, 5, TILE - 10);
    }

    return;
  }

  ctx.fillStyle = ink;
  ctx.fillRect(px - 2, py - 4, 5, TILE + 8);
  ctx.fillRect(px + TILE - 3, py - 4, 5, TILE + 8);
  ctx.fillRect(px - 2, py - 8, TILE + 4, 5);
  ctx.fillRect(px - 2, py + TILE + 4, TILE + 4, 4);

  if (!open) {
    ctx.fillStyle = 'rgba(255, 109, 105, 0.75)';
    for (let bar = 0; bar < 3; bar++) ctx.fillRect(px + 9 + bar * 11, py + 4, 4, TILE - 8);
  } else {
    ctx.fillStyle = 'rgba(255, 245, 210, 0.75)';
    ctx.fillRect(px + 14, py + 8, 3, 3);
    ctx.fillRect(px + 26, py + 22, 2, 2);
  }
}

// Two standing props on the flat ground of the cross-section: a glyph tablet and a lantern bonsai. They
// are scenery only; the grid knows nothing about them.
function props(ctx, run, art) {
  const signs = [
    { image: art?.glyphTablet, x: 2, size: 1.5, tint: 'rgba(150, 236, 214, 0.16)' },
    { image: art?.bonsai, x: 21, size: 1.6, tint: 'rgba(255, 206, 130, 0.18)' },
  ];

  for (const sign of signs) {
    if (!sign.image) continue;

    const top = run.world.surface[sign.x];
    if (top < 0) continue;

    const height = TILE * sign.size * (sign.image.height / sign.image.width) * 0.9;
    const width = TILE * sign.size;
    const cx = sign.x * TILE + TILE / 2;
    const base = top * TILE + 12;

    const glow = ctx.createRadialGradient(cx, base - height / 2, 3, cx, base - height / 2, width * 1.4);
    glow.addColorStop(0, sign.tint);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - width * 1.5, base - height * 1.6, width * 3, height * 2);

    ctx.drawImage(sign.image, cx - width / 2, base - height, width, height);
  }
}

// Two coral arms rise out of the floor, one for each head the dusk is about to take.
export function drawDuskArms(ctx, run) {
  const { world } = run;
  if (!world) return;

  const strength = Math.max(0.34, Math.min(1, run.night * 1.15 + 0.22));
  const tick = run.tick;

  run.threats.forEach((threat, index) => {
    const x = threat.x * TILE + TILE / 2;
    const top = world.bodyTop(threat.x) * TILE;

    ctx.save();
    ctx.globalAlpha = strength * (0.55 + 0.45 * Math.sin(tick / 7 + index * 2));

    const beam = ctx.createLinearGradient(0, ROWS * TILE, 0, top);
    beam.addColorStop(0, 'rgba(255, 70, 80, 0)');
    beam.addColorStop(0.3, 'rgba(255, 78, 86, 0.42)');
    beam.addColorStop(0.78, 'rgba(255, 96, 92, 0.72)');
    beam.addColorStop(1, 'rgba(255, 196, 158, 0.98)');
    ctx.fillStyle = beam;

    ctx.beginPath();
    ctx.moveTo(x - 17, ROWS * TILE);

    for (let y = ROWS * TILE; y >= top; y -= 8) {
      const wobble = Math.sin(y / 24 + tick / 9 + index * 1.8) * 7;
      ctx.lineTo(x - 6 + wobble, y);
    }

    for (let y = top; y <= ROWS * TILE; y += 8) {
      const wobble = Math.sin(y / 24 + tick / 9 + index * 1.8) * 7;
      ctx.lineTo(x + 6 + wobble, y);
    }

    ctx.lineTo(x + 17, ROWS * TILE);
    ctx.closePath();
    ctx.fill();

    // Teeth at the tip, and the red line they are about to bite.
    ctx.fillStyle = DUSK_RED;
    for (let tooth = 0; tooth < 4; tooth++) {
      ctx.fillRect(x - 13 + tooth * 8, top - 6, 5, 9);
    }

    ctx.fillStyle = DUSK_PALE;
    ctx.fillRect(x - 21, top - 8, 42, 4);

    // A chevron over the head, so the threatened summit reads even at a glance.
    ctx.beginPath();
    ctx.moveTo(x - 9, top - 34);
    ctx.lineTo(x, top - 24);
    ctx.lineTo(x + 9, top - 34);
    ctx.lineTo(x + 9, top - 29);
    ctx.lineTo(x, top - 19);
    ctx.lineTo(x - 9, top - 29);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 122, 112, 0.9)';
    ctx.fill();

    const halo = ctx.createRadialGradient(x, top, 2, x, top, 44);
    halo.addColorStop(0, 'rgba(255, 198, 160, 0.55)');
    halo.addColorStop(1, 'rgba(255, 120, 110, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 48, top - 48, 96, 96);

    ctx.restore();
  });
}

// The whole cross-section, drawn in world pixels behind a translate.
export function drawWorld(ctx, run, art = null) {
  const { world } = run;
  if (!world) return;

  ctx.save();
  ctx.translate(WORLD_X, 0);

  // The void first, so every solid block covers it.
  for (let x = 0; x < world.cols; x++) {
    if (world.chasms[x]) chasm(ctx, x, world);
  }

  // Soft light under every crystal and glyph stack.
  for (let x = 0; x < world.cols; x++) {
    if (world.chasms[x]) continue;

    const shard = world.shardRow[x];
    if (shard < 0 || world.at(x, shard) !== SHARD) continue;

    const beam = ctx.createLinearGradient(0, shard * TILE, 0, world.bodyTop(x) * TILE);
    beam.addColorStop(0, 'rgba(150, 240, 255, 0.12)');
    beam.addColorStop(1, 'rgba(150, 240, 255, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(x * TILE + 10, shard * TILE, TILE - 20, (world.bodyTop(x) - shard) * TILE);
  }

  // The bed runs under every column, even a chasm's lip.
  for (let x = 0; x < world.cols; x++) {
    const px = x * TILE;
    ctx.fillStyle = '#221b2c';
    ctx.fillRect(px, BED_ROW * TILE, TILE, TILE);

    ctx.fillStyle = '#3a2f45';
    ctx.fillRect(px + 2, BED_ROW * TILE + 2, TILE - 4, 5);

    ctx.fillStyle = '#171220';
    for (let crack = 0; crack < 3; crack++) {
      const cx = px + 5 + (hash3(x, crack, 33) % 28);
      ctx.fillRect(cx, BED_ROW * TILE + 10 + (crack * 7) % 24, 2, 8);
    }
  }

  for (let x = 0; x < world.cols; x++) {
    if (world.chasms[x]) continue;

    for (let y = 0; y < ROWS; y++) {
      const type = world.at(x, y);
      if (type === BLANK) continue;

      if (type === STONE) {
        const exposed = y === world.surface[x];
        stoneTile(ctx, x, y, world.kinds[x], Math.max(0, y - world.surface[x]), exposed, art);

        // The sun sits on the right: an open right face catches its rim, an open left face stays cool.
        if (world.at(x + 1, y) === BLANK) {
          ctx.fillStyle = 'rgba(255, 196, 138, 0.4)';
          ctx.fillRect(x * TILE + TILE - 3, y * TILE + 3, 2, TILE - 6);
        }
        if (world.at(x - 1, y) === BLANK) {
          ctx.fillStyle = 'rgba(120, 190, 210, 0.18)';
          ctx.fillRect(x * TILE + 1, y * TILE + 3, 2, TILE - 6);
        }
      } else if (type === GLYPH) {
        const aimed = run.aim !== null && run.aim.x === x && run.aim.y === y;
        glyphTile(ctx, x, y, world.glyphAt(x, y), aimed);
      } else if (type === SHARD) {
        crystal(ctx, x, y, run.tick, art);
      } else if (type === BEDROCK) {
        ctx.fillStyle = '#2b2336';
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(x * TILE + 4, y * TILE + 4, TILE - 8, 3);
      }
    }
  }

  // A dotted thread from each floating stack down to its shaft, so a summit reads as a summit.
  for (let x = 0; x < world.cols; x++) {
    if (!world.shafts.has(x) || world.chasms[x]) continue;
    const shard = world.shardRow[x];
    if (shard < 0 || world.at(x, shard) !== SHARD) continue;

    const from = (world.surface[x] - 3) * TILE;
    const to = world.surface[x] * TILE;

    for (let y = from; y < to; y += 7) {
      const fade = 0.3 - ((y - from) / Math.max(1, to - from)) * 0.2;
      ctx.fillStyle = `rgba(160, 238, 255, ${fade.toFixed(3)})`;
      ctx.fillRect(x * TILE + 18, y, 4, 3);
    }
  }

  props(ctx, run, art);
  gate(ctx, run, art);
  drawDuskArms(ctx, run);

  // A dark lip down both sides, so the cross-section reads as a cut through something larger.
  const edge = ctx.createLinearGradient(0, 0, 0, ROWS * TILE);
  edge.addColorStop(0, 'rgba(10, 7, 18, 0.2)');
  edge.addColorStop(1, 'rgba(10, 7, 18, 0.7)');
  ctx.fillStyle = edge;
  ctx.fillRect(-6, 0, 6, ROWS * TILE);
  ctx.fillRect(world.cols * TILE, 0, 6, ROWS * TILE);

  ctx.restore();
}

// The door itself, drawn over the walker: a gold frame while the air is clear, a red lattice while a
// block sits in it. The portal render behind the walker gives the arch; this gives the state.
export function drawGateFront(ctx, run) {
  const { x, door } = run.goals.gate;
  const px = x * TILE;
  const py = door * TILE;
  const open = run.goals.gateOpen();
  const arm = 10;

  ctx.save();
  ctx.strokeStyle = open ? 'rgba(255, 214, 138, 0.92)' : 'rgba(255, 112, 105, 0.95)';
  ctx.lineWidth = 2;

  for (const [cx, cy, dx, dy] of [
    [px + 1, py + 1, 1, 1],
    [px + TILE - 1, py + 1, -1, 1],
    [px + 1, py + TILE - 1, 1, -1],
    [px + TILE - 1, py + TILE - 1, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  }

  if (!open) {
    ctx.fillStyle = 'rgba(255, 92, 96, 0.5)';
    for (let bar = 0; bar < 3; bar++) ctx.fillRect(px + 9 + bar * 11, py + 4, 5, TILE - 8);
  }

  ctx.restore();
}

export const GLYPH_FACE = FACE_ONLY;
