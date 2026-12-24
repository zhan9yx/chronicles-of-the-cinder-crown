/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_whitefur_apehide_hunting_coat.js
 * Wave-27A V3 Hero Garment: Frostcrest Apehide Hunter Coat (upper_outfit / outer_top / L2).
 * Broad-shouldered frost-grey apehide hunting coat bound by crimson harness straps,
 * pale glaze shoulder caps, open fur-lined collar, and segmented arm sleeves.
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

const COAT_ID = 'c11_mhg_whitefur_apehide_hunting_coat';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['fur', 'fabric', 'glaze', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Frostcrest Apehide Hunter Coat',
  labelZh: '白毛猿皮猎衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickCoatColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const fur = normalizeHexNumber(dp.primary, 0xcfd6de);
  const slate = normalizeHexNumber(dp.secondary, 0x768394);
  const crimson = normalizeHexNumber(dp.trim, 0x7a2626);
  const ivory = normalizeHexNumber(dp.accent, 0xe8e2d2);
  const brass = normalizeHexNumber(dp.metal, 0xb89448);
  return {
    primary: hexNumberToString(fur),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(brass),
    bank: {
      furHi: scaleLinearHex(fur, 1.07),
      furMid: fur,
      furLo: scaleLinearHex(fur, 0.80),
      slateHi: scaleLinearHex(slate, 1.08),
      slateLo: scaleLinearHex(slate, 0.78),
      crimHi: scaleLinearHex(crimson, 1.15),
      crimMid: crimson,
      crimLo: scaleLinearHex(crimson, 0.70),
      ivoryHi: scaleLinearHex(ivory, 1.04),
      ivoryLo: scaleLinearHex(ivory, 0.84),
      brassHi: scaleLinearHex(brass, 1.14),
      brassLo: scaleLinearHex(brass, 0.74),
    },
  };
}

// Per-slice clearance radii derived from HeroBody 1cm envelope (x0, x1, z0, z1) with >= 1cm outward shell
const TORSO_RINGS = {
  // pelvis y[86,98] -> outer shell slightly beyond max body extents
  86: [-19, 18, -12, 10], 87: [-19, 18, -12, 10], 88: [-19, 18, -12, 10],
  89: [-19, 18, -12, 10], 90: [-19, 18, -12, 10], 91: [-19, 18, -12, 10],
  92: [-19, 18, -12, 10], 93: [-19, 18, -12, 10], 94: [-19, 18, -12, 10],
  95: [-19, 18, -12, 10], 96: [-18, 17, -12, 10], 97: [-18, 17, -11, 10],
  98: [-18, 17, -11, 10],
  // spine y[99,115]
  99: [-17, 16, -11, 9], 100: [-17, 16, -11, 9], 101: [-17, 16, -11, 9],
  102: [-16, 15, -11, 9], 103: [-16, 15, -10, 9], 104: [-16, 15, -10, 9],
  105: [-16, 15, -11, 9], 106: [-16, 15, -11, 9], 107: [-16, 15, -11, 9],
  108: [-17, 16, -11, 9], 109: [-17, 16, -11, 9], 110: [-17, 16, -11, 9],
  111: [-17, 16, -11, 10], 112: [-17, 16, -11, 10], 113: [-18, 17, -11, 10],
  114: [-18, 17, -12, 10], 115: [-18, 17, -12, 10],
  // chest y[116,144]
  116: [-18, 17, -12, 10], 117: [-19, 18, -12, 10], 118: [-19, 18, -12, 10],
  119: [-19, 18, -12, 11], 120: [-19, 18, -12, 11], 121: [-20, 19, -12, 11],
  122: [-20, 19, -12, 11], 123: [-20, 19, -13, 11], 124: [-20, 19, -13, 11],
  125: [-21, 20, -13, 12], 126: [-21, 20, -13, 12], 127: [-21, 20, -13, 12],
  128: [-21, 20, -13, 12], 129: [-20, 19, -13, 12], 130: [-20, 19, -13, 12],
  131: [-20, 19, -13, 12], 132: [-20, 19, -13, 12], 133: [-20, 19, -13, 12],
  134: [-20, 19, -13, 11], 135: [-19, 18, -13, 11], 136: [-19, 18, -13, 11],
  137: [-19, 18, -13, 11], 138: [-19, 18, -13, 11], 139: [-19, 18, -12, 11],
  140: [-19, 18, -12, 10], 141: [-19, 18, -12, 10], 142: [-19, 18, -12, 9],
  143: [-18, 17, -11, 9], 144: [-17, 16, -11, 8],
};

function createCoatSectionBuilder(bank) {
  const occupied = new Set();
  const buckets = new Map();

  function addVox(x, y, z, bone, region, material, color) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (occupied.has(key)) return;
    occupied.add(key);
    if (!buckets.has(bone)) buckets.set(bone, []);
    buckets.get(bone).push({ x: ix, y: iy, z: iz, color, material, bone, region });
  }

  const noise = (x, y, z) => (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 100 / 100;

  function buildTorsoShell() {
    for (let y = 93; y <= 144; y += 1) {
      const [xMin, xMax, zMin, zMax] = TORSO_RINGS[y];
      const cx = (xMin + xMax) * 0.5;
      const cz = (zMin + zMax) * 0.5;
      const rxBase = (xMax - xMin) * 0.5;
      const rzBase = (zMax - zMin) * 0.5;
      const flare = y < 96 ? (96 - y) * 0.16 : 0;
      const chestSwell = (y >= 116 && y <= 140) ? Math.sin(((y - 116) / 24) * Math.PI) * 0.9 : 0;
      const rxOut = rxBase + 0.6 + flare + chestSwell * 0.5;
      const rzOut = rzBase + 0.6 + flare * 0.5 + chestSwell * 0.7;
      const rxIn = Math.max(2, rxOut - 1.7);
      const rzIn = Math.max(2, rzOut - 1.7);

      const bone = y <= 115 ? 'spine' : 'chest';
      const isBelt = y >= 97 && y <= 102;
      const isHem = y <= 94;

      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const qO = (Math.abs(dx) / rxOut) ** 2.4 + (Math.abs(dz) / rzOut) ** 2.4;
          const qI = (Math.abs(dx) / rxIn) ** 2.4 + (Math.abs(dz) / rzIn) ** 2.4;
          if (qO > 1.0 || qI < 1.0) continue;

          // Keep open armholes on chest sides so upperArm.L/R & shoulder.L/R articulate cleanly
          if (y >= 122 && y <= 144 && Math.abs(dx) >= rxBase - 2.0 && z >= -9 && z <= 5) continue;
          // Open V-collar front at top of chest (visible crimson lining on rim)
          const collarGap = y >= 136 ? Math.round((y - 135) * 0.85) : 0;
          if (dz > 3 && y >= 136 && Math.abs(dx) <= collarGap) continue;
          // Keep top front collar strictly outside chest upper taper
          if (y >= 143 && z >= -8 && z <= 5 && Math.abs(dx) <= 15.5) continue;

          const region = bone === 'chest' ? (z < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
          const n = noise(x, y, z);

          // Crossed crimson harness straps over chest
          const isFront = dz > 3;
          const onStrap = y >= 116 && y <= 138 && isFront && (Math.abs((y - 127) - dx * 0.72) <= 1.2 || Math.abs((y - 127) + dx * 0.72) <= 1.2);
          const onCollarRim = isFront && y >= 136 && Math.abs(Math.abs(dx) - (collarGap + 1)) <= 1.1;
          const onBeltBuckle = isBelt && isFront && Math.abs(dx) <= 2.4 && y >= 98 && y <= 101;
          const onBand = !isBelt && !isHem && y % 9 === 0 && !isFront;
          const onBackSeam = dz < -3 && Math.abs(dx) <= 1.1 && y >= 103 && y <= 142;

          let mat = 'fur';
          let col = n > 0.58 ? bank.furHi : n > 0.25 ? bank.furMid : bank.furLo;
          if (onBeltBuckle) {
            mat = 'brass';
            col = n > 0.5 ? bank.brassHi : bank.brassLo;
          } else if (isBelt || onStrap || onCollarRim) {
            mat = 'fabric';
            col = n > 0.6 ? bank.crimHi : n > 0.25 ? bank.crimMid : bank.crimLo;
          } else if (isHem || onBand || onBackSeam) {
            mat = 'fur';
            col = n > 0.5 ? bank.slateHi : bank.slateLo;
          }
          addVox(x, y, z, bone, region, mat, col);
        }
      }
    }

    // Standing fur-lined open collar arching smoothly behind neck (y=144..148)
    for (let y = 144; y <= 148; y += 1) {
      const rX = 11.5;
      const rZ = 8.8;
      for (let a = -78; a <= 78; a += 5) {
        const rad = (a * Math.PI) / 180;
        const px = Math.round(Math.sin(rad) * rX);
        const pz = Math.round(-2 - Math.cos(rad) * rZ);
        if (pz > -8) continue;
        const n = noise(px, y, pz);
        addVox(px, y, pz, 'chest', 'BACK', y === 148 ? 'fabric' : 'fur', y === 148 ? bank.crimMid : (n > 0.5 ? bank.furHi : bank.furMid));
        addVox(px, y, pz - 1, 'chest', 'BACK', 'fur', n > 0.5 ? bank.furMid : bank.furLo);
      }
    }
  }

  function buildShoulderCaps() {
    // Pale ivory glaze ape-bone shoulder caps anchored flush onto rounded shoulder crests
    for (const side of [-1, 1]) {
      const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
      const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
      const xCenter = side < 0 ? -19.5 : 18.5;
      for (let y = 139; y <= 146; y += 1) {
        const f = (y - 139) / 7;
        for (let dx = -5; dx <= 5; dx += 1) {
          for (let dz = -7; dz <= 4; dz += 1) {
            const px = Math.round(xCenter + dx);
            const pz = Math.round(-2 + dz);
            const dist = (dx / (5.6 - f * 1.4)) ** 2 + ((y - 142) / 4.4) ** 2 + ((dz + 0.5) / (6.8 - f * 1.2)) ** 2;
            if (dist > 1.0 || dist < 0.52) continue;
            if (y < 143 && side < 0 && px > -17) continue;
            if (y < 143 && side > 0 && px < 16) continue;
            const n = noise(px, y, pz);
            const isRim = y === 139 || y === 146 || dist >= 0.88;
            addVox(px, y, pz, bone, region, isRim ? 'brass' : 'glaze', isRim ? bank.brassLo : (n > 0.5 ? bank.ivoryHi : bank.ivoryLo));
          }
        }
      }
      // Solid shoulder yoke bridge anchoring cap into chest collar/back
      for (let x = 12; x <= 20; x += 1) {
        const px = side < 0 ? -x - 1 : x;
        for (let z = -9; z <= 2; z += 1) {
          if (Math.abs(z + 3.5) > 5.2) continue;
          addVox(px, 144, z, 'chest', z < -1 ? 'BACK' : 'CHEST', 'fur', bank.furLo);
          addVox(px, 143, z, 'chest', z < -1 ? 'BACK' : 'CHEST', 'fur', bank.slateLo);
        }
      }
    }
  }

  function buildArmSleeve(side) {
    const isLeft = side < 0;
    const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const uaReg = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = isLeft ? 'forearm.L' : 'forearm.R';
    const faReg = isLeft ? 'FOREARM_L' : 'FOREARM_R';

    // Continuous rounded anatomical sleeve from shoulder (y=141) smoothly through elbow (y=110..115) to wrist cuff (y=96)
    for (let y = 96; y <= 141; y += 1) {
      const total = (141 - y) / 45;
      const sx = isLeft ? (-24.5 - total * 5.2) : (23.5 + total * 5.2);
      const sz = y >= 115 ? -2.0 : (-2.0 + ((115 - y) / 19) * 3.8);
      const rxO = 8.4 - total * 1.4;
      const rzO = 8.6 - total * 1.3;
      const rxI = Math.max(2.0, rxO - 1.7);
      const rzI = Math.max(2.0, rzO - 1.7);
      const isForearm = y <= 112;
      const isCuff = y <= 109;
      const isBrassBand = y === 109 || y === 138;
      const isFurEdge = y === 107 || y === 108 || y === 110 || y === 111;
      const bone = isForearm ? faBone : uaBone;
      const reg = isForearm ? faReg : uaReg;

      for (let x = Math.floor(sx - rxO - 1); x <= Math.ceil(sx + rxO + 1); x += 1) {
        if (y >= 122 && isLeft && x > -21) continue;
        if (y >= 122 && !isLeft && x < 20) continue;
        for (let z = Math.floor(sz - rzO - 1); z <= Math.ceil(sz + rzO + 1); z += 1) {
          const dx = x - sx;
          const dz = z - sz;
          const dO = (Math.abs(dx) / rxO) ** 2.3 + (Math.abs(dz) / rzO) ** 2.3;
          const dI = (Math.abs(dx) / rxI) ** 2.3 + (Math.abs(dz) / rzI) ** 2.3;
          if (dO > 1.0 || dI < 1.0) continue;
          const n = noise(x, y, z);
          if (isBrassBand) {
            addVox(x, y, z, bone, reg, 'brass', bank.brassHi);
          } else if (isCuff && !isFurEdge) {
            addVox(x, y, z, bone, reg, 'fabric', n > 0.5 ? bank.crimHi : bank.crimMid);
          } else if (isFurEdge || y >= 136 || y <= 116 && y >= 113) {
            addVox(x, y, z, bone, reg, 'fur', n > 0.5 ? bank.slateHi : bank.furLo);
          } else {
            addVox(x, y, z, bone, reg, 'fur', n > 0.5 ? bank.furHi : bank.furMid);
          }
        }
      }
    }
    // Front/back armhole gusset closing sleeve into torso chest wall
    for (let y = 132; y <= 141; y += 1) {
      for (let x = 16; x <= 21; x += 1) {
        const px = isLeft ? -x - 1 : x;
        for (const z of [-9, -8, 4, 5]) {
          addVox(px, y, z, uaBone, uaReg, 'fur', bank.furLo);
        }
      }
    }
  }

  return {
    compile() {
      buildTorsoShell();
      buildShoulderCaps();
      buildArmSleeve(-1);
      buildArmSleeve(1);
      const order = ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
      return order
        .filter((b) => buckets.has(b) && buckets.get(b).length > 0)
        .map((bone) => ({ bone, voxels: buckets.get(bone) }));
    },
  };
}

function constructWearable(opts) {
  const pal = pickCoatColors(opts);
  const builder = createCoatSectionBuilder(pal.bank);
  return {
    id: COAT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: builder.compile(),
  };
}

function bakeDisplayGrid(wearable, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  const all = [];
  let minX = 1e9, minY = 1e9, minZ = 1e9;
  let maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      all.push(v);
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
      if (v.z > maxZ) maxZ = v.z;
    }
  }
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / stride) + 2,
    Math.ceil((maxY - minY + 1) / stride) + 2,
    Math.ceil((maxZ - minZ + 1) / stride) + 2,
    { voxelSizeMeters: CELL_M * stride, materialKeys: MAT_PALETTE }
  );
  for (const v of all) {
    const mIdx = MAT_PALETTE.indexOf(v.material) + 1;
    grid.set(
      Math.floor((v.x - minX) / stride) + 1,
      Math.floor((v.y - minY) / stride) + 1,
      Math.floor((v.z - minZ) / stride) + 1,
      v.color,
      mIdx > 0 ? mIdx : 1
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  if (opts.mode === 'wearable') return constructWearable(opts);

  const pal = pickCoatColors(opts);
  const wearable = constructWearable(opts);
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const grid = bakeDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
