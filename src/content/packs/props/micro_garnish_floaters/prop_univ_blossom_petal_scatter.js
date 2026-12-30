import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_blossom_petal_scatter';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 310, mount_mode: 'buoyant_surface', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['pond_still_water', 'courtyard_fountain']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'water_botanical', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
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
          const rgb = best & 0xFFFFFF;
          const mKey = src.materialKeys[slot - 1];
          dst.set(x, y, z, rgb, mKey);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function sculptAsset(g) {
  const petals = [
    [15.5, 15.5, 0.0, 4.6, 3.0, 0.4],
    [11.6, 13.8, 0.65, 4.2, 2.7, 1.0],
    [19.2, 14.0, -0.75, 4.3, 2.8, 1.2],
    [13.0, 18.6, 2.25, 4.1, 2.6, 0.8],
    [18.2, 18.4, -2.35, 4.2, 2.6, 0.9],
  ];
  for (let pi = 0; pi < petals.length; pi += 1) {
    const [ox, oz, yaw, len, wid, lift] = petals[pi];
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let z = 6; z <= 25; z += 1) {
      for (let x = 6; x <= 25; x += 1) {
        const dx = x - ox, dz = z - oz;
        const lx = dx * cy - dz * sy;
        const lz = dx * sy + dz * cy;
        const u = lx / len;
        if (u < -0.95 || u > 1.0) continue;
        // Heart-notched sakura petal silhouette
        const widthAt = wid * Math.sin(Math.acos(clamp01(Math.abs(u))));
        const notch = (u > 0.65 && Math.abs(lz) < 0.75) ? 0.45 : 0;
        if (Math.abs(lz) > widthAt - notch) continue;
        const cup = 1.6 * (lz / wid) ** 2 + lift * Math.max(0, u) ** 2;
        const vy = Math.round(cup);
        const n = hash3(x + pi * 3, vy, z);
        const baseGrad = clamp01((u + 0.9) / 1.9);
        const vein = Math.abs(lz) < 0.45;
        const c = vein
          ? lerpHex(0xd46082, 0xeda0b6, baseGrad * 0.75 + n * 0.25)
          : lerpHex(0xeb8da8, 0xfde8ef, baseGrad * 0.7 + n * 0.3);
        g.set(x, vy, z, c, 'foliage');
        if (u > 0.4 && Math.abs(lz) < widthAt * 0.5) {
          g.set(x, vy + 1, z, lerpHex(0xf6cad8, 0xfff5f8, n * 0.6), 'foliage');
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
  const g0 = grid(32, 20, 32, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    dryShell: true,
    dryShellOnly: true,
    buoyancy,
    suggestedRecipeTags,
    materialKeys: Object.freeze(['foliage']),
    atomicSpec,
    fluidContainers: Object.freeze([]),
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
  packId: 'pack_props_micro_garnish_floaters',
  name: '落花漂浮花瓣组',
  nameEn: 'Floating Blossom Petal Scatter',
  category: 'prop',
  subKind: 'water_botanical',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['foliage']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'water_botanical', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
