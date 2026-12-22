/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_snapped_banner_camp.js
 * Wave S2W7B-W14 Seat 2 standalone micro-voxel clue-site wonder:
 * `c9_clu_snapped_banner_camp` (Snapped Banner Abandoned Camp).
 *
 * Tags: W-DRY
 * Ref motif: clueCatalogSpecs.js (`c9_clu_snapped_banner_camp`).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_snapped_banner_camp';
export const VOXEL_SIZE = 0.05;

const W = 144;
const H = 128;
const D = 144;

export const atmosphereProfile = Object.freeze({
  biome: 'frontier_heath_camp',
  mood: 'abandoned_patrol_dusk',
  ambientTint: 0x6b6f75,
  keyLightWarmth: 0.44,
  hazeDensity: 0.24,
  dustMotes: true,
  emissiveAccentHex: 0xd4a948,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'banner_camp_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.95 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 1.9 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.25 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'banner_camp_clue',
      kind: 'clue',
      socket: 'banner_camp_inspect',
      at: Object.freeze([0, 0.85, 1.9]),
    }),
  ]),
});

function hash2i(x, z, seed = 131) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 251) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 43) {
  const sx = x / scale;
  const sz = z / scale;
  const xi = Math.floor(sx);
  const zi = Math.floor(sz);
  const xf = smooth(sx - xi);
  const zf = smooth(sz - zi);
  const n00 = hash2i(xi, zi, seed);
  const n10 = hash2i(xi + 1, zi, seed);
  const n01 = hash2i(xi, zi + 1, seed);
  const n11 = hash2i(xi + 1, zi + 1, seed);
  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * zf;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintDirt = paint('ashlar', 0x594a3a);
  const paintDirtLight = paint('ashlar', 0x73614d);
  const paintHeath = paint('thatch', 0x57613b);
  const paintCanvas = paint('silk', 0xc9bfa8);
  const paintCanvasShade = paint('silk', 0x9e947e);
  const paintTimber = paint('timber', 0x634832);
  const paintCrate = paint('timber', 0x856242);
  const paintNavy = paint('silk', 0x243b6b);
  const paintGold = paint('metal', 0xd4a948);
  const paintAsh = paint('plaster', 0x524e4a);
  const paintStone = paint('ashlar', 0x6e6b65);
  const paintSteel = paint('metal', 0x8d97a1);

  // 1. Grounded windswept heath camp pad (y = 0..8)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 62;
      const dz = (z - cz) / 62;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 14, 17) * 0.16 - 0.08;
      if (d + warp > 1.0) continue;
      const topY = Math.max(3, Math.round(4 + (1 - d) * 3 + fbm2(x, z, 9, 41) * 2));
      for (let y = 0; y <= topY; y++) {
        const isTop = y === topY;
        const isGrass = isTop && d > 0.62 && hash2i(x, z, 73) > 0.4;
        g.set(x, y, z, isGrass ? paintHeath(x, y, z) : (isTop && hash2i(x, z, 97) > 0.55 ? paintDirtLight(x, y, z) : paintDirt(x, y, z)), 'leaf');
      }
    }
  }

  // 2. Half-collapsed canvas army tent (rear-left)
  const tx = Math.round(cx - 20);
  const tz = Math.round(cz - 14);
  for (let z = tz - 26; z <= tz + 26; z++) {
    const zNorm = (z - (tz - 26)) / 52; // 0 rear (standing) .. 1 front (sagging/collapsed)
    const ridgeY = Math.round(42 - zNorm * 16 + Math.sin(zNorm * Math.PI) * 3);
    for (let x = tx - 24; x <= tx + 24; x++) {
      const dx = Math.abs(x - tx);
      if (dx > 22) continue;
      const slopeY = Math.max(7, Math.round(ridgeY - dx * (1.28 - zNorm * 0.35)));
      const sag = Math.round(Math.sin(dx * 0.15) * (zNorm * 3.5));
      const y = Math.max(7, slopeY - sag);
      const isTrim = dx > 19 || Math.abs(z - tz) < 2;
      g.set(x, y, z, isTrim ? paintCanvasShade(x, y, z) : paintCanvas(x, y, z), 'cloth');
      g.set(x, y - 1, z, paintCanvasShade(x, y - 1, z), 'cloth');
    }
  }
  // Exposed leaning timber ridgepole
  strand(
    g,
    [
      [tx, 7, tz - 28],
      [tx, 43, tz - 24],
      [tx + 2, 27, tz + 28],
    ],
    0x634832,
    2,
    'stone'
  );

  // 3. Snapped navy-and-gold regimental banner pole & tattered pennant
  const bx = Math.round(cx + 24);
  const bz = Math.round(cz - 10);
  // Standing lower snapped stump
  strand(
    g,
    [
      [bx, 6, bz],
      [bx - 2, 34, bz + 2],
      [bx - 5, 58, bz + 4],
    ],
    0x634832,
    2,
    'stone'
  );
  // Broken upper pole leaning down at an acute angle
  strand(
    g,
    [
      [bx - 5, 56, bz + 4],
      [bx + 12, 34, bz + 12],
      [bx + 26, 12, bz + 18],
    ],
    0x634832,
    2,
    'stone'
  );
  // Navy & gold torn banner cloth hanging from upper shaft
  for (let i = 0; i < 20; i++) {
    const px = Math.round(bx - 2 + i * 0.85);
    const pz = Math.round(bz + 5 + i * 0.42);
    const topY = Math.round(52 - i * 1.15);
    const drop = Math.max(4, Math.round(22 - i * 0.65 - (hash2i(px, i, 211) > 0.72 ? 5 : 0)));
    for (let dy = 0; dy <= drop; dy++) {
      const y = topY - dy;
      if (y < 9) break;
      const isGoldTrim = dy === 0 || dy === 1 || Math.abs(dy - 9) <= 1;
      g.set(px, y, pz, isGoldTrim ? paintGold(px, y, pz) : paintNavy(px, y, pz), isGoldTrim ? 'metal' : 'metal');
    }
  }

  // 4. Cold ash campfire ring (center foreground)
  const fx = Math.round(cx + 2);
  const fz = Math.round(cz + 18);
  for (let dz = -8; dz <= 8; dz++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 8 && d >= 5.6) {
        g.set(fx + dx, 7, fz + dz, paintStone(fx + dx, 7, fz + dz), 'stone');
        g.set(fx + dx, 8, fz + dz, paintStone(fx + dx, 8, fz + dz), 'stone');
      } else if (d < 5.6) {
        g.set(fx + dx, 7, fz + dz, paintAsh(fx + dx, 7, fz + dz), 'stone');
      }
    }
  }

  // 5. Overturned timber supply crate
  const kx = Math.round(cx + 22);
  const kz = Math.round(cz + 22);
  for (let y = 7; y <= 17; y++) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        const edge = Math.abs(dx) === 7 || Math.abs(dz) === 6 || y === 7 || y === 17;
        if (!edge && dz === 6) continue;
        g.set(kx + dx, y, kz + dz, edge ? paintTimber(kx + dx, y, kz + dz) : paintCrate(kx + dx, y, kz + dz), 'wood');
      }
    }
  }

  // 6. Dropped steel halberd lying beside the cold hearth
  strand(
    g,
    [
      [fx - 26, 8, fz + 8],
      [fx - 12, 8, fz + 18],
      [fx + 2, 8, fz + 26],
    ],
    0x634832,
    0,
    'stone'
  );
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -1; dx <= 3; dx++) {
      g.set(fx + 2 + dx, 8, fz + 26 + dz, paintSteel(fx + 2 + dx, 8, fz + 26 + dz), 'metal');
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'clue_site', 'snapped_banner_camp']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
