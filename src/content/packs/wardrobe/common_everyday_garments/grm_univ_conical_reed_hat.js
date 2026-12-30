// Conical Reed Rain Hat (grm_univ_conical_reed_hat)
// V7 Option-3 headwear with wide stepped woven reed cone, hollow inner timber head-ring frame, and pointed finial.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_conical_reed_hat';
export const VOXEL_SIZE = 0.0125;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin',
]);

const VS = VOXEL_SIZE;
const GX = 38;
const GY = 16;
const GZ = 38;
const CX = 19;
const CZ = 19;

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
  canonicalMaterialKeys: Object.freeze(['thatch', 'timber']),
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

function h3(x, y, z, seed = 17) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 23) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.92)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.78)));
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
        let pickKey = 'thatch';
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
              const key = src.materialKeys[slot - 1] || 'thatch';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'timber' ? 2 : 0);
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

function buildHatGrid() {
  const g = grid(GX, GY, GZ, VS);

  const reedLight = 0xd2b372;
  const reedMid = 0xb89652;
  const reedDark = 0x8f6f36;
  const bambooRim = 0x6f4f28;
  const bambooMid = 0x8e6739;

  // 1. Hollow inner bamboo/wood head-ring frame at base (y=0..4), ~20cm open skull cavity.
  for (let y = 0; y <= 4; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx, dz);
        if (y <= 2 && d >= 7.8 && d <= 9.1) {
          g.set(x, y, z, rgbVar(y === 0 ? bambooRim : bambooMid, x, y, z, 11, 31), 'timber');
        }
      }
    }
  }

  // 2. Stepped wide conical woven reed canopy (y=2..14), completely hollow underneath!
  for (let z = 0; z < GZ; z += 1) {
    for (let x = 0; x < GX; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const d = Math.hypot(dx, dz);
      if (d > 18.2) continue;
      // Gentle flared conical slope from pointed finial down to wide rim
      const t = d / 18.2;
      const coneY = Math.round(13.2 - Math.pow(t, 0.82) * 10.6);
      const ang = Math.atan2(dz, dx);
      const ringBand = Math.floor(d / 2.2) % 2 === 0;
      const radialRib = Math.abs(Math.sin(ang * 6)) > 0.96;

      for (let dy = 0; dy <= 1; dy += 1) {
        const y = coneY - dy;
        if (y < 2 || y >= GY) continue;
        // Outer bamboo rim binding ring
        if (d >= 17.1) {
          g.set(x, y, z, rgbVar(bambooRim, x, y, z, 10, 41), 'timber');
        } else if (dy === 1 && radialRib && d >= 8.0 && d <= 17.0) {
          g.set(x, y, z, rgbVar(bambooMid, x, y, z, 11, 43), 'timber');
        } else {
          const weave = (x + z + y) % 2 === 0;
          const col = ringBand ? (weave ? reedLight : reedMid) : (weave ? reedMid : reedDark);
          g.set(x, y, z, rgbVar(col, x, y, z, 13, 47), 'thatch');
        }
      }
    }
  }

  // 3. Radial bamboo struts connecting the inner head-ring cleanly up to the underside of the cone.
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    for (let s = 0; s <= 12; s += 1) {
      const r = 8.4 + s * 0.25;
      const px = Math.round(CX + Math.cos(ang) * r);
      const pz = Math.round(CZ + Math.sin(ang) * r);
      const coneY = Math.round(13.2 - Math.pow(r / 18.2, 0.82) * 10.6);
      for (let y = 2; y <= coneY - 1; y += 1) {
        if (px >= 0 && px < GX && y >= 0 && y < GY && pz >= 0 && pz < GZ) {
          g.set(px, y, pz, rgbVar(bambooMid, px, y, pz, 10, 53), 'timber');
        }
      }
    }
  }

  // 4. Pointed woven reed finial cap at peak (y=13..15).
  g.set(CX, 14, CZ, rgbVar(reedDark, CX, 14, CZ, 10, 61), 'thatch');
  g.set(CX, 15, CZ, rgbVar(bambooRim, CX, 15, CZ, 9, 67), 'timber');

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
          materialKey: g.materialKeys[slot - 1] || 'thatch',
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
  const g = buildHatGrid();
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
    const g = buildHatGrid();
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
  name: '尖顶防雨芦苇笠',
  nameEn: 'Conical Reed Rain Hat',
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
