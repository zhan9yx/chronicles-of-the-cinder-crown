import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_noodle_ribbon_coil';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 1040, mount_mode: 'submerged_bed', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['savory_noodle_broth']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'noodle_dumpling', 'submerged_bed']),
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
  // Flowing figure-coil ribbon of hand-cut wide wheat noodles
  const steps = 160;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ang = t * Math.PI * 3.15;
    const rad = 2.4 + 4.4 * t;
    const px = 15.5 + Math.cos(ang) * rad;
    const pz = 15.5 + Math.sin(ang) * rad * 0.92;
    const wave = 1.6 + 2.2 * Math.pow(Math.sin(t * Math.PI * 2.5), 2) + (t > 0.35 && t < 0.72 ? 2.2 : 0);
    // Ribbon width & thickness
    const nx = -Math.sin(ang);
    const nz = Math.cos(ang);
    for (let w = -1.6; w <= 1.6; w += 0.5) {
      for (let h = -0.8; h <= 0.8; h += 0.5) {
        const vx = Math.round(px + nx * w * 0.7);
        const vy = Math.round(wave + h);
        const vz = Math.round(pz + nz * w * 0.7);
        if (vy < 0) continue;
        const n = hash3(vx, vy, vz);
        const sheen = h > 0.25 || Math.abs(w) > 1.05;
        if (sheen) {
          const c = lerpHex(0xe2b755, 0xf7df8b, clamp01(vy / 7) * 0.55 + n * 0.45);
          g.set(vx, vy, vz, c, 'glaze');
        } else {
          const c = lerpHex(0xebd28a, 0xf8e7b3, n * 0.65 + t * 0.25);
          g.set(vx, vy, vz, c, 'plaster');
        }
      }
    }
  }
  // Ground central loop anchor solidly at y=0
  for (let z = 13; z <= 18; z += 1) {
    for (let x = 13; x <= 18; x += 1) {
      if ((x - 15.5) ** 2 + (z - 15.5) ** 2 <= 9) {
        g.set(x, 0, z, lerpHex(0xe8cd7e, 0xf5e2a6, hash3(x, 0, z)), 'plaster');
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
    materialKeys: Object.freeze(['plaster', 'glaze']),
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
  name: '手工面条浮卷',
  nameEn: 'Hand-Cut Noodle Coil',
  category: 'prop',
  subKind: 'noodle_dumpling',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['plaster', 'glaze']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'noodle_dumpling', 'submerged_bed']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
