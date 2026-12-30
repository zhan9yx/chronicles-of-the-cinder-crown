/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_dark_cloth_flats.js
 * COMMON-05 standalone V7 wearable footwear: Indigo Flat Cloth Shoes (靛染平底布鞋).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_dark_cloth_flats';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'footwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'soil']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Indigo Flat Cloth Shoes',
  nameZh: '靛染平底布鞋',
  category: 'garment',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  occludesBodyRegions: Object.freeze([]),
});

export const ASSET_ENTRY = Object.freeze({
  ...garmentMeta,
  entryId: ITEM_ID,
  label: 'Indigo Flat Cloth Shoes',
  labelZh: '靛染平底布鞋',
  expectedConnectedComponents: 2,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'footwear_shoes']),
    mounts: Object.freeze(['footwear', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function generateOneShoe(isRight) {
  const cx = isRight ? 7 : -7;
  const boneFoot = isRight ? 'foot.R' : 'foot.L';
  const voxels = [];

  const indigoDeep = 0x20293d;
  const indigoMid = 0x2e3b57;
  const indigoSoft = 0x415273;
  const liningPale = 0xc9c2b2;
  const dustDark = 0x4d3f31;
  const dustMid = 0x6b5a47;

  for (let wy = 0; wy <= 5; wy += 1) {
    for (let wz = -5; wz <= 10; wz += 1) {
      let halfW;
      if (wz <= -3) halfW = 3.1 + (wz + 5) * 0.45;
      else if (wz <= 4) halfW = 4.0;
      else if (wz <= 8) halfW = 4.0 - (wz - 4) * 0.34;
      else halfW = 2.6 - (wz - 8) * 0.72;

      if (wy >= 4 && wz >= 6) continue;
      if (wy === 5 && wz >= 3) continue;

      for (let wx = cx - 5; wx <= cx + 5; wx += 1) {
        const dx = wx - cx;
        if (Math.abs(dx) > halfW - (wy >= 4 ? 0.3 : 0)) continue;

        const isStrap = wy === 5 && wz === 1 && Math.abs(dx) <= 3;
        const inCavity = wy >= 2 && Math.abs(dx) <= 2 && wz >= -3 && wz <= 2 && !isStrap;
        if (inCavity) continue;
        if (wy === 5 && wz >= -2 && wz <= 2 && !isStrap && Math.abs(dx) <= 2) continue;

        const n = hash3(wx, wy, wz, isRight ? 23 : 19);
        const fine = (hash3(wx, wy, wz, 61) - 0.5) * 14;
        const isWelt = wy === 0 || (wy === 1 && (Math.abs(dx) >= halfW - 1.0 || wz <= -4 || wz >= 8));

        let mat = 'fabric';
        let color;
        if (isWelt) {
          mat = 'soil';
          color = jitterHex(wy === 0 ? dustDark : dustMid, fine * 0.75, fine * 0.65, fine * 0.5);
        } else if (wy === 1) {
          color = jitterHex(liningPale, fine * 0.6, fine * 0.55, fine * 0.5);
        } else if (isStrap) {
          color = jitterHex(indigoSoft, fine * 0.65, fine * 0.65, fine * 0.7);
        } else {
          const base = n < 0.3 ? indigoDeep : (n < 0.78 ? indigoMid : indigoSoft);
          color = jitterHex(base, fine * 0.65, fine * 0.7, fine * 0.85);
        }

        voxels.push({ x: wx, y: wy, z: wz, color, material: mat, bone: boneFoot });
      }
    }
  }
  return voxels;
}

function packToGrid(allVoxels) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = grid(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1, VOXEL_SIZE);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  for (const v of allVoxels) {
    g.set(v.x - minX, v.y - minY, v.z - minZ, v.color, v.material);
  }
  return g;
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
          const sy = dy * 2 + oy; if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz; if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox; if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matKey = src.materialKeys[(cell >>> 24) - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) { bestScore = score; chosenHex = hex; chosenMat = matKey; }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  return dg;
}

function buildWearableData() {
  const left = generateOneShoe(false);
  const right = generateOneShoe(true);
  return {
    allVoxels: [...left, ...right],
    wearable: {
      id: ITEM_ID,
      name: 'Indigo Flat Cloth Shoes',
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: VOXEL_SIZE,
      hostSlot: 'footwear_shoes',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'footwear',
      layer: 2,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      occludesBodyRegions: [],
      wearableParts: [
        { bone: 'foot.L', voxels: left },
        { bone: 'foot.R', voxels: right },
      ],
    },
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  let id = ITEM_ID;
  let opts = {};
  if (typeof idOrOpts === 'string') {
    id = idOrOpts;
    opts = { ...(maybeOpts || {}), ...(maybeCtx || {}) };
  } else if (idOrOpts && typeof idOrOpts === 'object') {
    opts = { ...idOrOpts, ...(maybeOpts || {}) };
  }

  const { allVoxels, wearable } = buildWearableData();
  if (opts?.mode === 'wearable') return wearable;

  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const fullGrid = packToGrid(allVoxels);
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;

  const handle = finish(id, targetGrid, finishCtx, {
    category: 'garment',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    fluidContainers: [],
    fluidSources: [],
  });
  return Object.assign(handle, { wearable, grid: targetGrid, garmentMeta });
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
  packId: 'pack_wardrobe_common_everyday_footwear',
  name: '靛染平底布鞋',
  nameEn: 'Indigo Flat Cloth Shoes',
  category: 'garment',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'footwear_shoes']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
