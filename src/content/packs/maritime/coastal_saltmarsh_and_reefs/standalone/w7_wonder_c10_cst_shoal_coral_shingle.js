/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_shoal_coral_shingle.js
 * Wave S2W7B-W05 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_shoal_coral_shingle` (Shoal Coral Shingle).
 *
 * Tags: W-HYD (100% dry closed-wall hollow shoal lagoon bordered by coral-rubble shingle + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped coral/limestone strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_shoal_coral_shingle';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 76;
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
  name: '浅滩珊瑚砾滩',
  nameEn: 'Shoal Coral Shingle',
  category: 'coastal_wonder',
  subCategory: 'coral_shingle_shoal',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'coastal', 'coral', 'shingle', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'ashlar', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_coral_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.68, z: 1.15 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 1.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'coral_shingle_clue',
      kind: 'clue',
      socket: 'sock_coral_clue',
      at: Object.freeze([-1.1, 0.68, 1.15]),
    }),
    Object.freeze({
      id: 'coral_shoal_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.42, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'shoal_coral_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.75, 0.14, -1.45]),
      max: Object.freeze([1.75, 0.65, 1.45]),
    }),
    maxDepthM: 0.51,
    capacityL: 4950,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "shoal_tidal_wash_inlet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "shoal_coral_basin",
    position: Object.freeze([0, 0.72, -1.4]),
    normal: Object.freeze([0, -0.3818, 0.9243]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.1,
    causticDepthAbsorption: 0.46,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.22, -0.9]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.52, 0.2, -0.58]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.5, 0.2, -0.54]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#96b0b8',
  fogTintHex: '#6c8791',
  fogDensity: 0.0055,
  keyLightHex: '#faf2e1',
  keyLightIntensity: 0.84,
  secondaryGlowHex: '#e8d7c5',
  particleHint: 'light_sea_spray',
  windStrength: 0.24,
});

function pickShingleColor(x, y, z, isTop) {
  const n = hash3i(x, y, z, 31);
  if (isTop) {
    if (n > 0.84) return 0xe09887;
    if (n > 0.62) return 0xe0d6c5;
    if (n > 0.35) return 0xc7bcab;
    return 0xa89f91;
  }
  return n < 0.5 ? 0x8a8275 : 0x70695e;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow shoal lagoon bordered by coral-rubble shingle bank
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 72;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.055, z * 0.055, 13) - 0.5) * 0.22;
      const effR = r + edgeNoise;
      if (effR > 0.96) continue;

      const rimR = 0.52;
      let h;
      let inBasin = false;
      if (effR < rimR) {
        inBasin = true;
        const bowl = Math.pow(effR / rimR, 2.4);
        h = Math.max(3, Math.round(3 + bowl * 4 + fbm2(x * 0.14, z * 0.14, 29) * 1.4));
      } else {
        const ridge = Math.sin(((effR - rimR) / Math.max(0.05, 0.96 - rimR)) * Math.PI);
        h = Math.max(4, Math.round(10 + ridge * 6 + fbm2(x * 0.11, z * 0.11, 43) * 3.5));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        g.set(x, y, z, pickShingleColor(x, y, z, isTop), inBasin ? 'stone' : 'mineral');
      }
    }
  }

  // Scattered sun-bleached branching coral heads resting on the dry shingle rim
  const heads = [
    { x: CX - 34, z: CZ - 24, r: 9, h: 12, col: 0xde9281 },
    { x: CX + 36, z: CZ - 18, r: 10, h: 14, col: 0xe6d9c5 },
    { x: CX - 40, z: CZ + 18, r: 8, h: 10, col: 0xd9a88c },
    { x: CX + 32, z: CZ + 24, r: 9, h: 11, col: 0xe09887 },
    { x: CX - 8, z: CZ - 34, r: 7, h: 13, col: 0xebe0ce },
  ];
  for (const hd of heads) {
    for (let dx = -hd.r; dx <= hd.r; dx++) {
      for (let dz = -hd.r; dz <= hd.r; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > hd.r) continue;
        const n = fbm2((hd.x + dx) * 0.35, (hd.z + dz) * 0.35, 97);
        if (n < 0.38) continue;
        const ch = Math.max(2, Math.round(hd.h * (1 - d / hd.r) * (0.65 + n * 0.6)));
        for (let dy = 0; dy <= ch; dy++) {
          g.set(hd.x + dx, 11 + dy, hd.z + dz, hd.col, 'mineral');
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
