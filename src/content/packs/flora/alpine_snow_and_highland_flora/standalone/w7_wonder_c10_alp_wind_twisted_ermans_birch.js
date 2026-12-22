/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_wind_twisted_ermans_birch.js
 * Wave S2W7B-W03 Seat 2 standalone micro-voxel alpine wonder:
 * `c10_alp_wind_twisted_ermans_birch` (Wind-Twisted Erman's Birch).
 *
 * Tags: W-DRY (Gnarled pale-bark alpine birch twisted by ridge winds with golden-amber leaf tufts).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped scree/bark.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_wind_twisted_ermans_birch';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 164;
const D = 144;
const CX = 74;
const CZ = 72;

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
  name: '风扭岳桦',
  nameEn: 'Wind-Twisted Ermans Birch',
  category: 'alpine_wonder',
  subCategory: 'alpine_broadleaf_specimen',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'alpine', 'birch', 'wind_twisted', 'broadleaf']),
  semanticMaterials: Object.freeze(['stone', 'timber', 'moss', 'snow', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_birch_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.25, z: 2.3 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.72, z: 1.1 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.25, z: 2.5 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ermans_birch_clue',
      kind: 'clue',
      socket: 'sock_birch_clue',
      at: Object.freeze([-0.25, 0.72, 1.1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#9aa8b0',
  fogTintHex: '#6c7a82',
  fogDensity: 0.0055,
  keyLightHex: '#f5ebd6',
  keyLightIntensity: 0.8,
  secondaryGlowHex: '#e8c97b',
  particleHint: 'drifting_birch_leaves',
  windStrength: 0.34,
});

function pickBirchBark(x, y, z) {
  // Horizontal peeling lenticels via smooth noise (zero modulo striping)
  const lenticel = fbm2(x * 0.14 + z * 0.14, y * 0.42, 71);
  if (lenticel > 0.71) return 0x453b34;
  if (lenticel > 0.62) return 0x8f7e6c;
  return hash3i(x, y, z, 83) < 0.5 ? 0xd9cfc1 : 0xc7baa8;
}

function sculptLeafCluster(g, cx, cy, cz, rx, ry, rz, seed) {
  for (let dx = -rx; dx <= rx; dx++) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dz = -rz; dz <= rz; dz++) {
        const d = Math.hypot(dx / rx, dy / ry, dz / rz);
        const n = fbm2((cx + dx) * 0.2, (cz + dz) * 0.2, seed);
        if (d + (n - 0.5) * 0.42 > 1.0) continue;
        const rn = hash3i(cx + dx, cy + dy, cz + dz, seed + 13);
        const col = rn < 0.35 ? 0xd4a644 : rn < 0.72 ? 0xbd8931 : rn < 0.9 ? 0x9c6e27 : 0xe3c26d;
        g.set(cx + dx, cy + dy, cz + dz, col, 'moss');
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Wind-swept rocky ridge plinth with sparse snow drift
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 56;
      const dz = (z - CZ) / 54;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.06, z * 0.06, 17) - 0.5) * 0.22;
      if (r + edgeNoise > 0.96) continue;
      const h = Math.max(2, Math.round((1 - Math.pow(Math.min(1, r / 0.96), 2.0)) * 11 + fbm2(x * 0.09, z * 0.09, 31) * 5));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const snow = isTop && dx < 0.15 && fbm2(x * 0.12, z * 0.12, 47) > 0.48;
        const col = snow ? 0xdce6ee : (hash3i(x, y, z, 59) < 0.5 ? 0x625f5b : 0x75706a);
        g.set(x, y, z, col, snow ? 'snow' : 'stone');
      }
    }
  }

  // Helically wind-twisted pale birch trunk leaning sharply eastward (+X)
  const height = 108;
  const branchAnchors = [];
  for (let y = 10; y <= 10 + height; y++) {
    const t = (y - 10) / height;
    const twistX = CX - 10 + Math.pow(t, 1.35) * 34 + Math.sin(t * Math.PI * 2.2) * 7;
    const twistZ = CZ + Math.cos(t * Math.PI * 1.9) * 8 - 4;
    const r = Math.max(1.8, 5.4 * (1 - t * 0.65));
    const ir = Math.ceil(r + 0.5);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(Math.round(twistX + dx), y, Math.round(twistZ + dz), pickBirchBark(Math.round(twistX + dx), y, Math.round(twistZ + dz)), 'timber');
        }
      }
    }
    if (t > 0.35 && y === Math.round(y / 14) * 14) {
      branchAnchors.push([Math.round(twistX), y, Math.round(twistZ), t]);
    }
  }

  // Exposed wind-scoured anchor roots
  strand(g, [[CX - 10, 14, CZ + 4], [CX - 28, 7, CZ + 14]], 0x9c8e7c, 1.8, 'timber');
  strand(g, [[CX - 10, 14, CZ + 4], [CX - 22, 6, CZ - 16]], 0x9c8e7c, 1.6, 'timber');
  strand(g, [[CX - 8, 13, CZ + 6], [CX + 12, 7, CZ + 16]], 0x9c8e7c, 1.5, 'timber');

  // Swept downwind boughs with golden autumn Erman's birch foliage clouds
  for (let i = 0; i < branchAnchors.length; i++) {
    const [bx, by, bz, t] = branchAnchors[i];
    const ex = bx + 18 + Math.round(hash2i(i, 1, 163) * 16);
    const ey = by + 6 + Math.round(hash2i(i, 2, 167) * 12);
    const ez = bz + Math.round((hash2i(i, 3, 173) - 0.5) * 26);
    strand(g, [[bx, by, bz], [ex, ey, ez]], 0xc9bca9, 1.2, 'timber');
    sculptLeafCluster(g, ex, ey + 2, ez, Math.round(14 - t * 3), 7, Math.round(13 - t * 3), 211 + i * 29);

    // Secondary twig spray
    const tx = bx + 10 + Math.round((hash2i(i, 4, 179) - 0.3) * 14);
    const ty = by + 10 + Math.round(hash2i(i, 5, 181) * 10);
    const tz = bz + Math.round((hash2i(i, 6, 191) - 0.5) * 22);
    strand(g, [[bx, by, bz], [tx, ty, tz]], 0xbdaea0, 0.9, 'timber');
    sculptLeafCluster(g, tx, ty + 2, tz, 10, 6, 10, 311 + i * 31);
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
