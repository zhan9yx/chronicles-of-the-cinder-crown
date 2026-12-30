import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tin_travel_cup';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'well_water';
export const initialVolumeLiters = 0;
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 320,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'well_water',
    rim_y: 0.09375,
    min: Object.freeze([-0.044, 0.0125, -0.044]),
    max: Object.freeze([0.044, 0.09375, 0.044]),
  }),
]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});
export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'metal_tableware',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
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
  const cx = 13.0, cz = 14.5;
  // Thin straight-walled camp tin cup (height 16 voxels = 0.10m, diam 16 voxels = 0.10m)
  for (let y = 0; y <= 15; y += 1) {
    const isBottomRib = y === 0 || y === 1;
    const isRolledRim = y === 15;
    const isMidBead = y === 7;
    const outerR = 7.6 + (isBottomRib ? 0.35 : 0) + (isRolledRim ? 0.55 : 0) + (isMidBead ? 0.25 : 0);
    const innerR = y <= 1 ? -1 : 6.4;
    for (let z = 4; z <= 25; z += 1) {
      for (let x = 3; x <= 23; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR || r <= innerR) continue;
        const n = hash3(x, y, z);
        const angle = Math.atan2(dz, dx);
        const scuff = hash3(Math.floor(angle * 7), y, 3) > 0.72 ? 0.28 : 0;
        const oxidize = (y <= 3 || (r <= innerR + 0.9 && y <= 5)) ? 0.32 : 0;
        if (isRolledRim) {
          g.set(x, y, z, lerpHex(0x8a929b, 0xc9d0d6, n * 0.65 + scuff), 'iron');
        } else {
          const base = lerpHex(0x525860, 0x9aa2ab, n * 0.45 + (y / 15) * 0.25 + scuff);
          g.set(x, y, z, lerpHex(base, 0x3f3734, oxidize), 'iron');
        }
      }
    }
  }
  // Twin-wire bent D-shaped folding handle ears firmly anchored on +X wall
  for (const dz of [-2, 2]) {
    const wz = Math.round(cz + dz);
    for (let x = 20; x <= 24; x += 1) {
      g.set(x, 3, wz, lerpHex(0x3a3e44, 0x626872, hash3(x, 3, wz)), 'iron');
      g.set(x, 12, wz, lerpHex(0x3a3e44, 0x626872, hash3(x, 12, wz)), 'iron');
    }
    for (let y = 3; y <= 12; y += 1) {
      g.set(24, y, wz, lerpHex(0x464c54, 0x7a828c, hash3(24, y, wz)), 'iron');
      g.set(20, y, wz, lerpHex(0x383c42, 0x565d66, hash3(20, y, wz)), 'iron');
    }
  }
  // Cross-bar connecting outer twin wire ears
  for (let z = Math.round(cz - 2); z <= Math.round(cz + 2); z += 1) {
    g.set(24, 3, z, lerpHex(0x444950, 0x6e7580, hash3(24, 3, z)), 'iron');
    g.set(24, 12, z, lerpHex(0x444950, 0x6e7580, hash3(24, 12, z)), 'iron');
  }
  g.pruneFloatingVoxels();
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const g0 = grid(30, 22, 30, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    materialKeys: Object.freeze(['iron']),
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe,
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
  name: '旅行铁皮折耳杯',
  nameEn: 'Tin Travel Cup',
  category: 'prop',
  subKind: 'metal_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: Object.freeze(['iron']),
  atomicSpec,
  furnishingMeta,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
