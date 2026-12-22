/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_dugout_mooring_post.js
 * Wave S2W7B-W08 Seat 2 standalone micro-voxel underdark ruin wonder:
 * `c10_udk_ruin_dugout_mooring_post` (Dugout Mooring Post).
 *
 * Tags: W-DRY (Stone-socketed iron-bound hardwood mooring bollard with coiled hemp hawser).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped timber/karst.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_ruin_dugout_mooring_post';
export const VOXEL_SIZE = 0.05;

const W = 128;
const H = 112;
const D = 128;
const CX = 64;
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
  name: '独木舟系缆石桩',
  nameEn: 'Subterranean Dugout Mooring Post',
  category: 'underdark_ruin_wonder',
  subCategory: 'mooring_post',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'underdark', 'ruin', 'mooring', 'dock', 'timber']),
  semanticMaterials: Object.freeze(['stone', 'timber', 'metal', 'moss']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mooring_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.85, z: 0.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mooring_post_clue',
      kind: 'clue',
      socket: 'sock_mooring_clue',
      at: Object.freeze([0.0, 0.85, 0.85]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#424c52',
  fogTintHex: '#22282c',
  fogDensity: 0.008,
  keyLightHex: '#c4d1d4',
  keyLightIntensity: 0.68,
  secondaryGlowHex: '#a3896b',
  particleHint: 'subtle_dust_motes',
  windStrength: 0.08,
});

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Damp cobbled karst landing pad
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const r = Math.hypot((x - CX) / 56, (z - CZ) / 54);
      const edge = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.2;
      if (r + edge > 0.96) continue;
      const h = Math.max(3, Math.round(10 * (1 - Math.pow(Math.min(1, r / 0.96), 2.5)) + fbm2(x * 0.1, z * 0.1, 29) * 3));
      for (let y = 0; y <= h; y++) {
        const moss = y === h && fbm2(x * 0.14, z * 0.14, 53) > 0.58;
        const n = hash3i(x, y, z, 41);
        g.set(x, y, z, moss ? 0x3b5947 : (n < 0.5 ? 0x4b5054 : 0x5c6266), moss ? 'moss' : 'stone');
      }
    }
  }

  // Heavy mortised stone collar socket
  for (let y = 8; y <= 24; y++) {
    const r = y < 16 ? 16 : 13;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(CX + dx, y, CZ + dz, hash3i(CX + dx, y, CZ + dz, 67) < 0.5 ? 0x5e6266 : 0x4f5357, 'ashlar');
        }
      }
    }
  }

  // Slightly canted hardwood mooring post with iron binding hoops
  for (let y = 24; y <= 84; y++) {
    const t = (y - 24) / 60;
    const px = CX + Math.round(t * 4);
    const r = y > 74 ? 9.5 : 8.0;
    const isHoop = (y >= 34 && y <= 37) || (y >= 64 && y <= 67);
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isOuter = d > r - 1.3;
          g.set(
            px + dx,
            y,
            CZ + dz,
            isHoop && isOuter ? 0x54595e : (hash3i(px + dx, y, CZ + dz, 97) < 0.5 ? 0x6b533b : 0x59442f),
            isHoop && isOuter ? 'metal' : 'timber'
          );
        }
      }
    }
  }

  // Thick coiled mooring hawser wrapped around post waist & trailing onto landing stone
  for (let turn = 0; turn < 3; turn++) {
    const yBase = 44 + turn * 4;
    for (let k = 0; k < 24; k++) {
      const a0 = (k / 24) * Math.PI * 2;
      const a1 = ((k + 1) / 24) * Math.PI * 2;
      const rad = 9.5;
      strand(
        g,
        [
          [CX + 2 + Math.cos(a0) * rad, yBase, CZ + Math.sin(a0) * rad],
          [CX + 2 + Math.cos(a1) * rad, yBase + 0.5, CZ + Math.sin(a1) * rad],
        ],
        0xb8a074,
        1.4,
        'timber'
      );
    }
  }
  strand(g, [[CX + 10, 44, CZ + 2], [CX + 24, 24, CZ + 14], [CX + 34, 11, CZ + 24]], 0xb8a074, 1.3, 'timber');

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
