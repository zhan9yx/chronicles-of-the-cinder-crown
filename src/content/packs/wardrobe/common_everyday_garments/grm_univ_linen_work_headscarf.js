// Linen Work Headscarf (grm_univ_linen_work_headscarf)
// V7 Option-3 peasant wrap headscarf draping over crown and sides with tied nape knot and twin short cloth tails.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_linen_work_headscarf';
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
const GZ = 28;
const CX = 12;
const CZ = 15;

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

function h3(x, y, z, seed = 31) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 37) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.92)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.84)));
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

function buildHeadscarfGrid() {
  const g = grid(GX, GY, GZ, VS);

  const linenLight = 0xe1d7c3;
  const linenMid = 0xcbbda2;
  const linenDark = 0x9e8f76;
  const stripeCol = 0x6f8091;

  // 1. Hollow wrapped kerchief crown & side drape (y=4..14), completely open at bottom & front face!
  for (let y = 4; y <= 14; y += 1) {
    const t = Math.max(0, (y - 6) / 8);
    const rx = Math.max(0.5, 9.2 * Math.cos(t * Math.PI * 0.48));
    const rz = Math.max(0.5, 9.6 * Math.cos(t * Math.PI * 0.48));
    const isTopClose = y >= 13;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        // Open front face window on +Z side below brow band (y < 9)
        if (y < 9 && dz > 3.5 && Math.abs(dx) < 6.0) continue;
        // Tapered nape lower edge curving up toward temples
        if (y < 6 && dz > -1.0) continue;

        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const dIn = Math.hypot(dx / Math.max(0.4, rx - 1.75), dz / Math.max(0.4, rz - 1.75));
        if (!isTopClose && dIn < 1.0) continue;

        const isBand = y >= 9 && y <= 10;
        let col = (x + z + y) % 2 === 0 ? linenLight : linenMid;
        if (isBand && y === 9) col = stripeCol;
        if (y === 4 || (isBand && y === 10 && Math.abs(dx) % 3 === 0)) col = linenDark;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 41), 'fabric');
      }
    }
  }

  // 2. Rolled brow wrap ribbon band encircling head cleanly across forehead (+Z) & back (-Z).
  for (let y = 7; y <= 10; y += 1) {
    const bt = Math.max(0, (y - 6) / 8);
    const bRx = Math.max(0.5, 9.2 * Math.cos(bt * Math.PI * 0.48)) + 0.35;
    const bRz = Math.max(0.5, 9.6 * Math.cos(bt * Math.PI * 0.48)) + 0.35;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx / bRx, dz / bRz);
        if (d < 0.78 || d > 1.02) continue;
        // Lift brow band gently over forehead
        if (dz > 5.0 && y === 7) continue;
        const col = y === 8 ? stripeCol : (y === 10 ? linenMid : linenLight);
        g.set(x, y, z, rgbVar(col, x, y, z, 10, 53), 'fabric');
      }
    }
  }

  // 3. Tied double-knot at the nape (-Z) and twin short draped cloth tails reaching minY=0.
  for (let y = 4; y <= 8; y += 1) {
    for (let z = CZ - 12; z <= CZ - 9; z += 1) {
      for (let x = CX - 2; x <= CX + 2; x += 1) {
        if (Math.hypot((x - CX) / 2.2, (y - 6) / 2.2, (z - (CZ - 10.5)) / 1.8) > 1.0) continue;
        g.set(x, y, z, rgbVar(y % 2 === 0 ? linenLight : linenMid, x, y, z, 10, 61), 'fabric');
      }
    }
  }
  // Twin unequal hanging kerchief tails
  for (const [side, minTailY, sway] of [[-1, 0, -0.45], [1, 1, 0.52]]) {
    for (let y = 5; y >= minTailY; y -= 1) {
      const step = 5 - y;
      const cxT = Math.round(CX + side * (1.2 + step * Math.abs(sway)));
      const czT = Math.round(CZ - 11.2 - step * 0.45);
      const halfW = step >= 3 ? 1 : 1;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const px = cxT + dx;
        if (px < 0 || px >= GX || czT < 0 || czT >= GZ) continue;
        const col = y === minTailY ? stripeCol : (dx === 0 ? linenLight : linenMid);
        g.set(px, y, czT, rgbVar(col, px, y, czT, 10, 71), 'fabric');
        if (czT + 1 < GZ && step < 4) {
          g.set(px, y, czT + 1, rgbVar(linenDark, px, y, czT + 1, 9, 73), 'fabric');
        }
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
  const g = buildHeadscarfGrid();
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
    const g = buildHeadscarfGrid();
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
  name: '亚麻绑头防尘巾',
  nameEn: 'Linen Work Headscarf',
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
