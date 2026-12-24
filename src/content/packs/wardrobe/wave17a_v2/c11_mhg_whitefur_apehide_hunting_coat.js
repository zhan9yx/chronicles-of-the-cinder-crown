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
    for (let y = 86; y <= 144; y += 1) {
      const [xMin, xMax, zMin, zMax] = TORSO_RINGS[y];
      const bone = y <= 115 ? 'spine' : 'chest';
      const isBelt = y >= 97 && y <= 102;
      const isHem = y <= 89;

      // Perimeter ring around each y slice with >= 1cm shell outside body envelope
      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          const onOuter = x === xMin || x === xMax || z === zMin || z === zMax;
          if (!onOuter) continue;

          // Keep open armholes on chest sides so upperArm.L/R & shoulder.L/R articulate with 0 clipping
          if (y >= 122 && y <= 144 && (x <= xMin + 2 || x >= xMax - 2) && z >= -10 && z <= 6) continue;
          // Open V-collar front at top of chest (visible crimson lining on rim)
          const collarGap = y >= 136 ? Math.round((y - 135) * 0.85) : 0;
          if (z === zMax && y >= 136 && Math.abs(x) <= collarGap) continue;
          // Split climbing coat front-open tails on pelvis so thighs swing freely in step pose
          if (y <= 92 && z >= 4) continue;
          if (y <= 94 && Math.abs(z) <= 2 && (x === xMin || x === xMax)) continue;
          // Keep top front collar strictly outside chest upper taper
          if (y >= 143 && z >= -8 && z <= 5 && x >= -16 && x <= 15) continue;

          const region = bone === 'chest' ? (z < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
          const n = noise(x, y, z);

          // Crossed crimson harness straps over chest
          const onStrap = y >= 116 && y <= 138 && z === zMax && (Math.abs((y - 127) - x * 0.72) <= 1.2 || Math.abs((y - 127) + x * 0.72) <= 1.2);
          const onCollarRim = z === zMax && y >= 136 && Math.abs(x) === collarGap + 1;
          const onBeltBuckle = isBelt && z === zMax && Math.abs(x) <= 2 && y >= 98 && y <= 101;
          const onBand = !isBelt && !isHem && y % 9 === 0 && z < zMax - 1;

          let mat = 'fur';
          let col = n > 0.58 ? bank.furHi : n > 0.25 ? bank.furMid : bank.furLo;
          if (onBeltBuckle) {
            mat = 'brass';
            col = n > 0.5 ? bank.brassHi : bank.brassLo;
          } else if (isBelt || onStrap || onCollarRim) {
            mat = 'fabric';
            col = n > 0.6 ? bank.crimHi : n > 0.25 ? bank.crimMid : bank.crimLo;
          } else if (isHem) {
            mat = 'fur';
            col = n > 0.5 ? bank.slateHi : bank.slateLo;
          } else if (onBand) {
            mat = 'fur';
            col = n > 0.5 ? bank.slateHi : bank.slateLo;
          }
          addVox(x, y, z, bone, region, mat, col);
        }
      }
    }

    // Standing fur-lined open collar arching behind neck (y=145..148, open at front, 0 chest clipping)
    for (let y = 145; y <= 148; y += 1) {
      const rX = 11;
      const rZ = 8;
      for (let a = -70; a <= 70; a += 7) {
        const rad = (a * Math.PI) / 180;
        const px = Math.round(Math.sin(rad) * rX);
        const pz = Math.round(-2 - Math.cos(rad) * rZ);
        if (pz > -9) continue;
        const n = noise(px, y, pz);
        addVox(px, y, pz, 'chest', 'BACK', y === 148 ? 'fabric' : 'fur', y === 148 ? bank.crimMid : (n > 0.5 ? bank.furHi : bank.furMid));
      }
    }
    // Bridge collar base down to back chest shell at y=144 z=-10..-11
    for (let x = -8; x <= 7; x += 1) {
      addVox(x, 144, -10, 'chest', 'BACK', 'fur', bank.furMid);
      addVox(x, 145, -10, 'chest', 'BACK', 'fur', bank.furHi);
    }
  }

  function buildShoulderCaps() {
    // Pale ivory glaze ape-bone shoulder caps perched atop shoulder crest (clear of body envelope)
    for (const side of [-1, 1]) {
      const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
      const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
      const xCenter = side < 0 ? -19 : 18;
      for (let y = 144; y <= 147; y += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          for (let dz = -5; dz <= 2; dz += 1) {
            const px = xCenter + dx;
            const pz = -3 + dz;
            if (y <= 144 && Math.abs(px) <= 20 && pz >= -8 && pz <= 4) continue;
            if (y <= 144 && Math.abs(px) <= 16 && pz >= -9 && pz <= 6) continue;
            if (px === -21 && y === 144 && pz === -2) continue;
            const dist = (dx / 3.4) ** 2 + ((y - 145) / 2.6) ** 2 + ((pz + 3) / 4.8) ** 2;
            if (dist > 1.0) continue;
            const n = noise(px, y, pz);
            const isRim = y === 144 || Math.abs(dx) === 3;
            addVox(px, y, pz, bone, region, isRim ? 'brass' : 'glaze', isRim ? bank.brassLo : (n > 0.5 ? bank.ivoryHi : bank.ivoryLo));
          }
        }
      }
      // Clean rear strap bridge from shoulder cap back down to chest upper back
      const xBridge = side < 0 ? -17 : 16;
      for (let z = -10; z <= -7; z += 1) {
        addVox(xBridge, 144, z, 'chest', 'BACK', 'fur', bank.furLo);
      }
      for (let x = side < 0 ? -17 : 12; x <= (side < 0 ? -13 : 16); x += 1) {
        addVox(x, 144, -10, 'chest', 'BACK', 'fur', bank.furLo);
      }
    }
  }

  function buildArmSleeve(side) {
    const isLeft = side < 0;
    const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const uaReg = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = isLeft ? 'forearm.L' : 'forearm.R';
    const faReg = isLeft ? 'FOREARM_L' : 'FOREARM_R';

    // Continuous 1cm upper arm sleeve cuff shell (y=114..139, extra outer clearance for raise pose)
    for (let y = 114; y <= 139; y += 1) {
      const f = (y - 114) / 25;
      const lx0 = Math.round(-33 + f * 4);
      const lx1 = Math.round(-21 + f * 3);
      const z0 = -9;
      const z1 = Math.round(4 + f * 2);
      const x0 = isLeft ? lx0 : -lx1 - 1;
      const x1 = isLeft ? lx1 : -lx0 - 1;
      for (let x = x0; x <= x1; x += 1) {
        for (let z = z0; z <= z1; z += 1) {
          const onShell = x === x0 || x === x1 || z === z0 || z === z1;
          if (!onShell) continue;
          // Open inner armpit face so arm clears chest in neutral and raise poses
          if (isLeft ? x >= -22 : x <= 21) continue;
          // Extra clearance from upperArm outer swell
          if (isLeft && x > -27 && y >= 133 && y <= 139 && z >= -8 && z <= 4) continue;
          if (!isLeft && x < 26 && y >= 133 && y <= 139 && z >= -8 && z <= 4) continue;
          const n = noise(x, y, z);
          const isTrim = y <= 116 || y >= 137;
          addVox(x, y, z, uaBone, uaReg, isTrim ? 'fabric' : 'fur', isTrim ? bank.crimMid : (n > 0.5 ? bank.furHi : bank.furMid));
        }
      }
    }

    // Continuous 1cm forearm crimson bracer cuff shell (y=96..109)
    for (let y = 96; y <= 109; y += 1) {
      const f = (y - 96) / 13;
      const lx0 = -35;
      const lx1 = Math.round(-25 + f * 3);
      const z0 = Math.round(-2 - f * 5);
      const z1 = 7;
      const x0 = isLeft ? lx0 : -lx1 - 1;
      const x1 = isLeft ? lx1 : -lx0 - 1;
      for (let x = x0; x <= x1; x += 1) {
        for (let z = z0; z <= z1; z += 1) {
          const onShell = x === x0 || x === x1 || z === z0 || z === z1;
          if (!onShell) continue;
          if (y === 109 && (x === x0 || x === x1)) {
            addVox(x, y, z, faBone, faReg, 'brass', bank.brassHi);
          } else {
            const n = noise(x, y, z);
            const isFurEdge = y >= 107;
            addVox(x, y, z, faBone, faReg, isFurEdge ? 'fur' : 'fabric', isFurEdge ? bank.furLo : (n > 0.5 ? bank.crimHi : bank.crimMid));
          }
        }
      }
    }

    // Outer-arm bridge seam between upperArm bottom and forearm top
    const outerX = isLeft ? -34 : 33;
    for (let y = 109; y <= 114; y += 1) {
      addVox(outerX, y, -1, y >= 112 ? uaBone : faBone, y >= 112 ? uaReg : faReg, 'fabric', bank.crimLo);
    }
    // Rear shoulder ridge bridge connecting upperArm sleeve up to shoulder cap (stays at z=-8 clear of arm)
    const ridgeX = isLeft ? -22 : 21;
    for (let y = 139; y <= 144; y += 1) {
      addVox(ridgeX, y, -8, y >= 143 ? (isLeft ? 'shoulder.L' : 'shoulder.R') : uaBone, uaReg, 'fur', bank.slateHi);
    }
    // Rear shoulder bridge connecting upperArm back shell to chest back edge (clear of upperArm.R step swing)
    for (let x = isLeft ? -22 : 19; x <= (isLeft ? -20 : 21); x += 1) {
      addVox(x, 128, -10, uaBone, uaReg, 'fur', bank.furLo);
    }
    addVox(isLeft ? -22 : 21, 128, -9, uaBone, uaReg, 'fur', bank.furLo);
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
