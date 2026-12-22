/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_duergar_riveted_marker.js
 * Wave S2W7B-W08 Seat 2 standalone micro-voxel underdark ruin wonder:
 * `c10_udk_ruin_duergar_riveted_marker` (Duergar Riveted Marker).
 *
 * Tags: W-DRY (Heavy iron-banded basalt obelisk marker with riveted bronze plates and ember slot).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped basalt strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_duergar_riveted_marker';
export const VOXEL_SIZE = 0.05;

const W = 128;
const H = 148;
const D = 128;
const CX = 64;
const CZ = 64;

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
  name: '灰矮人铆铁界碑',
  nameEn: 'Duergar Riveted Iron Boundary Marker',
  category: 'underdark_ruin_wonder',
  subCategory: 'duergar_marker',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'underdark', 'ruin', 'duergar', 'iron', 'marker']),
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'metal', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_marker_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.05, z: 0.95 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'duergar_marker_clue',
      kind: 'clue',
      socket: 'sock_marker_clue',
      at: Object.freeze([0.0, 1.05, 0.95]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#3f444a',
  fogTintHex: '#202429',
  fogDensity: 0.008,
  keyLightHex: '#c7b8a8',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#d9884a',
  particleHint: 'subtle_dust_motes',
  windStrength: 0.06,
});

function pickBasalt(x, y, z) {
  const n = hash3i(x, y, z, 31);
  return n < 0.45 ? 0x3b3f45 : n < 0.8 ? 0x494e54 : 0x303438;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Flagstone cavern mound grounded at y=0
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const r = Math.hypot((x - CX) / 56, (z - CZ) / 56);
      const edge = (fbm2(x * 0.06, z * 0.06, 11) - 0.5) * 0.22;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(9 * (1 - Math.pow(Math.min(1, r / 0.96), 2.3)) + fbm2(x * 0.09, z * 0.09, 29) * 3));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, pickBasalt(x, y, z), 'stone');
      }
    }
  }

  // Octagonal stepped iron-shod base plinth
  for (let y = 8; y <= 24; y++) {
    const r = y < 16 ? 24 : 18;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r * 1.48) continue;
        const onCollar = y === 15 || y === 24;
        g.set(CX + dx, y, CZ + dz, onCollar ? 0x6b5b4a : pickBasalt(CX + dx, y, CZ + dz), onCollar ? 'metal' : 'ashlar');
      }
    }
  }

  // Tapered heavy basalt monolith shaft with iron bands & bronze rivets
  for (let y = 25; y <= 108; y++) {
    const t = (y - 25) / 83;
    const hw = Math.round(13 - t * 3.5);
    const hd = Math.round(11 - t * 3.0);
    const isBand = (y >= 40 && y <= 44) || (y >= 68 && y <= 72) || (y >= 94 && y <= 98);
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        if (isBand && isEdge) {
          g.set(CX + dx, y, CZ + dz, 0x5c5852, 'metal');
        } else if (Math.abs(dx) <= 1 && y >= 50 && y <= 88 && dz === hd) {
          g.set(CX + dx, y, CZ + dz, 0xe08d43, 'emissive_rune');
        } else {
          g.set(CX + dx, y, CZ + dz, pickBasalt(CX + dx, y, CZ + dz), 'ashlar');
        }
      }
    }
  }

  // Forged iron anvil-cap crown
  for (let y = 109; y <= 122; y++) {
    const t = (y - 109) / 13;
    const hw = Math.max(2, Math.round(10 * (1 - t * 0.72)));
    const hd = Math.max(2, Math.round(8 * (1 - t * 0.7)));
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        g.set(CX + dx, y, CZ + dz, y < 114 ? 0x6e5f4f : 0x4f5459, 'metal');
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
