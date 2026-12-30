// Simple Leather Belt & Pouch (grm_univ_leather_belt_pouch)
// V7 hollow 360-degree oval leather waist belt with front brass frame buckle, left-hip iron D-ring, and right-hip flap-buttoned pouch.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_leather_belt_pouch';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

const VS = VOXEL_SIZE;
const GX = 28;
const GY = 10;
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
  canonicalMaterialKeys: Object.freeze(['fur', 'brass', 'iron']),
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

function h3(x, y, z, seed = 53) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 59) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.72)));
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
        let pickKey = 'fur';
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
              const key = src.materialKeys[slot - 1] || 'fur';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'brass' ? 3 : 0) + (key === 'iron' ? 2 : 0);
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

function buildBeltPouchGrid() {
  const g = grid(GX, GY, GZ, VS);

  const leatherBase = 0x734525;
  const leatherWarm = 0x8f5832;
  const leatherDark = 0x4a2a14;
  const brassBright = 0xd9aa45;
  const brassMid = 0xb3852d;
  const ironMid = 0x626970;
  const ironDark = 0x3e4348;

  // 1. Hollow 360-degree oval leather waist belt strap (y=5..7).
  const rx = 10.6;
  const rz = 7.6;
  for (let y = 5; y <= 7; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.05 || d < 0.84) continue;
        const col = (y === 5 || y === 7) ? leatherDark : leatherBase;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 61), 'fur');
      }
    }
  }

  // 2. Front brass frame buckle with tongue prong (+Z center, y=4..8).
  for (let y = 4; y <= 8; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const isFrame = y === 4 || y === 8 || Math.abs(dx) === 2 || (y === 6 && dx >= 0);
      if (!isFrame) continue;
      const px = CX + dx;
      const pz = Math.round(CZ + rz + 0.5);
      if (px >= 0 && px < GX && pz >= 0 && pz < GZ) {
        const col = (dx === 0 && y === 6) ? brassMid : brassBright;
        g.set(px, y, pz, rgbVar(col, px, y, pz, 9, 71), 'brass');
        if (pz - 1 >= 0 && (y === 4 || y === 8)) {
          g.set(px, y, pz - 1, rgbVar(brassMid, px, y, pz - 1, 9, 73), 'brass');
        }
      }
    }
  }
  // Small brass belt-keeper rivets flanking the buckle
  for (const side of [-1, 1]) {
    const px = CX + side * 4;
    const pz = Math.round(CZ + rz - 0.1);
    g.set(px, 6, pz, rgbVar(brassBright, px, 6, pz, 8, 79), 'brass');
  }

  // 3. Left-hip (-X) leather keeper tab & dangling iron utility D-ring (y=2..6).
  const lx = Math.round(CX - rx - 0.2);
  for (let y = 4; y <= 7; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx, y, CZ + dz, rgbVar(leatherDark, lx, y, CZ + dz, 9, 83), 'fur');
    }
  }
  for (let y = 1; y <= 4; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (y > 1 && y < 4 && dz === 0) continue; // Hollow iron ring hole
      const px = Math.max(0, lx - 1);
      g.set(px, y, CZ + dz, rgbVar(y === 1 ? ironDark : ironMid, px, y, CZ + dz, 10, 89), 'iron');
    }
  }

  // 4. Right-hip (+X) plump flap-buttoned leather coin/ration pouch resting to y=0.
  const pxCenter = CX + 11.4;
  for (let y = 0; y <= 7; y += 1) {
    const pRx = y === 0 ? 1.8 : (y <= 4 ? 2.6 : 2.1);
    const pRz = y === 0 ? 2.5 : (y <= 4 ? 3.5 : 3.0);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const px = Math.round(pxCenter + dx);
        const pz = CZ + dz;
        if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
        const d = Math.hypot(dx / pRx, dz / pRz);
        if (d > 1.0) continue;
        const isFlap = y >= 5 && dx >= 0;
        const col = isFlap ? leatherWarm : (y === 0 ? leatherDark : leatherBase);
        g.set(px, y, pz, rgbVar(col, px, y, pz, 12, 97), 'fur');
      }
    }
  }
  // Brass snap button clasp on outer pouch flap
  const claspX = Math.min(GX - 1, Math.round(pxCenter + 2.4));
  g.set(claspX, 4, CZ, rgbVar(brassBright, claspX, 4, CZ, 8, 103), 'brass');
  g.set(claspX, 5, CZ, rgbVar(brassMid, claspX, 5, CZ, 8, 107), 'brass');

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
          materialKey: g.materialKeys[slot - 1] || 'fur',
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
  const g = buildBeltPouchGrid();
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
    const g = buildBeltPouchGrid();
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
  name: '素皮腰带配钱袋',
  nameEn: 'Simple Leather Belt & Pouch',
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
