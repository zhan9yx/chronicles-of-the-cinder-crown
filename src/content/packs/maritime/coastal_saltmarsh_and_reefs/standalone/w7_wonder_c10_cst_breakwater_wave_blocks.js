/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_breakwater_wave_blocks.js
 * Wave S2W7B-W04 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_breakwater_wave_blocks` (Breakwater Wave Blocks).
 *
 * Tags: W-HYD (100% dry hollow seawall surge channel bordered by interlocking masonry wave blocks + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped granite/salt crust.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_breakwater_wave_blocks';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 96;
const D = 140;
const CX = 80;
const CZ = 70;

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
  name: '消浪防波石块阵',
  nameEn: 'Coastal Breakwater Wave Blocks',
  category: 'coastal_wonder',
  subCategory: 'breakwater_structure',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'coastal', 'breakwater', 'ashlar', 'dry_basin']),
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'mineral', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_breakwater_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.4, z: 1.95 }), yaw: 0.65 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 1.15, z: 0.95 }), yaw: 0.65 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.4, z: 2.15 }), yaw: 0.65 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.48, z: 1.15 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'breakwater_clue',
      kind: 'clue',
      socket: 'sock_breakwater_clue',
      at: Object.freeze([-1.1, 1.15, 0.95]),
    }),
    Object.freeze({
      id: 'breakwater_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.48, 1.15]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'breakwater_surge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.2, 0.15, -0.35]),
      max: Object.freeze([2.2, 0.78, 1.65]),
    }),
    maxDepthM: 0.63,
    capacityL: 5540,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "breakwater_wave_spill_slot",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "breakwater_surge_basin",
    position: Object.freeze([0, 0.95, -0.25]),
    normal: Object.freeze([0, -0.4191, 0.908]),
    thicknessM: 0.92,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.25, 0.45]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.85, 0.24, 0.65]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.85, 0.24, 0.62]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8d9fa8',
  fogTintHex: '#5e707a',
  fogDensity: 0.006,
  keyLightHex: '#f5f0e6',
  keyLightIntensity: 0.82,
  secondaryGlowHex: '#d4e2e8',
  particleHint: 'light_sea_spray',
  windStrength: 0.32,
});

function pickGranite(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 19);
  const n = hash3i(x, y, z, 41);
  if (warp < 10) return n < 0.5 ? 0x4b5259 : 0x575f66;
  if (warp < 24) return n < 0.45 ? 0x6f757a : n < 0.8 ? 0x7e858a : 0x5c6369;
  return n < 0.5 ? 0x8f9496 : 0xa3a6a3;
}

function fillWaveBlock(g, cx, cy, cz, rx, ry, rz, yaw) {
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const pad = Math.max(rx, rz) + 2;
  for (let dx = -pad; dx <= pad; dx++) {
    for (let dz = -pad; dz <= pad; dz++) {
      const lx = dx * ca - dz * sa;
      const lz = dx * sa + dz * ca;
      if (Math.abs(lx) > rx || Math.abs(lz) > rz) continue;
      for (let dy = -ry; dy <= ry; dy++) {
        // Chamfered block corners
        const bevel = Math.abs(lx) > rx - 1.5 && Math.abs(dy) > ry - 1.5;
        if (bevel) continue;
        const px = cx + dx;
        const py = cy + dy;
        const pz = cz + dz;
        if (px < 0 || px >= W || py < 0 || py >= H || pz < 0 || pz >= D) continue;
        const saltCrust = dy >= ry - 1 && hash2i(px, pz, 113) > 0.72;
        const algae = dy < -ry + 4 && fbm2(px * 0.14, pz * 0.14, 127) > 0.54;
        const col = saltCrust ? 0xd2d5d1 : (algae ? 0x49614b : pickGranite(px, py, pz));
        g.set(px, py, pz, col, saltCrust ? 'mineral' : (algae ? 'moss' : 'ashlar'));
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Solid rock base + 100% dry closed-wall hollow surge channel on +Z apron
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 74;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 11) - 0.5) * 0.18;
      if (r + edge > 0.97) continue;

      const inChannel = Math.abs(x - CX) < 42 && z > CZ - 4 && z < CZ + 34;
      const h = inChannel
        ? 4
        : Math.max(4, Math.round(12 + fbm2(x * 0.09, z * 0.09, 29) * 3.5));

      for (let y = 0; y <= h; y++) {
        g.set(x, y, z, pickGranite(x, y, z), inChannel ? 'stone' : 'ashlar');
      }
    }
  }

  // Spine of interlocking masonry breakwater blocks along -Z ridge
  const rowA = [
    { x: CX - 48, y: 20, z: CZ - 18, rx: 12, ry: 11, rz: 10, yaw: 0.12 },
    { x: CX - 24, y: 24, z: CZ - 14, rx: 13, ry: 13, rz: 11, yaw: -0.08 },
    { x: CX, y: 26, z: CZ - 16, rx: 14, ry: 14, rz: 11, yaw: 0.06 },
    { x: CX + 25, y: 23, z: CZ - 14, rx: 13, ry: 12, rz: 10, yaw: -0.14 },
    { x: CX + 49, y: 19, z: CZ - 18, rx: 12, ry: 10, rz: 10, yaw: 0.16 },
  ];
  const rowB = [
    { x: CX - 36, y: 36, z: CZ - 24, rx: 10, ry: 9, rz: 9, yaw: 0.25 },
    { x: CX - 10, y: 40, z: CZ - 22, rx: 11, ry: 10, rz: 9, yaw: -0.18 },
    { x: CX + 14, y: 38, z: CZ - 22, rx: 11, ry: 9, rz: 9, yaw: 0.2 },
    { x: CX + 38, y: 34, z: CZ - 25, rx: 9, ry: 8, rz: 8, yaw: -0.22 },
  ];
  for (const b of [...rowA, ...rowB]) {
    fillWaveBlock(g, b.x, b.y, b.z, b.rx, b.ry, b.rz, b.yaw);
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
