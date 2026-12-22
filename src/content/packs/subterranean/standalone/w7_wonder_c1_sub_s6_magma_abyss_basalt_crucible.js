/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s6_magma_abyss_basalt_crucible.js
 * Standalone Wave S2W7B-W02 subterranean wonder:
 * Stratum 6 fractured basalt caldera crucible with sulfur-rimmed fissures,
 * obsidian glassy seams, and glowing magma veins (dry, event-gated anomaly).
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s6_magma_abyss_basalt_crucible';

const VOXEL_SIZE = 0.05;
const W = 84;
const H = 76;
const D = 84;
const CX = Math.floor(W / 2);
const CZ = Math.floor(D / 2);

const lx = (vx) => +((vx - CX) * VOXEL_SIZE).toFixed(4);
const ly = (vy) => +(vy * VOXEL_SIZE).toFixed(4);
const lz = (vz) => +((vz - CZ) * VOXEL_SIZE).toFixed(4);

function hash2i(ix, iz, seed = 0) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, z, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2D(x, z, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.67, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.45, z * 1.9 + y * 0.31, seed + 19) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crucible_rim_inspect',
    kind: 'clue',
    label: 'Inspect the fractured basalt crucible rim and cooled slag veins',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 32), Math.PI),
    contactLocal: pose(lx(CX), ly(24), lz(CZ + 18), Math.PI),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 36), 0),
  }),
  Object.freeze({
    id: 'sock_crucible_thermal_glow',
    kind: 'light',
    label: 'Observe the glowing fissure core inside the dry basalt bowl',
    approachLocal: pose(lx(CX + 26), ly(6), lz(CZ + 14), -Math.PI * 0.7),
    contactLocal: pose(lx(CX), ly(18), lz(CZ), -Math.PI * 0.7),
    exitLocal: pose(lx(CX + 30), ly(4), lz(CZ + 18), Math.PI * 0.3),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'crucible_rim_clue',
      kind: 'clue',
      socket: 'sock_crucible_rim_inspect',
      at: Object.freeze([lx(CX), ly(24), lz(CZ + 18)]),
    }),
    Object.freeze({
      id: 'crucible_core_light',
      kind: 'light',
      socket: 'sock_crucible_thermal_glow',
      at: Object.freeze([lx(CX), ly(18), lz(CZ)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 1.3,
  sprayIntensity: 0.0,
  windDriftMps: 0.6,
  ambientWarmth: 0.85,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'abyssal_magma_surge',
  intensityScale: 1.0,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Magma Abyss Basalt Crucible',
  category: 'biome_wonder',
  biome: 'subterranean_stratum_6',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'subterranean', 'basalt', 'crucible', 'magma']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDarkFn = paint('ashlar', 0x262426);
  const basaltMidFn = paint('ashlar', 0x3b373a);
  const basaltRimFn = paint('ashlar', 0x524b4d);
  const obsidianFn = paint('glaze', 0x19171e);
  const sulfurFn = paint('plaster', 0xb88b2e);
  const slagEmber = 0xff6b21;
  const coreMagma = 0xffb347;

  // 1. Organic caldera mound & hollowed basalt crucible bowl grounded at y = 0
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const warp = (fbm2D(x * 0.08, z * 0.08, 8101) - 0.5) * 6.8;
      const rib = Math.sin(ang * 7.0 + fbm2D(x * 0.06, z * 0.06, 8117) * 2.4) * 2.2;
      const rEff = dist + warp * 0.45;
      if (rEff > 36.5) continue;

      let top;
      if (rEff < 14.5) {
        // Deep hollow crucible floor
        const innerT = rEff / 14.5;
        top = Math.round(7.5 + innerT * innerT * 10.0 + (fbm2D(x * 0.19, z * 0.19, 8141) - 0.5) * 2.2);
      } else if (rEff < 22.0) {
        // Jagged raised caldera rim shoulder
        const rimT = (rEff - 14.5) / 7.5;
        const arch = Math.sin(rimT * Math.PI);
        top = Math.round(17.5 + arch * 12.5 + rib * 0.8 + (fbm2D(x * 0.14, z * 0.14, 8167) - 0.5) * 3.8);
      } else {
        // Stepped outer basalt apron tapering cleanly to y = 0
        const outT = (rEff - 22.0) / 14.5;
        top = Math.max(0, Math.round((21.5 + rib * 0.5) * Math.pow(1 - outT, 1.45)));
      }

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.18, y * 0.21, z * 0.18, 8209);
        let col;
        let mat = 'stone';
        const isFissure = rEff < 13.0 && y >= top - 1 && fbm2D(x * 0.26, z * 0.26, 8237) > 0.68;
        if (isFissure) {
          col = n > 0.55 ? coreMagma : slagEmber;
          mat = 'emissive_glass';
        } else if (rEff < 15.0 && y === top && n < 0.24) {
          col = sulfurFn(x, y, z);
        } else if (n < 0.18) {
          col = obsidianFn(x, y, z);
          mat = 'obsidian';
        } else if (y === top && rEff > 15.0 && rEff < 23.0 && n > 0.55) {
          col = basaltRimFn(x, y, z);
        } else if (n > 0.45) {
          col = basaltMidFn(x, y, z);
        } else {
          col = basaltDarkFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Jagged basalt rim spires leaning slightly inward around the crucible
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + hash2i(i, 5, 8311) * 0.38;
    const bx = CX + Math.cos(a) * 19.5;
    const bz = CZ + Math.sin(a) * 19.5;
    const spireH = 14 + Math.round(hash2i(i, 11, 8329) * 16);
    strand(g, [
      [bx, 20, bz],
      [bx - Math.cos(a) * 2.2, 20 + spireH * 0.55, bz - Math.sin(a) * 2.2],
      [bx - Math.cos(a) * 3.8, 20 + spireH, bz - Math.sin(a) * 3.8],
    ], basaltDarkFn, 2.1, 'stone');
    strand(g, [
      [bx - Math.cos(a) * 2.2, 20 + spireH * 0.5, bz - Math.sin(a) * 2.2],
      [bx - Math.cos(a) * 3.8, 20 + spireH + 3, bz - Math.sin(a) * 3.8],
    ], obsidianFn, 1.0, 'obsidian');
  }

  // 3. Dry cooled magma core fracture ring & central glowing fissure vein
  g.ellipsoid(CX, 9, CZ, 4.5, 1.5, 4.5, slagEmber, 'emissive_glass');
  g.ellipsoid(CX, 10, CZ, 2.4, 1.2, 2.4, coreMagma, 'emissive_glass');

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
