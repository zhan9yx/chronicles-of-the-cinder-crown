import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stew_beef_cube_chunk';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 1080, mount_mode: 'submerged_bed', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['simmering_herb_stew', 'hearty_camp_stew']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'stew_chunk', 'submerged_bed']),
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
  const cx = 15.5, cz = 15.5, cy = 5.2;
  for (let y = 0; y <= 11; y += 1) {
    for (let z = 8; z <= 23; z += 1) {
      for (let x = 8; x <= 23; x += 1) {
        const dx = (x - cx) / 6.9;
        const dy = (y - cy) / 5.2;
        const dz = (z - cz) / 6.5;
        // Slightly slumped braised beef cube with organic fiber grooves
        const slump = (y < 3) ? -0.07 * (3 - y) : 0;
        const fiberGroove = 0.06 * Math.sin(z * 1.15 + y * 0.35) * Math.max(0, Math.abs(dx) - 0.55);
        const d = Math.pow(Math.abs(dx), 3.2) + Math.pow(Math.abs(dy), 3.0) + Math.pow(Math.abs(dz), 3.2) + slump + fiberGroove + 0.07 * (hash3(x, y, z) - 0.5);
        if (d > 1.0) continue;
        // Caramelized charred crust on outer shell/ridges
        const isCrust = d > 0.72 || y >= 9 || (Math.abs(dx) > 0.78 && Math.abs(dz) > 0.65);
        const marble = Math.sin(x * 0.9 + z * 0.7 + y * 0.85) > 0.78 && d < 0.88;
        const n = hash3(x * 2, y, z * 3);
        if (isCrust && !marble) {
          const c = lerpHex(0x3a2117, 0x613624, n * 0.75 + clamp01(1 - d) * 0.3);
          g.set(x, y, z, c, 'soil');
        } else if (marble) {
          const c = lerpHex(0xdcb49a, 0xf0d6c2, n * 0.65);
          g.set(x, y, z, c, 'skin_living');
        } else {
          const rib = 0.5 + 0.5 * Math.sin(z * 1.3 + n * 0.6);
          const c = lerpHex(0x6e2e24, 0xa8523d, rib * 0.65 + n * 0.35);
          g.set(x, y, z, c, 'skin_living');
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
    materialKeys: Object.freeze(['skin_living', 'soil']),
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
  name: '炖肉方块料',
  nameEn: 'Braised Meat Stew Cube',
  category: 'prop',
  subKind: 'stew_chunk',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['skin_living', 'soil']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'stew_chunk', 'submerged_bed']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
