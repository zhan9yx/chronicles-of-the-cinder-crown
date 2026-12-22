/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_hanging_spore_vine.js
 * Wave S2W7B-W07 Seat 2 standalone micro-voxel underdark wonder:
 * `c10_udk_fungi_hanging_spore_vine` (Hanging Spore Vine).
 *
 * Tags: W-DRY (Natural karst arch draped with luminous hanging spore vines and pods).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped karst strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_hanging_spore_vine';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 152;
const D = 128;
const CX = 74;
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
  name: '垂帘孢子菌藤',
  nameEn: 'Hanging Bioluminescent Spore Vine Arch',
  category: 'underdark_wonder',
  subCategory: 'hanging_spore_vine',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'underdark', 'fungi', 'spore_vine', 'arch']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'emissive_rune', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vine_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.95, z: 0.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spore_vine_clue',
      kind: 'clue',
      socket: 'sock_vine_clue',
      at: Object.freeze([0.0, 0.95, 0.85]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#354952',
  fogTintHex: '#1b262b',
  fogDensity: 0.008,
  keyLightHex: '#84e0c8',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#b894f2',
  particleHint: 'drifting_faint_spores',
  windStrength: 0.08,
});

function pickKarst(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 19);
  const n = hash3i(x, y, z, 37);
  if (warp < 16) return n < 0.5 ? 0x3b3e42 : 0x494d52;
  return n < 0.5 ? 0x5c6269 : 0x6e757d;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Damp karst floor plinth
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 56;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 11) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(9 * (1 - Math.pow(Math.min(1, r / 0.96), 2.3)) + fbm2(x * 0.09, z * 0.09, 29) * 4));
      for (let y = 0; y <= h; y++) {
        const moss = y === h && fbm2(x * 0.14, z * 0.14, 53) > 0.48;
        g.set(x, y, z, moss ? 0x34594c : pickKarst(x, y, z), moss ? 'moss' : 'stone');
      }
    }
  }

  // Sweeping dark-karst natural arch supporting the spore vine curtain
  for (let i = 0; i <= 104; i++) {
    const t = (i / 104) * 2 - 1;
    const ax = CX + t * 50;
    const ay = 10 + Math.pow(Math.max(0, 1 - t * t), 0.72) * 108;
    const az = CZ;
    const rSec = 9.5 + Math.abs(t) * 7.5;
    const ir = Math.ceil(rSec);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dz = -ir; dz <= ir; dz++) {
          if (Math.hypot(dx / rSec, dy / rSec, dz / (rSec * 0.9)) <= 1.0) {
            g.set(Math.round(ax + dx), Math.round(ay + dy), Math.round(az + dz), pickKarst(Math.round(ax + dx), Math.round(ay + dy), Math.round(az + dz)), 'stone');
          }
        }
      }
    }
  }

  // Curtain of hanging bioluminescent spore vines with glowing terminal seed pods
  for (let v = 0; v < 22; v++) {
    const t = (v / 21) * 1.48 - 0.74;
    const vx = CX + Math.round(t * 46);
    const vyTop = Math.round(10 + Math.pow(Math.max(0, 1 - t * t), 0.72) * 108) - 4;
    const vz = CZ + Math.round((hash2i(v, 1, 131) - 0.5) * 10);
    const len = 24 + Math.round(hash2i(v, 2, 137) * 52);
    const vyBot = Math.max(18, vyTop - len);
    const isViolet = hash2i(v, 3, 139) > 0.62;
    strand(g, [[vx, vyTop, vz], [vx, vyBot, vz]], 0x3b6e5e, 0, 'moss');
    // Glowing spore bulb pod
    g.set(vx, vyBot, vz, isViolet ? 0xc4a1ff : 0x7ef5df, 'emissive_rune');
    g.set(vx + 1, vyBot, vz, isViolet ? 0x9b72f2 : 0x4ee3c8, 'emissive_rune');
    g.set(vx - 1, vyBot, vz, isViolet ? 0x9b72f2 : 0x4ee3c8, 'emissive_rune');
    g.set(vx, vyBot - 1, vz, isViolet ? 0xb48eff : 0x62ebcf, 'emissive_rune');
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
