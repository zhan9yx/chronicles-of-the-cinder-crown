/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_barnacle_shell_reef.js
 * Wave S2W7B-W04 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_barnacle_shell_reef` (Barnacle Shell Reef).
 *
 * Tags: W-HYD (100% dry closed-wall hollow tidal rock pool ringed with barnacle-crusted reef shelves + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped limestone/shell strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_barnacle_shell_reef';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 84;
const D = 148;
const CX = 76;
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
  name: '藤壶贝壳礁岩池',
  nameEn: 'Barnacle Shell Tidal Reef',
  category: 'coastal_wonder',
  subCategory: 'tidal_shell_reef',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'coastal', 'reef', 'barnacle', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'mineral', 'ashlar', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_reef_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.95, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.72, z: 1.15 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.15, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 1.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'barnacle_reef_clue',
      kind: 'clue',
      socket: 'sock_reef_clue',
      at: Object.freeze([-1.15, 0.72, 1.15]),
    }),
    Object.freeze({
      id: 'tidal_reef_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.45, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barnacle_tidal_pool',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.45, 0.15, -1.35]),
      max: Object.freeze([1.45, 0.72, 1.35]),
    }),
    maxDepthM: 0.57,
    capacityL: 4450,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "reef_tidal_surge_inlet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "barnacle_tidal_pool",
    position: Object.freeze([0, 0.78, -1.35]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.35,
    causticDepthAbsorption: 0.52,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.24, -0.85]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.38, 0.22, -0.52]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.4, 0.22, -0.48]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8ba4b0',
  fogTintHex: '#5f7682',
  fogDensity: 0.006,
  keyLightHex: '#f5efe1',
  keyLightIntensity: 0.82,
  secondaryGlowHex: '#c8dce6',
  particleHint: 'light_sea_spray',
  windStrength: 0.28,
});

function pickReefRock(x, y, z, isTop) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 37);
  if (isTop && n > 0.74) return 0xc7c2b6;
  if (warp < 7) return n < 0.5 ? 0x4b5257 : 0x596166;
  return n < 0.45 ? 0x6c706b : n < 0.8 ? 0x7d8078 : 0x525c53;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow tidal rock pool ringed with barnacle-crusted shelves
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.22;
      const effR = r + edgeNoise;
      if (effR > 0.96) continue;

      const innerRim = 0.46;
      let h;
      let inPool = false;

      if (effR < innerRim) {
        inPool = true;
        const bowl = Math.pow(effR / innerRim, 2.3);
        h = Math.max(3, Math.round(3 + bowl * 5 + fbm2(x * 0.14, z * 0.14, 29) * 1.5));
      } else {
        const ledge = Math.cos(((effR - innerRim - 0.12) / 0.35) * Math.PI * 0.5);
        h = Math.max(4, Math.round(11 + Math.max(0, ledge) * 8 + fbm2(x * 0.1, z * 0.1, 43) * 5));
      }

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        let mat = 'stone';
        let col = pickReefRock(x, y, z, isTop);
        if (!inPool && isTop && hash2i(x, z, 71) > 0.78) {
          col = 0xd6d1c5;
          mat = 'mineral';
        } else if (!inPool && isTop && fbm2(x * 0.14, z * 0.14, 89) > 0.6) {
          col = 0x4b6b4f;
          mat = 'moss';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Sculpted pale barnacle cone clusters & scalloped shell ridges around the dry rim
  for (let i = 0; i < 36; i++) {
    const ang = hash2i(i, 1, 131) * Math.PI * 2;
    const rad = 32 + hash2i(i, 2, 137) * 20;
    const bx = CX + Math.round(Math.cos(ang) * rad);
    const bz = CZ + Math.round(Math.sin(ang) * rad);
    const cr = 3 + Math.floor(hash2i(i, 3, 139) * 4);
    const ch = 4 + Math.floor(hash2i(i, 4, 149) * 6);
    for (let dy = 0; dy <= ch; dy++) {
      const r = Math.max(1, cr * (1 - (dy / ch) * 0.55));
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dz = -ir; dz <= ir; dz++) {
          const d = Math.hypot(dx, dz);
          if (d <= r && (dy < ch - 1 || d > r * 0.45)) {
            g.set(bx + dx, 14 + dy, bz + dz, dy === ch ? 0xe0dbd0 : 0xc2bcb0, 'mineral');
          }
        }
      }
    }
  }

  // Tall weathered sea-stack reef arch tooth on NW corner
  for (let y = 12; y <= 46; y++) {
    const t = (y - 12) / 34;
    const rx = Math.max(4, Math.round(16 * (1 - t * 0.68)));
    const rz = Math.max(4, Math.round(14 * (1 - t * 0.65)));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if ((dx / rx) * (dx / rx) + (dz / rz) * (dz / rz) <= 1.0) {
          g.set(CX - 34 + dx, y, CZ - 26 + dz, pickReefRock(CX - 34 + dx, y, CZ - 26 + dz, t > 0.8), 'stone');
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
