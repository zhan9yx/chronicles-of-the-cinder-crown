/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_shoe_ironthorn_fur_cuffed_snowboots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L3): Ironthorn Fur-Cuffed Snowboots.
 * Thick lugged tread soles, riveted iron toe caps, plush wolf-fur cuffed mid-calf shafts,
 * grounded flush at y=0 (2 balanced components).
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

const SNOW_ID = 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots';
const SCALE = 0.01;
const CLEAR = 0.036;
const SNOW_MATS = Object.freeze(['fabric', 'fur', 'iron', 'timber']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SNOW_ID,
  entryId: SNOW_ID,
  label: 'Ironthorn Fur-Cuffed Snowboots',
  labelZh: '铁荆毛领雪地厚靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSnowPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x3b2c26);
  const fur = normalizeHexNumber(s.secondary, 0xd4cdc0);
  const iron = normalizeHexNumber(s.metal, 0x616873);
  const sole = scaleLinearHex(hide, 0.48);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(fur),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    fabric: hexNumberToString(hide),
    raw: { hide, fur, iron, sole },
  };
}

function bandNoise(hex, x, y, z) {
  const s = ((x >> 1) * 19 + (y >> 1) * 41 + (z >> 1) * 29) & 3;
  return scaleLinearHex(hex, [0.90, 0.97, 1.03, 1.11][s]);
}

// Per-y left body span [minX, maxX, minZ, maxZ]
function footBoxL(y) {
  const rows = [
    [-18, -7, -8, 16], [-18, -7, -8, 17], [-18, -7, -8, 17], [-18, -7, -8, 16],
    [-18, -8, -8, 15], [-17, -8, -8, 12], [-17, -8, -8, 9], [-16, -8, -7, 7],
    [-16, -9, -7, 4], [-16, -9, -7, 3], [-16, -9, -6, 2], [-16, -9, -6, 1],
  ];
  return rows[y];
}

function shinBoxL(y) {
  if (y === 12) return [-15, -9, -6, 2];
  if (y === 13) return [-15, -9, -6, 1];
  if (y <= 15) return [-16, -9, -6, 0];
  if (y <= 20) return [-16, -9, -7, 0];
  if (y <= 25) return [-16, -8, -8, 0];
  if (y === 26) return [-17, -8, -9, 0];
  if (y <= 29) return [-17, -8, -9, 1];
  if (y <= 32) return [-17, -7, -8, 1];
  return [-17, -7, -8, 2];
}

function mirrorIfRight(b, right) {
  return right ? [-1 - b[1], -1 - b[0], b[2], b[3]] : b;
}

function buildOneSnowboot(right, raw) {
  const store = new Map();
  const fBone = right ? 'foot.R' : 'foot.L';
  const sBone = right ? 'shin.R' : 'shin.L';
  const fReg = right ? 'FOOT_R' : 'FOOT_L';
  const sReg = right ? 'SHIN_R' : 'SHIN_L';

  const emit = (x, y, z, col, mat, bone, region) => {
    if (y < 0) return;
    store.set(`${x}|${y}|${z}`, { x, y, z, color: bandNoise(col, x, y, z), material: mat, bone, region });
  };

  // Chunky insulated foot shell (y=0..11) with wide lugged snow welt
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorIfRight(footBoxL(y), right);
    const pad = y <= 3 ? 3 : 2;
    const ox0 = bx0 - pad;
    const ox1 = bx1 + pad;
    const oz0 = bz0 - pad;
    const oz1 = bz1 + pad;
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Ankle rear flexion clearance so foot shell clears shin in step/stride
        if (y >= 11 && z <= -6) continue;
        // Deep winter lugged tread cutouts on bottom layer
        if (y === 0 && (Math.abs(z) % 3 === 1) && x > ox0 && x < ox1) continue;
        const isSole = y <= 2;
        const isHeelCap = z <= bz0 - 1 && y <= 7;
        const isToeBand = z >= bz1 + 1 && y >= 3 && y <= 6;
        let mat = 'fabric';
        let col = raw.hide;
        if (isSole) {
          mat = 'timber';
          col = raw.sole;
        } else if (isToeBand) {
          mat = 'iron';
          col = raw.iron;
        } else if (isHeelCap) {
          mat = 'timber';
          col = raw.sole;
        }
        emit(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Rounded bulbous iron toe bumper extending beyond z=17 (z=18..22)
  const b1 = mirrorIfRight(footBoxL(1), right);
  const fcx = Math.round(0.5 * (b1[0] + b1[1]));
  for (let z = 18; z <= 22; z += 1) {
    const hw = z <= 19 ? 5 : (z === 20 ? 5 : (z === 21 ? 4 : 3));
    const maxY = z <= 19 ? 7 : (z === 20 ? 6 : (z === 21 ? 5 : 4));
    for (let y = 0; y <= maxY; y += 1) {
      for (let x = fcx - hw; x <= fcx + hw; x += 1) {
        if (y === 0 && z === 22 && Math.abs(x - fcx) > 2) continue;
        const mat = y <= 1 ? 'timber' : 'iron';
        const col = y <= 1 ? raw.sole : raw.iron;
        emit(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Wide mid-calf shaft (y=12..25) with strap + iron buckle, topped by thick plush wolf-fur cuff (y=26..35)
  for (let y = 13; y <= 35; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorIfRight(shinBoxL(y), right);
    const inCuff = y >= 26;
    const puff = inCuff ? Math.round(Math.sin(((y - 26) / 9) * Math.PI) * 2.2) : 0;
    const padX = inCuff ? 3 + puff : 2;
    const padZ = inCuff ? 3 + puff : 2;
    const ox0 = bx0 - padX;
    const ox1 = bx1 + padX;
    const oz0 = bz0 - padZ;
    const oz1 = bz1 + padZ;
    const cx = 0.5 * (bx0 + bx1);
    const cz = 0.5 * (bz0 + bz1);
    const rx = (ox1 - ox0) * 0.5 + 0.4;
    const rz = (oz1 - oz0) * 0.5 + 0.4;

    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        if (nx * nx + nz * nz > 1.15) continue;

        let mat = 'fabric';
        let col = raw.hide;
        if (inCuff) {
          mat = 'fur';
          col = raw.fur;
        } else if (y >= 20 && y <= 22) {
          const isBuckle = (right ? x >= ox1 - 1 : x <= ox0 + 1) && Math.abs(z - cz) <= 1.6;
          mat = isBuckle ? 'iron' : 'timber';
          col = isBuckle ? raw.iron : raw.sole;
        }
        emit(x, y, z, col, mat, sBone, sReg);
      }
    }
  }

  return [...store.values()];
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveSnowPalette(o);
  const left = buildOneSnowboot(false, pal.raw);
  const right = buildOneSnowboot(true, pal.raw);

  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: SNOW_ID,
    name: 'Ironthorn Fur-Cuffed Snowboots',
    voxelSizeMeters: SCALE,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [
      { bone: 'foot.L', voxels: footL },
      { bone: 'shin.L', voxels: shinL },
      { bone: 'foot.R', voxels: footR },
      { bone: 'shin.R', voxels: shinR },
    ],
  };

  if (o.mode === 'wearable') return wearable;

  const allVoxels = [...footL, ...shinL, ...footR, ...shinR];
  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0);
  let lx = Infinity; let ly = Infinity; let lz = Infinity;
  let hx = -Infinity; let hy = -Infinity; let hz = -Infinity;
  for (const v of allVoxels) {
    if (v.x < lx) lx = v.x;
    if (v.y < ly) ly = v.y;
    if (v.z < lz) lz = v.z;
    if (v.x > hx) hx = v.x;
    if (v.y > hy) hy = v.y;
    if (v.z > hz) hz = v.z;
  }
  const matLUT = new Map(SNOW_MATS.map((m, i) => [m, i + 1]));
  const g = new VoxelCraftGrid(hx - lx + 3, hy - ly + 3, hz - lz + 3, {
    voxelSizeMeters: SCALE,
    materialKeys: [...SNOW_MATS],
  });
  for (const v of allVoxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    g.set(v.x - lx + 1, v.y - ly + 1, v.z - lz + 1, v.color, matLUT.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(SNOW_ID, g, {
    lodLevel,
    id: SNOW_ID,
    entryId: SNOW_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 3,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: SNOW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
