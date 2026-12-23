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
  const warp = y + 2.8 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 7) return n < 0.5 ? 0x454e54 : 0x525d63;
  if (warp < 18) return n < 0.48 ? 0x5b666c : 0x6a767d;
  return n < 0.45 ? 0x667278 : n < 0.8 ? 0x768287 : 0x52635f;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow winding karst channel with terraced mossy banks & organic glow-algae clusters
  const heightMap = new Int16Array(W * D);
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - CX) / 72;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.24;
      const dist = r + edge;
      if (dist > 0.96) continue;

      const meander = Math.sin((z - CZ) * 0.052) * 7.5;
      const chanDist = Math.abs(x - (CX + meander));
      const endLip = Math.abs(z - CZ) > 48;
      const inChan = !endLip && chanDist < 19;

      // Smooth outer skirt taper so margins slope organically down to y=0 (no vertical pancake rim)
      const rimTaper = Math.pow(Math.max(0, Math.min(1, (0.96 - dist) / 0.28)), 0.72);
      const asymBank = x < CX + meander ? 1.18 : 0.86;
      const rockRidge = fbm2(x * 0.075, z * 0.075, 29) * 11.0 + fbm2(x * 0.16, z * 0.16, 43) * 4.0;

      let h;
      if (inChan) {
        h = Math.round((2.5 + Math.pow(chanDist / 19, 2.0) * 6.5) * Math.max(0.45, rimTaper));
      } else if (endLip) {
        const lipLift = 11 + Math.min(12, (Math.abs(z - CZ) - 48) * 0.55) + rockRidge * 0.7;
        h = Math.max(1, Math.round(lipLift * rimTaper));
      } else {
        const terraceRaw = Math.min(26, (chanDist - 19) * 0.85 * asymBank);
        // Subtle natural karst terrace steps
        const terrace = terraceRaw + Math.sin(terraceRaw * 0.42) * 1.6;
        h = Math.max(1, Math.round((10 + terrace + rockRidge) * rimTaper));
      }
      heightMap[z * W + x] = h;

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const glowBand = isTop && !inChan && chanDist < 28 && fbm2(x * 0.15, z * 0.15, 61) > 0.47;
        if (glowBand) {
          g.set(x, y, z, hash2i(x, z, 73) < 0.65 ? 0x52ebd0 : 0x76b2f5, 'emissive_rune');
        } else {
          const moss = isTop && !inChan && fbm2(x * 0.12, z * 0.12, 83) > 0.49;
          g.set(x, y, z, moss ? (hash2i(x, z, 89) > 0.5 ? 0x457564 : 0x396354) : pickKarst(x, y, z), moss ? 'moss' : 'stone');
        }
      }
    }
  }

  // Sculpted karst bank boulders & mossy rock outcrops to elevate silhouette
  const outcrops = [
    [CX - 34, CZ - 26, 10, 12, 9],
    [CX - 42, CZ + 6, 9, 10, 11],
    [CX - 28, CZ + 32, 8, 9, 8],
    [CX + 32, CZ - 28, 11, 13, 9],
    [CX + 38, CZ + 18, 9, 8, 10],
    [CX + 18, CZ - 52, 8, 7, 7],
    [CX - 16, CZ + 52, 7, 6, 7],
  ];
  for (const [ox, oz, rx, ry, rz] of outcrops) {
    const baseH = heightMap[Math.round(oz) * W + Math.round(ox)] || 8;
    g.ellipsoid(ox, Math.max(4, baseH - 2), oz, rx, ry, rz, (x, y, z) => (y > baseH + ry * 0.3 && fbm2(x * 0.2, z * 0.2, 97) > 0.45 ? 0x477867 : pickKarst(x, y, z)), 'stone');
  }

  // Organic raised glow-algae spore cushions & bioluminescent buds along channel margins
  const algaeClusters = [
    [CX - 19, CZ - 28, 3.2, 2.2, 3.0],
    [CX - 21, CZ - 10, 2.8, 2.5, 2.8],
    [CX - 17, CZ + 12, 3.5, 2.4, 3.2],
    [CX - 22, CZ + 28, 2.6, 2.0, 2.5],
    [CX + 20, CZ - 22, 3.0, 2.2, 3.4],
    [CX + 23, CZ - 2, 3.4, 2.6, 3.0],
    [CX + 18, CZ + 18, 2.8, 2.1, 2.8],
    [CX + 16, CZ + 36, 3.2, 2.0, 2.6],
    [CX - 6, CZ - 49, 3.8, 2.4, 2.8],
    [CX + 8, CZ + 49, 3.5, 2.2, 2.8],
  ];
  for (let i = 0; i < algaeClusters.length; i++) {
    const [ax, az, rx, ry, rz] = algaeClusters[i];
    const ay = Math.max(4, heightMap[Math.round(az) * W + Math.round(ax)] || 6);
    const col = i % 3 === 0 ? 0x78b8ff : 0x52f2d8;
    g.ellipsoid(ax, ay, az, rx, ry, rz, col, 'emissive_rune');
    // Smaller companion spore bulb hugging the rock
    g.ellipsoid(ax + (i % 2 === 0 ? 3 : -3), ay + 1, az + 2, 1.8, 2.2, 1.8, 0x93f9e8, 'emissive_rune');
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
