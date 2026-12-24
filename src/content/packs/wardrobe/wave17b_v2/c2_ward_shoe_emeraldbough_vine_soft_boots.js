/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_shoe_emeraldbough_vine_soft_boots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L2): Emeraldbough Vine-Laced Ranger Boots.
 * Tall knee-high botanical moss-suede boots wrapped with helical bark vine straps
 * and upward-swept emerald leaf plumes along the rear-outer calf collar.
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

const RANGER_ID = 'c2_ward_shoe_emeraldbough_vine_soft_boots';
const UNIT = 0.01;
const GAP = 0.023;
const RANGER_MATS = Object.freeze(['fabric', 'timber', 'foliage', 'silk']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: RANGER_ID,
  entryId: RANGER_ID,
  label: 'Emeraldbough Vine-Laced Ranger Boots',
  labelZh: '翠枝藤系林间长靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['foot.L', 'foot.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['ankle_opening']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Left-leg envelope table [minX, maxX, minZ, maxZ]
const L_FOOT_SLICE = [
  [-18, -7, -8, 16], [-18, -7, -8, 17], [-18, -7, -8, 17], [-18, -7, -8, 16],
  [-18, -8, -8, 15], [-17, -8, -8, 12], [-17, -8, -8, 9], [-16, -8, -7, 7],
  [-16, -9, -7, 4], [-16, -9, -7, 3], [-16, -9, -6, 2], [-16, -9, -6, 1],
];

function getLeftShinBounds(y) {
  if (y === 12) return [-15, -9, -6, 2];
  if (y === 13) return [-15, -9, -6, 1];
  if (y <= 15) return [-16, -9, -6, 0];
  if (y <= 20) return [-16, -9, -7, 0];
  if (y <= 25) return [-16, -8, -8, 0];
  if (y === 26) return [-17, -8, -9, 0];
  if (y <= 29) return [-17, -8, -9, 1];
  if (y <= 32) return [-17, -7, -8, 1];
  if (y <= 35) return [-17, -7, -8, 2];
  if (y <= 38) return [-17, -7, -7, 3];
  return [-16, -7, -6, 4];
}

function rangerTint(base, x, y, z) {
  const bucket = ((x >> 1) ^ (y >> 1) ^ ((z >> 1) * 3)) & 3;
  return scaleLinearHex(base, 0.89 + bucket * 0.08);
}

function craftSide(isRight, pal) {
  const dir = isRight ? 1 : -1;
  const fBone = isRight ? 'foot.R' : 'foot.L';
  const sBone = isRight ? 'shin.R' : 'shin.L';
  const fReg = isRight ? 'FOOT_R' : 'FOOT_L';
  const sReg = isRight ? 'SHIN_R' : 'SHIN_L';
  const voxels = new Map();

  const stamp = (x, y, z, col, mat, bone, region) => {
    if (y < 0) return;
    voxels.set(`${x},${y},${z}`, { x, y, z, color: rangerTint(col, x, y, z), material: mat, bone, region });
  };

  const toSide = (arr) => (isRight ? [-1 - arr[1], -1 - arr[0], arr[2], arr[3]] : arr);

  // Foot shell with bark sole rim and center vine lacing ridge
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = toSide(L_FOOT_SLICE[y]);
    const ox0 = bx0 - 1;
    const ox1 = bx1 + 1;
    const oz0 = bz0 - 1;
    const oz1 = bz1 + (y <= 4 ? 2 : 1);
    const midX = 0.5 * (bx0 + bx1);
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Trim far outer corners for slender elven/ranger cut
        const cornerX = x === ox0 || x === ox1;
        const cornerZ = z === oz0 || z === oz1;
        if (cornerX && cornerZ && y >= 2) continue;
        // Clear rear ankle seam against shin during step pose
        if (y === 11 && z <= -7) continue;

        let mat = 'fabric';
        let col = pal.moss;
        if (y <= 1) {
          mat = 'timber';
          col = pal.sole;
        } else if (z >= bz1 + 1 && Math.abs(x - midX) <= 1.1 && y >= 3) {
          mat = 'silk';
          col = pal.lace;
        } else if (y === 4 && (Math.abs(z) % 4 === 0)) {
          mat = 'timber';
          col = pal.bark;
        }
        stamp(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Leaf-runner gently pointed toe cap (z=18..20)
  const tipRef = toSide(L_FOOT_SLICE[1]);
  const tipCx = Math.round(0.5 * (tipRef[0] + tipRef[1]));
  for (let z = 18; z <= 20; z += 1) {
    const hw = 4 - (z - 18);
    const top = 5 - (z - 18);
    for (let y = 0; y <= top; y += 1) {
      for (let x = tipCx - hw; x <= tipCx + hw; x += 1) {
        const mat = y === 0 ? 'timber' : (y === top && z === 20 ? 'foliage' : 'fabric');
        const col = y === 0 ? pal.sole : (y === top && z === 20 ? pal.leaf : pal.moss);
        stamp(x, y, z, col, mat, fBone, fReg);
      }
    }
  }

  // Tall calf shaft (y=12..39) with helical bark vines & bright leaf rim
  for (let y = 12; y <= 39; y += 1) {
    const [bx0, bx1, bz0, bz1] = toSide(getLeftShinBounds(y));
    const cx = 0.5 * (bx0 + bx1);
    const cz = 0.5 * (bz0 + bz1);
    const rimFlare = y >= 36 ? 1 : 0;
    const ox0 = bx0 - 1 - rimFlare;
    const ox1 = bx1 + 1 + rimFlare;
    const oz0 = bz0 - 1 - rimFlare;
    const oz1 = bz1 + 1 + rimFlare;
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        // Scalloped leaf collar dip at rear center
        if (y >= 38 && z < cz - 1 && Math.abs(x - cx) < 2) continue;
        const ang = Math.atan2(z - cz, x - cx);
        const helix = (y + Math.round(ang * 2.2)) % 6 === 0;
        const frontLace = Math.abs(x - cx) <= 0.8 && z >= bz1 + 1 && y >= 15 && y <= 32 && (y % 3 !== 0);
        let mat = 'fabric';
        let col = pal.moss;
        if (y >= 36) {
          mat = 'foliage';
          col = y >= 38 ? pal.leafBright : pal.leaf;
        } else if (frontLace) {
          mat = 'silk';
          col = pal.lace;
        } else if (helix) {
          mat = 'timber';
          col = pal.bark;
        }
        stamp(x, y, z, col, mat, sBone, sReg);
      }
    }
  }

  // Swept emerald leaf plumes fanning from rear-outer collar (y=34..43)
  const colRef = toSide(getLeftShinBounds(36));
  const baseX = isRight ? colRef[1] + 2 : colRef[0] - 2;
  const baseZ = colRef[2] - 1;
  for (let i = 0; i <= 7; i += 1) {
    const py = 34 + i;
    const pz = baseZ - Math.floor(i / 2);
    const px = baseX + dir * (i >= 3 ? 1 : 0);
    stamp(px, py, pz, i >= 4 ? pal.leafBright : pal.leaf, 'foliage', sBone, sReg);
    stamp(px - dir, py, pz, pal.moss, 'fabric', sBone, sReg);
    if (i <= 5) {
      stamp(px, py, pz + 1, pal.leaf, 'foliage', sBone, sReg);
    }
  }

  return [...voxels.values()];
}

export function buildVisual(cfg = {}) {
  const opts = cfg && typeof cfg === 'object' ? cfg : {};
  const src = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(src.primary, 0x2f6b47);
  const bark = normalizeHexNumber(src.secondary, 0x6b4728);
  const leaf = normalizeHexNumber(src.accent, 0x52bd6a);
  const sole = scaleLinearHex(bark, 0.56);
  const lace = normalizeHexNumber(src.metal, 0xb8ccb2);
  const leafBright = scaleLinearHex(leaf, 1.18);

  const dyePalette = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(bark),
    accent: hexNumberToString(leaf),
    metal: hexNumberToString(lace),
    fabric: hexNumberToString(moss),
  };

  const pColors = { moss, bark, leaf, leafBright, sole, lace };
  const left = craftSide(false, pColors);
  const right = craftSide(true, pColors);
  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');

  const wearable = {
    id: RANGER_ID,
    name: 'Emeraldbough Vine-Laced Ranger Boots',
    voxelSizeMeters: UNIT,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts([
      { bone: 'foot.L', voxels: footL },
      { bone: 'shin.L', voxels: shinL },
      { bone: 'foot.R', voxels: footR },
      { bone: 'shin.R', voxels: shinR },
    ]),
  };

  if (opts.mode === 'wearable') return wearable;

  const all = [...footL, ...shinL, ...footR, ...shinR];
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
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
  const idxMap = new Map(RANGER_MATS.map((m, i) => [m, i + 1]));
  const vox = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: UNIT,
    materialKeys: [...RANGER_MATS],
  });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    vox.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, idxMap.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(RANGER_ID, vox, {
    lodLevel,
    id: RANGER_ID,
    entryId: RANGER_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid: vox,
    materialKeys: RANGER_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = (cfg = {}) => buildVisual(cfg);
export default ASSET_ENTRY;

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-16,12,-2","15,12,-2"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
