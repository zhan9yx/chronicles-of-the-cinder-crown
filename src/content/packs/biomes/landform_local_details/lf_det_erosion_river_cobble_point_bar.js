/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_river_cobble_point_bar.js
 * Wave BLD-LANDFORM-DETAIL-42 (Slice L03)
 * lf_det_erosion_river_cobble_point_bar - 干涸河湾卵石浅滩堆
 * True-scale local geological formation at voxelSizeMeters = 0.0625 (16 voxels = 1.0 m).
 * Dry imbricated river cobble and gravel shoal mound with weathered driftwood snag
 * and sparse mossy leeward cobbles.
 * STRICTLY DRY-SHELL: ZERO static water, zero fluid containers/sources, grounded at y = 0.
 */

import {
  MASTER,
  finish,
  grid,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'lf_det_erosion_river_cobble_point_bar';
export const name = 'Dry River Cobble Point Bar';
export const nameZh = '干涸河湾卵石浅滩堆';
export const category = 'biome_wonder';
export const subGroup = 'erosion';
export const landformFamily = 'erosion';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = voxelSizeMeters;
const DIM_X = 88;
const DIM_Y = 38;
const DIM_Z = 68;
const CX = 44;
const CZ = 34;

const COBBLE_PAL = Object.freeze([
  0x5f6469,
  0x767a7d,
  0x8c877c,
  0x9e927f,
  0x7f6c5a,
  0x4f555c,
  0xa89b87,
  0x6b6058,
]);

const PAL = Object.freeze({
  gravelDark: 0x625c53,
  gravelMid: 0x847a6b,
  sandLight: 0xa89c86,
  driftwoodDark: 0x5c4f41,
  driftwoodLight: 0x8d8170,
  mossDark: 0x3b5832,
  mossLight: 0x567a42,
});

function hash2(x, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 27) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function tint(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildDryShoalBed(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      // Crescentic point-bar arc wrapping slightly toward +Z
      const nx = (x - CX) / 40;
      const curveZ = CZ - 4 + Math.cos(nx * Math.PI * 0.65) * 8.0;
      const nz = (z - curveZ) / 22;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;

      // Higher gravel bar on the inner curve (-X / -Z), tapering gently to fine dry sand
      const bias = clamp(0.65 - nx * 0.25 - nz * 0.22, 0.25, 1.05);
      const ridge = Math.sin(x * 0.16 + z * 0.12) * 0.9 + Math.cos(x * 0.31 - z * 0.22) * 0.45;
      const h = Math.max(0, Math.round((1 - d * d) * 11.0 * bias + ridge));
      if (h < 1 && d > 0.92) continue;

      for (let y = 0; y <= h; y++) {
        const n = 0.88 + hash3(x, y, z, 51) * 0.22;
        if (y === h) {
          const fineEdge = d > 0.68 || nz > 0.35;
          const base = fineEdge ? PAL.sandLight : hash2(x, z, 37) > 0.4 ? PAL.gravelMid : PAL.gravelDark;
          g.set(x, y, z, tint(base, n), 'stone');
        } else {
          g.set(x, y, z, tint(PAL.gravelDark, n * 0.9), 'stone');
        }
      }
    }
  }
}

function buildImbricatedCobbles(g, isLod1) {
  const count = isLod1 ? 46 : 78;
  for (let i = 0; i < count; i++) {
    const r1 = hash2(i, 11, 103);
    const r2 = hash2(i, 23, 211);
    const r3 = hash2(i, 37, 307);
    const r4 = hash2(i, 53, 409);

    const cx = Math.round(12 + r1 * 64);
    const nx = (cx - CX) / 40;
    const curveZ = CZ - 4 + Math.cos(nx * Math.PI * 0.65) * 8.0;
    const cz = Math.round(curveZ + (r2 - 0.5) * 30);
    if (cx < 6 || cx > DIM_X - 7 || cz < 6 || cz > DIM_Z - 7) continue;

    // Sample current surface height to seat every cobble solidly inside the bed
    let surfY = 0;
    for (let y = DIM_Y - 1; y >= 0; y--) {
      if (g.isSolid(cx, y, cz)) {
        surfY = y;
        break;
      }
    }
    if (surfY === 0 && r3 > 0.5) continue;

    const scale = cx < 46 ? 1.0 + (1 - r4) * 0.75 : 0.7 + (1 - r4) * 0.55;
    const rx = 2.2 + scale * 2.4;
    const rz = 1.9 + scale * 1.9;
    const ry = 1.3 + scale * 1.25;
    const cy = Math.max(1, surfY + Math.floor(ry * 0.35));
    const baseHex = COBBLE_PAL[Math.floor(r3 * COBBLE_PAL.length) % COBBLE_PAL.length];
    const hasMoss = r4 > 0.72 && surfY >= 2;

    g.ellipsoid(
      cx,
      cy,
      cz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const shade = 0.86 + hash3(Math.floor(x / 2), y, Math.floor(z / 2), i + 7) * 0.24;
        if (hasMoss && y >= cy && x < cx + 1) {
          return tint(hash2(x, z, i) > 0.45 ? PAL.mossLight : PAL.mossDark, shade);
        }
        return tint(baseHex, shade);
      },
      hasMoss ? 'foliage' : 'stone'
    );

    // Ensure stone core under mossy tops uses stone
    if (hasMoss) {
      g.ellipsoid(
        cx,
        Math.max(1, cy - 1),
        cz,
        rx * 0.92,
        ry * 0.7,
        rz * 0.92,
        (x, y, z) => tint(baseHex, 0.85 + hash3(x, y, z, 9) * 0.16),
        'stone'
      );
    }
  }
}

function buildDriftwoodSnag(g) {
  // Weathered forked driftwood trunk resting diagonally across the upper cobble crest
  const trunk = [
    [18, 8, 36],
    [28, 10, 32],
    [39, 13, 29],
    [51, 16, 26],
    [60, 21, 22],
    [66, 26, 19],
  ];
  const branchA = [
    [41, 13, 29],
    [46, 18, 36],
    [50, 23, 41],
  ];
  const branchB = [
    [53, 17, 25],
    [56, 22, 18],
    [59, 27, 13],
  ];
  const rootStub = [
    [22, 9, 34],
    [16, 6, 28],
    [12, 4, 24],
  ];

  const woodCol = (x, y, z) => {
    const grain = Math.sin(x * 0.35 + y * 0.25) * 0.08 + hash3(x, y, z, 88) * 0.12;
    const base = y > 13 ? PAL.driftwoodLight : PAL.driftwoodDark;
    return tint(base, 0.92 + grain);
  };

  strand(g, trunk, woodCol, 2, 'timber');
  strand(g, branchA, woodCol, 1, 'timber');
  strand(g, branchB, woodCol, 1, 'timber');
  strand(g, rootStub, woodCol, 1, 'timber');

  // Wedged anchor boulder pinning the lower trunk end into the bar
  g.ellipsoid(23, 6, 35, 5.2, 3.6, 4.4, (x, y, z) => tint(0x64686d, 0.88 + hash3(x, y, z, 19) * 0.2), 'stone');
  g.ellipsoid(23, 2, 35, 4.5, 2.8, 3.8, (x, y, z) => tint(0x4e5257, 0.88), 'stone');

  // Small moss cushions tucked into the driftwood fork and boulder seam
  g.ellipsoid(39, 11, 31, 2.4, 1.5, 2.1, (x, y, z) => tint(PAL.mossLight, 0.88 + hash3(x, y, z, 7) * 0.2), 'foliage');
  g.ellipsoid(25, 9, 37, 2.0, 1.4, 1.9, (x, y, z) => tint(PAL.mossDark, 0.9 + hash3(x, y, z, 5) * 0.18), 'foliage');
}

export function build(opts = {}) {
  const isLod1 = (opts?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildDryShoalBed(g);
  buildImbricatedCobbles(g, isLod1);
  buildDriftwoodSnag(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(id, g, opts, {
    category,
    subGroup,
    landformFamily,
    voxelSizeMeters: VS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    groundOffsetY: 0,
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  landformFamily,
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
