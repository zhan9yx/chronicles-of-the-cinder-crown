/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_twin_trunk_black_pine.js
 * Wave S2W7B-W03 Seat 2 standalone micro-voxel alpine wonder:
 * `c10_alp_twin_trunk_black_pine` (Twin Trunk Black Pine).
 *
 * Tags: W-DRY (Forked twin-trunk alpine black pine with snow-dusted tiered needle pads).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped bark/scree.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_twin_trunk_black_pine';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 192;
const D = 148;
const CX = 74;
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
  name: '双干高山黑松',
  nameEn: 'Twin Trunk Alpine Black Pine',
  category: 'alpine_wonder',
  subCategory: 'conifer_specimen',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'alpine', 'pine', 'conifer', 'twin_trunk']),
  semanticMaterials: Object.freeze(['stone', 'timber', 'moss', 'snow', 'mineral']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pine_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.72, z: 1.15 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.55 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'twin_pine_clue',
      kind: 'clue',
      socket: 'sock_pine_clue',
      at: Object.freeze([0.0, 0.72, 1.15]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  ambientTintHex: '#8ea3b0',
  fogTintHex: '#637582',
  fogDensity: 0.006,
  keyLightHex: '#f0ece1',
  keyLightIntensity: 0.78,
  secondaryGlowHex: '#d9ebf5',
  particleHint: 'occasional_snow_flurry',
  windStrength: 0.26,
});

function sculptNeedlePad(g, cx, cy, cz, rx, ry, rz, seed) {
  for (let dx = -rx; dx <= rx; dx++) {
    for (let dz = -rz; dz <= rz; dz++) {
      const n = fbm2((cx + dx) * 0.16, (cz + dz) * 0.16, seed);
      const d2 = (dx / rx) * (dx / rx) + (dz / rz) * (dz / rz);
      if (d2 + (n - 0.5) * 0.45 > 1.0) continue;
      const topH = Math.max(1, Math.round(ry * (1 - d2 * 0.7)));
      for (let dy = -1; dy <= topH; dy++) {
        const isTop = dy === topH;
        const rn = hash3i(cx + dx, cy + dy, cz + dz, seed + 17);
        if (isTop && rn > 0.56) {
          g.set(cx + dx, cy + dy, cz + dz, rn > 0.78 ? 0xe5eff5 : 0xcfe0eb, 'snow');
        } else {
          const col = rn < 0.4 ? 0x263f33 : rn < 0.78 ? 0x314f3f : 0x1e3329;
          g.set(cx + dx, cy + dy, cz + dz, col, 'moss');
        }
      }
    }
  }
}

function sculptTrunk(g, startX, startZ, baseY, height, leanX, leanZ, baseR, seed) {
  const pts = [];
  for (let y = baseY; y <= baseY + height; y++) {
    const t = (y - baseY) / Math.max(1, height);
    const sway = Math.sin(t * Math.PI * 1.15) * 6;
    const tx = Math.round(startX + leanX * t + sway * (leanX >= 0 ? 0.4 : -0.4));
    const tz = Math.round(startZ + leanZ * t);
    const r = Math.max(1.8, baseR * (1 - t * 0.72));
    const ir = Math.ceil(r + 0.5);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          const n = hash3i(tx + dx, y, tz + dz, seed);
          const col = n < 0.45 ? 0x3d3028 : n < 0.8 ? 0x4d3d33 : 0x2e241f;
          g.set(tx + dx, y, tz + dz, col, 'timber');
        }
      }
    }
    if (t > 0.28 && (y - baseY) === Math.floor((y - baseY) / 14) * 14) {
      pts.push([tx, y, tz, t]);
    }
  }
  return pts;
}

function buildGeometry(targetId = entryId, ctx = {}) {
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rugged alpine granite & snow-patched scree mound
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const dx = (x - CX) / 56;
      const dz = (z - CZ) / 56;
      const r = Math.hypot(dx, dz);
      const edgeNoise = (fbm2(x * 0.06, z * 0.06, 13) - 0.5) * 0.24;
      if (r + edgeNoise > 0.96) continue;
      const h = Math.max(2, Math.round((1 - Math.pow(Math.min(1, r / 0.96), 1.9)) * 12 + fbm2(x * 0.09, z * 0.09, 29) * 5));
      for (let y = 0; y <= h; y++) {
        const isTop = y === h;
        const n = hash3i(x, y, z, 43);
        const snow = isTop && fbm2(x * 0.11, z * 0.11, 61) > 0.46;
        g.set(x, y, z, snow ? 0xdbe7ef : (n < 0.5 ? 0x5c5b59 : 0x706e6a), snow ? 'snow' : 'stone');
      }
    }
  }

  // Twin rising black pine trunks sharing a gnarled basal buttress
  const mainNodes = sculptTrunk(g, CX - 4, CZ - 2, 10, 146, -14, -6, 6.2, 101);
  const subNodes = sculptTrunk(g, CX + 5, CZ + 2, 10, 122, 22, 8, 5.2, 131);

  // Anchor gnarled surface roots across rock mound
  strand(g, [[CX - 4, 15, CZ - 2], [CX - 22, 8, CZ + 10], [CX - 32, 4, CZ + 16]], 0x3b2f27, 2, 'timber');
  strand(g, [[CX + 5, 14, CZ + 2], [CX + 22, 8, CZ + 12], [CX + 30, 4, CZ + 18]], 0x3b2f27, 2, 'timber');
  strand(g, [[CX, 15, CZ - 4], [CX + 2, 9, CZ - 24], [CX + 6, 4, CZ - 34]], 0x3b2f27, 1.8, 'timber');

  // Tiered black-pine branches & snow-dusted needle pads
  const allNodes = [
    ...mainNodes.map((p, i) => ({ p, seed: 211 + i * 19, scale: 1.0 })),
    ...subNodes.map((p, i) => ({ p, seed: 409 + i * 23, scale: 0.88 })),
  ];
  for (const { p, seed, scale } of allNodes) {
    const [tx, ty, tz, t] = p;
    const branchCount = t > 0.78 ? 2 : 3;
    for (let b = 0; b < branchCount; b++) {
      const ang = hash2i(tx, ty + b, seed) * Math.PI * 2;
      const len = Math.round((24 - t * 12) * scale);
      const bx = tx + Math.round(Math.cos(ang) * len);
      const bz = tz + Math.round(Math.sin(ang) * len);
      const by = ty + Math.round(len * 0.14);
      strand(g, [[tx, ty, tz], [bx, by, bz]], 0x3d3028, 1.1, 'timber');
      sculptNeedlePad(
        g,
        bx,
        by + 1,
        bz,
        Math.max(5, Math.round((13 - t * 6) * scale)),
        Math.max(3, Math.round((5 - t * 1.5) * scale)),
        Math.max(5, Math.round((12 - t * 5) * scale)),
        seed + b * 31
      );
    }
  }

  // Crown apex needle caps
  sculptNeedlePad(g, CX - 18, 156, CZ - 8, 11, 5, 11, 701);
  sculptNeedlePad(g, CX + 27, 132, CZ + 10, 10, 5, 10, 727);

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
