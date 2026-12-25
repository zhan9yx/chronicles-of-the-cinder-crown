/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_apex_gear_crystalcluster_blinddrake.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L2): Crystalcluster Blinddrake Vestment.
 * Deep-indigo silk resonance coat with high flared collar, quartz lining, vertical emissive rune
 * seams, forged pewter ribs, asymmetric amethyst-quartz crystal clusters, and crystal wrist bracers.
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

const ITEM_ID = 'c7_apex_gear_crystalcluster_blinddrake';
const ITEM_LABEL = 'Crystalcluster Blinddrake Vestment';
const GRID_STEP = 0.01;
const MATS = Object.freeze(['silk', 'glass', 'emissive_rune', 'forged_metal']);
const MAT_CODE = Object.freeze({ silk: 1, glass: 2, emissive_rune: 3, forged_metal: 4 });
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

// Per-centimeter torso extents aligned to body_cage_8head_v1
const BODY_SLICES = [
  [89, -16, 15, -10, 7], [90, -16, 15, -10, 8], [91, -16, 15, -10, 8],
  [92, -17, 16, -10, 8], [93, -17, 16, -10, 8], [94, -17, 16, -10, 8],
  [95, -17, 16, -10, 8], [96, -16, 15, -10, 8], [97, -16, 15, -9, 8],
  [98, -16, 15, -9, 8], [99, -15, 14, -9, 7], [100, -15, 14, -9, 7],
  [101, -15, 14, -9, 7], [102, -14, 13, -9, 7], [103, -14, 13, -8, 7],
  [104, -14, 13, -8, 7], [105, -14, 13, -9, 7], [106, -14, 13, -9, 7],
  [107, -14, 13, -9, 7], [108, -15, 14, -9, 7], [109, -15, 14, -9, 7],
  [110, -15, 14, -9, 7], [111, -15, 14, -9, 8], [112, -15, 14, -9, 8],
  [113, -16, 15, -9, 8], [114, -16, 15, -10, 8], [115, -16, 15, -10, 8],
  [116, -16, 15, -10, 8], [117, -17, 16, -10, 8], [118, -17, 16, -10, 8],
  [119, -17, 16, -10, 9], [120, -17, 16, -10, 9], [121, -18, 17, -10, 9],
  [122, -18, 17, -10, 9], [123, -18, 17, -11, 9], [124, -18, 17, -11, 9],
  [125, -19, 18, -11, 10], [126, -19, 18, -11, 10], [127, -19, 18, -11, 10],
  [128, -19, 18, -11, 10], [129, -18, 17, -11, 10], [130, -18, 17, -11, 10],
  [131, -18, 17, -11, 10], [132, -18, 17, -11, 10], [133, -18, 17, -11, 10],
  [134, -18, 17, -11, 9], [135, -17, 16, -11, 9], [136, -17, 16, -11, 9],
  [137, -17, 16, -11, 9], [138, -17, 16, -11, 9], [139, -17, 16, -10, 9],
  [140, -17, 16, -10, 8], [141, -17, 16, -10, 8], [142, -17, 16, -10, 7],
  [143, -16, 15, -9, 7], [144, -15, 14, -9, 6], [145, -13, 12, -8, 5],
];

const SLICE_MAP = new Map(BODY_SLICES.map((row) => [row[0], row.slice(1)]));

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: ITEM_LABEL,
  labelZh: '共鸣晶法袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.018,
  clearanceM: 0.018,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'lining']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeCrystalPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x24284e);
  const amethyst = normalizeHexNumber(src.secondary, 0x894fd8);
  const quartz = normalizeHexNumber(src.accent, 0xdac6ff);
  const pewter = normalizeHexNumber(src.metal, 0x828ca0);
  return {
    dye: {
      primary: hexNumberToString(indigo),
      secondary: hexNumberToString(amethyst),
      accent: hexNumberToString(quartz),
      metal: hexNumberToString(pewter),
      lining: hexNumberToString(scaleLinearHex(amethyst, 0.55)),
    },
    c: {
      silkBase: indigo,
      silkLit: scaleLinearHex(indigo, 1.32),
      silkShade: scaleLinearHex(indigo, 0.62),
      lining: 0x453572,
      amethystBase: amethyst,
      amethystDeep: scaleLinearHex(amethyst, 0.64),
      amethystHi: scaleLinearHex(amethyst, 1.25),
      quartzGlow: quartz,
      quartzCore: 0xf0e8ff,
      pewterMain: pewter,
      pewterDark: scaleLinearHex(pewter, 0.68),
      runeBright: 0xb788ff,
    },
  };
}

function addPrismSpire(store, origin, vec, length, r0, bone, region, c) {
  const steps = Math.max(4, Math.round(length));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const rad = Math.max(0.55, r0 * (1 - t * 0.80));
    const px = origin[0] + vec[0] * i;
    const py = origin[1] + vec[1] * i;
    const pz = origin[2] + vec[2] * i;
    const lim = Math.ceil(rad + 0.5);
    for (let dx = -lim; dx <= lim; dx += 1) {
      for (let dy = -lim; dy <= lim; dy += 1) {
        for (let dz = -lim; dz <= lim; dz += 1) {
          // Octahedral/faceted metric for crisp crystal silhouettes
          const facet = Math.abs(dx) * 0.72 + Math.abs(dy) * 0.58 + Math.abs(dz) * 0.72;
          if (facet > rad * 1.15) continue;
          const isTip = t > 0.72;
          const isEdge = t > 0.42 && facet > rad * 0.72;
          const col = isTip ? c.quartzCore : (isEdge ? c.quartzGlow : (i % 2 === 0 ? c.amethystBase : c.amethystDeep));
          const mat = isTip ? 'emissive_rune' : 'glass';
          store.force(px + dx, py + dy, pz + dz, col, mat, bone, region);
        }
      }
    }
  }
}

function generateVestment(opts = {}) {
  const { dye, c } = makeCrystalPalette(opts);
  const map = new Map();
  const store = {
    put(x, y, z, color, material, bone, region) {
      const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
      if (bone.startsWith('upperArm.') && iy < 112) return;
      const k = `${ix},${iy},${iz}`;
      if (!map.has(k)) map.set(k, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
    force(x, y, z, color, material, bone, region) {
      const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
  };

  // Fitted resonance coat body (pelvis y=90..98, spine y=99..115, chest y=116..145)
  for (let y = 94; y <= 145; y += 1) {
    const bounds = SLICE_MAP.get(y);
    if (!bounds) continue;
    const [x0, x1, z0, z1] = bounds;
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const bone = y <= 115 ? 'spine' : 'chest';
    const flare = y < 100 ? (100 - y) * 0.30 : 0;
    const rx = (x1 - x0) * 0.5 + 2.4 + flare;
    const rzF = (z1 - mz) + 2.3 + flare * 0.5;
    const rzB = (mz - z0) + 2.4 + flare * 0.5;
    const thick = 1.75;

    for (let z = Math.floor(mz - rzB - 1); z <= Math.ceil(mz + rzF + 1); z += 1) {
      for (let x = Math.floor(mx - rx - 1); x <= Math.ceil(mx + rx + 1); x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        const rzUse = dz < 0 ? rzB : rzF;
        const oVal = Math.pow(Math.abs(dx) / rx, 4) + Math.pow(Math.abs(dz) / rzUse, 4);
        const iVal = Math.pow(Math.abs(dx) / Math.max(2, rx - thick), 4) + Math.pow(Math.abs(dz) / Math.max(2, rzUse - thick), 4);
        if (oVal > 1.0 || iVal < 1.0) continue;

        // Open front V-lapel collar on chest
        if (y >= 134 && dz > 1 && Math.abs(dx) < 1.5 + (y - 134) * 0.85) continue;
        // Front split coat-tail chevron on pelvis
        if (y <= 97 && dz > 3 && Math.abs(dx) < (98 - y) * 0.72) continue;
        // Side and front leg clearance slot on lower pelvis
        if (y <= 92 && Math.abs(dx) > 13 && dz > -7 && dz < 6) continue;
        if (y <= 90 && dz > 8 && Math.abs(dx) > 5) continue;
        // Generous armhole openings for clean shoulder/arm separation
        if (y >= 123 && y <= 143 && Math.abs(dx) > (x1 - mx) - 2.0 && dz > -9 && dz < 5) continue;

        const isBack = dz < -2;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');

        const isSpineRune = isBack && Math.abs(dx) <= 0.9 && y >= 104 && y <= 142;
        const isFrontRune = !isBack && dz > 4 && Math.abs(dx) <= 0.9 && y >= 106 && y <= 133;
        const isWaistBelt = y >= 102 && y <= 105;
        const isRib = y >= 116 && y <= 136 && (y % 5 === 0) && Math.abs(dx) < 12;
        const isLapel = y >= 133 && dz > 1 && Math.abs(Math.abs(dx) - (1.8 + (y - 133) * 0.85)) <= 1.4;
        const isHemTrim = y <= 91 || (y <= 98 && dz > 3 && Math.abs(Math.abs(dx) - (98 - y) * 0.72) <= 1.4);

        let col = isBack ? c.silkShade : c.silkBase;
        let mat = 'silk';
        if (isSpineRune || isFrontRune) {
          col = y % 3 === 0 ? c.quartzCore : c.runeBright;
          mat = 'emissive_rune';
        } else if (isLapel) {
          col = y % 2 === 0 ? c.lining : c.quartzGlow;
          mat = 'silk';
        } else if (isWaistBelt) {
          const isGem = dz > 5 && Math.abs(dx) <= 2.2;
          col = isGem ? c.amethystHi : (y === 103 ? c.pewterMain : c.pewterDark);
          mat = isGem ? 'glass' : 'forged_metal';
        } else if (isRib) {
          col = c.pewterMain;
          mat = 'forged_metal';
        } else if (isHemTrim) {
          col = c.amethystBase;
          mat = 'glass';
        } else if ((Math.abs(Math.round(dx)) + y) % 7 === 0) {
          col = c.silkLit;
        }
        store.put(x, y, z, col, mat, bone, region);
      }
    }
  }

  // High flared dorsal collar behind neck (y=144..153, strictly behind z=-9)
  for (let y = 144; y <= 153; y += 1) {
    const f = (y - 144) / 9;
    const rx = 12.0 + f * 3.0;
    const rz = 9.0 + f * 2.5;
    for (let z = -15; z <= -9; z += 1) {
      for (let x = -15; x <= 15; x += 1) {
        const oVal = (x / rx) ** 2 + ((z + 4) / rz) ** 2;
        const iVal = (x / (rx - 1.8)) ** 2 + ((z + 4) / (rz - 1.8)) ** 2;
        if (oVal > 1.0 || iVal < 1.0) continue;
        const rim = y === 153 || z === -9;
        store.put(x, y, z, rim ? c.quartzGlow : c.lining, rim ? 'glass' : 'silk', 'chest', 'BACK');
      }
    }
  }

  // Dorsal spine crystal ridge erupting from upper back (chest / BACK) strictly behind z=-13
  addPrismSpire(store, [-0.5, 136, -15], [0, 0.45, -0.88], 10, 2.0, 'chest', 'BACK', c);
  addPrismSpire(store, [-4.5, 130, -15], [-0.25, 0.35, -0.90], 7, 1.6, 'chest', 'BACK', c);
  addPrismSpire(store, [3.5, 131, -15], [0.25, 0.35, -0.90], 8, 1.7, 'chest', 'BACK', c);

  // Asymmetric sloped shoulder caps & crystal clusters smoothly bridging chest yoke down into upperArm sleeves
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    // Curved shoulder saddle tapering outward and downward from y=146 (inner) to y=137 (outer sleeve cap)
    for (let k = 0; k <= 14; k += 1) {
      const t = k / 14;
      const x = sgn < 0 ? -(13 + k) : (12 + k);
      const yTop = Math.round(146 - t * t * 9);
      const yBot = Math.max(136, yTop - 2);
      const zSpan = t < 0.7 ? 5 : 4;
      for (let y = yBot; y <= yTop; y += 1) {
        for (let dz = -zSpan - 2; dz <= zSpan - 2; dz += 1) {
          const isEdge = k === 14 || dz === -zSpan - 2 || dz === zSpan - 2;
          const col = isEdge ? c.pewterMain : (y === yTop ? c.silkLit : c.silkBase);
          const mat = isEdge ? 'forged_metal' : 'silk';
          store.put(x, y, dz, col, mat, k <= 3 ? 'chest' : bone, k <= 3 ? 'BACK' : region);
        }
      }
    }
    // Bridge shoulder saddle rear edge into dorsal collar & upper torso
    for (let bx = 11; bx <= 17; bx += 1) {
      const x = sgn < 0 ? -bx : bx - 1;
      for (let dz = -11; dz <= -4; dz += 1) {
        for (let y = 143; y <= 146; y += 1) {
          store.put(x, y, dz, y === 146 ? c.silkLit : c.silkBase, 'silk', 'chest', 'BACK');
        }
      }
    }
    // Outer deltoid gusset connecting shoulder cap smoothly down onto upperArm sleeve (y=134..139)
    for (let y = 134; y <= 139; y += 1) {
      const x = sgn < 0 ? -26 : 25;
      for (let dz = -6; dz <= 2; dz += 1) {
        store.put(x, y, dz, y === 139 ? c.pewterMain : c.silkBase, y === 139 ? 'forged_metal' : 'silk', bone, region);
        store.put(x + sgn, y, dz, c.silkShade, 'silk', bone, region);
      }
    }
    if (sgn < 0) {
      addPrismSpire(store, [-20, 146, -2], [-0.55, 0.85, -0.15], 11, 2.0, bone, region, c);
      addPrismSpire(store, [-19, 146, 1], [-0.45, 0.72, 0.32], 8, 1.6, bone, region, c);
    } else {
      addPrismSpire(store, [19, 146, -1], [0.58, 0.80, -0.18], 10, 1.9, bone, region, c);
      addPrismSpire(store, [18, 146, -4], [0.32, 0.78, -0.45], 7, 1.5, bone, region, c);
    }
  }

  // Long fitted upperArm sleeves (upperArm.L / upperArm.R) connected down to elbow y=112
  const upperArmMap = {
    112: [-31, -23, -6, 2], 113: [-31, -23, -6, 2], 114: [-30, -23, -6, 2],
    115: [-30, -23, -7, 2], 116: [-30, -22, -7, 2], 117: [-30, -22, -7, 2],
    118: [-30, -22, -7, 2], 119: [-30, -22, -7, 2], 120: [-29, -21, -7, 2],
    121: [-29, -21, -7, 2], 122: [-29, -21, -7, 2], 123: [-29, -21, -7, 3],
    124: [-29, -20, -7, 3], 125: [-29, -20, -7, 3], 126: [-29, -20, -7, 3],
    127: [-28, -19, -7, 3], 128: [-28, -19, -7, 4], 129: [-28, -19, -7, 4],
    130: [-28, -18, -7, 4], 131: [-28, -18, -7, 4], 132: [-27, -18, -7, 4],
    133: [-27, -18, -8, 4], 134: [-27, -18, -8, 4], 135: [-27, -18, -8, 4],
    136: [-27, -18, -8, 4], 137: [-26, -18, -7, 4], 138: [-26, -18, -7, 4],
  };
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 112; y <= 138; y += 1) {
      const ref = upperArmMap[y];
      if (!ref) continue;
      const x0 = sgn < 0 ? ref[0] : -ref[1] - 1;
      const x1 = sgn < 0 ? ref[1] : -ref[0] - 1;
      const cx = (x0 + x1) * 0.5;
      const cz = (ref[2] + ref[3]) * 0.5;
      const rx = (x1 - x0) * 0.5 + 2.7;
      const rz = (ref[3] - ref[2]) * 0.5 + 2.7;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          // Omit inner armpit wall that would intersect chest ribcage
          if (y >= 116 && sgn < 0 && x > -21) continue;
          if (y >= 116 && sgn > 0 && x < 20) continue;
          const qo = Math.pow(Math.abs(x - cx) / rx, 3.6) + Math.pow(Math.abs(z - cz) / rz, 3.6);
          const qi = Math.pow(Math.abs(x - cx) / Math.max(1.2, rx - 1.3), 3.6) + Math.pow(Math.abs(z - cz) / Math.max(1.2, rz - 1.3), 3.6);
          if (qo > 1.0 || qi < 1.0) continue;
          const isStripe = Math.abs(z - cz) < 0.8 && ((sgn < 0 && x < cx) || (sgn > 0 && x > cx));
          const col = isStripe ? c.pewterMain : (y === 112 ? c.quartzGlow : c.silkBase);
          const mat = isStripe ? 'forged_metal' : (y === 112 ? 'glass' : 'silk');
          store.put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // Faceted amethyst-quartz wrist bracers (forearm.L / forearm.R) connected to elbow y=111
  const forearmMap = {
    95: [-33, -28, 0, 5], 96: [-33, -28, 0, 5], 97: [-33, -28, 0, 5],
    98: [-33, -28, -1, 5], 99: [-32, -27, -1, 5], 100: [-32, -27, -1, 5],
    101: [-32, -27, -2, 4], 102: [-32, -27, -2, 4], 103: [-32, -26, -3, 4],
    104: [-32, -26, -3, 4], 105: [-32, -26, -3, 4], 106: [-32, -25, -4, 4],
    107: [-32, -25, -4, 4], 108: [-32, -24, -5, 4], 109: [-31, -24, -5, 3],
    110: [-31, -24, -6, 3], 111: [-31, -24, -6, 2],
  };
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const region = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 95; y <= 111; y += 1) {
      const ref = forearmMap[y];
      if (!ref) continue;
      const x0 = sgn < 0 ? ref[0] : -ref[1] - 1;
      const x1 = sgn < 0 ? ref[1] : -ref[0] - 1;
      const cx = (x0 + x1) * 0.5;
      const cz = (ref[2] + ref[3]) * 0.5;
      const rx = (x1 - x0) * 0.5 + 2.7;
      const rz = (ref[3] - ref[2]) * 0.5 + 2.7;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const qo = Math.pow(Math.abs(x - cx) / rx, 3.6) + Math.pow(Math.abs(z - cz) / rz, 3.6);
          const qi = Math.pow(Math.abs(x - cx) / Math.max(1.1, rx - 1.3), 3.6) + Math.pow(Math.abs(z - cz) / Math.max(1.1, rz - 1.3), 3.6);
          if (qo > 1.0 || qi < 1.0) continue;
          const isRim = y === 95 || y === 107 || y === 111;
          const isBracer = y <= 107;
          const isGem = y >= 99 && y <= 102 && Math.abs(z - cz) < 1.4 && ((sgn < 0 && x < cx) || (sgn > 0 && x > cx));
          const col = isGem ? c.quartzCore : (isRim ? c.pewterMain : (isBracer ? c.amethystBase : c.silkBase));
          const mat = isGem ? 'emissive_rune' : (isRim ? 'forged_metal' : (isBracer ? 'glass' : 'silk'));
          store.put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of map.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = ['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']
    .filter((b) => byBone.has(b))
    .map((b) => ({ bone: b, voxels: byBone.get(b) }));

  return {
    dye,
    wearable: {
      id: ITEM_ID,
      name: ITEM_LABEL,
      voxelSizeMeters: GRID_STEP,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function packToGrid(wearable, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity; let loY = Infinity; let loZ = Infinity;
  let hiX = -Infinity; let hiY = -Infinity; let hiZ = -Infinity;
  const all = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      all.push(v);
      loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
      loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
      loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(8, Math.ceil((hiX - loX + 5) / step)),
    Math.max(8, Math.ceil((hiY - loY + 5) / step)),
    Math.max(8, Math.ceil((hiZ - loZ + 5) / step)),
    { voxelSizeMeters: GRID_STEP * step, materialKeys: MATS }
  );
  for (const v of all) {
    const gx = Math.floor((v.x - loX + 2) / step);
    const gy = Math.floor((v.y - loY + 2) / step);
    const gz = Math.floor((v.z - loZ + 2) / step);
    if (grid.inBounds(gx, gy, gz)) {
      grid.set(gx, gy, gz, v.color, MAT_CODE[v.material] || 1);
    }
  }
  grid.pruneFloatingVoxels();
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = generateVestment(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packToGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.018,
    clearanceM: 0.018,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
