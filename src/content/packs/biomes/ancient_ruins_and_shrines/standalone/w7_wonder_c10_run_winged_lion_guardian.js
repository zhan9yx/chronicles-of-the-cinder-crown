/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_winged_lion_guardian.js
 * Wave S2W7B-W04 Seat 2 standalone micro-voxel wonder:
 * `c10_run_winged_lion_guardian` (Winged Lion Guardian Statue).
 *
 * Tags: W-DRY (Crouching carved limestone winged lion guardian on stepped stone plinth).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped stone strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_winged_lion_guardian';
export const VOXEL_SIZE = 0.05;

const W = 136;
const H = 148;
const D = 152;
const CX = 68;
const CZ = 76;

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
  name: '翼狮守门石像',
  nameEn: 'Winged Lion Guardian Statue',
  category: 'ancient_ruin_wonder',
  subCategory: 'guardian_statue',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'ruin', 'statue', 'winged_lion', 'guardian']),
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'moss', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lion_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 2.05 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'winged_lion_clue',
      kind: 'clue',
      socket: 'sock_lion_clue',
      at: Object.freeze([0.0, 1.0, 2.05]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#9ea199',
  fogTintHex: '#6e7068',
  fogDensity: 0.005,
  keyLightHex: '#f5ebd6',
  keyLightIntensity: 0.82,
  secondaryGlowHex: '#cfc6b2',
  particleHint: 'subtle_dust_motes',
  windStrength: 0.12,
});

function pickStone(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (warp < 18) return n < 0.5 ? 0x736d62 : 0x827b6f;
  return n < 0.45 ? 0xa39b8b : n < 0.82 ? 0xb5ac9a : 0x91897a;
}

function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, mat = 'ashlar') {
  const irx = Math.ceil(rx);
  const iry = Math.ceil(ry);
  const irz = Math.ceil(rz);
  for (let dx = -irx; dx <= irx; dx++) {
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dz = -irz; dz <= irz; dz++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) + (dz / rz) * (dz / rz);
        if (d <= 1.0) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          const pz = Math.round(cz + dz);
          const moss = dy > ry * 0.55 && fbm2(px * 0.14, pz * 0.14, 83) > 0.6;
          g.set(px, py, pz, moss ? 0x526e41 : pickStone(px, py, pz), moss ? 'moss' : mat);
        }
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Two-tier stepped ashlar pedestal grounded at y=0
  for (let y = 0; y <= 10; y++) {
    for (let x = CX - 42; x <= CX + 42; x++) {
      for (let z = CZ - 56; z <= CZ + 56; z++) {
        if (Math.abs(x - CX) > 40 && Math.abs(z - CZ) > 54) continue;
        const isTop = y === 10;
        const moss = isTop && fbm2(x * 0.12, z * 0.12, 23) > 0.58;
        g.set(x, y, z, moss ? 0x4f6b3e : pickStone(x, y, z), moss ? 'moss' : 'ashlar');
      }
    }
  }
  for (let y = 11; y <= 24; y++) {
    for (let x = CX - 32; x <= CX + 32; x++) {
      for (let z = CZ - 46; z <= CZ + 46; z++) {
        g.set(x, y, z, pickStone(x, y, z), 'ashlar');
      }
    }
  }

  // Lion body: chest, ribcage, haunches
  fillEllipsoid(g, CX, 46, CZ + 8, 17, 16, 20, 'ashlar');
  fillEllipsoid(g, CX, 40, CZ - 16, 15, 14, 18, 'ashlar');
  fillEllipsoid(g, CX, 38, CZ - 30, 14, 13, 12, 'ashlar');

  // Sweeping outstretched front forelegs and massive stone paws
  for (const s of [-1, 1]) {
    strand(g, [[CX + s * 11, 46, CZ + 18], [CX + s * 13, 30, CZ + 34]], 0xa89f8d, 5.2, 'ashlar');
    fillEllipsoid(g, CX + s * 13, 27, CZ + 39, 7, 4.5, 9, 'mineral');
    // Folded hind haunch & paw
    fillEllipsoid(g, CX + s * 14, 34, CZ - 26, 7.5, 9.5, 11, 'ashlar');
    fillEllipsoid(g, CX + s * 14, 27, CZ - 16, 6, 3.8, 7, 'mineral');
  }

  // Upright regal neck, stylized mane ruff, and sculpted lion head
  fillEllipsoid(g, CX, 66, CZ + 14, 12, 13, 12, 'ashlar');
  fillEllipsoid(g, CX, 80, CZ + 14, 15, 14, 13, 'mineral');
  fillEllipsoid(g, CX, 80, CZ + 26, 9, 8.5, 9, 'ashlar');
  fillEllipsoid(g, CX, 76, CZ + 31, 6.5, 5, 5.5, 'mineral');
  // Rounded ears
  fillEllipsoid(g, CX - 9, 92, CZ + 16, 3.2, 4.5, 2.8, 'ashlar');
  fillEllipsoid(g, CX + 9, 92, CZ + 16, 3.2, 4.5, 2.8, 'ashlar');

  // Sweeping feathered stone wings rising gracefully behind the shoulders
  for (const s of [-1, 1]) {
    for (let u = 0; u <= 44; u++) {
      const t = u / 44;
      const wx = CX + s * (16 + Math.pow(t, 0.9) * 28);
      const wy = 56 + Math.pow(t, 0.85) * 62;
      const wz = CZ + 4 - t * 38;
      const thick = Math.max(2, Math.round(4.5 - t * 2));
      const spanDown = Math.round(18 + Math.sin(t * Math.PI) * 14);
      for (let d = 0; d <= spanDown; d++) {
        const px = Math.round(wx + s * Math.sin(d * 0.08) * 1.5);
        const py = Math.round(wy - d);
        const pz = Math.round(wz - d * 0.32);
        for (let dt = -thick; dt <= thick; dt++) {
          const isOuter = Math.abs(dt) === thick;
          g.set(px + dt, py, pz, isOuter ? 0xb5ac9a : pickStone(px + dt, py, pz), 'ashlar');
        }
      }
    }
  }

  // Curled stone tail resting along the rear pedestal rim
  strand(g, [[CX, 34, CZ - 40], [CX + 14, 30, CZ - 43], [CX + 22, 34, CZ - 34]], 0x9c9484, 2.2, 'ashlar');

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
