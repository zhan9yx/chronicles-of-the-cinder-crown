/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_rippled_sand_dune_crest.js
 * Wave S2W7B-W06 Seat 2 standalone micro-voxel desert landform wonder:
 * `c10_dsv_rippled_sand_dune_crest` (Rippled Sand Dune Crest).
 *
 * Tags: W-DRY (Sharp sweeping barchan dune ridge with wind-carved sand ripples and slip face).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + wind-ripple phase warp.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_rippled_sand_dune_crest';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 96;
const D = 144;
const CX = 80;
const CZ = 72;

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
  name: '波纹新月沙丘脊',
  nameEn: 'Rippled Sand Dune Crest',
  category: 'desert_landform_wonder',
  subCategory: 'sand_dune_crest',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'desert', 'dune', 'sand', 'rippled']),
  semanticMaterials: Object.freeze(['mineral', 'stone']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dune_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.05, z: 0.65 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dune_crest_clue',
      kind: 'clue',
      socket: 'sock_dune_clue',
      at: Object.freeze([0.0, 1.05, 0.65]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#c4b193',
  fogTintHex: '#9e8b6f',
  fogDensity: 0.0045,
  keyLightHex: '#fcf0d2',
  keyLightIntensity: 0.88,
  secondaryGlowHex: '#ebd6ad',
  particleHint: 'subtle_sand_drift',
  windStrength: 0.32,
});

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Sweeping barchan crescent dune ridge with gentle windward slope & steep leeward slip face
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 74;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 13) - 0.5) * 0.18;
      if (r + edge > 0.96) continue;

      const crestZ = CZ - 6 + Math.pow(dx, 2) * 28;
      const distZ = z - crestZ;
      const windProfile = distZ < 0
        ? Math.exp(-Math.pow(distZ / 42, 2))
        : Math.exp(-Math.pow(distZ / 20, 2));

      const ripple = distZ < 0
        ? Math.sin(z * 0.32 + fbm2(x * 0.08, z * 0.08, 41) * 4.2) * 1.15
        : 0;
      const falloff = Math.max(0, 1 - Math.pow(Math.min(1, r / 0.96), 2.4));
      const h = Math.max(2, Math.round((4 + windProfile * 58 + ripple + fbm2(x * 0.07, z * 0.07, 59) * 3) * falloff));

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 73);
        const shade = distZ >= 0 ? 0.9 : 1.0;
        let col;
        if (isTop) {
          col = shade < 1
            ? (n < 0.5 ? 0xc7a777 : 0xb59567)
            : (n < 0.5 ? 0xe0c594 : 0xd4b581);
        } else {
          col = n < 0.5 ? 0xb5966a : 0xa3855c;
        }
        g.set(x, y, z, col, 'mineral');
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
