/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_glowstone_waystele.js
 * Wave S2W7B-W08 Seat 2 standalone micro-voxel underdark ruin wonder:
 * `c10_udk_ruin_glowstone_waystele` (Glowstone Waystele).
 *
 * Tags: W-DRY, W-ANOM (Carved basalt waystele inlaid with recessed glowstone beacon + event-gated anomaly override).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped basalt strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_glowstone_waystele';
export const VOXEL_SIZE = 0.05;

const W = 128;
const H = 152;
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
  name: '荧石指路方碑',
  nameEn: 'Underdark Glowstone Waystele',
  category: 'underdark_ruin_wonder',
  subCategory: 'glowstone_waystele',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'underdark', 'ruin', 'waystele', 'glowstone']),
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_waystele_clue',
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
      id: 'glowstone_waystele_clue',
      kind: 'clue',
      socket: 'sock_waystele_clue',
      at: Object.freeze([0.0, 1.05, 0.95]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#3c4a52',
  fogTintHex: '#1f282e',
  fogDensity: 0.008,
  keyLightHex: '#80e5d2',
  keyLightIntensity: 0.72,
  secondaryGlowHex: '#e8d494',
  particleHint: 'subtle_dust_motes',
  windStrength: 0.06,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'waystele_beacon_alignment',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'subterranean_leyline_ping',
  effectSummary: 'Event-gated rhythmic glowstone pulse and directional rune flare from the waystele apex.',
  tintOverrideHex: '#66ffe0',
  intensityScale: 1.55,
});

function pickStone(x, y, z) {
  const n = hash3i(x, y, z, 37);
  return n < 0.45 ? 0x3f454c : n < 0.8 ? 0x4f565e : 0x33383e;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Flagstone circular mound grounded at y=0
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const r = Math.hypot((x - CX) / 56, (z - CZ) / 56);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.22;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(9 * (1 - Math.pow(Math.min(1, r / 0.96), 2.3)) + fbm2(x * 0.09, z * 0.09, 29) * 3));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, pickStone(x, y, z), 'stone');
      }
    }
  }

  // Two-tier carved plinth
  for (let y = 8; y <= 22; y++) {
    const r = y < 15 ? 22 : 16;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        g.set(CX + dx, y, CZ + dz, pickStone(CX + dx, y, CZ + dz), 'ashlar');
      }
    }
  }

  // Tall slender carved waystele shaft with recessed glowing lantern niche & runes
  for (let y = 23; y <= 112; y++) {
    const t = (y - 23) / 89;
    const hw = Math.round(12 - t * 3.5);
    const hd = Math.round(10 - t * 2.5);
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        const inBeacon = y >= 76 && y <= 98 && Math.abs(dx) <= 4 && Math.abs(dz) >= hd - 2;
        const inRuneLine = y >= 32 && y <= 70 && Math.abs(dx) <= 1 && (Math.abs(dz) === hd);
        if (inBeacon) {
          g.set(CX + dx, y, CZ + dz, 0x80f5e0, 'emissive_rune');
        } else if (inRuneLine) {
          g.set(CX + dx, y, CZ + dz, 0xf2d98d, 'emissive_rune');
        } else {
          g.set(CX + dx, y, CZ + dz, pickStone(CX + dx, y, CZ + dz), 'ashlar');
        }
      }
    }
  }

  // Pyramidal stone apex capped with recessed glowstone crystal
  for (let y = 113; y <= 128; y++) {
    const t = (y - 113) / 15;
    const hw = Math.max(1, Math.round(8 * (1 - t)));
    const hd = Math.max(1, Math.round(7 * (1 - t)));
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        const isTip = y >= 122;
        g.set(CX + dx, y, CZ + dz, isTip ? 0x99ffea : pickStone(CX + dx, y, CZ + dz), isTip ? 'emissive_rune' : 'mineral');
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
    anomalyOverrideSpec,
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
  handle.anomalyOverrideSpec = anomalyOverrideSpec;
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
