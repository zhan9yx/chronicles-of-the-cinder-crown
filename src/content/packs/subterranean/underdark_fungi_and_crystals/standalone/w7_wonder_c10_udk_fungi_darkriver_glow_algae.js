/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_darkriver_glow_algae.js
 * Wave S2W7B-W07 Seat 2 standalone micro-voxel underdark wonder:
 * `c10_udk_fungi_darkriver_glow_algae` (Darkriver Glow Algae).
 *
 * Tags: W-HYD, W-ANOM (100% dry closed-wall hollow karst channel rimmed with glowing algae mats +
 * event-gated bioluminescent surge anomaly override + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped karst strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_darkriver_glow_algae';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 88;
const D = 148;
const CX = 78;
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
  name: '暗河荧光藻滩',
  nameEn: 'Darkriver Bioluminescent Algae Channel',
  category: 'underdark_wonder',
  subCategory: 'biolum_algae_channel',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'underdark', 'fungi', 'algae', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_algae_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.65, z: 1.05 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'darkriver_algae_clue',
      kind: 'clue',
      socket: 'sock_algae_clue',
      at: Object.freeze([-1.05, 0.65, 1.05]),
    }),
    Object.freeze({
      id: 'darkriver_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.35]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'darkriver_algae_channel',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.25, 0.14, -2.55]),
      max: Object.freeze([1.25, 0.68, 2.55]),
    }),
    maxDepthM: 0.54,
    capacityL: 6880,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "darkriver_seep_inlet",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "darkriver_algae_channel",
    position: Object.freeze([0, 0.85, -2.45]),
    normal: Object.freeze([0, -0.3522, 0.9359]),
    thicknessM: 0.8,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.24, -1.85]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.34, 0.22, -1.48]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.36, 0.22, -1.45]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#2f4d4b',
  fogTintHex: '#182b2b',
  fogDensity: 0.0085,
  keyLightHex: '#5ee3c8',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#7da6f0',
  particleHint: 'drifting_faint_spores',
  windStrength: 0.08,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'darkriver_algae_bloom_surge',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'subterranean_nutrient_flush',
  effectSummary: 'Event-gated cyan-teal bioluminescent algae bloom pulse along dry channel banks.',
  tintOverrideHex: '#4ef5e2',
  intensityScale: 1.55,
});

function pickKarst(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 6) return n < 0.5 ? 0x353b3e : 0x41484c;
  return n < 0.45 ? 0x4e5659 : n < 0.8 ? 0x5c6669 : 0x404d49;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow winding karst channel with glowing algae bank mats
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 72;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;

      const meander = Math.sin((z - CZ) * 0.048) * 6;
      const chanDist = Math.abs(x - (CX + meander));
      const endLip = Math.abs(z - CZ) > 50;
      const inChan = !endLip && chanDist < 20;

      let h;
      if (inChan) {
        h = Math.round(3 + Math.pow(chanDist / 20, 2.3) * 5);
      } else {
        const bank = endLip ? 13 : 12 + Math.min(18, (chanDist - 20) * 0.55);
        h = Math.max(4, Math.round((bank + fbm2(x * 0.09, z * 0.09, 29) * 5) * Math.max(0.35, 1 - Math.pow(Math.min(1, r / 0.96), 2.8))));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const glowBand = isTop && !inChan && chanDist < 27 && fbm2(x * 0.16, z * 0.16, 61) > 0.44;
        if (glowBand) {
          g.set(x, y, z, hash2i(x, z, 73) < 0.65 ? 0x4ee3c8 : 0x70a8f0, 'emissive_rune');
        } else {
          const moss = isTop && !inChan && fbm2(x * 0.12, z * 0.12, 83) > 0.54;
          g.set(x, y, z, moss ? 0x355c52 : pickKarst(x, y, z), moss ? 'moss' : 'stone');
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
