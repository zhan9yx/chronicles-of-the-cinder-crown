// Hemp Rope Waist Belt (grm_univ_hemp_rope_belt)
// V7 rustic double-coiled braided hemp rope and homespun sash waist belt with front reef knot and unequal tasseled ends.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_hemp_rope_belt';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

const VS = VOXEL_SIZE;
const GX = 26;
const GY = 13;
const GZ = 20;
const CX = 13;
const CZ = 10;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', 'belt_accessory', 'waist']),
    mounts: Object.freeze(['pelvis', 'belt']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'belt_accessory',
  standardId: 'garment.waist',
  hostSlot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  bone: 'pelvis',
  requiredBones: Object.freeze(['pelvis']),
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'belt_accessory',
  standardId: 'garment.waist',
  hostSlot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  requiredBones: Object.freeze(['pelvis']),
  canonicalMaterialKeys: Object.freeze(['fabric', 'thatch']),
  voxelSizeMeters: VOXEL_SIZE,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'belt_accessory',
  standardId: 'garment.waist',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
});

function h3(x, y, z, seed = 67) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 71) {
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'fabric' ? 2 : 0);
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

function buildRopeBeltGrid() {
  const g = grid(GX, GY, GZ, VS);

  const ropeLight = 0xd2b57f;
  const ropeMid = 0xb5955c;
  const ropeDark = 0x8a6d3c;
  const sashBase = 0x6f7d6e;
  const sashLight = 0x889986;

  // 1. Hollow 360-degree double-coiled hemp rope (thatch) & inner homespun sash (fabric) waist belt (y=7..11).
  const rx = 10.6;
  const rz = 7.4;
  for (let y = 7; y <= 11; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.07 || d < 0.84) continue;
        const ang = Math.atan2(dz, dx);
        const twist = Math.sin(ang * 14 + y * 1.6);
        const isSashBand = (y === 9 && d < 0.99) || (y === 11 && d < 0.96);
        if (isSashBand) {
          g.set(x, y, z, rgbVar(twist > 0 ? sashLight : sashBase, x, y, z, 11, 79), 'fabric');
        } else {
          const col = twist > 0.3 ? ropeLight : (twist < -0.35 ? ropeDark : ropeMid);
          g.set(x, y, z, rgbVar(col, x, y, z, 12, 83), 'thatch');
        }
      }
    }
  }

  // 2. Front braided reef knot (+Z center, y=7..11).
  const kz = Math.min(GZ - 2, Math.round(CZ + rz + 0.4));
  for (let y = 7; y <= 11; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 && (y === 7 || y === 11)) continue;
      const px = CX + dx;
      const isCenterSash = Math.abs(dx) <= 1 && y === 9;
      for (const pz of [kz - 1, kz]) {
        if (isCenterSash && pz === kz) {
          g.set(px, y, pz, rgbVar(sashLight, px, y, pz, 9, 89), 'fabric');
        } else {
          const col = (dx + y) % 2 === 0 ? ropeLight : ropeMid;
          g.set(px, y, pz, rgbVar(col, px, y, pz, 11, 97), 'thatch');
        }
      }
    }
  }

  // 3. Twin unequal hanging braided rope ends with neat flared frayed tassel tufts (left reaches y=0, right reaches y=2).
  for (const [side, minY] of [[-1, 0], [1, 2]]) {
    const px = CX + side * 2;
    const pz = Math.min(GZ - 1, kz);
    for (let y = 8; y >= minY; y -= 1) {
      const step = 8 - y;
      if (y === minY) {
        // Neat symmetrical frayed tassel tuft directly beneath the wrap band
        for (let dx = -1; dx <= 1; dx += 1) {
          const tx = Math.max(0, Math.min(GX - 1, px + dx));
          g.set(tx, y, pz, rgbVar(dx === 0 ? ropeLight : ropeDark, tx, y, pz, 10, 101), 'thatch');
        }
      } else if (y === minY + 1) {
        g.set(px, y, pz, rgbVar(sashBase, px, y, pz, 9, 103), 'fabric');
      } else {
        const col = step % 2 === 0 ? ropeLight : ropeMid;
        g.set(px, y, pz, rgbVar(col, px, y, pz, 11, 107), 'thatch');
        if (y === 8) {
          const innerX = CX + side;
          g.set(innerX, y, pz, rgbVar(ropeDark, innerX, y, pz, 10, 109), 'thatch');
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
  const g = buildRopeBeltGrid();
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
    const g = buildRopeBeltGrid();
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: 'waist_ornament',
      mountSlot: 'belt',
      layer: 3,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      wearableParts: [{ bone: 'pelvis', voxels: extractWearableVoxels(g) }],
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
  subKind: 'belt_accessory',
  standardId: 'garment.waist',
  name: '粗编麻绳束腰带',
  nameEn: 'Hemp Rope Waist Belt',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  hostSlot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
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
