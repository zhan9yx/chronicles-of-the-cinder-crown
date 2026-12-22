/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_island_frost_drift_ice_seal_skerries.js
 * Wave S2W7B-W09 Seat 2 standalone micro-voxel maritime island wonder:
 * `c2_sea_island_frost_drift_ice_seal_skerries` (Frost Drift Ice Seal Skerries).
 *
 * Tags: W-HYD, W-ANOM (100% dry closed-wall hollow polar melt lagoon surrounded by drift-ice skerries +
 * event-gated aurora sheen anomaly override + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped glacial ice strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_island_frost_drift_ice_seal_skerries';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 96;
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
  name: '浮冰海豹礁屿',
  nameEn: 'Frost Drift Ice Seal Skerries',
  category: 'maritime_island_wonder',
  subCategory: 'polar_ice_skerry',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'maritime', 'island', 'ice', 'skerry', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'ice', 'snow', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_skerry_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.95, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.72, z: 1.05 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.15, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.3 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.44, z: 1.3 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.5 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ice_skerry_clue',
      kind: 'clue',
      socket: 'sock_skerry_clue',
      at: Object.freeze([-1.15, 0.72, 1.05]),
    }),
    Object.freeze({
      id: 'ice_skerry_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.44, 1.3]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frost_skerry_melt_lagoon',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.55, 0.14, -1.4]),
      max: Object.freeze([1.55, 0.72, 1.4]),
    }),
    maxDepthM: 0.58,
    capacityL: 5020,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "skerry_drift_ice_melt_spillway",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "frost_skerry_melt_lagoon",
    position: Object.freeze([0, 0.85, -1.35]),
    normal: Object.freeze([0, -0.3987, 0.9171]),
    thicknessM: 0.74,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.5,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.24, -0.82]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.38, 0.22, -0.48]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.4, 0.22, -0.46]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8ea8bd',
  fogTintHex: '#637d91',
  fogDensity: 0.006,
  keyLightHex: '#edf5fa',
  keyLightIntensity: 0.82,
  secondaryGlowHex: '#a8d5f2',
  particleHint: 'light_sea_spray',
  windStrength: 0.3,
});

export const anomalyOverrideSpec = Object.freeze({
  id: 'polar_aurora_drift_sheen',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'geomagnetic_aurora_peak',
  effectSummary: 'Event-gated pale emerald-violet aurora reflection across the snow-capped drift skerries.',
  tintOverrideHex: '#66f5cc',
  intensityScale: 1.45,
});

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow polar melt lagoon surrounded by granite & drift-ice skerries
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 72;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.2;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const rimR = 0.48;
      let h;
      let inLagoon = false;
      if (effR < rimR) {
        inLagoon = true;
        h = Math.max(3, Math.round(3 + Math.pow(effR / rimR, 2.2) * 5));
      } else {
        const ledge = Math.sin(((effR - rimR) / Math.max(0.05, 0.96 - rimR)) * Math.PI);
        h = Math.max(4, Math.round(12 + ledge * 9 + fbm2(x * 0.1, z * 0.1, 41) * 5));
      }
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 59);
        if (!inLagoon && y >= h - 2) {
          g.set(x, y, z, isTop ? 0xe6f0f7 : 0xa3cbe6, isTop ? 'snow' : 'ice');
        } else {
          g.set(x, y, z, n < 0.5 ? 0x525d69 : 0x677582, 'stone');
        }
      }
    }
  }

  // Sculpted angular drift-ice pressure ridges perched on the outer skerry rims
  const ridges = [
    { x: CX - 38, z: CZ - 24, rx: 14, ry: 34, rz: 12 },
    { x: CX + 40, z: CZ - 18, rx: 13, ry: 28, rz: 12 },
    { x: CX - 32, z: CZ + 28, rx: 11, ry: 22, rz: 10 },
    { x: CX + 34, z: CZ + 26, rx: 12, ry: 26, rz: 11 },
  ];
  for (const rg of ridges) {
    for (let y = 14; y <= 14 + rg.ry; y++) {
      const t = (y - 14) / rg.ry;
      const rx = Math.max(2, Math.round(rg.rx * (1 - t * 0.72)));
      const rz = Math.max(2, Math.round(rg.rz * (1 - t * 0.7)));
      for (let dx = -rx; dx <= rx; dx++) {
        for (let dz = -rz; dz <= rz; dz++) {
          if ((dx / rx) * (dx / rx) + (dz / rz) * (dz / rz) <= 1.0) {
            g.set(rg.x + dx, y, rg.z + dz, t > 0.68 ? 0xe6f2fa : 0x99cae6, t > 0.68 ? 'snow' : 'ice');
          }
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
