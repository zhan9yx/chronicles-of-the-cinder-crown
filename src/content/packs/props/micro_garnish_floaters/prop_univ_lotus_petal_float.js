import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lotus_petal_float';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 340, mount_mode: 'buoyant_surface', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['pond_still_water', 'garden_basin']);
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
  const cx = 15.5, cz = 15.5;
  for (let z = 9; z <= 22; z += 1) {
    for (let x = 6; x <= 25; x += 1) {
      const u = (x - cx) / 9.2; // -1 base to +1 upturned tip
      const dz = z - cz;
      if (u < -1.0 || u > 1.0) continue;
      // Graceful pointed lotus boat silhouette
      const wid = 5.4 * Math.pow(Math.max(0, 1 - u * u), 0.72) * (u > 0.2 ? 1 - 0.35 * (u - 0.2) : 1);
      if (Math.abs(dz) > wid) continue;
      const vn = wid > 0.1 ? Math.abs(dz) / wid : 0;
      // Concave boat curl + graceful upturned tip
      const cupY = 2.6 * Math.pow(vn, 1.8) + 2.8 * Math.pow(clamp01((u - 0.15) / 0.85), 2.1) + 0.8 * Math.pow(clamp01((-u - 0.35) / 0.65), 2);
      const vy = Math.round(cupY);
      const n = hash3(x, vy, z);
      const vein = Math.sin(dz * 2.1) > 0.72 && u > -0.6;
      // Outer rim/base green-rose foliage, concave inner face lustrous silk
      if (vn > 0.74 || u < -0.58) {
        const c = lerpHex(0x9cb38a, 0xe8a6b8, clamp01((u + 0.8) / 1.1) * 0.75 + n * 0.25);
        g.set(x, vy, z, c, 'foliage');
      } else {
        const baseColor = lerpHex(0xea9bb4, 0xfff3f7, clamp01((u + 0.35) / 1.2) * 0.7 + vn * 0.2);
        const c = vein ? lerpHex(0xd46e92, baseColor, 0.45) : lerpHex(baseColor, 0xffffff, n * 0.22);
        g.set(x, vy, z, c, 'silk');
      }
      // Subtle thickness along underside keel for crisp silhouette
      if (vy >= 1 && vn < 0.78) {
        const under = lerpHex(0x88a47b, 0xd88ea6, clamp01((u + 0.7) / 1.3) * 0.75 + n * 0.25);
        g.set(x, vy - 1, z, under, 'foliage');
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
    materialKeys: Object.freeze(['foliage', 'silk']),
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
  name: '莲瓣水面浮片',
  nameEn: 'Floating Lotus Petal',
  category: 'prop',
  subKind: 'water_botanical',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['foliage', 'silk']),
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
