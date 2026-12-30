import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_oilcloth_ration_roll';
export const VOXEL_SIZE = 0.008;
export const fluidContainers = Object.freeze([]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'travel_wrap']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});
export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'travel_wrap',
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources: Object.freeze([]),
});

function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rgbInt(r, g, b) {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return (cr << 16) | (cg << 8) | cb;
}
function lerpHex(c0, c1, t) {
  const k = clamp01(t);
  return rgbInt(
    lerp((c0 >> 16) & 255, (c1 >> 16) & 255, k),
    lerp((c0 >> 8) & 255, (c1 >> 8) & 255, k),
    lerp(c0 & 255, c1 & 255, k),
  );
}
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function downsample2x(src, pitch) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, pitch * 2);
  dst.materialKeys = [];
  dst._matIndexByKey = new Map();
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let best = null;
        let bestCount = 0;
        const counts = new Map();
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (!src.inBounds(sx, sy, sz)) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v || (v >>> 24) === 0) continue;
              const cnt = (counts.get(v) || 0) + 1;
              counts.set(v, cnt);
              if (cnt > bestCount) { bestCount = cnt; best = v; }
            }
          }
        }
        if (best !== null) {
          const slot = best >>> 24;
          dst.set(x, y, z, best & 0xFFFFFF, src.materialKeys[slot - 1]);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function sculptAsset(g) {
  const cy = 6.2, cz = 12.5;
  const xMin = 4, xMax = 31; // length 28 voxels = 0.224m
  for (let x = xMin; x <= xMax; x += 1) {
    const isStrap = (x >= 9 && x <= 11) || (x >= 24 && x <= 26);
    const isEndLining = x === xMin || x === xMax;
    const isOuterEdge = x === xMin + 1 || x === xMax - 1;
    const radBase = isStrap ? 6.4 : 5.8;
    for (let y = 0; y <= 13; y += 1) {
      for (let z = 5; z <= 20; z += 1) {
        const dy = y - cy, dz = z - cz;
        const r = Math.hypot(dy, dz);
        if (r > radBase) continue;
        const n = hash3(x, y, z);
        const angle = Math.atan2(dy, dz);
        if (isEndLining) {
          // Spiral-folded unbleached linen inner lining at both ends
          const spiral = Math.sin(r * 1.9 + angle) > 0.15;
          const c = spiral ? lerpHex(0xcab999, 0xede0c4, n * 0.6) : lerpHex(0x8a7962, 0xb29f82, n * 0.6);
          g.set(x, y, z, c, 'fabric');
        } else if (isStrap) {
          // Raised canvas cinch strap + small folded clasp ridge on top
          const isBuckle = y >= 11 && Math.abs(dz) <= 1.8 && (x === 10 || x === 25);
          const c = isBuckle
            ? lerpHex(0x8f7758, 0xc2a67d, n * 0.5 + 0.3)
            : lerpHex(0x6e5a44, 0x9c8262, n * 0.55 + (y / 13) * 0.25);
          g.set(x, y, z, c, 'fabric');
        } else if (isOuterEdge && r > 4.2) {
          g.set(x, y, z, lerpHex(0x4b422d, 0x6f6142, n * 0.65), 'glaze');
        } else {
          // Glossy deep olive-brown waxed oilcloth outer wrap
          const seam = Math.abs(angle - 0.55) < 0.28;
          const highlight = clamp01((y - 5) / 8) * 0.35;
          const c = seam
            ? lerpHex(0x3a3622, 0x564e32, n * 0.6)
            : lerpHex(0x4e4a30, 0x7e764d, highlight + n * 0.55);
          g.set(x, y, z, c, 'glaze');
        }
      }
    }
  }
  g.pruneFloatingVoxels();
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const g0 = grid(36, 22, 26, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    materialKeys: Object.freeze(['fabric', 'glaze']),
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
    fluidContainers,
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  name: '油布干粮卷包',
  nameEn: 'Oilcloth Ration Roll',
  category: 'prop',
  subKind: 'travel_wrap',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: Object.freeze(['fabric', 'glaze']),
  atomicSpec,
  furnishingMeta,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'travel_wrap']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
