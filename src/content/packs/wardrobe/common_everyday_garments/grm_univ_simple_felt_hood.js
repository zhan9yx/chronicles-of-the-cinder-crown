// Simple Felt Hood (grm_univ_simple_felt_hood)
// V7 Option-3 medieval peasant wool-felt cowl hood with scalloped shoulder gorget skirt, leather-piped face window, short liripipe point, and hollow head cavity.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_simple_felt_hood';
export const VOXEL_SIZE = 0.0125;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin',
]);

const VS = VOXEL_SIZE;
const GX = 26;
const GY = 24;
const GZ = 28;
const CX = 13;
const CZ = 16;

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
  canonicalMaterialKeys: Object.freeze(['fabric', 'fur']),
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

function h3(x, y, z, seed = 43) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 47) {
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'fur' ? 2 : 0);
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

function buildFeltHoodGrid() {
  const g = grid(GX, GY, GZ, VS);

  const feltLight = 0x6c7356;
  const feltMid = 0x555c42;
  const feltDark = 0x3d422f;
  const leatherTrim = 0x5e3b22;
  const leatherWarm = 0x7a4f2f;

  // 1. Hollow scalloped shoulder gorget skirt (y=0..6) & wool-felt cowl dome (y=7..22).
  for (let y = 0; y <= 22; y += 1) {
    let rx = 9.0;
    let rz = 9.4;
    const isSkirt = y <= 6;
    if (isSkirt) {
      const st = y / 6;
      rx = 12.2 - st * 3.1;
      rz = 11.2 - st * 1.9;
    } else {
      const ct = Math.max(0, (y - 13) / 9);
      rx = Math.max(0.5, 9.2 * Math.cos(ct * Math.PI * 0.47));
      rz = Math.max(0.5, 9.6 * Math.cos(ct * Math.PI * 0.47));
    }
    const isTopClose = y >= 21;

    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);

        // Scalloped bottom hem on shoulder capelet skirt
        if (isSkirt && y === 0 && Math.cos(ang * 6) < -0.25) continue;

        // Open front face window on +Z side (y=7..19)
        const inFaceWindow = y >= 7 && y <= 19 && dz > 2.2 && Math.abs(dx) < (y >= 17 ? 4.4 : 6.0);
        if (inFaceWindow) continue;

        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const wall = isSkirt ? 1.85 : 1.7;
        const dIn = Math.hypot(dx / Math.max(0.4, rx - wall), dz / Math.max(0.4, rz - wall));
        if (!isTopClose && dIn < 1.0) continue; // Genuine hollow head & neck cavity!

        // Leather piping around the face opening and bottom gorget hem
        const nearFaceEdge = y >= 7 && y <= 20 && dz >= 1.5 && dz <= 4.2 && Math.abs(dx) >= 4.2 && Math.abs(dx) <= 7.2;
        const nearBrowEdge = y >= 19 && y <= 20 && dz >= 2.2 && Math.abs(dx) <= 6.2;
        const isLeatherTrim = nearFaceEdge || nearBrowEdge || (y === 0);

        if (isLeatherTrim) {
          g.set(x, y, z, rgbVar(y === 0 ? leatherTrim : leatherWarm, x, y, z, 11, 53), 'fur');
        } else {
          const fold = Math.sin(ang * 5 + y * 0.25) * 0.5 + 0.5;
          const col = fold > 0.65 ? feltLight : (fold < 0.28 ? feltDark : feltMid);
          g.set(x, y, z, rgbVar(col, x, y, z, 12, 59), 'fabric');
        }
      }
    }
  }

  // 2. Short pointed rear liripipe tail extending backward (-Z) from upper hood crown.
  for (let i = 0; i <= 7; i += 1) {
    const pz = CZ - 8 - i;
    const py = Math.round(19 - i * 0.55);
    const rad = Math.max(0.6, 2.8 - i * 0.34);
    const rInt = Math.ceil(rad);
    for (let dy = -rInt; dy <= rInt; dy += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        if (Math.hypot(dx, dy) > rad) continue;
        const px = CX + dx;
        const y = py + dy;
        if (px < 0 || px >= GX || y < 0 || y >= GY || pz < 0 || pz >= GZ) continue;
        const col = i >= 6 ? feltDark : (dy > 0 ? feltLight : feltMid);
        g.set(px, y, pz, rgbVar(col, px, y, pz, 11, 71), 'fabric');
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
  const g = buildFeltHoodGrid();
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
    const g = buildFeltHoodGrid();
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
  name: '粗毛毡遮雨兜帽',
  nameEn: 'Simple Felt Hood',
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
