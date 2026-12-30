/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_fur_trimmed_moccasins.js
 * COMMON-05 V7 standalone footwear: Fur-Trimmed Hide Moccasins (毛边软皮便靴).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_fur_trimmed_moccasins';
export const VOXEL_SIZE = 0.015625;

const CANONICAL_MATS = Object.freeze(['fur']);
const PRIMARY_MAT = 'fur';
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);
const PRESERVE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'footwear', 'common_everyday', 'fur_moccasins']),
    mounts: Object.freeze(['foot.L', 'foot.R', 'shin.L', 'shin.R']),
  }),
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Fur-Trimmed Hide Moccasins',
  labelZh: '毛边软皮便靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_SIZE,
  materialId: PRIMARY_MAT,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: PRESERVE_MASK,
  declaredOpenings: Object.freeze(['ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const garmentMeta = Object.freeze({
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 3,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  expectedConnectedComponents: 2,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 59) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.95) << 8)
    | clampByte((base & 255) + d * 0.90);
}

function buildOneFurMoccasin(isRight) {
  const out = [];
  const side = isRight ? 1 : -1;
  const fBone = isRight ? 'foot.R' : 'foot.L';
  const sBone = isRight ? 'shin.R' : 'shin.L';
  const fReg = isRight ? 'FOOT_R' : 'FOOT_L';
  const sReg = isRight ? 'SHIN_R' : 'SHIN_L';

  const soleBase = 0x452b1b;
  const hideBase = 0x9b643b;
  const hideDark = 0x7b4c2b;
  const trimLight = 0xe3dcd0;
  const trimMid = 0xc9c0b2;
  const trimGrey = 0xa9a296;

  for (let y = 0; y <= 10; y += 1) {
    const isCuff = y >= 7;
    const zMin = isCuff ? -6 : (y <= 2 ? -6 : -5);
    const zMax = y <= 2 ? 10 : (y <= 4 ? 8 : (y <= 5 ? 5 : (isCuff ? 3 : 2)));
    const xInner = side * (isCuff ? 3 : 4);
    const xOuter = side * (isCuff ? 11 : 10);
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const ax = Math.abs(x);
        // Round toe & heel corners
        if (y <= 4 && z >= 8 && (ax === 4 || ax === 10)) continue;
        if (z === zMin && (ax === 3 || ax === 4 || ax === 11)) continue;
        // Soft fluffy rim variation on outer cuff
        if (isCuff && y === 10 && hash3(x, y, z, 67) > 0.72) continue;
        // Hollow interior ankle opening from y >= 3 upward
        if (y >= 3 && ax >= 5 && ax <= 9 && z >= -3 && z <= (isCuff ? 1 : 2)) continue;

        const n = hash3(x, y, z, 71);
        let col;
        if (isCuff) {
          col = jitterHex(n > 0.62 ? trimLight : (n > 0.28 ? trimMid : trimGrey), (n - 0.5) * 20);
        } else if (y === 0) {
          col = jitterHex(soleBase, (n - 0.5) * 16);
        } else if (y === 3 && z >= 4 && (ax === 5 || ax === 9 || z === 7)) {
          col = jitterHex(soleBase, (n - 0.5) * 14);
        } else {
          col = jitterHex(n > 0.5 ? hideBase : hideDark, (n - 0.5) * 22);
        }

        out.push({
          x,
          y,
          z,
          color: col,
          material: 'fur',
          bone: y < 6 ? fBone : sBone,
          region: y < 6 ? fReg : sReg,
        });
      }
    }
  }
  return out;
}

function buildGridFromVoxels(voxels) {
  let lx = Infinity, ly = Infinity, lz = Infinity;
  let hx = -Infinity, hy = -Infinity, hz = -Infinity;
  for (const v of voxels) {
    if (v.x < lx) lx = v.x; if (v.x > hx) hx = v.x;
    if (v.y < ly) ly = v.y; if (v.y > hy) hy = v.y;
    if (v.z < lz) lz = v.z; if (v.z > hz) hz = v.z;
  }
  const g = grid(hx - lx + 1, hy - ly + 1, hz - lz + 1, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(CANONICAL_MATS.map((k, i) => [k, i + 1]));
  for (const v of voxels) {
    g.set(v.x - lx, v.y - ly, v.z - lz, v.color, v.material);
  }
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dst.materialKeys = [...CANONICAL_MATS];
  dst._matIndexByKey = new Map(CANONICAL_MATS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0;
        for (let dy = 0; dy < 2 && !bestHex; dy += 1) {
          for (let dz = 0; dz < 2 && !bestHex; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell) { bestHex = cell & 0xffffff; break; }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, 'fur');
      }
    }
  }
  return dst;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const left = buildOneFurMoccasin(false);
  const right = buildOneFurMoccasin(true);

  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: ITEM_ID,
    name: 'Fur-Trimmed Hide Moccasins',
    voxelSizeMeters: VOXEL_SIZE,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 3,
    allowedAgeCohorts: ALLOWED_AGE_COHORTS,
    allowedSexes: ALLOWED_SEXES,
    allowedRaces: ALLOWED_RACES,
    occludesBodyRegions: [],
    wearableParts: [
      { bone: 'foot.L', voxels: footL },
      { bone: 'shin.L', voxels: shinL },
      { bone: 'foot.R', voxels: footR },
      { bone: 'shin.R', voxels: shinR },
    ],
  };

  if (o.mode === 'wearable') return wearable;

  let g = buildGridFromVoxels([...footL, ...shinL, ...footR, ...shinR]);
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);

  return finish(ITEM_ID, g, o, {
    materialKeys: CANONICAL_MATS,
    garmentMeta,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_footwear',
  name: '毛边软皮便靴',
  nameEn: 'Fur-Trimmed Hide Moccasins',
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: CANONICAL_MATS,
  canonicalMaterialKeys: CANONICAL_MATS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'footwear', 'common_everyday', 'fur_moccasins']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
