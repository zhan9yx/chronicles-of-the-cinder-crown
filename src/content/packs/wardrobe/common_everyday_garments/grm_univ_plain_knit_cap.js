// Plain Knit Wool Cap (grm_univ_plain_knit_cap)
// V7 Option-3 ribbed charcoal-grey knit beanie cap with chunky folded cuff brim and genuine hollow skull cavity.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_plain_knit_cap';
export const VOXEL_SIZE = 0.0125;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin',
]);

const VS = VOXEL_SIZE;
const GX = 24;
const GY = 16;
const GZ = 24;
const CX = 12;
const CZ = 12;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', 'headwear', 'hat']),
    mounts: Object.freeze(['head', 'hat']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  hostSlot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  bone: 'head',
  requiredBones: Object.freeze(['head']),
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  hostSlot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  requiredBones: Object.freeze(['head']),
  canonicalMaterialKeys: Object.freeze(['fabric']),
  voxelSizeMeters: VOXEL_SIZE,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
});

function h3(x, y, z, seed = 23) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 29) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.96)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.94)));
  return (r << 16) | (g << 8) | b;
}

function downsample2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let pickHex = 0;
        let pickKey = 'fabric';
        let best = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = y * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = z * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              if (sx >= src.dimX) continue;
              const c = src.get(sx, sy, sz);
              if (!c) continue;
              const slot = c >>> 24;
              if (slot === 0) continue;
              const hex = c & 0xffffff;
              const key = src.materialKeys[slot - 1] || 'fabric';
              const score = (y === 0 ? 2 - oy : oy + 1);
              if (score > best) {
                best = score;
                pickHex = hex;
                pickKey = key;
              }
            }
          }
        }
        if (pickHex) dg.set(x, y, z, pickHex, pickKey);
      }
    }
  }
  return dg;
}

function buildKnitCapGrid() {
  const g = grid(GX, GY, GZ, VS);

  const woolLight = 0x73787e;
  const woolMid = 0x565b61;
  const woolDark = 0x3b3f44;
  const woolSeam = 0x2c2f33;

  // Hollow ribbed fisherman beanie cap (~0.24m x 0.16m x 0.25m), open skull cavity from y=0..10.
  for (let y = 0; y <= 13; y += 1) {
    const isCuff = y <= 4;
    const t = Math.max(0, (y - 4) / 9);
    // Chunky folded cuff at bottom, gently rounding dome above
    const rx = isCuff ? 9.6 : Math.max(0.5, 8.7 * Math.cos(t * Math.PI * 0.49));
    const rz = isCuff ? 10.0 : Math.max(0.5, 9.1 * Math.cos(t * Math.PI * 0.49));
    const wall = isCuff ? 2.1 : 1.7;
    const isCapClose = y >= 11;

    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        const rib = Math.cos(ang * 14) > 0.15;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0 + (isCuff && rib ? 0.04 : 0)) continue;
        const dIn = Math.hypot(dx / Math.max(0.4, rx - wall), dz / Math.max(0.4, rz - wall));
        if (!isCapClose && dIn < 1.0) continue; // Genuine hollow lower skull cavity!

        let col = rib ? (isCuff ? woolLight : woolMid) : (isCuff ? woolMid : woolDark);
        if (y === 4 && d > 0.92) col = woolSeam;
        if (y === 0) col = woolDark;
        if (y === 13 && d < 0.35) col = woolSeam;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 37), 'fabric');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

function extractWearableVoxels(g) {
  const voxels = [];
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        const c = g.get(x, y, z);
        if (!c) continue;
        const slot = c >>> 24;
        if (slot === 0) continue;
        voxels.push({
          x: x - CX,
          y,
          z: z - CZ,
          color: c & 0xffffff,
          materialKey: g.materialKeys[slot - 1] || 'fabric',
        });
      }
    }
  }
  return voxels;
}

export function build(id = ITEM_ID, opts = {}, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = opts || {};
    opts = id;
    id = ITEM_ID;
  }
  const merged = { ...(ctx || {}), ...(opts || {}) };
  const isLod1 = (merged.lodLevel ?? merged.lod ?? 0) >= 1;
  const g = buildKnitCapGrid();
  const target = isLod1 ? downsample2x(g) : g;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(target);
  if (typeof ctx?.inspectGrid === 'function' && ctx !== opts) ctx.inspectGrid(target);
  const finishCtx = isLod1 ? { ...merged, lodLevel: 0, lod: 0 } : merged;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    groundOffsetY: 0,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.garmentMeta = garmentMeta;
  handle.grid = target;
  handle.groundOffsetY = 0;
  return handle;
}

export function buildVisual(opts = {}) {
  if (opts?.mode === 'wearable') {
    const g = buildKnitCapGrid();
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: 'headwear_hat',
      mountSlot: 'hat',
      layer: 2,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      wearableParts: [{ bone: 'head', voxels: extractWearableVoxels(g) }],
    };
  }
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  name: '素针灰毛圆帽',
  nameEn: 'Plain Knit Wool Cap',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  hostSlot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
  dispose: (v) => v?.dispose?.(),
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
