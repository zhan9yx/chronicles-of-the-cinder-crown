/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_island_whitegull_freshwater_cove.js
 * Wave S2W7B-W09 Seat 2 standalone micro-voxel maritime island wonder:
 * `c2_sea_island_whitegull_freshwater_cove` (Whitegull Freshwater Cove).
 *
 * Tags: W-HYD (100% dry closed-wall hollow freshwater cove framed by white chalk cliffs + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped chalk strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_island_whitegull_freshwater_cove';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 128;
const D = 148;
const CX = 78;
const CZ = 74;

function hash2i(ix, iz, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(ix, iy, iz, seed = 0) {
  let h = (
    Math.imul(ix | 0, 374761393) ^
    Math.imul(iy | 0, 668265263) ^
    Math.imul(iz | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2(x, z, seed = 0) {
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

function fbm2(x, z, seed = 0) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.03 + 11.7, z * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2(x * 4.11 - 5.1, z * 4.11 + 13.9, seed + 47) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '白鸥淡水海湾',
  nameEn: 'Whitegull Freshwater Cove',
  category: 'maritime_island_wonder',
  subCategory: 'freshwater_cove',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'maritime', 'island', 'cove', 'chalk', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cove_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.35, z: 2.05 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.75, z: 1.05 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.35, z: 2.25 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 1.3 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'whitegull_cove_clue',
      kind: 'clue',
      socket: 'sock_cove_clue',
      at: Object.freeze([-1.05, 0.75, 1.05]),
    }),
    Object.freeze({
      id: 'cove_freshwater_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.45, 1.3]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'whitegull_cove_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.6, 0.14, -1.25]),
      max: Object.freeze([1.6, 0.72, 1.55]),
    }),
    maxDepthM: 0.58,
    capacityL: 5190,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "whitegull_chalk_spring_fall",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "whitegull_cove_basin",
    position: Object.freeze([0, 1.45, -1.2]),
    normal: Object.freeze([0, -0.7828, 0.6222]),
    thicknessM: 0.7,
    aeratedCore: true,
    flowVelocityMps: 1.9,
    causticDepthAbsorption: 0.52,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.24, -0.65]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.36, 0.22, -0.35]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.36, 0.22, -0.35]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#9bb3bd',
  fogTintHex: '#708a96',
  fogDensity: 0.005,
  keyLightHex: '#faf4e6',
  keyLightIntensity: 0.85,
  secondaryGlowHex: '#e3edf2',
  particleHint: 'light_sea_spray',
  windStrength: 0.24,
});

function pickChalk(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 14) return n < 0.5 ? 0xb5b0a4 : 0xc4bfb2;
  return n < 0.5 ? 0xe3dfd5 : 0xd4cfc4;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Horseshoe white chalk cliff framing a 100% dry closed-wall hollow freshwater cove basin
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 70;
      const dz = (z - CZ) / 66;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 13) - 0.5) * 0.2;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const inCove = effR < 0.5 && dz > -0.32;
      let h;
      if (inCove) {
        h = Math.max(3, Math.round(3 + Math.pow(effR / 0.5, 2.2) * 4));
      } else if (dz < -0.15) {
        // Towering grassy-topped chalk headland behind the cove
        const cliff = Math.max(0, 1 - Math.pow(Math.max(0, (effR - 0.52) / 0.44), 1.6));
        h = Math.max(12, Math.round(14 + cliff * 68 + fbm2(x * 0.08, z * 0.08, 41) * 10));
      } else {
        // Low sandy-cobble closed front sill keeping the basin strictly watertight
        h = Math.max(4, Math.round(11 + fbm2(x * 0.1, z * 0.1, 59) * 3.5));
      }
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        if (isTop && h > 42) {
          g.set(x, y, z, hash2i(x, z, 83) < 0.5 ? 0x5c8248 : 0x4d703b, 'moss');
        } else if (inCove && isTop) {
          g.set(x, y, z, 0xc7bcab, 'mineral');
        } else {
          g.set(x, y, z, pickChalk(x, y, z), 'stone');
        }
      }
    }
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    groundOffsetY: 0,
  });
  handle.id = targetId;
  handle.entryId = entryId;
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.atmosphereProfile = atmosphereProfile;
  handle.groundOffsetY = 0;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  return buildGeometry(id, ctx);
}

export default build;
