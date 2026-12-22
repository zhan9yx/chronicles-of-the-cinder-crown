/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_eddy_cobble_shoal.js
 * Wave S2W7B-W08 Seat 2 standalone micro-voxel underdark ruin wonder:
 * `c10_udk_ruin_eddy_cobble_shoal` (Eddy Cobble Shoal).
 *
 * Tags: W-HYD (100% dry closed-wall hollow river-worn cobble eddy basin + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped cobble strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_eddy_cobble_shoal';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 80;
const D = 148;
const CX = 76;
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
  name: '暗河漩涡鹅卵浅滩',
  nameEn: 'Underdark Eddy Cobble Shoal',
  category: 'underdark_ruin_wonder',
  subCategory: 'eddy_cobble_shoal',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'underdark', 'cobble', 'eddy', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_eddy_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.65, z: 1.05 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'eddy_shoal_clue',
      kind: 'clue',
      socket: 'sock_eddy_clue',
      at: Object.freeze([-1.05, 0.65, 1.05]),
    }),
    Object.freeze({
      id: 'eddy_shoal_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'eddy_cobble_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.65, 0.14, -1.5]),
      max: Object.freeze([1.65, 0.68, 1.5]),
    }),
    maxDepthM: 0.54,
    capacityL: 5120,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "eddy_swirl_inlet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "eddy_cobble_basin",
    position: Object.freeze([0, 0.78, -1.45]),
    normal: Object.freeze([0.3497, -0.3497, 0.8692]),
    thicknessM: 0.74,
    aeratedCore: true,
    flowVelocityMps: 1.42,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.15, 0.22, -0.85]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.38, 0.2, -0.38]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.2, -0.35]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#3c4a52',
  fogTintHex: '#1f282e',
  fogDensity: 0.008,
  keyLightHex: '#8bc4d4',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#639eb0',
  particleHint: 'subtle_fen_mist',
  windStrength: 0.08,
});

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow eddy cobble basin
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.2;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const rimR = 0.52;
      let h;
      let inBasin = false;
      if (effR < rimR) {
        inBasin = true;
        h = Math.max(3, Math.round(3 + Math.pow(effR / rimR, 2.2) * 4.5));
      } else {
        const ledge = Math.sin(((effR - rimR) / Math.max(0.05, 0.96 - rimR)) * Math.PI);
        h = Math.max(4, Math.round(11 + ledge * 6 + fbm2(x * 0.1, z * 0.1, 41) * 4));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 53);
        const col = isTop
          ? (n < 0.35 ? 0x676e73 : n < 0.72 ? 0x565c61 : 0x7c8285)
          : (n < 0.5 ? 0x3f454a : 0x4b5157);
        g.set(x, y, z, col, inBasin ? 'stone' : 'mineral');
      }
    }
  }

  // Smooth river-worn cobble boulders clustered along the dry eddy rim
  for (let i = 0; i < 22; i++) {
    const ang = hash2i(i, 1, 131) * Math.PI * 2;
    const rad = 34 + hash2i(i, 2, 137) * 18;
    const bx = CX + Math.round(Math.cos(ang) * rad);
    const bz = CZ + Math.round(Math.sin(ang) * rad);
    const rx = 4 + Math.floor(hash2i(i, 3, 139) * 4);
    const ry = 3 + Math.floor(hash2i(i, 4, 149) * 3);
    const rz = 4 + Math.floor(hash2i(i, 5, 151) * 4);
    const col = hash2i(i, 6, 157) < 0.5 ? 0x6e757a : 0x565d63;
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dy = 0; dy <= ry; dy++) {
        for (let dz = -rz; dz <= rz; dz++) {
          if ((dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) + (dz / rz) * (dz / rz) <= 1.0) {
            g.set(bx + dx, 12 + dy, bz + dz, col, 'stone');
          }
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
