/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_buckled_stable_boots.js
 * COMMON-05 V7 standalone footwear: Buckled Stable Boots (铁扣马厩厚靴).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_buckled_stable_boots';
export const VOXEL_SIZE = 0.015625;

const CANONICAL_MATS = Object.freeze(['fur', 'iron']);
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
    tags: Object.freeze(['garment', 'footwear', 'common_everyday', 'stable_boots']),
    mounts: Object.freeze(['foot.L', 'foot.R', 'shin.L', 'shin.R']),
  }),
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Buckled Stable Boots',
  labelZh: '铁扣马厩厚靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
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
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal']),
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

function hash3(x, y, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.92) << 8)
    | clampByte((base & 255) + d * 0.82);
}

function buildOneBoot(isRight) {
  const out = [];
  const side = isRight ? 1 : -1;
  const fBone = isRight ? 'foot.R' : 'foot.L';
  const sBone = isRight ? 'shin.R' : 'shin.L';
  const fReg = isRight ? 'FOOT_R' : 'FOOT_L';
  const sReg = isRight ? 'SHIN_R' : 'SHIN_L';

  const soleBase = 0x2b1d15;
  const leatherBase = 0x6b4125;
  const leatherDark = 0x4c2c18;
  const strapBase = 0x3b2213;
  const ironBase = 0x69707a;
  const ironBright = 0x9aa2ae;

  for (let y = 0; y <= 17; y += 1) {
    const isFootZone = y <= 6;
    const zMin = isFootZone ? -7 : -5;
    const zMax = y <= 2 ? 10 : (y <= 4 ? 9 : (y <= 5 ? 6 : (y <= 6 ? 4 : 3)));
    const xInner = side * 4;
    const xOuter = side * (y <= 2 ? 11 : (y >= 16 ? 11 : 10));
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const ax = Math.abs(x);
        // Round toe front corners and heel corners
        if (y <= 5 && z >= 8 && (ax === 4 || ax === 11)) continue;
        if (z === zMax && (ax === 4 || ax >= 10) && y <= 4) continue;
        if (z === zMin && (ax === 4 || ax === 11)) continue;
        // Hollow interior ankle/calf cavity from y >= 4 upward
        if (y >= 4 && ax >= 5 && ax <= 9 && z >= -3 && z <= 1) continue;
        // Small heel-arch cutout underneath at y=0
        if (y === 0 && z >= -2 && z <= 1 && ax > 4 && ax < 11) continue;

        const isOuterSide = isRight ? x === x1 : x === x0;
        const isStrapY = (y >= 7 && y <= 8) || (y >= 13 && y <= 14);
        const isBuckle = isOuterSide && isStrapY && z >= -1 && z <= 1;
        const isHeelPlate = y === 1 && z <= -5 && (ax === 5 || ax === 9 || z === -7);

        const n = hash3(x, y, z, 19);
        let mat = 'fur';
        let col = leatherBase;

        if (isBuckle || isHeelPlate) {
          mat = 'iron';
          col = jitterHex(isBuckle && z === 0 ? ironBright : ironBase, (n - 0.5) * 20);
        } else if (y <= 1) {
          col = jitterHex(soleBase, (n - 0.5) * 16);
        } else if (isStrapY && (isOuterSide || z === zMax || z === zMin)) {
          col = jitterHex(strapBase, (n - 0.5) * 16);
        } else if (y >= 16) {
          col = jitterHex(leatherDark, (n - 0.5) * 20);
        } else {
          col = jitterHex(n > 0.55 ? leatherBase : leatherDark, (n - 0.5) * 22);
        }

        out.push({
          x,
          y,
          z,
          color: col,
          material: mat,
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
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  return dst;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const left = buildOneBoot(false);
  const right = buildOneBoot(true);

  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: ITEM_ID,
    name: 'Buckled Stable Boots',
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
  name: '铁扣马厩厚靴',
  nameEn: 'Buckled Stable Boots',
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
  worldTags: Object.freeze(['garment', 'footwear', 'common_everyday', 'stable_boots']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
