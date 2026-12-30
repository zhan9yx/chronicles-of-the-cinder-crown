/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_patched_cloth_shoes.js
 * COMMON-05 standalone V7 wearable footwear: Patched Grey Cloth Shoes (打补丁灰布鞋).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_patched_cloth_shoes';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'footwear';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Patched Grey Cloth Shoes',
  nameZh: '打补丁灰布鞋',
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
  label: 'Patched Grey Cloth Shoes',
  labelZh: '打补丁灰布鞋',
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
  const boneShin = isRight ? 'shin.R' : 'shin.L';
  const voxels = [];

  const soleDark = 0x3b3834;
  const greyDark = 0x575754;
  const greyMid = 0x72736f;
  const greyLight = 0x8f8f8a;
  const patchTan = 0xa89172;
  const patchBlue = 0x5d6e7d;
  const stitchPale = 0xd9d2c3;

  for (let wy = 0; wy <= 6; wy += 1) {
    for (let wz = -5; wz <= 11; wz += 1) {
      let halfW;
      if (wz <= -3) halfW = 3.2 + (wz + 5) * 0.45;
      else if (wz <= 4) halfW = 4.1;
      else if (wz <= 8) halfW = 4.1 - (wz - 4) * 0.3;
      else halfW = 3.0 - (wz - 8) * 0.65;

      if (wy >= 5 && wz >= 6) continue;
      if (wy >= 4 && wz >= 8) continue;
      if (wy === 6 && wz >= 3) continue;
      if (wy === 6 && wz === -5) { /* raised heel collar tab */ }

      for (let wx = cx - 5; wx <= cx + 5; wx += 1) {
        const dx = wx - cx;
        if (Math.abs(dx) > halfW - (wy >= 4 ? 0.35 : 0)) continue;

        const inCavity = wy >= 2 && Math.abs(dx) <= 2 && wz >= -3 && wz <= 2;
        if (inCavity) continue;
        if (wy === 6 && wz >= -1 && wz <= 2) continue;
        const isOuterSide = isRight ? dx >= 1 : dx <= -1;

        const n = hash3(wx, wy, wz, isRight ? 31 : 29);
        const fine = (hash3(wx, wy, wz, 67) - 0.5) * 14;
        const isSole = wy <= 1;
        const outerSide = isRight ? dx >= 1 : dx <= -1;
        const isToePatch = wy >= 2 && wy <= 4 && wz >= 5 && wz <= 8 && outerSide;
        const isHeelPatch = wy >= 2 && wy <= 4 && wz <= -3 && !outerSide;
        const isStitch = (isToePatch && (wz === 5 || wz === 8) && ((wx + wy) & 1) === 0)
          || (isHeelPatch && wz === -3 && (wy & 1) === 0);

        let base;
        if (isSole) base = soleDark;
        else if (isStitch) base = stitchPale;
        else if (isToePatch) base = patchTan;
        else if (isHeelPatch) base = patchBlue;
        else base = n < 0.3 ? greyDark : (n < 0.72 ? greyMid : greyLight);

        voxels.push({
          x: wx,
          y: wy,
          z: wz,
          color: jitterHex(base, fine * 0.7, fine * 0.7, fine * 0.65),
          material: 'fabric',
          bone: wy >= 6 ? boneShin : boneFoot,
        });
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
    g.set(v.x - minX, v.y - minY, v.z - minZ, v.color, 'fabric');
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
              const score = dy === 0 ? (2 - oy) : (oy + 1);
              if (score > bestScore) { bestScore = score; chosenHex = hex; }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, primaryKey);
      }
    }
  }
  return dg;
}

function buildWearableData() {
  const left = generateOneShoe(false);
  const right = generateOneShoe(true);
  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');
  const wearableParts = [
    { bone: 'foot.L', voxels: footL },
    { bone: 'foot.R', voxels: footR },
  ];
  if (shinL.length > 0) wearableParts.push({ bone: 'shin.L', voxels: shinL });
  if (shinR.length > 0) wearableParts.push({ bone: 'shin.R', voxels: shinR });

  return {
    allVoxels: [...left, ...right],
    wearable: {
      id: ITEM_ID,
      name: 'Patched Grey Cloth Shoes',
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
      wearableParts,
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
  name: '打补丁灰布鞋',
  nameEn: 'Patched Grey Cloth Shoes',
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
