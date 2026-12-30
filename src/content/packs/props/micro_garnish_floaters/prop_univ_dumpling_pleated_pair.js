import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_dumpling_pleated_pair';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({ density_kg_m3: 980, mount_mode: 'buoyant_surface', fluidInteraction: true });
export const suggestedRecipeTags = Object.freeze(['savory_noodle_broth', 'dumpling_pot']);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'noodle_dumpling', 'buoyant_surface']),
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
  function paintDumpling(ox, oz, yaw) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let y = 0; y <= 8; y += 1) {
      for (let z = 6; z <= 25; z += 1) {
        for (let x = 6; x <= 25; x += 1) {
          const dx = x - ox, dz = z - oz;
          const lx = dx * cy - dz * sy;
          const lz = dx * sy + dz * cy;
          const nx = lx / 5.4;
          if (Math.abs(nx) > 1.0) continue;
          // Gentle crescent curve
          const cz = lz - 0.10 * lx * lx + 0.5;
          const arch = Math.sqrt(Math.max(0, 1 - nx * nx));
          const maxH = 5.4 * arch + 0.8;
          if (y > maxH) continue;
          // Plump smooth rounded belly tapering up to a thin pleated seam
          const ty = clamp01(y / maxH);
          const halfW = 3.0 * arch * Math.pow(Math.max(0, 1 - ty * 0.86), 0.72) + (ty > 0.74 ? 0.55 : 0.3);
          const wave = (ty > 0.72) ? 0.32 * Math.sin(lx * 2.2) : 0;
          if (Math.abs(cz - wave) > halfW) continue;
          const n = hash3(x, y, z);
          if (ty > 0.72) {
            const pv = 0.5 + 0.5 * Math.sin(lx * 2.2);
            const c = lerpHex(0xdcd0b2, 0xfaf3e4, pv * 0.65 + n * 0.35);
            g.set(x, y, z, c, 'fabric');
          } else {
            const toast = y === 0 ? 0.42 : y === 1 ? 0.14 : 0;
            const c = lerpHex(lerpHex(0xe8dec4, 0xfaf4e6, n * 0.5 + ty * 0.35), 0xcba872, toast);
            g.set(x, y, z, c, 'plaster');
          }
        }
      }
    }
  }
  paintDumpling(12.6, 13.0, 0.38);
  paintDumpling(18.0, 17.8, -0.35);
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
    materialKeys: Object.freeze(['plaster', 'fabric']),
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
  name: '褶边水饺双枚',
  nameEn: 'Pleated Dumpling Pair',
  category: 'prop',
  subKind: 'noodle_dumpling',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: Object.freeze(['plaster', 'fabric']),
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'noodle_dumpling', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
