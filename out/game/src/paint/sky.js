// The far half of the picture: a violet dusk, pixel clouds and the stepped silhouettes of the other
// spires. Nothing here reads the grid; it only needs the clock for drifting clouds.

import { STAGE, WORLD_X } from '../config.js';
import { hash3, unit } from '../random.js';

const { w: W, h: H } = STAGE;

// The rendered backdrop each staged take sits on, keyed by the take's name.
const PLATE_OF = { title: 0, play: 1, word: 2, gate: 3 };

// A plate drawn cover-fit, so any plate size fills the stage without stretching.
function plate(ctx, image) {
  const scale = Math.max(W / image.width, H / image.height);
  const sw = W / scale;
  const sh = H / scale;

  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, W, H);
}

// The dusk's own grade, laid over a plate so the render and the HUD share one palette.
function grade(ctx) {
  const veil = ctx.createLinearGradient(0, 0, 0, H);
  veil.addColorStop(0, 'rgba(21, 17, 46, 0.5)');
  veil.addColorStop(0.45, 'rgba(58, 36, 74, 0.18)');
  veil.addColorStop(0.8, 'rgba(165, 79, 93, 0.16)');
  veil.addColorStop(1, 'rgba(247, 185, 124, 0.12)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, H);
}

// A vertical gradient built from the dusk's five stops.
function wash(ctx) {
  const dusk = ctx.createLinearGradient(0, 0, 0, H);
  dusk.addColorStop(0, '#15112e');
  dusk.addColorStop(0.28, '#2b2148');
  dusk.addColorStop(0.52, '#5a3157');
  dusk.addColorStop(0.72, '#a54f5d');
  dusk.addColorStop(0.88, '#e39163');
  dusk.addColorStop(1, '#f7b97c');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, W, H);
}

// Forty faint stars, fixed by their own hashes.
function stars(ctx) {
  for (let i = 0; i < 46; i++) {
    const x = hash3(i, 1, 5) % W;
    const y = 10 + (hash3(i, 2, 5) % 220);
    const glow = 0.15 + unit(i, 3, 5) * 0.4;

    ctx.fillStyle = `rgba(255, 236, 208, ${glow.toFixed(3)})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
  }
}

// Block clouds: a few square slabs drifting left, darker than the sky's warm floor.
function clouds(ctx, tick) {
  for (let cloud = 0; cloud < 7; cloud++) {
    const drift = (tick * 0.22 + cloud * 173) % (W + 280);
    const x = W + 140 - drift;
    const y = 24 + (hash3(cloud, 9, 4) % 118);
    const width = 70 + (hash3(cloud, 8, 4) % 110);

    ctx.fillStyle = cloud % 2 === 0 ? 'rgba(53, 42, 84, 0.6)' : 'rgba(74, 52, 92, 0.5)';
    ctx.fillRect(x, y, width, 16);
    ctx.fillRect(x + 18, y - 12, width - 44, 14);
    ctx.fillRect(x + 34, y - 22, Math.max(24, width - 78), 12);

    ctx.fillStyle = 'rgba(255, 186, 150, 0.24)';
    ctx.fillRect(x + 18, y - 12, width - 44, 3);
    ctx.fillRect(x + 34, y - 22, Math.max(24, width - 78), 2);
  }
}

// Far spires: stepped tower silhouettes that make the foreground's crystal shafts read as a skyline.
function skyline(ctx) {
  for (let tower = 0; tower < 13; tower++) {
    const x = (tower * 109 + (hash3(tower, 12, 6) % 70)) % (W + 90) - 30;
    const width = 26 + (hash3(tower, 13, 6) % 38);
    const top = 236 + (hash3(tower, 14, 6) % 90);

    ctx.fillStyle = tower % 3 === 0 ? 'rgba(37, 29, 59, 0.9)' : 'rgba(29, 23, 48, 0.85)';
    ctx.fillRect(x, top, width, H - top);

    // A spire tip: two square shoulders and a single block above them.
    ctx.fillRect(x + 5, top - 14, width - 10, 14);
    ctx.fillRect(x + width / 2 - 4, top - 26, 8, 12);

    ctx.fillStyle = 'rgba(255, 172, 128, 0.25)';
    ctx.fillRect(x + width - 4, top - 2, 3, H - top);
  }

  const haze = ctx.createLinearGradient(0, H * 0.55, 0, H);
  haze.addColorStop(0, 'rgba(255, 176, 130, 0)');
  haze.addColorStop(0.55, 'rgba(255, 160, 120, 0.14)');
  haze.addColorStop(1, 'rgba(30, 18, 38, 0.5)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, H * 0.55, W, H * 0.45);
}

// A narrow warm column of light behind the hero, so the eye finds the gate without a grey cone.
function heroShaft(ctx, x) {
  const beam = ctx.createLinearGradient(0, 0, 0, H * 0.8);
  beam.addColorStop(0, 'rgba(255, 236, 190, 0.12)');
  beam.addColorStop(1, 'rgba(255, 226, 170, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(x - 24, 0, 48, H * 0.8);
}

export function drawSky(ctx, run, art = null) {
  const rendered = art?.plates?.[PLATE_OF[run.stage]];

  // A rendered plate carries the skyline; the painted sky covers a missing one.
  if (rendered) {
    plate(ctx, rendered);
    grade(ctx);
    stars(ctx);
    clouds(ctx, run.tick);
    return;
  }

  wash(ctx);
  stars(ctx);
  clouds(ctx, run.tick);
  skyline(ctx);
  if (run.world) heroShaft(ctx, WORLD_X + (run.hero + 0.5) * 40);
}
