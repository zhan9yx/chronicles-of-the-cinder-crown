/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_mason_scuffed_boots.js
 * COMMON-05 V7 paired everyday footwear: Limestone-Dusted Mason Boots (灰渍石匠短皮靴).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_mason_scuffed_boots';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);
const MAT_KEYS = Object.freeze(['fur', 'plaster', 'iron']);

const GRID_W = 30;
const GRID_H = 18;
const GRID_D = 22;
const OX = 15;
const OZ = 7;

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  label: 'Limestone-Dusted Mason Boots',
  labelZh: '灰渍石匠短皮靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  expectedConnectedComponents: 2,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  expectedConnectedComponents: 2,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', 'footwear', 'work_boots', 'mason']),
    mounts: Object.freeze(['foot_l', 'foot_r']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildFootwearVoxels() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);

  const SOLE = 0x2e2219;
  const LEATHER_DARK = 0x4d3726;
  const LEATHER_MID = 0x664933;
  const IRON_DARK = 0x3b4048;
  const IRON_LIGHT = 0x5c636e;
  const MORTAR_DUST = 0xcfcac0;
  const MORTAR_PALE = 0xdedad1;

  const partsMap = {
    'foot.L': [], 'shin.L': [],
    'foot.R': [], 'shin.R': [],
  };

  for (const side of [-1, 1]) {
    const cx = side * 8;
    const sideKey = side < 0 ? 'L' : 'R';

    for (let wy = 0; wy <= 11; wy += 1) {
      const hwX = wy <= 2 ? 4.2 : 3.9;
      const zMin = -5;
      const zMax = wy <= 2 ? 11 : (wy <= 4 ? 10 : (wy <= 6 ? 8 : 3));

      for (let wz = zMin; wz <= zMax; wz += 1) {
        for (let wx = Math.floor(cx - hwX); wx <= Math.ceil(cx + hwX); wx += 1) {
          const dx = Math.abs(wx - cx);
          if (wz >= 9 && dx > 3.5 - (wz - 9) * 0.45) continue;
          if (wz <= -4 && dx > 3.2) continue;
          // Open hollow ankle cavity
          if (wy >= 4 && dx <= 2.1 && wz >= -2 && wz <= 1) continue;
          if (wy >= 9 && dx <= 2.3 && wz >= -3 && wz <= 2) continue;

          const gx = wx + OX;
          const gz = wz + OZ;
          if (gx < 0 || gx >= GRID_W || gz < 0 || gz >= GRID_D) continue;

          const h = hash3(wx, wy, wz, 17);
          const isIronToe = wz >= 8 && wy >= 1 && wy <= 4;
          const isHeelPlate = wz === -5 && wy === 1;
          const isMortar = !isIronToe && wy >= 1 && wy <= 6 && h > 0.68;

          let mat = 'fur';
          let col;
          if (wy === 0) {
            col = jitterHex(SOLE, 11, h);
          } else if (isIronToe || isHeelPlate) {
            mat = 'iron';
            col = jitterHex(h > 0.5 ? IRON_LIGHT : IRON_DARK, 12, h);
          } else if (isMortar) {
            mat = 'plaster';
            col = jitterHex(h > 0.82 ? MORTAR_PALE : MORTAR_DUST, 12, h);
          } else {
            col = jitterHex(h > 0.5 ? LEATHER_MID : LEATHER_DARK, 13, h);
          }

          g.set(gx, wy, gz, col, mat);
          const bone = `${wy < 6 ? 'foot' : 'shin'}.${sideKey}`;
          partsMap[bone].push({ x: wx, y: wy, z: wz, color: col, material: mat });
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return { g, partsMap };
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels({ policy: 'ground' });
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const { g: g0, partsMap } = buildFootwearVoxels();

  if (opts?.mode === 'wearable') {
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: 'footwear_shoes',
      mountSlot: 'footwear',
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      wearableParts: Object.entries(partsMap).map(([bone, voxels]) => ({ bone, voxels })),
    };
  }

  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'fur') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    garmentMeta,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '灰渍石匠短皮靴',
  nameEn: 'Limestone-Dusted Mason Boots',
  category: 'garment',
  subKind: 'footwear',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
