/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_stepped_brine_saltpan.js
 * Wave S2W7B-W05 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_stepped_brine_saltpan` (Stepped Brine Saltpan).
 *
 * Tags: W-HYD (100% dry closed-wall stepped evaporation saltpans + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped salt crust/clay.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_stepped_brine_saltpan';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 68;
const D = 148;
const CX = 80;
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
  name: '阶梯晒盐卤池',
  nameEn: 'Stepped Coastal Brine Saltpan',
  category: 'coastal_wonder',
  subCategory: 'stepped_saltpan',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'coastal', 'saltpan', 'terraced', 'dry_basin']),
  semanticMaterials: Object.freeze(['mineral', 'ashlar', 'stone', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_saltpan_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.35, z: 1.95 }), yaw: 0.7 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.65, z: 1.15 }), yaw: 0.7 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.45, y: 0.35, z: 2.15 }), yaw: 0.7 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.75 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.85 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'saltpan_clue',
      kind: 'clue',
      socket: 'sock_saltpan_clue',
      at: Object.freeze([-1.45, 0.65, 1.15]),
    }),
    Object.freeze({
      id: 'saltpan_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.75]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upper_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.2, 0.55, -2.35]),
      max: Object.freeze([2.2, 0.9, -0.7]),
    }),
    maxDepthM: 0.35,
    capacityL: 2540,
  }),
  Object.freeze({
    id: 'mid_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.3, 0.35, -0.6]),
      max: Object.freeze([2.3, 0.7, 1.0]),
    }),
    maxDepthM: 0.35,
    capacityL: 2570,
  }),
  Object.freeze({
    id: 'lower_brine_pan',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.4, 0.15, 1.1]),
      max: Object.freeze([2.4, 0.5, 2.55]),
    }),
    maxDepthM: 0.35,
    capacityL: 2430,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "upper_to_mid_brine_sluice",
    kind: "flow",
    fluidKind: "brine",
    targetContainerId: "mid_brine_pan",
    position: Object.freeze([0, 0.88, -0.68]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 0.92,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.4, -0.35]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.24, 0.38, -0.22]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.24, 0.38, -0.2]), radiusM: 0.48 }),
    ]),
  }),
  Object.freeze({
    id: "mid_to_lower_brine_sluice",
    kind: "flow",
    fluidKind: "brine",
    targetContainerId: "lower_brine_pan",
    position: Object.freeze([0, 0.68, 1.02]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 0.98,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.2, 1.32]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.26, 0.18, 1.48]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.26, 0.18, 1.48]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#b3b9ba',
  fogTintHex: '#8a9194',
  fogDensity: 0.0045,
  keyLightHex: '#faf4e6',
  keyLightIntensity: 0.86,
  secondaryGlowHex: '#f0ece1',
  particleHint: 'subtle_heat_haze',
  windStrength: 0.26,
});

function pickSaltColor(x, y, z, isRim) {
  const n = hash3i(x, y, z, 37);
  if (isRim) {
    return n < 0.45 ? 0xe8e5dc : n < 0.8 ? 0xdad5c8 : 0xf2f0ea;
  }
  return n < 0.5 ? 0x998e7c : 0x857a68;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Three stepped closed-wall dry evaporation saltpan terraces descending toward +Z
  const tiers = [
    { z0: 20, z1: 58, floorY: 11, rimY: 18, hw: 54 },
    { z0: 56, z1: 92, floorY: 7, rimY: 14, hw: 56 },
    { z0: 90, z1: 126, floorY: 3, rimY: 10, hw: 58 },
  ];

  for (const t of tiers) {
    for (let x = CX - t.hw - 5; x <= CX + t.hw + 5; x++) {
      for (let z = t.z0 - 3; z <= t.z1 + 3; z++) {
        if (x < 0 || x >= W || z < 0 || z >= D) continue;
        const onWall = Math.abs(x - CX) >= t.hw - 2 || z <= t.z0 + 2 || z >= t.z1 - 2;
        const h = onWall ? t.rimY : t.floorY;
        for (let y = 0; y <= h; y++) {
          const isTop = y === h;
          const crust = isTop && (onWall || fbm2(x * 0.14, z * 0.14, 71) > 0.6);
          g.set(x, y, z, pickSaltColor(x, y, z, crust), crust ? 'mineral' : 'stone');
        }
      }
    }
  }

  // Timber walkway sluice dividers crossing each evaporation bund
  for (const zSluice of [57, 91]) {
    for (let x = CX - 6; x <= CX + 6; x++) {
      for (let dz = -2; dz <= 2; dz++) {
        const py = zSluice === 57 ? 18 : 14;
        g.set(x, py, zSluice + dz, hash2i(x, zSluice + dz, 113) < 0.5 ? 0x7d6245 : 0x695038, 'timber');
      }
    }
  }

  // Raked salt crystal pyramids stacked on upper and middle dry bund corners
  const mounds = [
    { x: CX - 42, z: 30, baseY: 18, r: 9, h: 12 },
    { x: CX + 44, z: 66, baseY: 14, r: 8, h: 11 },
    { x: CX - 46, z: 108, baseY: 10, r: 8, h: 10 },
  ];
  for (const m of mounds) {
    for (let dy = 0; dy <= m.h; dy++) {
      const r = Math.max(1, m.r * (1 - dy / m.h));
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dz = -ir; dz <= ir; dz++) {
          if (Math.hypot(dx, dz) <= r) {
            g.set(m.x + dx, m.baseY + dy, m.z + dz, dy > m.h * 0.6 ? 0xf5f3ed : 0xe3dfd5, 'mineral');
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
