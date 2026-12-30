import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stew_carrot_coin_pair';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 1020, mount_mode: 'buoyant_surface', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['simmering_herb_stew', 'root_veg_broth']);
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
  function paintCarrotCoin(ox, oy, oz, rad, thick, tiltX, tiltZ) {
    const ct = Math.cos(tiltX), st = Math.sin(tiltX);
    const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
    for (let y = 0; y <= 14; y += 1) {
      for (let z = 6; z <= 25; z += 1) {
        for (let x = 6; x <= 25; x += 1) {
          let lx = x - ox, ly = y - oy, lz = z - oz;
          const rx = lx * cz - ly * sz;
          const ry0 = lx * sz + ly * ct;
          const ry = ry0 * ct - lz * st;
          const rz = ry0 * st + lz * ct;
          const r = Math.hypot(rx, rz);
          if (r > rad + 0.25 * Math.sin(Math.atan2(rz, rx) * 5)) continue;
          if (Math.abs(ry) > thick) continue;
          const rn = clamp01(r / rad);
          const edgeBevel = Math.abs(ry) > thick - 0.65 && rn > 0.72;
          const n = hash3(x, y, z);
          const ring = Math.abs(rn - 0.44) < 0.14;
          if (rn > 0.84 || edgeBevel) {
            const c = lerpHex(0xd96114, 0xf28d29, (1 - rn) * 0.6 + n * 0.4);
            g.set(x, y, z, c, 'glaze');
          } else if (ring) {
            const c = lerpHex(0xe87b1e, 0xf8b146, n * 0.7 + 0.2);
            g.set(x, y, z, c, 'foliage');
          } else {
            const c = lerpHex(0xf07318, 0xf99f2c, rn * 0.55 + n * 0.45);
            g.set(x, y, z, c, 'foliage');
          }
        }
      }
    }
  }
  // Base coin resting flat at y=0
  paintCarrotCoin(12.8, 1.5, 16.2, 5.8, 1.65, 0.0, 0.0);
  // Second coin leaning naturally and overlapping the first with solid thickness
  paintCarrotCoin(18.2, 4.0, 14.6, 5.6, 1.95, -0.28, -0.52);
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
    materialKeys: Object.freeze(['foliage', 'glaze']),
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
  name: '熟炖胡萝卜圆片',
  nameEn: 'Cooked Carrot Coin Pair',
  category: 'prop',
  subKind: 'stew_chunk',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['foliage', 'glaze']),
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
