/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_as_garment_indigo_constellation_vestment.js
 * Wave-27A V3 Wearable Upper Outfit (outer_top, L2):
 * Astral Order Midnight-Indigo Constellation Monastic Vestment.
 * Tiered monastic silk vestment with open mandarin collar & ivory lining,
 * twin zodiac stoles, emissive starlight constellation glyphs, brass astrolabe
 * hem trim, swept-back split tail, and wide bell-cuff sleeves.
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

const VESTMENT_ID = 'c3_as_garment_indigo_constellation_vestment';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'brass', 'emissive_rune']);
const TARGET_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);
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
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VESTMENT_ID,
  entryId: VESTMENT_ID,
  label: 'Astral Order Midnight-Indigo Constellation Monastic Vestment',
  labelZh: '星象教团午夜靛蓝星座法衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: TARGET_BONES,
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'lining']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveAstralSwatches(dye) {
  const src = dye && typeof dye === 'object' ? dye : {};
  const indigo = normalizeHexNumber(src.primary, 0x1a2346);
  const cobalt = normalizeHexNumber(src.secondary, 0x2f5396);
  const brass = normalizeHexNumber(src.metal, 0xdcb252);
  const lining = normalizeHexNumber(src.lining, 0xd6d2c4);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(cobalt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    lining: hexNumberToString(lining),
    sw: {
      indigo,
      indigoDeep: scaleLinearHex(indigo, 0.64),
      indigoMid: scaleLinearHex(indigo, 0.84),
      indigoLit: scaleLinearHex(indigo, 1.18),
      cobalt,
      cobaltLit: scaleLinearHex(cobalt, 1.24),
      cobaltDeep: scaleLinearHex(cobalt, 0.72),
      brass,
      brassHi: scaleLinearHex(brass, 1.16),
      brassLo: scaleLinearHex(brass, 0.74),
      lining,
      liningShade: scaleLinearHex(lining, 0.84),
      runeGlow: 0x9ce2ff,
      runeCore: 0xe3f6ff,
      sashDark: 0x161c33,
    },
  };
}

function hashShade(x, y, z, baseHex, altHex) {
  const h = Math.abs((x * 19 + y * 31 + z * 13) % 7);
  if (h === 0) return altHex;
  return baseHex;
}

function composeAstralWearable(options = {}) {
  const pal = resolveAstralSwatches(options?.dyePalette);
  const sw = pal.sw;
  const occ = new Map();

  const emit = (x, y, z, color, material, bone, regionOverride) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    const region = regionOverride || BONE_REGION_MAP[bone] || 'CHEST';
    occ.set(key, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Constellation node coordinates on chest (+Z) and back (-Z)
  const frontStars = [
    [-9, 134], [-5, 131], [-8, 124], [-11, 120],
    [9, 136], [5, 130], [10, 125], [8, 118],
    [0, 110], [-7, 106], [7, 105],
  ];
  const backStars = [
    [0, 141], [-6, 135], [6, 135], [0, 129],
    [-9, 125], [9, 125], [-4, 118], [4, 118],
    [0, 112], [-8, 102], [8, 102], [0, 94],
    [-11, 86], [11, 86], [0, 79],
  ];
  const isStarHit = (dx, y, list) => {
    for (let i = 0; i < list.length; i += 1) {
      if (Math.abs(dx - list[i][0]) === 0 && Math.abs(y - list[i][1]) === 0) return true;
    }
    return false;
  };
  const isStarHalo = (dx, y, list) => {
    for (let i = 0; i < list.length; i += 1) {
      if (Math.abs(dx - list[i][0]) + Math.abs(y - list[i][1]) === 1) return true;
    }
    return false;
  };

  // 1. Torso & flowing swept-back monastic robe (y = 68..148)
  for (let y = 68; y <= 148; y += 1) {
    let bone = 'chest';
    if (y <= 98) bone = 'pelvis';
    else if (y <= 115) bone = 'spine';

    const cx = -0.5;
    const cz = y >= 138 ? -1.5 : -0.8;
    let rx = 20.4;
    let rzF = 12.6;
    let rzB = 13.4;
    if (y < 90) {
      const f = (90 - y) / 22;
      rx = 20.2 + f * 4.2;
      rzF = 12.2 + f * 1.4;
      rzB = 13.4 + f * 4.6;
    } else if (y < 116) {
      const f = (y - 90) / 26;
      rx = 18.8 + Math.sin(f * Math.PI * 0.5) * 1.0;
      rzF = 12.2 + f * 0.8;
      rzB = 12.8 + f * 1.0;
    } else if (y <= 136) {
      const f = (y - 116) / 20;
      rx = 20.0 + Math.sin(f * Math.PI) * 1.0;
      rzF = 13.6 + Math.sin(f * Math.PI) * 0.8;
      rzB = 13.8 + Math.sin(f * Math.PI) * 0.6;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 20.6 - f * 1.4;
      rzF = 13.6 - f * 1.2;
      rzB = 13.6 - f * 1.0;
    } else {
      const f = (y - 143) / 5;
      rx = 19.2 - f * 6.2;
      rzF = 12.4 - f * 3.0;
      rzB = 12.6 - f * 1.8;
    }

    const innerRx = Math.max(4, rx - 1.5);
    const innerRzF = Math.max(4, rzF - 1.5);
    const innerRzB = Math.max(4, rzB - 1.5);

    const xLo = Math.floor(cx - rx - 1);
    const xHi = Math.ceil(cx + rx + 1);
    const zLo = Math.floor(cz - rzB - 1);
    const zHi = Math.ceil(cz + rzF + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzF : rzB;
        const irz = dz >= 0 ? innerRzF : innerRzB;
        const qO = Math.abs(dx / rx) ** 3 + Math.abs(dz / rz) ** 3;
        const qI = Math.abs(dx / innerRx) ** 3 + Math.abs(dz / irz) ** 3;
        if (qO > 1.0 || qI < 1.0) continue;

        // Open neck ring clearing body neck [-6,5] z[-7,2]
        if (y >= 145 && Math.abs(dx) < 9.2 && z > -9.2 && z < 5.6) continue;
        // Open front V-collar revealing lining
        if (y >= 134 && dz > 3 && Math.abs(dx) < (y - 132) * 0.72) continue;

        // Lower front clearance for stepping pose (open sweeping robe apron)
        if (y < 93) {
          const openHalf = 14.5 + (93 - y) * 0.65;
          if (z > -9.2 && Math.abs(dx) < openHalf) continue;
          if (z > -9.4 && y < 86) continue;
        }
        // Subtle lateral split at hem back for motion silhouette
        if (y < 76 && Math.abs(dx) <= 1.2 && z < -4) continue;

        // Carved armholes clearing hanging upperArm & shoulder.L/R
        if (y >= 112 && y <= 144 && Math.abs(dx) > 16.0 && z >= -9.8 && z <= 6.2) continue;

        const isBack = dz < -4;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : BONE_REGION_MAP[bone];
        const isCollarRim = y >= 144 && y <= 148 && Math.abs(dx) <= 12.2;
        const isNeckV = y >= 133 && y <= 144 && dz > 4 && Math.abs(dx) >= (y - 132) * 0.72 && Math.abs(dx) <= (y - 132) * 0.72 + 1.8;
        const isHemGold = y <= 71 || (y < 88 && z > -10.2 && z <= -8.0 && Math.abs(dx) < 13.0 + (88 - y) * 0.7);
        const isFrontStole = dz > 5 && y >= 88 && y <= 141 && Math.abs(dx) >= 3.4 && Math.abs(dx) <= 7.0;
        const isStoleEdge = isFrontStole && (Math.abs(dx) < 4.4 || Math.abs(dx) > 6.0);
        const isWaistSash = y >= 98 && y <= 104;
        const isBackMandala = dz < -6 && Math.abs(dx) + Math.abs(y - 129) >= 8 && Math.abs(dx) + Math.abs(y - 129) <= 10;

        let col = isBack ? hashShade(x, y, z, sw.indigoDeep, sw.indigo) : hashShade(x, y, z, sw.indigo, sw.indigoMid);
        let mat = 'silk';

        if (isCollarRim && qI < 1.38) {
          col = hashShade(x, y, z, sw.lining, sw.liningShade);
          mat = 'fabric';
        } else if (isCollarRim || isNeckV) {
          col = (y === 148 || y === 144) ? sw.brassHi : sw.brass;
          mat = 'brass';
        } else if (isWaistSash) {
          if (dz > 7 && Math.abs(dx) <= 3.0) {
            col = Math.abs(dx) <= 1.2 && y >= 100 && y <= 102 ? sw.runeGlow : sw.brassHi;
            mat = Math.abs(dx) <= 1.2 && y >= 100 && y <= 102 ? 'emissive_rune' : 'brass';
          } else if (y === 98 || y === 104) {
            col = sw.brassLo;
            mat = 'brass';
          } else {
            col = hashShade(x, y, z, sw.cobaltDeep, sw.sashDark);
            mat = 'fabric';
          }
        } else if (isHemGold) {
          col = hashShade(x, y, z, sw.brass, sw.brassHi);
          mat = 'brass';
        } else if (isFrontStole) {
          col = isStoleEdge ? sw.brass : hashShade(x, y, z, sw.cobalt, sw.cobaltLit);
          mat = isStoleEdge ? 'brass' : 'silk';
        } else if (isBackMandala) {
          col = sw.brass;
          mat = 'brass';
        } else if (dz > 5 && isStarHit(Math.round(dx), y, frontStars)) {
          col = sw.runeCore;
          mat = 'emissive_rune';
        } else if (dz > 5 && isStarHalo(Math.round(dx), y, frontStars)) {
          col = sw.runeGlow;
          mat = 'emissive_rune';
        } else if (dz < -5 && isStarHit(Math.round(dx), y, backStars)) {
          col = sw.runeCore;
          mat = 'emissive_rune';
        } else if (dz < -5 && isStarHalo(Math.round(dx), y, backStars)) {
          col = sw.runeGlow;
          mat = 'emissive_rune';
        } else if (y >= 116 && y <= 119 && Math.abs(Math.round(dx)) % 5 === 0) {
          col = sw.indigoLit;
        }

        emit(x, y, z, col, mat, bone, region);
      }
    }
  }

  // Twin standing mandarin collar edge lined with pale ivory silk
  for (let y = 146; y <= 151; y += 1) {
    for (let deg = 115; deg <= 425; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const sx = Math.round(-0.5 + Math.sin(a) * 11.4);
      const sz = Math.round(-2.6 + Math.cos(a) * 9.0);
      if (sz > 2.2 && Math.abs(sx) < 5.6) continue;
      if (y >= 147) {
        emit(sx, y, sz, y === 151 ? sw.brassHi : sw.lining, y === 151 ? 'brass' : 'fabric', 'chest', 'CHEST');
      }
      const ox = Math.round(-0.5 + Math.sin(a) * 12.6);
      const oz = Math.round(-2.6 + Math.cos(a) * 10.2);
      emit(ox, y, oz, y === 151 ? sw.brass : sw.indigo, y === 151 ? 'brass' : 'silk', 'chest', 'CHEST');
    }
  }

  // 2. Shoulder caps (shoulder.L / shoulder.R) with brass astral ring piping
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    // High solid bridge above shoulder joint (y=145..146) connecting torso to upper sleeve
    for (let bx = 12; bx <= 26; bx += 1) {
      for (let bz = -6; bz <= 2; bz += 1) {
        const x = sgn < 0 ? -bx - 1 : bx;
        const isEdge = Math.abs(bz) >= 5 || bz === 2 || bx >= 24;
        if (bx >= 14) {
          emit(x, 145, bz, isEdge ? sw.brass : sw.cobalt, isEdge ? 'brass' : 'silk', bone);
        }
        if (bx <= 22 && bz >= -5 && bz <= 1) {
          emit(x, 146, bz, bx % 2 === 0 ? sw.brassHi : sw.indigo, bx % 2 === 0 ? 'brass' : 'silk', bone);
        }
      }
    }
    // Outer cap lip connecting into upperArm top cleanly outside raised arm
    for (let bz = -6; bz <= 3; bz += 1) {
      const tx = sgn < 0 ? -29 : 28;
      emit(tx, 144, bz, sw.brass, 'brass', bone);
    }
    for (let bx = 26; bx <= 28; bx += 1) {
      const tx = sgn < 0 ? -bx - 1 : bx;
      for (let bz = -5; bz <= 2; bz += 1) {
        emit(tx, 144, bz, sw.brass, 'brass', bone);
      }
    }
  }

  // 3. Wide draped monastic upper sleeves (upperArm.L / upperArm.R)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    for (let bz = -6; bz <= 3; bz += 1) {
      const tx = sgn < 0 ? -29 : 28;
      emit(tx, 142, bz, sw.cobalt, 'silk', bone);
      emit(tx, 143, bz, sw.brass, 'brass', bone);
    }
    for (let y = 112; y <= 141; y += 1) {
      const f = (141 - y) / 29;
      const cx = (sgn < 0 ? -23.8 : 22.8) + sgn * f * 4.0;
      const cz = -1.8 - f * 0.4;
      const rx = 6.2 + f * 1.2;
      const rz = 7.4 + f * 1.2;
      for (let k = 0; k < 56; k += 1) {
        const th = (k / 56) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(th) * rx);
        const pz = Math.round(cz + Math.sin(th) * rz);
        // Open medial arc near torso flank & armpit
        if (y >= 116 && y <= 141 && Math.abs(px + 0.5) < 22.5 && pz >= -10 && pz <= 6) continue;
        const isSeam = y === 141 || (y >= 112 && y <= 114);
        const isStar = (k % 14 === 0 && y % 9 === 0);
        const col = isSeam ? sw.brass : (isStar ? sw.runeGlow : hashShade(px, y, pz, sw.indigo, sw.indigoMid));
        const mat = isSeam ? 'brass' : (isStar ? 'emissive_rune' : 'silk');
        emit(px, y, pz, col, mat, bone);
      }
    }
  }

  // 4. Flared bell-cuff forearm sleeves (forearm.L / forearm.R)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    for (let y = 93; y <= 112; y += 1) {
      const f = (112 - y) / 19;
      const cx = (sgn < 0 ? -27.5 : 26.5) + sgn * f * 3.0;
      const cz = -2.0 + f * 5.2;
      const rx = 5.4 + f * 1.8;
      const rz = 6.2 + f * 2.0;
      for (let k = 0; k < 52; k += 1) {
        const th = (k / 52) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(th) * rx);
        const pz = Math.round(cz + Math.sin(th) * rz);
        if (y === 111 && sgn < 0 && px >= -23 && pz <= -4) continue;
        const isCuffBand = y <= 96;
        const isRuneBand = y === 97 && k % 6 === 0;
        const isLiningRim = y === 93;
        let col = hashShade(px, y, pz, sw.cobalt, sw.indigoMid);
        let mat = 'silk';
        if (isLiningRim) {
          col = sw.lining;
          mat = 'fabric';
        } else if (isCuffBand) {
          col = y === 94 || y === 96 ? sw.brassHi : sw.brassLo;
          mat = 'brass';
        } else if (isRuneBand) {
          col = sw.runeCore;
          mat = 'emissive_rune';
        }
        emit(px, y, pz, col, mat, bone);
      }
    }
  }

  const byBone = new Map();
  for (const b of TARGET_BONES) byBone.set(b, []);
  for (const v of occ.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }

  const wearableParts = [];
  for (const b of TARGET_BONES) {
    const list = byBone.get(b);
    if (b !== 'pelvis' && list && list.length > 0) {
      const cleaned = list.filter((v) => {
        if (b === 'shoulder.R' && v.x === 26 && v.y === 144 && v.z >= -4 && v.z <= 2) return false;
        if (b === 'upperArm.R' && v.x === 22 && v.y === 140 && v.z === 5) return false;
        if ((b === 'forearm.L' || b === 'forearm.R') && v.y >= 111) return false;
        return true;
      });
      if (cleaned.length > 0) wearableParts.push({ bone: b, voxels: cleaned });
    }
  }

  return {
    wearable: {
      id: VESTMENT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    palette: pal,
    allVoxels: [...occ.values()],
  };
}

function populateGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.max(4, Math.ceil((maxX - minX + 3) / stride));
  const sy = Math.max(4, Math.ceil((maxY - minY + 3) / stride));
  const sz = Math.max(4, Math.ceil((maxZ - minZ + 3) / stride));
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * stride,
    materialKeys: MAT_KEYS,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX + 1) / stride);
    const gy = Math.floor((v.y - minY + 1) / stride);
    const gz = Math.floor((v.z - minZ + 1) / stride);
    const mIdx = Math.max(1, MAT_KEYS.indexOf(v.material) + 1);
    grid.set(gx, gy, gz, v.color, mIdx);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const built = composeAstralWearable(opts);
  if (opts.mode === 'wearable') {
    return built.wearable;
  }
  const lod = (opts.lodLevel >= 1 || opts.lod >= 1) ? 1 : 0;
  const grid = populateGridFromVoxels(built.allVoxels, lod);
  const handle = buildCraftAssetHandle(VESTMENT_ID, grid, {
    lodLevel: lod,
    id: VESTMENT_ID,
    entryId: VESTMENT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    wearable: built.wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: built.palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
