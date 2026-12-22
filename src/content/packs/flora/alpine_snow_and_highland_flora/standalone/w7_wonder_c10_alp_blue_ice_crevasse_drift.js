/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_blue_ice_crevasse_drift.js
 * Standalone Wave S2W7B-W02 alpine wonder (W-HYD, W-ANOM):
 * 100% DRY hollow glacial crevasse basin carved between twin wind-packed
 * snowdrift flanks with fractured blue-ice spires and volumetric fluid sidecars.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_blue_ice_crevasse_drift';

const VOXEL_SIZE = 0.05;
const W = 88;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 29) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.61, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.43, z * 1.9 + y * 0.27, seed + 17) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'glacial_crevasse_melt_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 320,
    spillRimY: 0.75,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'glacial_crevasse_melt_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.75, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.6,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "crevasse_meltwater_seep",
    kind: "water",
    fluidKind: "water",
    targetContainerId: "glacial_crevasse_melt_basin",
    position: Object.freeze([0, 1.1, -0.65]),
    normal: Object.freeze([0, -0.6, 0.8]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 0.85,
    causticDepthAbsorption: 0.62,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, 0.15]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crevasse_meltwater_draw',
    kind: 'water',
    label: 'Draw glacial meltwater from the hollow crevasse basin',
    approachLocal: pose(lx(CX), ly(6), lz(CZ + 28), Math.PI),
    contactLocal: pose(lx(CX), ly(10), lz(CZ + 8), Math.PI),
    exitLocal: pose(lx(CX), ly(6), lz(CZ + 32), 0),
  }),
  Object.freeze({
    id: 'sock_crevasse_ice_spires',
    kind: 'clue',
    label: 'Inspect the fractured blue-ice crevasse walls and spires',
    approachLocal: pose(lx(CX - 22), ly(14), lz(CZ + 12), Math.PI * 0.5),
    contactLocal: pose(lx(CX - 10), ly(28), lz(CZ), Math.PI * 0.5),
    exitLocal: pose(lx(CX - 26), ly(10), lz(CZ + 16), -Math.PI * 0.5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'crevasse_meltwater_port',
      kind: 'water',
      socket: 'sock_crevasse_meltwater_draw',
      at: Object.freeze([lx(CX), ly(10), lz(CZ + 8)]),
    }),
    Object.freeze({
      id: 'crevasse_spire_clue',
      kind: 'clue',
      socket: 'sock_crevasse_ice_spires',
      at: Object.freeze([lx(CX - 10), ly(28), lz(CZ)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.012,
  mistLayerHeightM: 1.2,
  sprayIntensity: 0.18,
  windDriftMps: 2.1,
  ambientWarmth: 0.34,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'glacial_whiteout_surge',
  intensityScale: 1.0,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Blue Ice Crevasse Drift',
  category: 'biome_wonder',
  biome: 'alpine_highland',
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'alpine', 'glacier', 'crevasse', 'ice']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers,
  fluidSources,
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const rockBaseFn = paint('ashlar', 0x525b66);
  const snowFreshFn = paint('plaster', 0xedf4fa);
  const snowPackedFn = paint('plaster', 0xcfdde8);
  const frostRimeFn = paint('glaze', 0xb6d8f2);
  const iceMidFn = paint('glaze', 0x62a8d9);
  const iceDeepFn = paint('glaze', 0x3578ad);

  // 1. Twin wind-packed snowdrift flanks framing a DRY hollow blue-ice crevasse basin
  for (let z = 2; z < D - 2; z += 1) {
    const faultCenter = CX + Math.sin(z * 0.08 + fbm2D(z * 0.07, 1.7, 10103) * 1.3) * 3.8;
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 38.0;
      const dz = (z - CZ) / 36.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 10121) - 0.5) * 0.3;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.34));
      const fDist = Math.abs(x - faultCenter);
      const inBasin = fDist < 10.5 && Math.abs(z - CZ) < 22.0;

      let top;
      if (inBasin) {
        // Dry hollow crevasse basin floor (no static water voxels)
        const bt = fDist / 10.5;
        top = Math.round(4.0 + bt * bt * 11.0 + (fbm2D(x * 0.16, z * 0.16, 10151) - 0.5) * 1.8);
      } else {
        // Raised sculpted snowdrift flank
        const flankT = Math.max(0, Math.min(1, (fDist - 10.5) / 14.0));
        const ridge = Math.sin(flankT * Math.PI * 0.72) * 20.0;
        const micro = (fbm2D(x * 0.12, z * 0.12, 10177) - 0.5) * 3.8;
        top = Math.max(0, Math.round((12.0 + ridge + micro) * Math.pow(falloff, 0.7)));
      }

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.18, y * 0.22, z * 0.18, 10201);
        let col;
        let mat = 'stone';
        if (y < 4) {
          col = rockBaseFn(x, y, z);
        } else if (fDist < 13.5 && y <= 20) {
          // Fractured glacial blue-ice walls lining the dry crevasse
          col = n > 0.65 ? frostRimeFn(x, y, z) : n > 0.32 ? iceMidFn(x, y, z) : iceDeepFn(x, y, z);
          mat = 'ice';
        } else if (y >= top - 3) {
          col = n > 0.45 ? snowFreshFn(x, y, z) : snowPackedFn(x, y, z);
          mat = 'snow';
        } else {
          col = n > 0.5 ? snowPackedFn(x, y, z) : rockBaseFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Oblique glacial blue-ice crystal spires leaning over the hollow fault
  const spires = [
    [CX - 11, 14, CZ - 10, 4, 2, 32],
    [CX + 11, 15, CZ + 8, -4, -1, 30],
    [CX - 9, 12, CZ + 14, 3, -2, 24],
    [CX + 10, 14, CZ - 14, -3, 2, 26],
  ];
  for (const [sx, sy, sz, lxOff, lzOff, h] of spires) {
    strand(g, [
      [sx, sy, sz],
      [sx + lxOff * 0.5, sy + h * 0.55, sz + lzOff * 0.5],
      [sx + lxOff, sy + h, sz + lzOff],
    ], iceDeepFn, 2.3, 'ice');
    strand(g, [
      [sx + lxOff * 0.45, sy + h * 0.5, sz + lzOff * 0.45],
      [sx + lxOff * 1.05, sy + h + 4, sz + lzOff * 1.05],
    ], frostRimeFn, 1.15, 'ice');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers,
    fluidSources,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
