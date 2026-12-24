/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_shoe_morningstar_buckled_cavalier_boots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L2): Morningstar Buckled Cavalier Boots.
 * Tall knee-high sculpted riding boots with dramatic flared folded crimson bucket cuffs,
 * pinched ankles, stacked heels, and brass spur straps with outer buckles.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CAV_BOOT_ID = 'c2_ward_shoe_morningstar_buckled_cavalier_boots';
const V_CM = 0.01;
const CLEAR_CM = 0.024;
const CAV_MATS = Object.freeze(['fabric', 'silk', 'brass', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAV_BOOT_ID,
  entryId: CAV_BOOT_ID,
  label: 'Morningstar Buckled Cavalier Boots',
  labelZh: '晨星翻口骑士长靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_CM,
  clearanceM: CLEAR_CM,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_CM,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const CAV_FOOT_L = [
  [-18, -7, -8, 16], [-18, -7, -8, 17], [-18, -7, -8, 17], [-18, -7, -8, 16],
  [-18, -8, -8, 15], [-17, -8, -8, 12], [-17, -8, -8, 9], [-16, -8, -7, 7],
  [-16, -9, -7, 4], [-16, -9, -7, 3], [-16, -9, -6, 2], [-16, -9, -6, 1],
];

const CAV_SHIN_L_RANGES = [
  [12, 12, -15, -9, -6, 2],
  [13, 13, -15, -9, -6, 1],
  [14, 15, -16, -9, -6, 0],
  [16, 20, -16, -9, -7, 0],
  [21, 25, -16, -8, -8, 0],
  [26, 26, -17, -8, -9, 0],
  [27, 29, -17, -8, -9, 1],
  [30, 32, -17, -7, -8, 1],
  [33, 35, -17, -7, -8, 2],
  [36, 38, -17, -7, -7, 3],
  [39, 40, -16, -7, -6, 4],
  [41, 43, -16, -7, -5, 5],
  [44, 44, -16, -7, -4, 6],
];

function lookupShinL(y) {
  const cy = Math.min(44, Math.max(12, y));
  for (const r of CAV_SHIN_L_RANGES) {
    if (cy >= r[0] && cy <= r[1]) return [r[2], r[3], r[4], r[5]];
  }
  return [-16, -7, -4, 6];
}

function cavShade(hex, x, y, z) {
  const k = (((x >> 1) * 31) ^ ((y >> 1) * 13) ^ ((z >> 1) * 47)) & 3;
  return scaleLinearHex(hex, 0.87 + k * 0.08);
}

function buildCavalierBoot(isRight, pal) {
  const sgn = isRight ? 1 : -1;
  const fBone = isRight ? 'foot.R' : 'foot.L';
  const sBone = isRight ? 'shin.R' : 'shin.L';
  const fReg = isRight ? 'FOOT_R' : 'FOOT_L';
  const sReg = isRight ? 'SHIN_R' : 'SHIN_L';
  const pts = new Map();

  const mirror = (b) => (isRight ? [-1 - b[1], -1 - b[0], b[2], b[3]] : b);
  const place = (x, y, z, col, mat, bone, reg) => {
    if (y < 0) return;
    pts.set(`${x},${y},${z}`, { x, y, z, color: cavShade(col, x, y, z), material: mat, bone, region: reg });
  };

  // Stacked cavalier heel + sculpted riding foot shell (y=0..11)
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirror(CAV_FOOT_L[y]);
    const ox0 = bx0 - (y <= 1 ? 2 : 1);
    const ox1 = bx1 + (y <= 1 ? 2 : 1);
    const oz0 = bz0 - (y <= 2 ? 2 : 1);
    const oz1 = bz1 + (y <= 3 ? 2 : 1);
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Arched midfoot gap at y=0 for classic stacked cavalier riding heel
        if (y === 0 && z >= 1 && z <= 6) continue;
        // Clearance at ankle joint so foot.L/R never clips shin.L/R in step/stride poses
        if (y === 11 && (z <= bz0 + 1 || z >= bz1)) continue;
        const isSole = y <= 1;
        const isHeelBack = z <= bz0 - 1 && y <= 3;
        place(x, y, z, isSole || isHeelBack ? pal.sole : pal.hide, isSole || isHeelBack ? 'timber' : 'fabric', fBone, fReg);
      }
    }
  }

  // Sleek tapered riding toe extending past z=17 (z=18..22)
  const ft = mirror(CAV_FOOT_L[1]);
  const fcx = Math.round(0.5 * (ft[0] + ft[1]));
  for (let z = 18; z <= 22; z += 1) {
    const t = (z - 18) / 4;
    const hw = Math.max(1, Math.round(4.1 - t * 2.5));
    const lift = z >= 21 ? 1 : 0;
    const topY = Math.max(lift + 2, Math.round(6 - t * 3.0));
    for (let y = lift; y <= topY; y += 1) {
      for (let x = fcx - hw; x <= fcx + hw; x += 1) {
        const isSole = y === lift;
        const isCrest = z === 22 && y === topY;
        const mat = isCrest ? 'brass' : (isSole ? 'timber' : 'fabric');
        const col = isCrest ? pal.brass : (isSole ? pal.sole : pal.hide);
        place(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Tall knee-high calf shaft (y=13..42) with spur strap & dramatic flared bucket cuff (y=34..42)
  for (let y = 13; y <= 42; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirror(lookupShinL(y));
    const isBucket = y >= 34;
    const flare = isBucket ? 1 + Math.round(((y - 34) / 9) * 3.0) : 1;
    const ox0 = bx0 - flare;
    const ox1 = bx1 + flare;
    const oz0 = bz0 - flare;
    const oz1 = bz1 + flare;
    const cx = 0.5 * (bx0 + bx1);
    const cz = 0.5 * (bz0 + bz1);
    const rx = (ox1 - ox0) * 0.5 + 0.4;
    const rz = (oz1 - oz0) * 0.5 + 0.4;
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Trim extreme outer corners only on flared bucket cuff so calf shaft stays watertight
        if (isBucket) {
          const nx = (x - cx) / rx;
          const nz = (z - cz) / rz;
          if (nx * nx + nz * nz > 1.25) continue;
        }

        const isSpur = y === 13 || y === 14;
        const isSpurBuckle = isSpur && (isRight ? x >= ox1 - 1 : x <= ox0 + 1) && Math.abs(z - cz) <= 1.5;
        const isGoldBand = y === 34 || y === 43;
        const isCuffBody = y >= 35 && y <= 42;
        const isFrontCrest = y >= 37 && y <= 40 && z >= oz1 - 1 && Math.abs(x - cx) <= 1.1;

        let mat = 'fabric';
        let col = pal.hide;
        if (isSpurBuckle || isGoldBand || isFrontCrest) {
          mat = 'brass';
          col = pal.brass;
        } else if (isCuffBody) {
          mat = 'silk';
          col = pal.trim;
        } else if (isSpur) {
          mat = 'timber';
          col = pal.sole;
        }
        place(x, y, z, col, mat, sBone, sReg);
      }
    }
  }

  // Brass spur heel arm projecting aft at y=13
  const ankle = mirror(lookupShinL(13));
  const acx = Math.round(0.5 * (ankle[0] + ankle[1]));
  place(acx, 13, ankle[2] - 2, pal.brass, 'brass', sBone, sReg);
  place(acx, 13, ankle[2] - 3, pal.brass, 'brass', sBone, sReg);
  place(acx + sgn, 13, ankle[2] - 2, pal.brass, 'brass', sBone, sReg);

  return [...pts.values()];
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const s = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x2c201b);
  const trim = normalizeHexNumber(s.secondary, 0x7c2028);
  const brass = normalizeHexNumber(s.metal, 0xe0b24d);
  const sole = scaleLinearHex(hide, 0.50);

  const dyePalette = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    fabric: hexNumberToString(hide),
  };

  const pSet = { hide, trim, brass, sole };
  const left = buildCavalierBoot(false, pSet);
  const right = buildCavalierBoot(true, pSet);

  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: CAV_BOOT_ID,
    name: 'Morningstar Buckled Cavalier Boots',
    voxelSizeMeters: V_CM,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [
      { bone: 'foot.L', voxels: footL },
      { bone: 'shin.L', voxels: shinL },
      { bone: 'foot.R', voxels: footR },
      { bone: 'shin.R', voxels: shinR },
    ],
  };

  if (o.mode === 'wearable') return wearable;

  const all = [...footL, ...shinL, ...footR, ...shinR];
  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0);
  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;
  for (const v of all) {
    minX = Math.min(minX, v.x);
    minY = Math.min(minY, v.y);
    minZ = Math.min(minZ, v.z);
    maxX = Math.max(maxX, v.x);
    maxY = Math.max(maxY, v.y);
    maxZ = Math.max(maxZ, v.z);
  }
  const mIdx = new Map(CAV_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: V_CM,
    materialKeys: [...CAV_MATS],
  });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mIdx.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(CAV_BOOT_ID, grid, {
    lodLevel,
    id: CAV_BOOT_ID,
    entryId: CAV_BOOT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: CLEAR_CM,
    clearanceM: CLEAR_CM,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_CM },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: CAV_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_CM },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_CM },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
