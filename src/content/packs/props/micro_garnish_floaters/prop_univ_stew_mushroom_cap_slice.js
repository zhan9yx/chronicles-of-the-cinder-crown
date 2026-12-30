import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stew_mushroom_cap_slice';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 960, mount_mode: 'buoyant_surface', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['mushroom_soup', 'simmering_herb_stew']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'stew_chunk', 'buoyant_surface']),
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
  const cx = 15.5, cz = 16.0;
  // Curved thick halved stem grounded at y=0
  for (let y = 0; y <= 6; y += 1) {
    const sx = cx + Math.sin(y * 0.25) * 0.8;
    for (let z = 13; z <= 18; z += 1) {
      for (let x = 11; x <= 20; x += 1) {
        const dx = (x - sx) / 3.0;
        const dz = (z - cz) / 2.2;
        // Flat cut face along z >= 16
        if (z > 16 || dx * dx + dz * dz > 1.0) continue;
        const n = hash3(x, y, z);
        const cutFace = z === 16;
        const c = cutFace
          ? lerpHex(0xede1c9, 0xf8f0df, n * 0.65)
          : lerpHex(0xcab698, 0xe2d2b8, n * 0.55 + clamp01(y / 6) * 0.35);
        g.set(x, y, z, c, 'plaster');
      }
    }
  }
  // Domed forest mushroom cap half with radial pale gills underneath
  for (let y = 4; y <= 12; y += 1) {
    for (let z = 9; z <= 16; z += 1) {
      for (let x = 7; x <= 24; x += 1) {
        const dx = (x - cx) / 7.8;
        const dz = (z - cz) / 6.2;
        const dy = (y - 5.2) / 6.4;
        const r2 = dx * dx + dz * dz;
        if (r2 + Math.max(0, dy) * Math.max(0, dy) * 1.1 > 1.0) continue;
        if (y < 6 && r2 < 0.72 && Math.abs(dx) > 0.28) {
          // Hollowed underside with radial gill ridges
          const angle = Math.atan2(dz, dx);
          const gill = Math.sin(angle * 18) > 0;
          const c = gill ? lerpHex(0xb8a388, 0xd8c7ae, hash3(x, y, z)) : lerpHex(0x6e5642, 0x8f735a, hash3(x, y, z));
          g.set(x, y, z, c, 'plaster');
          continue;
        }
        const n = hash3(x, y, z);
        const innerCut = z === 16 && dy < 0.78 && r2 < 0.85;
        if (innerCut) {
          const c = lerpHex(0xe3d6be, 0xf5ecd9, n * 0.6 + clamp01(dy) * 0.3);
          g.set(x, y, z, c, 'plaster');
        } else {
          const spot = hash3(x * 3, y * 2, z * 5) > 0.90;
          const topLight = clamp01((y - 5) / 7);
          const c = spot
            ? lerpHex(0x8e603e, 0xa8754e, n)
            : lerpHex(0x4a2e1e, 0x7a4c30, topLight * 0.6 + n * 0.4);
          g.set(x, y, z, c, 'soil');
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
    materialKeys: Object.freeze(['soil', 'plaster']),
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
  name: '林菌切半炖料',
  nameEn: 'Halved Mushroom Stew Cap',
  category: 'prop',
  subKind: 'stew_chunk',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['soil', 'plaster']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'stew_chunk', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
