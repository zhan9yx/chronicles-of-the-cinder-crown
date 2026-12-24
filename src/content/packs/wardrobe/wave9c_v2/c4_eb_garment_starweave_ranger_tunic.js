/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_eb_garment_starweave_ranger_tunic.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): Starweave Ranger Tunic.
 * Emerald Bough agile archer tunic with asymmetric left-shoulder leaf mantle,
 * diagonal woven quiver strap, cinched waist belt, pointed chevron split skirt,
 * and tapered forearm ranger sleeves. Zero three imports. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const RANGER_ID = 'c4_eb_garment_starweave_ranger_tunic';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: RANGER_ID,
  entryId: RANGER_ID,
  label: 'Starweave Ranger Tunic',
  labelZh: '星织游侠长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
    'thigh.L', 'thigh.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/emerald_bough_starlight_sanctum/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const BONE_REGION_MAP = Object.freeze({
  pelvis: 'PELVIS',
  spine: 'ABDOMEN',
  chest: 'CHEST',
  'shoulder.L': 'UPPER_ARM_L',
  'shoulder.R': 'UPPER_ARM_R',
  'upperArm.L': 'UPPER_ARM_L',
  'upperArm.R': 'UPPER_ARM_R',
  'forearm.L': 'FOREARM_L',
  'forearm.R': 'FOREARM_R',
  'thigh.L': 'THIGH_L',
  'thigh.R': 'THIGH_R',
});

function resolvePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(src.primary, 0x244c36);
  const sage = normalizeHexNumber(src.secondary, 0x4c7c5b);
  const bark = normalizeHexNumber(src.accent, 0x563923);
  const star = normalizeHexNumber(src.metal, 0xd4be7a);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(bark),
    metal: hexNumberToString(star),
    swatches: {
      mossShades: [0x1c3a29, moss, 0x2e5e44, 0x397052],
      sageShades: [0x3c6348, sage, 0x61916f, 0x76a684],
      barkShades: [0x3d2717, bark, 0x6d4a2f, 0x805a3b],
      brassShades: [0xa69052, star, 0xe5d396, 0xf0e3b6],
    },
  };
}

function blockShade(shades, x, y, z, block = 3) {
  const bx = Math.floor(x / block);
  const by = Math.floor(y / block);
  const bz = Math.floor(z / block);
  const h = Math.abs((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) % shades.length;
  return shades[h];
}

function pickTorsoHalfAxes(y) {
  if (y < 96) {
    const t = (96 - y) / 24;
    return { rx: 21.8 + t * 4.5, rz: 15.0 + t * 4.2, cz: -0.5 };
  }
  if (y <= 108) {
    return { rx: 20.0, rz: 13.4, cz: -1.0 };
  }
  if (y <= 139) {
    const t = (y - 108) / 31;
    const swell = Math.sin(t * Math.PI * 0.78);
    return { rx: 20.5 + swell * 3.0, rz: 13.6 + swell * 2.2, cz: -0.8 };
  }
  const t = (y - 139) / 10;
  return { rx: 22.8 - t * 9.0, rz: 15.0 - t * 5.0, cz: -1.4 };
}

function buildRangerVoxelMap(opts) {
  const pal = resolvePalette(opts);
  const sw = pal.swatches;
  const cells = new Map();
  const cx = -0.5;

  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    cells.set(key, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone,
      region: BONE_REGION_MAP[bone] || (iz < -1 ? 'BACK' : 'CHEST'),
    });
  };

  // Torso body and chevron split skirt (y=72..149)
  for (let y = 76; y <= 149; y += 1) {
    const { rx, rz, cz } = pickTorsoHalfAxes(y);
    const wall = y >= 141 ? 2.6 : 1.9;
    const isSkirt = y < 96;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;

        // Open neck well
        if (y >= 144 && Math.hypot(dx, z + 2.2) < 8.4) continue;
        // Side slits on split skirt (y=72..92)
        if (isSkirt && y <= 92 && Math.abs(dz) <= 4.2 && Math.abs(dx) > rx - 6.0) continue;
        // Pointed front/back chevron hem cutout
        const chevDrop = Math.max(0, 10 - Math.floor(Math.abs(dx) / 2.2));
        if (isSkirt && y < 82 - chevDrop) continue;

        // Armhole openings so torso shell clears hanging upper arms in neutral, raise, and step
        if (y >= 112 && y <= 142 && Math.abs(dx) > rx - 5.6 && z >= -10 && z <= 7) continue;
        if (y >= 138 && y <= 145 && ((x <= -15 && x >= -21) || (x >= 14 && x <= 20)) && z >= -9 && z <= 6) continue;

        let bone = 'chest';
        if (y < 93) {
          bone = 'spine';
        } else if (y < 99) {
          bone = 'spine';
        } else if (y < 116) {
          bone = 'spine';
        }

        const isBelt = y >= 99 && y <= 104;
        const isBuckle = isBelt && dz > 9 && Math.abs(dx) <= 2.6;
        const isStrap = !isSkirt && y >= 104 && y <= 142 && Math.abs((y - 123) + dx * 0.92) <= 2.1;
        const isHemTrim = y >= 143 || (isSkirt && y <= 84 - chevDrop + 1);
        const isStarLine = y === 138 && dz > 6;

        let col;
        let mat;
        if (isBuckle || isStarLine || (isStrap && dz > 9 && Math.abs(dx) <= 2.0 && Math.abs(y - 123) <= 2.2)) {
          col = blockShade(sw.brassShades, x, y, z, 2);
          mat = 'brass';
        } else if (isBelt || isStrap) {
          col = blockShade(sw.barkShades, x, y, z, 3);
          mat = 'fabric';
        } else if (isHemTrim) {
          col = blockShade(sw.sageShades, x, y, z, 2);
          mat = 'silk';
        } else {
          col = blockShade(sw.mossShades, x, y, z, 3);
          mat = 'silk';
        }
        put(x, y, z, col, mat, bone);
      }
    }
  }

  // Asymmetric left-shoulder sage leaf-pointed mantle drape fused onto chest
  for (let y = 123; y <= 146; y += 1) {
    const t = (146 - y) / 23;
    const minDx = -24 + t * 2;
    const maxDx = -2 - t * 6;
    for (let dx = Math.floor(minDx); dx <= Math.ceil(maxDx); dx += 1) {
      for (let dz = -19; dz <= 17; dz += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(-1.0 + dz);
        const el = ((dx + 12) / 14.5) ** 2 + (dz / 18.0) ** 2;
        if (el > 1.0 || el < 0.89) continue;
        if (y >= 112 && y <= 144 && px <= -15 && pz >= -10 && pz <= 7) continue;
        if (y >= 138 && y <= 146 && pz >= -10 && pz <= 10 && px >= -10 && px <= 10) continue;
        if (y < 127 && Math.abs(dz) > 10 - (127 - y) * 1.4) continue;
        const isBorder = y <= 125 || y >= 145 || el > 0.94;
        const col = isBorder
          ? blockShade(sw.brassShades, px, y, pz, 2)
          : blockShade(sw.sageShades, px, y, pz, 3);
        const mat = isBorder ? 'brass' : 'silk';
        put(px, y, pz, col, mat, 'chest');
      }
    }
  }

  // Connective shoulder arch (chest bone) and elliptical tapered archer sleeves (arm bones)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    for (let y = 145; y <= 147; y += 1) {
      const kMax = y === 145 ? 30 : 25;
      for (let z = -6; z <= 3; z += 1) {
        for (let k = 14; k <= kMax; k += 1) {
          const px = sgn < 0 ? -k : k - 1;
          const isTrim = y === 147;
          put(px, y, z, blockShade(isTrim ? sw.brassShades : sw.sageShades, px, y, z, 2), isTrim ? 'brass' : 'silk', 'chest');
        }
      }
    }
    // Elliptical sleeve tube centered on HeroBody arm slope with clearance through elbow
    for (let y = 100; y <= 144; y += 1) {
      const f = (144 - y) / 44;
      const centerX = sgn < 0 ? -22.8 - f * 6.8 : 21.8 + f * 6.8;
      const centerZ = y >= 112 ? -1.8 : -1.8 + ((112 - y) / 12) * 3.8;
      const inRx = y >= 112 ? 6.8 : 5.6 - ((112 - y) / 12) * 1.0;
      const inRz = y >= 112 ? 8.6 : 6.4 - ((112 - y) / 12) * 1.1;
      const outRx = inRx + 1.5;
      const outRz = inRz + 1.5;
      for (let dx = -10; dx <= 10; dx += 1) {
        for (let dz = -11; dz <= 11; dz += 1) {
          const qO = (dx / outRx) ** 2 + (dz / outRz) ** 2;
          const qI = (dx / inRx) ** 2 + (dz / inRz) ** 2;
          if (qO > 1.0 || qI < 1.0) continue;
          const px = Math.round(centerX + dx);
          const pz = Math.round(centerZ + dz);
          if (y >= 112 && y <= 144 && Math.abs(px) <= 22 && pz >= -10 && pz <= 7) continue;
          const bone = y >= 112 ? `upperArm.${side}` : `forearm.${side}`;
          const isCuff = y <= 104;
          const isLace = y >= 105 && y <= 113 && dz > 3 && (y % 3 === 0);
          const col = isCuff
            ? blockShade(sw.brassShades, px, y, pz, 2)
            : (isLace ? blockShade(sw.barkShades, px, y, pz, 2) : blockShade(sw.mossShades, px, y, pz, 3));
          const mat = isCuff ? 'brass' : (isLace ? 'fabric' : 'silk');
          put(px, y, pz, col, mat, bone);
        }
      }
    }
  }

  return { pal, cells };
}

function packWearable(cells) {
  const byBone = new Map();
  for (const v of cells.values()) {
    let bucket = byBone.get(v.bone);
    if (!bucket) {
      bucket = [];
      byBone.set(v.bone, bucket);
    }
    bucket.push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }
  return {
    id: RANGER_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts(wearableParts),
  };
}

function buildGridFromCells(cells, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = VOXEL_M * step;
  const matIdx = new Map(MAT_KEYS.map((k, i) => [k, i + 1]));

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of cells.values()) {
    const x = Math.floor(v.x / step);
    const y = Math.floor(v.y / step);
    const z = Math.floor(v.z / step);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const sx = maxX - minX + 3;
  const sy = maxY - minY + 3;
  const sz = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: vs, materialKeys: MAT_KEYS });
  for (const v of cells.values()) {
    const gx = Math.floor(v.x / step) - minX + 1;
    const gy = Math.floor(v.y / step) - minY + 1;
    const gz = Math.floor(v.z / step) - minZ + 1;
    grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { pal, cells } = buildRangerVoxelMap(opts);
  const wearable = packWearable(cells);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = buildGridFromCells(cells, lodLevel);
  const handle = buildCraftAssetHandle(RANGER_ID, grid, {
    lodLevel,
    id: RANGER_ID,
    entryId: RANGER_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_KEYS.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-10,76,15","-10,76,16","-10,77,15","-10,77,16","-10,78,15","-10,78,16","-10,79,15","-10,79,16","-10,80,14","-10,80,15","-10,81,14","-10,81,15","-10,82,14","-10,82,15","-10,83,14","-10,84,14","-10,86,13","-11,76,15","-11,76,16","-11,77,15","-11,77,16","-11,78,15","-11,79,14","-11,79,15","-11,80,14","-11,80,15","-11,81,14","-11,81,15","-11,82,14","-11,82,15","-11,83,14","-11,84,13","-11,84,14","-11,85,13","-11,86,13","-12,77,14","-12,77,15","-12,78,14","-12,78,15","-12,79,14","-12,79,15","-12,80,14","-12,80,15","-12,81,14","-12,82,13","-12,82,14","-12,83,13","-13,77,14","-13,77,15","-13,78,14","-13,78,15","-13,79,14","-13,79,15","-13,80,13","-13,80,14","-13,81,13","-13,81,14","-13,82,13","-13,82,14","-13,83,13","-13,85,12","-14,78,13","-14,78,14","-14,79,13","-14,79,14","-14,80,13","-14,80,14","-14,81,13","-14,81,14","-14,82,12","-14,82,13","-14,82,14","-14,83,12","-14,83,13","-14,84,12","-14,85,12","-14,87,11","-15,78,13","-15,78,14","-15,79,13","-15,79,14","-15,80,12","-15,80,13","-15,81,12","-15,81,13","-15,82,12","-15,83,12","-15,84,11","-15,85,11","-16,79,12","-16,79,13","-16,80,12","-16,81,11","-16,81,12","-16,82,11","-16,83,11","-17,79,11","-6,76,16","-6,80,15","-7,76,16","-7,76,17","-7,77,16","-7,78,16","-7,79,15","-7,80,15","-8,76,16","-8,76,17","-8,77,16","-8,78,15","-8,78,16","-8,79,15","-8,80,15","-8,83,14","-8,84,14","-9,76,15","-9,76,16","-9,77,15","-9,77,16","-9,78,15","-9,78,16","-9,79,15","-9,80,15","-9,80,16","-9,81,15","-9,82,14","-9,82,15","-9,83,14","-9,84,14","10,76,15","10,76,16","10,77,15","10,77,16","10,78,15","10,79,14","10,79,15","10,80,14","10,80,15","10,81,14","10,81,15","10,82,14","10,82,15","10,83,14","10,83,15","10,84,13","10,84,14","10,85,13","10,85,14","10,86,13","10,86,14","10,87,13","10,89,12","11,77,14","11,77,15","11,78,14","11,78,15","11,79,14","11,79,15","11,80,14","11,80,15","11,81,14","11,81,15","11,82,13","11,82,14","11,83,13","11,83,14","11,84,13","11,84,14","11,85,13","11,87,12","12,77,14","12,77,15","12,78,14","12,78,15","12,79,14","12,79,15","12,80,13","12,80,14","12,81,13","12,81,14","12,82,13","12,82,14","12,83,13","12,83,14","12,84,13","12,84,14","12,85,12","12,85,13","12,86,12","12,87,12","13,78,13","13,78,14","13,79,13","13,79,14","13,80,13","13,80,14","13,81,13","13,81,14","13,82,12","13,82,13","13,82,14","13,83,12","13,83,13","13,84,12","13,84,13","13,85,12","13,85,13","13,86,12","13,87,11","13,87,12","13,88,11","14,78,13","14,78,14","14,79,13","14,79,14","14,80,12","14,80,13","14,81,12","14,81,13","14,82,12","14,82,13","14,83,12","14,83,13","14,84,11","14,84,12","14,85,11","14,85,12","14,86,11","14,87,11","15,79,12","15,79,13","15,80,12","15,80,13","15,81,11","15,81,12","15,81,13","15,82,11","15,82,12","15,83,11","15,83,12","15,84,11","15,85,11","15,86,10","16,79,11","16,79,12","16,80,11","16,81,11","16,83,10","4,76,16","4,77,16","4,78,16","4,79,16","5,76,16","5,76,17","5,77,16","5,77,17","5,78,16","5,79,16","5,80,15","5,80,16","5,81,15","5,81,16","5,82,15","6,76,16","6,76,17","6,77,16","6,77,17","6,78,16","6,78,17","6,79,15","6,79,16","6,80,15","6,80,16","6,81,15","6,81,16","6,82,15","7,76,16","7,76,17","7,77,16","7,77,17","7,78,15","7,78,16","7,79,15","7,79,16","7,80,15","7,80,16","7,81,15","7,81,16","7,82,15","7,83,14","7,83,15","7,84,14","7,84,15","7,85,14","7,86,14","8,76,15","8,76,16","8,77,15","8,77,16","8,78,15","8,78,16","8,79,15","8,79,16","8,80,15","8,80,16","8,81,15","8,81,16","8,82,14","8,82,15","8,83,14","8,83,15","8,84,14","8,84,15","8,85,14","8,86,14","8,87,13","9,76,15","9,76,16","9,77,15","9,77,16","9,78,15","9,78,16","9,79,15","9,79,16","9,80,14","9,80,15","9,81,14","9,81,15","9,82,14","9,82,15","9,83,14","9,83,15","9,84,14","9,84,15","9,85,14","9,86,13","9,86,14","9,87,13"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
