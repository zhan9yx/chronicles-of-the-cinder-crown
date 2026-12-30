import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bamboo_water_tube';
export const VOXEL_SIZE = 0.008;
export const defaultRecipe = 'well_water';
export const initialVolumeLiters = 0;
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 750,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'well_water',
    rim_y: 0.224,
    min: Object.freeze([-0.032, 0.024, -0.032]),
    max: Object.freeze([0.032, 0.224, 0.032]),
  }),
]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'travel_water_gear']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});
export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'travel_water_gear',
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
  const cx = 12.5, cz = 13.5;
  // Tall cylindrical aged green-gold bamboo tube (height 32 voxels = 0.256m, diam ~0.096m)
  for (let y = 0; y <= 31; y += 1) {
    const isNode = y === 1 || y === 10 || y === 11 || y === 21 || y === 22;
    const outerR = isNode ? 6.1 : 5.4;
    const innerR = y <= 2 ? -1 : 3.8;
    for (let z = 6; z <= 21; z += 1) {
      for (let x = 5; x <= 20; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR || r <= innerR) continue;
        // Diagonal angled cut spout at the top (y >= 27)
        const cutY = 27.5 + (x - cx) * -0.45;
        if (y > cutY + 1.0) continue;
        const n = hash3(x, y, z);
        const angle = Math.atan2(dz, dx);
        const grain = 0.5 + 0.5 * Math.sin(angle * 16 + n * 0.4);
        const isCutFace = y >= cutY - 0.15;
        if (isCutFace) {
          // Pale thick-walled bamboo flesh cross-section
          g.set(x, y, z, lerpHex(0xd4c89a, 0xf0e6c2, n * 0.65 + (r / outerR) * 0.25), 'endgrain');
        } else if (isNode) {
          g.set(x, y, z, lerpHex(0x6e6a3a, 0x9c9458, grain * 0.45 + n * 0.45), 'timber');
        } else if (r <= innerR + 0.85 && y >= 3) {
          g.set(x, y, z, lerpHex(0xc4b588, 0xe2d5a8, n * 0.6), 'endgrain');
        } else {
          // Natural aged green-gold bamboo vertical striations
          const age = clamp01(y / 30) * 0.25;
          g.set(x, y, z, lerpHex(0x6f7e44, 0xb2b668, grain * 0.45 + n * 0.35 + age), 'timber');
        }
      }
    }
  }
  // Short side peg tether + unplugged wooden cork stopper hanging firmly at upper node
  for (let x = 18; x <= 20; x += 1) {
    g.set(x, 22, 13, lerpHex(0x7c6344, 0xa88a62, hash3(x, 22, 13)), 'endgrain');
    g.set(x, 22, 14, lerpHex(0x7c6344, 0xa88a62, hash3(x, 22, 14)), 'endgrain');
  }
  for (let y = 17; y <= 22; y += 1) {
    const sr = y >= 21 ? 2.1 : 1.7;
    for (let z = 11; z <= 16; z += 1) {
      for (let x = 19; x <= 23; x += 1) {
        if (Math.hypot(x - 21.0, z - 13.5) > sr) continue;
        const n = hash3(x, y, z);
        g.set(x, y, z, lerpHex(0x9a754c, 0xc9a070, n * 0.65 + ((y - 17) / 5) * 0.25), 'endgrain');
      }
    }
  }
  g.pruneFloatingVoxels();
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const g0 = grid(28, 40, 28, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    materialKeys: Object.freeze(['timber', 'endgrain']),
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
  name: '竹节旅行水筒',
  nameEn: 'Bamboo Water Tube',
  category: 'prop',
  subKind: 'travel_water_gear',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: Object.freeze(['timber', 'endgrain']),
  atomicSpec,
  furnishingMeta,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'travel_water_gear']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
