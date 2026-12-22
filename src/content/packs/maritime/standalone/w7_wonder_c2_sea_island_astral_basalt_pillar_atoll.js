/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_island_astral_basalt_pillar_atoll.js
 * Wave S2W7B-W09 Seat 2 standalone micro-voxel maritime island wonder:
 * `c2_sea_island_astral_basalt_pillar_atoll` (Astral Basalt Pillar Atoll).
 *
 * Tags: W-DRY, W-ANOM (Hexagonal columnar basalt sea-stack atoll with recessed rune rings +
 * event-gated astral alignment anomaly override).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped basalt strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_island_astral_basalt_pillar_atoll';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 160;
const D = 156;
const CX = 78;
const CZ = 78;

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
  name: '星轨玄武柱环礁',
  nameEn: 'Astral Basalt Pillar Atoll',
  category: 'maritime_island_wonder',
  subCategory: 'basalt_pillar_atoll',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'maritime', 'island', 'basalt', 'atoll']),
  semanticMaterials: Object.freeze(['stone', 'ashlar', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_atoll_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.72, z: 1.55 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'astral_atoll_clue',
      kind: 'clue',
      socket: 'sock_atoll_clue',
      at: Object.freeze([0.0, 0.72, 1.55]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#6a7c94',
  fogTintHex: '#3f4d61',
  fogDensity: 0.006,
  keyLightHex: '#d4e2f5',
  keyLightIntensity: 0.78,
  secondaryGlowHex: '#94b8ff',
  particleHint: 'light_sea_spray',
  windStrength: 0.28,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'astral_pillar_celestial_alignment',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'solstice_zenith_alignment',
  effectSummary: 'Event-gated indigo-silver starlight arc connecting the columnar basalt spires.',
  tintOverrideHex: '#80bfff',
  intensityScale: 1.5,
});

function pickBasalt(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (warp < 14) return n < 0.5 ? 0x353942 : 0x424752;
  if (warp < 42) return n < 0.5 ? 0x4a505c : 0x575e6b;
  return n < 0.5 ? 0x616978 : 0x707887;
}

function sculptHexPillar(g, cx, cz, baseY, topY, rad, hasRune) {
  const ir = Math.ceil(rad + 1);
  for (let dx = -ir; dx <= ir; dx++) {
    for (let dz = -ir; dz <= ir; dz++) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const hexD = Math.max(ax * 0.866025 + az * 0.5, az);
      if (hexD > rad) continue;
      for (let y = baseY; y <= topY; y++) {
        const isRuneBand = hasRune && y >= topY - 12 && y <= topY - 9 && hexD > rad - 1.2;
        g.set(cx + dx, y, cz + dz, isRuneBand ? 0x82c4ff : pickBasalt(cx + dx, y, cz + dz), isRuneBand ? 'emissive_rune' : 'stone');
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Dark volcanic ring-atoll shoal floor
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const r = Math.hypot((x - CX) / 70, (z - CZ) / 70);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(10 * (1 - Math.pow(Math.min(1, r / 0.96), 2.5)) + fbm2(x * 0.09, z * 0.09, 29) * 4));
      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, pickBasalt(x, y, z), 'stone');
      }
    }
  }

  // Ring of stepped hexagonal basalt pillars around a central astral dais
  const ringCount = 8;
  for (let i = 0; i < ringCount; i++) {
    const ang = (i / ringCount) * Math.PI * 2 + 0.2;
    const rad = 36 + (hash2i(i, 1, 131) - 0.5) * 8;
    const px = CX + Math.round(Math.cos(ang) * rad);
    const pz = CZ + Math.round(Math.sin(ang) * rad);
    const h = 44 + Math.round(hash2i(i, 2, 137) * 58);
    sculptHexPillar(g, px, pz, 6, h, 8 + hash2i(i, 3, 139) * 3.5, true);
  }

  // Towering central basalt monolith spire
  sculptHexPillar(g, CX, CZ, 8, 128, 13, true);
  sculptHexPillar(g, CX - 14, CZ + 8, 8, 68, 9, false);
  sculptHexPillar(g, CX + 15, CZ - 6, 8, 76, 9.5, false);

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
