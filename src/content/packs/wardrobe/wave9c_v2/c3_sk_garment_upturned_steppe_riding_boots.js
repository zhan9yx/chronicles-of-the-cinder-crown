/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_sk_garment_upturned_steppe_riding_boots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L2): Upturned Steppe Riding Boots.
 * Curved ski-tip upturned nomad toe prow, embroidered crimson-and-gold collar tapestry cuff,
 * flat steppe stirrup sole grounded flush at y=0.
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

const STEPPE_ID = 'c3_sk_garment_upturned_steppe_riding_boots';
const STEP_M = 0.01;
const GAP_M = 0.022;
const STEPPE_MATS = Object.freeze(['fabric', 'silk', 'brass', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: STEPPE_ID,
  entryId: STEPPE_ID,
  label: 'Upturned Steppe Riding Boots',
  labelZh: '草原翘头骑靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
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
  sourceRefPath: 'src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const L_FOOT = [
  [-18, -7, -8, 16], [-18, -7, -8, 17], [-18, -7, -8, 17], [-18, -7, -8, 16],
  [-18, -8, -8, 15], [-17, -8, -8, 12], [-17, -8, -8, 9], [-16, -8, -7, 7],
  [-16, -9, -7, 4], [-16, -9, -7, 3], [-16, -9, -6, 2], [-16, -9, -6, 1],
];

function steppeShinL(y) {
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

function steppeTone(hex, x, y, z) {
  const idx = ((x >> 1) * 23 + (y >> 1) * 7 + (z >> 1) * 61) & 3;
  return scaleLinearHex(hex, [0.89, 0.96, 1.04, 1.12][idx]);
}

function mirrorSpan(s, right) {
  return right ? [-1 - s[1], -1 - s[0], s[2], s[3]] : s;
}

function sculptSteppeSide(right, h) {
  const fBone = right ? 'foot.R' : 'foot.L';
  const sBone = right ? 'shin.R' : 'shin.L';
  const fReg = right ? 'FOOT_R' : 'FOOT_L';
  const sReg = right ? 'SHIN_R' : 'SHIN_L';
  const dict = new Map();

  const mark = (x, y, z, col, mat, bone, reg) => {
    if (y < 0) return;
    dict.set(`${x}:${y}:${z}`, { x, y, z, color: steppeTone(col, x, y, z), material: mat, bone, region: reg });
  };

  // Foot shell (y=0..11) with flat stirrup sole & decorative front brass piping
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorSpan(L_FOOT[y], right);
    const pad = y <= 2 ? 2 : 1;
    const ox0 = bx0 - pad;
    const ox1 = bx1 + pad;
    const oz0 = bz0 - pad;
    const oz1 = bz1 + (y <= 4 ? 2 : 1);
    const cx = 0.5 * (bx0 + bx1);
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Leave rear ankle flex clearance so foot shell does not clip shin in step/stride
        if (y >= 10 && z <= -6) continue;
        const isSole = y <= 1;
        const isPiping = y >= 5 && z >= bz1 + 1 && Math.abs(x - cx) <= 0.8;
        const isTrimLine = y === 2 && (x === ox0 || x === ox1);
        let mat = 'fabric';
        let col = h.hide;
        if (isSole) {
          mat = 'timber';
          col = h.sole;
        } else if (isPiping || isTrimLine) {
          mat = 'brass';
          col = h.gold;
        }
        mark(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Dramatic curved ski-tip upturned nomad prow extending forward & sweeping up (z=18..25)
  const bTip = mirrorSpan(L_FOOT[1], right);
  const fcx = Math.round(0.5 * (bTip[0] + bTip[1]));
  for (let z = 18; z <= 25; z += 1) {
    const u = (z - 18) / 7;
    const lift = Math.round(u * u * 8.0);
    const hw = Math.max(1, Math.round(4.0 - u * 2.8));
    const topY = lift + Math.max(2, Math.round(4.5 - u * 2.2));
    for (let y = lift; y <= topY; y += 1) {
      for (let x = fcx - hw; x <= fcx + hw; x += 1) {
        const isGildedTip = z >= 22 || y === topY;
        const isSole = y === lift && z <= 21;
        const mat = isSole ? 'timber' : (isGildedTip ? 'brass' : 'fabric');
        const col = isSole ? h.sole : (isGildedTip ? h.gold : h.hide);
        mark(x, y, z, col, mat, fBone, fReg);
      }
    }
    // Bridge vertical step so 26-connectivity is rock solid
    if (z > 18) {
      const prevU = (z - 19) / 7;
      const prevLift = Math.round(prevU * prevU * 8.0);
      for (let y = prevLift; y <= lift; y += 1) {
        mark(fcx, y, z, h.gold, 'brass', fBone, fReg);
      }
    }
  }

  // Fitted nomad calf shaft (y=13..33) with bold crimson & gold stepped wave collar (y=26..33)
  for (let y = 13; y <= 33; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorSpan(steppeShinL(y), right);
    const collar = y >= 26;
    const flare = collar ? 2 : 1;
    const ox0 = bx0 - flare;
    const ox1 = bx1 + flare;
    const oz0 = bz0 - flare;
    const oz1 = bz1 + flare;
    const cx = 0.5 * (bx0 + bx1);
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Front peak rises slightly higher than back on steppe riding boots
        if (y === 33 && z < bz1 - 1) continue;
        const wave = collar && (((Math.abs(x - Math.round(cx)) + y) % 3) === 0);
        const frontSeam = !collar && z >= bz1 + 1 && Math.abs(x - cx) <= 0.8;
        const topTrim = y === 32 || (y === 33 && z >= bz1 - 1);
        let mat = 'fabric';
        let col = h.hide;
        if (topTrim || wave || frontSeam) {
          mat = 'brass';
          col = h.gold;
        } else if (collar) {
          mat = 'silk';
          col = h.crimson;
        }
        mark(x, y, z, col, mat, sBone, sReg);
      }
    }
  }

  return [...dict.values()];
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const s = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x5c2f1f);
  const crimson = normalizeHexNumber(s.secondary, 0xb83c2f);
  const gold = normalizeHexNumber(s.accent, 0xe0b24d);
  const sole = scaleLinearHex(hide, 0.50);

  const dyePalette = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    fabric: hexNumberToString(hide),
  };

  const h = { hide, crimson, gold, sole };
  const left = sculptSteppeSide(false, h);
  const right = sculptSteppeSide(true, h);

  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: STEPPE_ID,
    name: 'Upturned Steppe Riding Boots',
    voxelSizeMeters: STEP_M,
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
  let x0 = Infinity; let y0 = Infinity; let z0 = Infinity;
  let x1 = -Infinity; let y1 = -Infinity; let z1 = -Infinity;
  for (const v of all) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const mMap = new Map(STEPPE_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: STEP_M,
    materialKeys: [...STEPPE_MATS],
  });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mMap.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(STEPPE_ID, grid, {
    lodLevel,
    id: STEPPE_ID,
    entryId: STEPPE_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: STEPPE_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
