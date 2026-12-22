/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_stranded_whalebone_dune.js
 * Wave S2W7B-W05 Seat 2 standalone micro-voxel coastal wonder:
 * `c10_cst_stranded_whalebone_dune` (Stranded Whalebone Dune).
 *
 * Tags: W-DRY (Sun-bleached giant curved whale ribcage and spine emerging from wind-rippled dune sand).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + wind-swept dune strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_stranded_whalebone_dune';
export const VOXEL_SIZE = 0.05;

const W = 160;
const H = 104;
const D = 128;
const CX = 80;
const CZ = 64;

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
  name: '搁浅鲸骨沙丘',
  nameEn: 'Stranded Whalebone Dune',
  category: 'coastal_wonder',
  subCategory: 'whalebone_dune',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'coastal', 'dune', 'whalebone', 'landmark']),
  semanticMaterials: Object.freeze(['mineral', 'stone', 'moss', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_whalebone_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 0.95 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.35, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'whalebone_dune_clue',
      kind: 'clue',
      socket: 'sock_whalebone_clue',
      at: Object.freeze([0.0, 0.85, 0.95]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#b3aba0',
  fogTintHex: '#8c8377',
  fogDensity: 0.005,
  keyLightHex: '#faeed7',
  keyLightIntensity: 0.84,
  secondaryGlowHex: '#e3d8c3',
  particleHint: 'subtle_sand_drift',
  windStrength: 0.3,
});

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Wind-rippled crescent coastal sand dune grounded at y=0
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 74;
      const dz = (z - CZ) / 56;
      const r = Math.hypot(dx, dz);
      const edge = (fbm2(x * 0.055, z * 0.055, 13) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;
      const ridge = Math.exp(-Math.pow((dz - Math.sin(dx * 2.2) * 0.14) * 2.4, 2)) * 12;
      const ripple = Math.sin(x * 0.26 + fbm2(x * 0.08, z * 0.08, 29) * 3.5) * 0.9;
      const falloff = Math.max(0, 1 - Math.pow(Math.min(1, r / 0.96), 2.3));
      const h = Math.max(3, Math.round((4 + ridge + ripple + fbm2(x * 0.07, z * 0.07, 43) * 4) * falloff));

      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 59);
        const col = isTop
          ? (n < 0.45 ? 0xd9c9a9 : n < 0.8 ? 0xcbb996 : 0xe3d6ba)
          : (n < 0.5 ? 0xb5a484 : 0x9e8f72);
        g.set(x, y, z, col, 'mineral');
      }
    }
  }

  // Sun-bleached giant whale spine vertebrae emerging along dune crest
  const boneCol = 0xe8e2d5;
  for (let i = 0; i < 11; i++) {
    const bx = CX - 50 + i * 9.5;
    const bz = CZ - 4 + Math.sin(i * 0.48) * 5;
    const by = 13 + Math.sin((i / 10) * Math.PI) * 7;
    strand(g, [[bx - 2, by, bz], [bx + 2, by + 1, bz]], boneCol, 3.0, 'mineral');
    // Dorsal neural spine fin
    strand(g, [[bx, by + 2, bz], [bx - 2, by + 8, bz]], 0xd9d1c3, 1.3, 'mineral');
  }

  // Sweeping pairs of arched giant whale ribs curving up out of the dune
  const ribSpecs = [
    { x: CX - 34, archH: 52, spreadZ: 28, r: 2.3 },
    { x: CX - 20, archH: 68, spreadZ: 34, r: 2.6 },
    { x: CX - 4, archH: 76, spreadZ: 36, r: 2.8 },
    { x: CX + 12, archH: 70, spreadZ: 34, r: 2.6 },
    { x: CX + 28, archH: 56, spreadZ: 30, r: 2.3 },
    { x: CX + 42, archH: 40, spreadZ: 24, r: 1.9 },
  ];
  for (const rb of ribSpecs) {
    for (const s of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const rx = rb.x + Math.sin(t * Math.PI) * 4;
        const ry = 10 + Math.sin(t * Math.PI * 0.86) * rb.archH;
        const rz = CZ + s * (rb.spreadZ * Math.sin(t * Math.PI * 0.58) * 0.9 + (1 - t) * rb.spreadZ * 0.25);
        pts.push([rx, ry, rz]);
      }
      for (let k = 1; k < pts.length; k++) {
        strand(g, [pts[k - 1], pts[k]], boneCol, rb.r * (1 - k * 0.04), 'mineral');
      }
    }
  }

  // Sparse coastal dune marram grass tufts
  for (let i = 0; i < 24; i++) {
    const gx = 20 + Math.floor(hash2i(i, 1, 193) * (W - 40));
    const gz = 18 + Math.floor(hash2i(i, 2, 197) * (D - 36));
    const h = 5 + Math.floor(hash2i(i, 3, 199) * 6);
    strand(g, [[gx, 7, gz], [gx + Math.round((hash2i(i, 4, 211) - 0.5) * 4), 7 + h, gz]], 0x73804e, 0, 'moss');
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
