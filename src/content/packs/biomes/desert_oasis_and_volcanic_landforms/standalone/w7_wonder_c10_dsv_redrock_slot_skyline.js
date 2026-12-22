/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_redrock_slot_skyline.js
 * Wave S2W7B-W06 Seat 2 standalone micro-voxel desert landform wonder:
 * `c10_dsv_redrock_slot_skyline` (Redrock Slot Skyline).
 *
 * Tags: W-DRY (Twin towering wind-sculpted redrock canyon walls enclosing a narrow sunlit slot).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped canyon strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_redrock_slot_skyline';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 164;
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
  name: '红岩狭缝一线天',
  nameEn: 'Redrock Slot Canyon Skyline',
  category: 'desert_landform_wonder',
  subCategory: 'slot_canyon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'desert', 'redrock', 'slot_canyon', 'skyline']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_slot_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.72, z: 1.05 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'slot_skyline_clue',
      kind: 'clue',
      socket: 'sock_slot_clue',
      at: Object.freeze([0.0, 0.72, 1.05]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#bd9782',
  fogTintHex: '#8f6f5e',
  fogDensity: 0.0055,
  keyLightHex: '#fae4c3',
  keyLightIntensity: 0.84,
  secondaryGlowHex: '#e0a984',
  particleHint: 'subtle_desert_dust',
  windStrength: 0.2,
});

function pickCanyonWall(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (warp < 26) return n < 0.5 ? 0x8c4430 : 0x783a28;
  if (warp < 58) return n < 0.5 ? 0xa8563a : 0x944a31;
  if (warp < 94) return n < 0.5 ? 0xbd6e4c : 0xa65f40;
  return n < 0.5 ? 0xcf845d : 0xba7450;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Twin undulating redrock slot-canyon walls enclosing a narrow winding sand corridor
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 66;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;

      const slotCenter = CX + Math.sin((z - CZ) * 0.048) * 10;
      const slotDist = Math.abs(x - slotCenter);
      const wallBase = 10 + Math.round(fbm2(x * 0.09, z * 0.09, 29) * 3);

      // Dry sandy canyon floor
      for (let y = 0; y <= wallBase; y++) {
        g.set(x, y, z, y === wallBase ? 0xd4b68c : pickCanyonWall(x, y, z), y === wallBase ? 'mineral' : 'stone');
      }

      if (slotDist > 11) {
        const wallH = Math.round(
          Math.min(138, 42 + (slotDist - 11) * 3.1 + fbm2(x * 0.08, z * 0.08, 47) * 28) *
          Math.max(0.28, 1 - Math.pow(Math.min(1, r / 0.96), 3.0))
        );
        for (let y = wallBase + 1; y <= wallH; y++) {
          // Overhanging scalloped flute bulge narrowing the sky slit aloft
          const bulge = Math.sin(y * 0.055 + fbm2(x * 0.09, z * 0.09, 71) * 2.5) * 4.5;
          if (slotDist + bulge < 12) continue;
          g.set(x, y, z, pickCanyonWall(x, y, z), 'stone');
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
