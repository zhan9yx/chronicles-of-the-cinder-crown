/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_redrock_natural_arch.js
 * Wave S2W7B-W06 Seat 2 standalone micro-voxel desert landform wonder:
 * `c10_dsv_redrock_natural_arch` (Redrock Natural Arch).
 *
 * Tags: W-DRY (Sweeping wind-carved terracotta sandstone natural arch grounded on desert plinth).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped sandstone strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_redrock_natural_arch';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 148;
const D = 112;
const CX = 80;
const CZ = 56;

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
  name: '红岩天然石拱',
  nameEn: 'Redrock Natural Sandstone Arch',
  category: 'desert_landform_wonder',
  subCategory: 'natural_arch',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'desert', 'redrock', 'arch', 'sandstone']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_arch_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.72, z: 0.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'redrock_arch_clue',
      kind: 'clue',
      socket: 'sock_arch_clue',
      at: Object.freeze([0.0, 0.72, 0.35]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#bd9d88',
  fogTintHex: '#967864',
  fogDensity: 0.005,
  keyLightHex: '#fae6c8',
  keyLightIntensity: 0.86,
  secondaryGlowHex: '#e3b28d',
  particleHint: 'subtle_desert_dust',
  windStrength: 0.25,
});

function pickRedrock(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 23);
  const n = hash3i(x, y, z, 43);
  if (warp < 22) return n < 0.5 ? 0x994f38 : 0x85432f;
  if (warp < 52) return n < 0.5 ? 0xb56143 : 0xa15338;
  if (warp < 86) return n < 0.5 ? 0xc47551 : 0xb06644;
  return n < 0.5 ? 0xd18a62 : 0xb8744f;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Eroded sandstone base slab
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 74;
      const dz = (z - CZ) / 48;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.2;
      if (r + edge > 0.97) continue;
      const h = Math.max(3, Math.round(9 * (1 - Math.pow(Math.min(1, r / 0.97), 2.2)) + fbm2(x * 0.09, z * 0.09, 29) * 4));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const sand = isTop && fbm2(x * 0.12, z * 0.12, 53) > 0.54;
        g.set(x, y, z, sand ? 0xd6b88e : pickRedrock(x, y, z), sand ? 'mineral' : 'stone');
      }
    }
  }

  // Sweeping catenary redrock natural arch spanning east-west
  const spanHalf = 54;
  for (let i = 0; i <= 108; i++) {
    const t = (i / 108) * 2 - 1;
    const ax = CX + t * spanHalf;
    const ay = 10 + Math.pow(Math.max(0, 1 - t * t), 0.72) * 102;
    const az = CZ + Math.sin(t * 1.4) * 5;
    const rSec = 10.5 + Math.abs(t) * 9.5 + (fbm2(ax * 0.09, ay * 0.09, 71) - 0.5) * 4.2;
    const ir = Math.ceil(rSec + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dz = -ir; dz <= ir; dz++) {
          const d = Math.hypot(dx / rSec, dy / (rSec * 0.9), dz / (rSec * 0.85));
          if (d + (fbm2((ax + dx) * 0.14, (az + dz) * 0.14, 97) - 0.5) * 0.16 > 1.0) continue;
          const px = Math.round(ax + dx);
          const py = Math.round(ay + dy);
          const pz = Math.round(az + dz);
          if (px < 0 || px >= W || py < 0 || py >= H || pz < 0 || pz >= D) continue;
          g.set(px, py, pz, pickRedrock(px, py, pz), 'stone');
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
