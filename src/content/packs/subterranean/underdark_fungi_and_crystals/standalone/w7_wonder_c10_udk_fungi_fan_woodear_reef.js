/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_fan_woodear_reef.js
 * Wave S2W7B-W07 Seat 2 standalone micro-voxel underdark wonder:
 * `c10_udk_fungi_fan_woodear_reef` (Fan Woodear Reef).
 *
 * Tags: W-HYD (100% dry closed-wall hollow karst pool ringed with tiered shelf woodear fungi + fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped karst strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_fan_woodear_reef';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 112;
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
  name: '扇耳菌礁岩池',
  nameEn: 'Fan Woodear Fungal Reef Basin',
  category: 'underdark_wonder',
  subCategory: 'woodear_reef_basin',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'underdark', 'fungi', 'woodear', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'timber', 'mineral', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_woodear_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0.35, z: 1.95 }), yaw: 0.72 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.75, z: 1.05 }), yaw: 0.72 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.35, z: 2.15 }), yaw: 0.72 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.3 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 1.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.32, z: 2.5 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'woodear_reef_clue',
      kind: 'clue',
      socket: 'sock_woodear_clue',
      at: Object.freeze([-1.05, 0.75, 1.05]),
    }),
    Object.freeze({
      id: 'woodear_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.45, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'woodear_reef_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.45, 0.14, -1.35]),
      max: Object.freeze([1.45, 0.68, 1.35]),
    }),
    maxDepthM: 0.54,
    capacityL: 4230,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "woodear_karst_drip_inlet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "woodear_reef_basin",
    position: Object.freeze([0, 0.92, -1.3]),
    normal: Object.freeze([0, -0.4512, 0.8924]),
    thicknessM: 0.64,
    aeratedCore: true,
    flowVelocityMps: 0.95,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.22, -0.82]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.34, 0.2, -0.48]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.36, 0.2, -0.48]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#3f474d',
  fogTintHex: '#20262b',
  fogDensity: 0.008,
  keyLightHex: '#a3d9c7',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#d49a6a',
  particleHint: 'drifting_faint_spores',
  windStrength: 0.06,
});

function pickRock(x, y, z) {
  const warp = y + 2.4 * fbm2(x * 0.09, z * 0.09, 17);
  const n = hash3i(x, y, z, 31);
  if (warp < 8) return n < 0.5 ? 0x3b3d40 : 0x474a4e;
  return n < 0.5 ? 0x565a5e : 0x676c70;
}

function sculptFanShelf(g, cx, cy, cz, dirAng, rad, color) {
  const ir = Math.ceil(rad);
  for (let dx = -ir; dx <= ir; dx++) {
    for (let dz = -ir; dz <= ir; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > rad) continue;
      const ang = Math.atan2(dz, dx);
      let diff = Math.abs(ang - dirAng);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff > 1.15) continue;
      const wave = Math.sin(ang * 9) * 0.8;
      const y = cy + Math.round(wave * (d / rad));
      const isEdge = d > rad - 1.5;
      g.set(cx + dx, y, cz + dz, isEdge ? 0xe0b384 : color, isEdge ? 'emissive_rune' : 'timber');
      g.set(cx + dx, y - 1, cz + dz, color, 'timber');
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // 100% dry closed-wall hollow karst pool
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 68;
      const dz = (z - CZ) / 64;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.2;
      const effR = r + edge;
      if (effR > 0.96) continue;

      const rimR = 0.48;
      let h;
      let inPool = false;
      if (effR < rimR) {
        inPool = true;
        h = Math.max(3, Math.round(3 + Math.pow(effR / rimR, 2.2) * 5));
      } else {
        const ledge = Math.cos(((effR - rimR - 0.1) / 0.35) * Math.PI * 0.5);
        h = Math.max(4, Math.round(12 + Math.max(0, ledge) * 8 + fbm2(x * 0.1, z * 0.1, 41) * 5));
      }
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const moss = !inPool && isTop && fbm2(x * 0.14, z * 0.14, 71) > 0.55;
        g.set(x, y, z, moss ? 0x3b5c4d : pickRock(x, y, z), moss ? 'moss' : 'stone');
      }
    }
  }

  // Rising damp karst fungal spire on NW bank encrusted with fan-shaped woodear shelves
  for (let y = 12; y <= 78; y++) {
    const t = (y - 12) / 66;
    const rx = Math.max(5, Math.round(18 * (1 - t * 0.55)));
    const rz = Math.max(5, Math.round(15 * (1 - t * 0.5)));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if ((dx / rx) * (dx / rx) + (dz / rz) * (dz / rz) <= 1.0) {
          g.set(CX - 28 + dx, y, CZ - 24 + dz, pickRock(CX - 28 + dx, y, CZ - 24 + dz), 'stone');
        }
      }
    }
  }

  // Tiered amber-brown fan woodear shelf fungi radiating over the dry pool
  const shelves = [
    { x: CX - 18, y: 26, z: CZ - 16, ang: 0.72, r: 16, col: 0x8f5d3e },
    { x: CX - 22, y: 40, z: CZ - 12, ang: 0.95, r: 19, col: 0xa36e49 },
    { x: CX - 16, y: 54, z: CZ - 18, ang: 0.55, r: 14, col: 0x7a4e33 },
    { x: CX - 26, y: 66, z: CZ - 20, ang: 0.85, r: 12, col: 0x9c6543 },
    { x: CX + 28, y: 18, z: CZ - 18, ang: 2.35, r: 13, col: 0x8f5d3e },
  ];
  for (const s of shelves) {
    sculptFanShelf(g, s.x, s.y, s.z, s.ang, s.r, s.col);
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
