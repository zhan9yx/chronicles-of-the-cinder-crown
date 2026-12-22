/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_island_spice_caldera_lagoon.js
 * Wave S2W7B-W09 Seat 2 standalone micro-voxel maritime island wonder:
 * `c2_sea_island_spice_caldera_lagoon` (Spice Caldera Lagoon).
 *
 * Tags: W-HYD (100% dry closed-wall hollow volcanic caldera lagoon rimmed with tropical spice palms + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped volcanic strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_island_spice_caldera_lagoon';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 132;
const D = 152;
const CX = 80;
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
  name: '香料火山口泻湖',
  nameEn: 'Spice Caldera Lagoon Island',
  category: 'maritime_island_wonder',
  subCategory: 'caldera_lagoon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'maritime', 'island', 'caldera', 'lagoon', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'mineral', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_caldera_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.45, z: 2.05 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.95, z: 1.1 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.45, z: 2.25 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.48, z: 1.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'caldera_lagoon_clue',
      kind: 'clue',
      socket: 'sock_caldera_clue',
      at: Object.freeze([-1.2, 0.95, 1.1]),
    }),
    Object.freeze({
      id: 'caldera_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.48, 1.35]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'spice_caldera_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.5, 0.16, -1.4]),
      max: Object.freeze([1.5, 0.8, 1.4]),
    }),
    maxDepthM: 0.64,
    capacityL: 5380,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "caldera_ridge_rain_cascade",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "spice_caldera_basin",
    position: Object.freeze([0, 1.25, -1.38]),
    normal: Object.freeze([0, -0.5822, 0.8131]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.55,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.24, -0.82]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.38, 0.22, -0.45]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.4, 0.22, -0.42]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8fa8a0',
  fogTintHex: '#637a73',
  fogDensity: 0.0055,
  keyLightHex: '#faeecd',
  keyLightIntensity: 0.85,
  secondaryGlowHex: '#d4b887',
  particleHint: 'subtle_tropical_mist',
  windStrength: 0.22,
});

function pickCalderaRock(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 19);
  const n = hash3i(x, y, z, 37);
  if (warp < 14) return n < 0.5 ? 0x4b4440 : 0x59514b;
  if (warp < 30) return n < 0.5 ? 0x6b5c4d : 0x7d6a56;
  return n < 0.5 ? 0x546347 : 0x627351;
}

function sculptPalm(g, bx, by, bz, h, leanX, leanZ) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push([bx + leanX * t * t, by + h * t, bz + leanZ * t * t]);
  }
  for (let i = 1; i < pts.length; i++) {
    strand(g, [pts[i - 1], pts[i]], 0x7a6248, 1.4, 'timber');
  }
  const [tx, ty, tz] = pts[pts.length - 1];
  for (let f = 0; f < 6; f++) {
    const ang = (f / 6) * Math.PI * 2;
    const ex = tx + Math.cos(ang) * 14;
    const ez = tz + Math.sin(ang) * 14;
    strand(g, [[tx, ty, tz], [tx + Math.cos(ang) * 8, ty + 4, tz + Math.sin(ang) * 8]], 0x46733b, 1.2, 'moss');
    strand(g, [[tx + Math.cos(ang) * 8, ty + 4, tz + Math.sin(ang) * 8], [ex, ty - 3, ez]], 0x3b6331, 1.0, 'moss');
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow volcanic caldera crater ring
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 72;
      const dz = (z - CZ) / 68;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.2;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const rimR = 0.56;
      let h;
      let inLagoon = false;
      if (effR < 0.44) {
        inLagoon = true;
        h = Math.max(3, Math.round(3 + Math.pow(effR / 0.44, 2.3) * 5));
      } else {
        const rimProfile = Math.exp(-Math.pow((effR - rimR) / 0.16, 2));
        // Higher jagged volcanic ridge on -Z side
        const ridgeBias = dz < 0 ? 1.0 : 0.55;
        h = Math.max(4, Math.round(11 + rimProfile * 36 * ridgeBias + fbm2(x * 0.09, z * 0.09, 43) * 9));
      }
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const lush = !inLagoon && isTop && y > 14;
        g.set(x, y, z, lush ? 0x4b703d : pickCalderaRock(x, y, z), lush ? 'moss' : 'stone');
      }
    }
  }

  // Tropical spice palms leaning inward along the caldera rim
  sculptPalm(g, CX - 36, 28, CZ - 20, 32, 8, 6);
  sculptPalm(g, CX + 34, 30, CZ - 22, 34, -8, 6);
  sculptPalm(g, CX - 30, 22, CZ + 26, 26, 6, -6);
  sculptPalm(g, CX + 32, 22, CZ + 24, 28, -6, -6);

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
