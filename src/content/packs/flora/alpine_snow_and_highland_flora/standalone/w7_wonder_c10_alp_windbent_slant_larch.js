/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_windbent_slant_larch.js
 * Wave S2W7B-W03 Seat 2 standalone micro-voxel alpine wonder:
 * `c10_alp_windbent_slant_larch` (Windbent Slant Larch).
 *
 * Tags: W-DRY (Slanting krummholz alpine larch with golden-russet needle sprays and wind-scoured rock).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped scree/bark.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_windbent_slant_larch';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 160;
const D = 144;
const CX = 76;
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
  name: '迎风斜生落叶松',
  nameEn: 'Windbent Slant Alpine Larch',
  category: 'alpine_wonder',
  subCategory: 'conifer_specimen',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'alpine', 'larch', 'windbent', 'conifer']),
  semanticMaterials: Object.freeze(['stone', 'timber', 'moss', 'snow', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_larch_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.25, z: 2.3 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.72, z: 1.15 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.25, z: 2.5 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'slant_larch_clue',
      kind: 'clue',
      socket: 'sock_larch_clue',
      at: Object.freeze([-0.45, 0.72, 1.15]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#94a4b0',
  fogTintHex: '#667580',
  fogDensity: 0.0055,
  keyLightHex: '#f2ead9',
  keyLightIntensity: 0.79,
  secondaryGlowHex: '#e3bd68',
  particleHint: 'drifting_larch_needles',
  windStrength: 0.36,
});

function sculptLarchPad(g, cx, cy, cz, rx, ry, rz, seed) {
  for (let dx = -rx; dx <= rx; dx++) {
    for (let dz = -rz; dz <= rz; dz++) {
      const n = fbm2((cx + dx) * 0.17, (cz + dz) * 0.17, seed);
      const d2 = (dx / rx) * (dx / rx) + (dz / rz) * (dz / rz);
      if (d2 + (n - 0.5) * 0.45 > 1.0) continue;
      const topH = Math.max(1, Math.round(ry * (1 - d2 * 0.72)));
      for (let dy = -1; dy <= topH; dy++) {
        const isTop = dy === topH;
        const rn = hash3i(cx + dx, cy + dy, cz + dz, seed + 17);
        if (isTop && rn > 0.7) {
          g.set(cx + dx, cy + dy, cz + dz, 0xdfe9f0, 'snow');
        } else {
          const col = rn < 0.36 ? 0xc29336 : rn < 0.7 ? 0xa67428 : rn < 0.9 ? 0xd9b355 : 0x6e5f34;
          g.set(cx + dx, cy + dy, cz + dz, col, 'moss');
        }
      }
    }
  }
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Sloped windward alpine outcrop base
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 58;
      const dz = (z - CZ) / 54;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.06, z * 0.06, 23) - 0.5) * 0.22;
      if (r + edgeNoise > 0.96) continue;
      const slopeBias = Math.max(0, -dx * 5);
      const h = Math.max(2, Math.round((1 - Math.pow(Math.min(1, r / 0.96), 1.95)) * 11 + slopeBias + fbm2(x * 0.09, z * 0.09, 41) * 4.5));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const snow = isTop && fbm2(x * 0.12, z * 0.12, 53) > 0.5;
        g.set(x, y, z, snow ? 0xdce7ef : (hash3i(x, y, z, 67) < 0.5 ? 0x5c5854 : 0x706b65), snow ? 'snow' : 'stone');
      }
    }
  }

  // Flagged windbent slanting trunk leaning strongly downwind (+X)
  const height = 104;
  const nodes = [];
  for (let y = 10; y <= 10 + height; y++) {
    const t = (y - 10) / height;
    const lx = CX - 22 + Math.pow(t, 1.18) * 56 + Math.sin(t * Math.PI * 1.4) * 5;
    const lz = CZ + Math.sin(t * Math.PI * 1.7) * 5;
    const r = Math.max(1.8, 5.2 * (1 - t * 0.68));
    const ir = Math.ceil(r + 0.5);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          const n = hash3i(Math.round(lx + dx), y, Math.round(lz + dz), 107);
          const col = n < 0.45 ? 0x594235 : n < 0.8 ? 0x6b5040 : 0x453329;
          g.set(Math.round(lx + dx), y, Math.round(lz + dz), col, 'timber');
        }
      }
    }
    if (t > 0.25 && y === Math.round(y / 12) * 12) {
      nodes.push([Math.round(lx), y, Math.round(lz), t]);
    }
  }

  // Buttressed windward tension roots gripping the rock slope
  strand(g, [[CX - 22, 16, CZ], [CX - 40, 10, CZ + 8]], 0x543e32, 2.0, 'timber');
  strand(g, [[CX - 22, 15, CZ], [CX - 36, 9, CZ - 12]], 0x543e32, 1.8, 'timber');
  strand(g, [[CX - 20, 15, CZ + 2], [CX - 2, 8, CZ + 14]], 0x543e32, 1.6, 'timber');

  // Strongly downwind-swept ("flagged") golden larch branches
  for (let i = 0; i < nodes.length; i++) {
    const [bx, by, bz, t] = nodes[i];
    const ex = bx + 18 + Math.round(hash2i(i, 1, 151) * 14);
    const ey = by + Math.round(hash2i(i, 2, 157) * 6);
    const ez = bz + Math.round((hash2i(i, 3, 163) - 0.5) * 24);
    strand(g, [[bx, by, bz], [ex, ey, ez]], 0x5c4436, 1.1, 'timber');
    sculptLarchPad(
      g,
      ex,
      ey + 1,
      ez,
      Math.max(6, Math.round(14 - t * 5)),
      Math.max(3, Math.round(5 - t * 1.5)),
      Math.max(5, Math.round(11 - t * 4)),
      227 + i * 29
    );
  }

  // Terminal wind-flagged crown pad
  sculptLarchPad(g, CX + 34, 114, CZ, 11, 5, 9, 601);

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
