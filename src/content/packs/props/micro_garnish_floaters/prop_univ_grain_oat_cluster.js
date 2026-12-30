import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_grain_oat_cluster';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 930, mount_mode: 'heap_top', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['plain_oat_porridge', 'grain_heap']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'noodle_dumpling', 'heap_top']),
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
  const flakes = [
    [15.5, 1.2, 15.5, 4.4, 2.2, 0.1, 0.12],
    [12.2, 1.0, 14.2, 3.8, 2.0, 0.6, 0.08],
    [18.8, 1.0, 16.4, 3.9, 2.1, -0.5, -0.10],
    [14.2, 1.0, 19.0, 3.6, 1.9, 1.1, 0.08],
    [16.8, 1.0, 12.2, 3.7, 2.0, -0.9, -0.05],
    [14.5, 2.8, 15.2, 3.5, 1.9, -0.4, 0.22],
    [17.0, 3.0, 16.0, 3.4, 1.8, 0.85, -0.18],
    [15.4, 4.2, 15.8, 3.0, 1.6, 0.25, 0.15],
  ];
  for (let fi = 0; fi < flakes.length; fi += 1) {
    const [ox, oy, oz, rx, rz, yaw, tilt] = flakes[fi];
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let y = 0; y <= 7; y += 1) {
      for (let z = 7; z <= 24; z += 1) {
        for (let x = 7; x <= 24; x += 1) {
          const dx = x - ox, dz = z - oz;
          const lx = dx * cy - dz * sy;
          const lz = dx * sy + dz * cy;
          const ly = y - oy - lx * tilt;
          const d = (lx / rx) ** 2 + (lz / rz) ** 2;
          if (d > 1.0 || Math.abs(ly) > 1.05) continue;
          const crease = Math.abs(lz) < 0.45 && ly > 0.25;
          const n = hash3(x + fi * 5, y, z);
          if (fi % 2 === 0 || crease) {
            const c = crease
              ? lerpHex(0xa8814a, 0xc99f62, n)
              : lerpHex(0xc49c5e, 0xe3c284, (1 - d) * 0.55 + n * 0.45);
            g.set(x, y, z, c, 'thatch');
          } else {
            const c = lerpHex(0xdfd0ad, 0xf5ebd2, n * 0.65 + clamp01(y / 6) * 0.25);
            g.set(x, y, z, c, 'plaster');
          }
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
    materialKeys: Object.freeze(['thatch', 'plaster']),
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
  name: '燕麦糊顶层谷粒',
  nameEn: 'Oat Porridge Topping Cluster',
  category: 'prop',
  subKind: 'noodle_dumpling',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['thatch', 'plaster']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'noodle_dumpling', 'heap_top']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
