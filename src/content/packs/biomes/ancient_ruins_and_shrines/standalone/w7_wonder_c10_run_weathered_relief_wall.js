/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_weathered_relief_wall.js
 * Wave S2W7B-W04 Seat 2 standalone micro-voxel wonder:
 * `c10_run_weathered_relief_wall` (Weathered Relief Wall).
 *
 * Tags: W-DRY (Fractured carved limestone relief wall with pilasters, recessed frieze, and moss creep).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped ashlar strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_weathered_relief_wall';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 124;
const D = 88;
const CX = 80;
const CZ = 44;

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
  name: '风蚀浮雕残壁',
  nameEn: 'Weathered Relief Ruin Wall',
  category: 'ancient_ruin_wonder',
  subCategory: 'relief_wall',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'ruin', 'relief', 'ashlar', 'monument']),
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'moss', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_relief_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 1.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.15, z: 0.72 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relief_wall_clue',
      kind: 'clue',
      socket: 'sock_relief_clue',
      at: Object.freeze([0.0, 1.15, 0.72]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#9ba199',
  fogTintHex: '#6c7369',
  fogDensity: 0.005,
  keyLightHex: '#f5ead3',
  keyLightIntensity: 0.8,
  secondaryGlowHex: '#d4ccb8',
  particleHint: 'subtle_dust_motes',
  windStrength: 0.14,
});

function pickAshlar(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 13);
  const n = hash3i(x, y, z, 29);
  if (warp < 14) return n < 0.5 ? 0x706b61 : 0x7d776c;
  if (warp < 46) return n < 0.45 ? 0x999182 : n < 0.8 ? 0xa89f8e : 0x877f71;
  return n < 0.5 ? 0xafa695 : 0x9e9585;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Flagstone foundation mound with fallen rubble pockets
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 74;
      const dz = (z - CZ) / 36;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 7) - 0.5) * 0.2;
      if (r + edge > 0.98) continue;
      const h = Math.max(2, Math.round(6 * (1 - Math.pow(Math.min(1, r / 0.98), 2.5)) + fbm2(x * 0.09, z * 0.09, 19) * 2.5));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const mossy = isTop && fbm2(x * 0.13, z * 0.13, 31) > 0.58;
        g.set(x, y, z, mossy ? 0x526b44 : pickAshlar(x, y, z), mossy ? 'moss' : 'ashlar');
      }
    }
  }

  // Ruined weathered relief wall spanning east-west with eroded crest profile
  const x0 = CX - 60;
  const x1 = CX + 60;
  const zBack = CZ - 10;
  const zFront = CZ + 8;

  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    // Asymmetric eroded ruin skyline (higher near center-left, crumbled at east end)
    const archH = Math.round(68 + Math.sin(t * Math.PI * 0.88) * 32 - Math.pow(Math.max(0, t - 0.68) * 2.2, 2) * 38);
    const crag = Math.round((fbm2(x * 0.11, 2.3, 47) - 0.5) * 18);
    const topY = Math.max(22, archH + crag);

    for (let y = 5; y <= topY; y++) {
      for (let z = zBack; z <= zFront; z++) {
        const isFront = z === zFront;
        // Carved recessed frieze panel between y=34..66
        const inFrieze = y >= 34 && y <= 66 && Math.abs(x - CX) <= 44 && z === zFront;
        if (inFrieze) {
          // Organic carved solar/arch bas-relief motif
          const rx = (x - CX) / 18;
          const ry = (y - 50) / 12;
          const ringD = Math.abs(Math.hypot(rx, ry) - 1.0);
          const glyphWave = Math.sin((x - CX) * 0.24) * Math.cos((y - 50) * 0.28);
          if (ringD < 0.22 || glyphWave > 0.35 || (Math.abs(x - CX) < 28 && Math.abs(y - 50) < 3)) {
            g.set(x, y, z, 0xb8ad97, 'mineral');
          }
          continue;
        }
        const isTop = y === topY;
        const mossy = isTop && fbm2(x * 0.14, z * 0.14, 71) > 0.44;
        g.set(x, y, z, mossy ? 0x4c6b3d : pickAshlar(x, y, z), mossy ? 'moss' : (isFront ? 'ashlar' : 'stone'));
      }
    }

    // Stepped plinth ledge along front base
    if (Math.abs(x - CX) <= 58) {
      for (let y = 5; y <= 14; y++) {
        g.set(x, y, zFront + 1, pickAshlar(x, y, zFront + 1), 'ashlar');
        g.set(x, y, zFront + 2, pickAshlar(x, y, zFront + 2), 'ashlar');
      }
    }
  }

  // Four projecting fluted pilasters framing the frieze panels
  for (const px of [CX - 54, CX - 46, CX + 46, CX + 54]) {
    const pilTop = px > CX + 40 ? 64 : 88;
    for (let y = 6; y <= pilTop; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let z = zFront + 1; z <= zFront + 4; z++) {
          g.set(px + dx, y, z, pickAshlar(px + dx, y, z), 'ashlar');
        }
      }
    }
  }

  // Hanging moss & vine strands draped from eroded upper wall crest
  for (let i = 0; i < 8; i++) {
    const vx = CX - 48 + Math.round(i * 13 + (hash2i(i, 1, 131) - 0.5) * 4);
    const vyTop = 66 + Math.round(hash2i(i, 2, 137) * 20);
    const drop = 16 + Math.round(hash2i(i, 3, 139) * 22);
    strand(g, [[vx, vyTop, zFront + 1], [vx, Math.max(16, vyTop - drop), zFront + 1]], 0x456337, 0, 'moss');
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
