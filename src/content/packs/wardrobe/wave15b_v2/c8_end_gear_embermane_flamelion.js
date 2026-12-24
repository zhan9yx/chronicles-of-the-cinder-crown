/**
 * @file src/content/packs/wardrobe/wave15b_v2/c8_end_gear_embermane_flamelion.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Embermane Flamelion Chestplate.
 * Volcanic obsidian forged-metal armor with brass lion-head chest relief, glowing emissive magma
 * fissures, split hip tassets, flared ember-tipped fur mane ruff, leonine pauldrons, and
 * vambrace/gauntlet arm armor.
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

const LION_ID = 'c8_end_gear_embermane_flamelion';
const LION_LABEL = 'Embermane Flamelion Chestplate';
const VOX = 0.01;
const MAT_NAMES = Object.freeze(['forged_metal', 'brass', 'fur', 'emissive_rune']);
const MAT_SLOT = Object.freeze({ forged_metal: 1, brass: 2, fur: 3, emissive_rune: 4 });

// Compact slice table keyed by Y for body_cage_8head_v1 clearance
const TORSO_PROFILE = {
  89: [-16, 15, -10, 7], 91: [-16, 15, -10, 8], 93: [-17, 16, -10, 8],
  95: [-17, 16, -10, 8], 97: [-16, 15, -9, 8], 99: [-15, 14, -9, 7],
  101: [-15, 14, -9, 7], 103: [-14, 13, -8, 7], 105: [-14, 13, -9, 7],
  107: [-14, 13, -9, 7], 109: [-15, 14, -9, 7], 111: [-15, 14, -9, 8],
  113: [-16, 15, -9, 8], 115: [-16, 15, -10, 8], 117: [-17, 16, -10, 8],
  119: [-17, 16, -10, 9], 121: [-18, 17, -10, 9], 123: [-18, 17, -11, 9],
  125: [-19, 18, -11, 10], 127: [-19, 18, -11, 10], 129: [-18, 17, -11, 10],
  131: [-18, 17, -11, 10], 133: [-18, 17, -11, 10], 135: [-17, 16, -11, 9],
  137: [-17, 16, -11, 9], 139: [-17, 16, -10, 9], 141: [-17, 16, -10, 8],
  143: [-16, 15, -9, 7], 145: [-13, 12, -8, 5],
};

function getTorsoBounds(y) {
  return TORSO_PROFILE[y] || TORSO_PROFILE[y - 1] || TORSO_PROFILE[y + 1];
}

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: LION_ID,
  entryId: LION_ID,
  label: LION_LABEL,
  labelZh: '烬鬃重胸铠',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fur']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lionPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const obsidian = normalizeHexNumber(dp.primary, 0x2a2326);
  const brass = normalizeHexNumber(dp.metal ?? dp.secondary, 0xdaa03a);
  const flame = normalizeHexNumber(dp.accent, 0xe85a1c);
  const mane = normalizeHexNumber(dp.fur ?? dp.leather, 0x912817);
  return {
    dye: {
      primary: hexNumberToString(obsidian),
      secondary: hexNumberToString(brass),
      accent: hexNumberToString(flame),
      metal: hexNumberToString(brass),
      fur: hexNumberToString(mane),
    },
    p: {
      obs: obsidian,
      obsHi: scaleLinearHex(obsidian, 1.48),
      obsDk: scaleLinearHex(obsidian, 0.65),
      brass,
      brassHi: scaleLinearHex(brass, 1.24),
      brassDk: scaleLinearHex(brass, 0.68),
      flame,
      flameHot: 0xffaa33,
      flameDeep: scaleLinearHex(flame, 0.72),
      mane,
      maneLight: scaleLinearHex(mane, 1.30),
      maneDark: scaleLinearHex(mane, 0.65),
    },
  };
}

function forgeArmor(opts = {}) {
  const { dye, p } = lionPalette(opts);
  const store = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
    if (iy < 93) return;
    if (bone.startsWith('upperArm.') && iy >= 134 && Math.abs(ix) <= 23) return;
    const outBone = bone === 'pelvis' ? 'spine' : bone;
    const outRegion = bone === 'pelvis' ? 'ABDOMEN' : region;
    const key = `${ix},${iy},${iz}`;
    if (!store.has(key)) store.set(key, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };
  const set = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
    if (iy < 93) return;
    if (bone.startsWith('upperArm.') && iy >= 134 && Math.abs(ix) <= 23) return;
    const outBone = bone === 'pelvis' ? 'spine' : bone;
    const outRegion = bone === 'pelvis' ? 'ABDOMEN' : region;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  // 1. Obsidian cuirass + brass lion-head chest relief + magma fissures + split hip tassets
  for (let y = 89; y <= 145; y += 1) {
    const b = getTorsoBounds(y);
    if (!b) continue;
    const cx = (b[0] + b[1]) * 0.5;
    const cz = (b[2] + b[3]) * 0.5;
    const isTasset = y <= 98;
    const isChest = y >= 116 && y <= 140;
    const bone = isTasset ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const flare = isTasset ? (99 - y) * 0.42 : 0;
    const chestBoost = isChest ? Math.sin(((y - 116) / 24) * Math.PI) * 1.4 : 0;

    const rx = (b[1] - b[0]) * 0.5 + 2.8 + flare + chestBoost * 0.4;
    const rzF = (b[3] - cz) + 2.7 + flare * 0.5 + chestBoost;
    const rzB = (cz - b[2]) + 2.8 + flare * 0.4 + chestBoost * 0.7;
    const wall = 1.75;

    for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rzUse = dz < 0 ? rzB : rzF;
        if (Math.pow(Math.abs(dx) / rx, 4) + Math.pow(Math.abs(dz) / rzUse, 4) > 1.0) continue;
        if (Math.pow(Math.abs(dx) / Math.max(2, rx - wall), 4) + Math.pow(Math.abs(dz) / Math.max(2, rzUse - wall), 4) < 1.0) continue;

        // Open U-neckline on upper front chest
        if (y >= 138 && dz > 1 && Math.abs(dx) < 5.0 + (y - 138) * 1.0) continue;
        // Split front & back tasset gaps for clean leg clearance in step pose
        if (isTasset && Math.abs(dx) < 5.5) continue;
        if (isTasset && y <= 93 && Math.abs(dx) > 16) continue;
        if (isTasset && y <= 90 && dz > 8) continue;
        // Generous armhole cuts on chest sides
        if (y >= 120 && y <= 145 && Math.abs(dx) > (b[1] - cx) - 2.6 && dz > -10 && dz < 7) continue;

        const isBack = dz < -2;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');

        const lionDist = Math.hypot(dx, y - 127);
        const isLionMask = isChest && !isBack && dz > 8.5 && lionDist <= 6.2;
        const isEmberCross = isChest && !isBack && dz > 8.5 && (
          (Math.abs(dx) <= 1.1 && y >= 122 && y <= 132) ||
          (Math.abs(y - 127) <= 1.0 && Math.abs(dx) <= 3.5)
        );
        const isBackMagma = isBack && Math.abs(dx) <= 1.1 && y >= 112 && y <= 136;
        const isBrassTrim = y === 98 || y === 104 || y === 115 || (isTasset && (y === 89 || Math.abs(Math.abs(dx) - 5.5) <= 1.2));
        const isCollarRim = y >= 138 && dz > 0 && Math.abs(Math.abs(dx) - (5.2 + (y - 138) * 1.0)) <= 1.4;

        let col = (y % 5 === 0) ? p.obsHi : (isBack ? p.obsDk : p.obs);
        let mat = 'forged_metal';
        if (isEmberCross || isBackMagma) {
          col = (Math.abs(dx) < 0.7 && y % 2 === 0) ? p.flameHot : p.flame;
          mat = 'emissive_rune';
        } else if (isLionMask) {
          col = lionDist > 4.5 ? p.brassHi : p.brass;
          mat = 'brass';
        } else if (isBrassTrim || isCollarRim) {
          col = y === 104 || isCollarRim ? p.brassHi : p.brassDk;
          mat = 'brass';
        }
        add(x, y, z, col, mat, bone, region);
      }
    }
  }

  // 2. Flared spiky ember-tipped lion-mane ruff anchored flush onto upper cuirass (y=142..152, open front neck)
  for (let y = 142; y <= 152; y += 1) {
    const f = Math.max(0, (y - 142) / 10);
    // Base radius hugs the cuirass collar at y=142..145, flaring upward and outward smoothly
    const rx = 16.0 + f * 3.8;
    const rzF = 9.4 + f * 1.4;
    const rzB = 10.6 + f * 3.8;
    const n = 160;
    for (let i = 0; i < n; i += 1) {
      const th = (i / n) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      // Open front arc so hero head/neck stay cleanly visible
      if (sa > 0.25) continue;
      const spike = y >= 145 ? Math.abs(Math.sin(th * 9)) * (1.8 + f * 2.0) : 0;
      const rzBase = sa < 0 ? rzB : rzF;
      for (let d = 0; d < 3; d += 1) {
        const px = ca * (rx + spike - d * 0.9);
        const pz = -1.2 + sa * (rzBase + spike * 0.65 - d * 0.9);
        const tip = y >= 146 && spike > 2.2 && d === 0;
        const col = tip ? (y > 149 ? p.flameHot : p.flame) : (d === 0 ? p.maneLight : (y % 2 === 0 ? p.mane : p.maneDark));
        const mat = tip ? 'emissive_rune' : 'fur';
        set(px, y, pz, col, mat, 'chest', sa < 0 ? 'BACK' : 'CHEST');
      }
    }
  }
  // Solid inner collar ledge welding mane ruff base into chest cuirass back & shoulders
  for (let y = 142; y <= 145; y += 1) {
    for (let x = -16; x <= 15; x += 1) {
      for (let z = -11; z <= -7; z += 1) {
        const d = (x / 16.5) ** 2 + ((z + 1) / 10.5) ** 2;
        if (d > 1.05 || d < 0.62) continue;
        set(x, y, z, y === 142 ? p.brassDk : p.maneDark, y === 142 ? 'brass' : 'fur', 'chest', 'BACK');
      }
    }
  }

  // 3. Curved domed leonine shoulder pauldrons arching smoothly from chest/mane down to upper arm sleeves
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const pCx = sgn < 0 ? -20.5 : 19.5;
    const pCz = -1.5;
    for (let y = 138; y <= 147; y += 1) {
      const f = (y - 138) / 9;
      const rx = 8.2 - f * 1.4;
      const rz = 9.0 - f * 1.6;
      for (let z = -10; z <= 7; z += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const px = Math.round(pCx + dx);
          if (y < 143 && sgn < 0 && px > -19) continue;
          if (y < 143 && sgn > 0 && px < 18) continue;
          const dist = Math.hypot(dx / rx, (z - pCz) / rz);
          if (dist > 1.0 || dist < 0.68) continue;
          // Open lower inner quadrant to clear armpit cleanly
          if (y <= 141 && sgn * dx < -1.5) continue;
          const isCrest = y >= 145 && Math.abs(z - pCz) <= 1.2 && sgn * dx >= -2;
          const isRim = y === 138 || dist >= 0.90;
          const col = isCrest ? (Math.abs(dx) % 2 === 0 ? p.flameHot : p.flame) : (isRim ? p.brass : p.obsHi);
          const mat = isCrest ? 'emissive_rune' : (isRim ? 'brass' : 'forged_metal');
          add(px, y, z, col, mat, bone, region);
        }
      }
    }
    // Rounded dome top cap arching over shoulder crest into the mane collar
    for (let s = 0; s <= 11; s += 1) {
      const f = s / 11;
      const px = (sgn < 0 ? -13 : 12) + sgn * s;
      const py = Math.round(145.5 + Math.sin(f * Math.PI) * 2.0);
      for (let z = -7; z <= 4; z += 1) {
        const edge = Math.abs(z + 1.5);
        if (edge > 5.8 - Math.abs(f - 0.5) * 2.2) continue;
        const isCrest = edge <= 1.2;
        const isRim = edge >= 4.2 || s === 11;
        add(px, py, z, isCrest ? p.flameHot : (isRim ? p.brass : p.obsHi), isCrest ? 'emissive_rune' : (isRim ? 'brass' : 'forged_metal'), bone, region);
        add(px, py - 1, z, isRim ? p.brassDk : p.obs, isRim ? 'brass' : 'forged_metal', bone, region);
      }
    }
  }

  // 4. Segmented upper-arm vambrace plates (upperArm.L / upperArm.R) down to elbow y=112
  const armL = {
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
      const ref = armL[y];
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
          const qi = Math.pow(Math.abs(x - cx) / Math.max(1.3, rx - 1.3), 3.6) + Math.pow(Math.abs(z - cz) / Math.max(1.3, rz - 1.3), 3.6);
          if (qo > 1.0 || qi < 1.0) continue;
          const isTrim = y === 112 || y === 113 || y === 120 || y === 128 || y === 136;
          add(x, y, z, isTrim ? p.brass : p.obs, isTrim ? 'brass' : 'forged_metal', bone, region);
        }
      }
    }
  }

  // 5. Ember-trimmed forearm gauntlets (forearm.L / forearm.R) connected continuously up to elbow y=113
  const foreL = {
    95: [-33, -28, 0, 5], 96: [-33, -28, 0, 5], 97: [-33, -28, 0, 5],
    98: [-33, -28, -1, 5], 99: [-32, -27, -1, 5], 100: [-32, -27, -1, 5],
    101: [-32, -27, -2, 4], 102: [-32, -27, -2, 4], 103: [-32, -26, -3, 4],
    104: [-32, -26, -3, 4], 105: [-32, -26, -3, 4], 106: [-32, -25, -4, 4],
    107: [-32, -25, -4, 4], 108: [-32, -24, -5, 4], 109: [-31, -24, -5, 3],
    110: [-31, -24, -6, 3], 111: [-31, -24, -6, 2], 112: [-31, -23, -6, 2],
    113: [-31, -23, -6, 2],
  };
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const region = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 95; y <= 113; y += 1) {
      const ref = foreL[y];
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
          const isEmber = y === 100 && Math.abs(z - cz) < 1.2 && ((sgn < 0 && x < cx) || (sgn > 0 && x > cx));
          const isBrass = y === 95 || y === 105 || y === 111 || y === 113;
          const col = isEmber ? p.flameDeep : (isBrass ? p.brassHi : p.obsDk);
          const mat = isEmber ? 'emissive_rune' : (isBrass ? 'brass' : 'forged_metal');
          add(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  const buckets = new Map();
  for (const v of store.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']
    .filter((b) => buckets.has(b))
    .map((b) => ({ bone: b, voxels: buckets.get(b) }));

  return {
    dye,
    wearable: {
      id: LION_ID,
      name: LION_LABEL,
      voxelSizeMeters: VOX,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function fillVoxelGrid(wearable, lodLevel) {
  const skip = lodLevel >= 1 ? 2 : 1;
  let mnX = Infinity; let mnY = Infinity; let mnZ = Infinity;
  let mxX = -Infinity; let mxY = -Infinity; let mxZ = -Infinity;
  const rows = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      rows.push(v);
      mnX = Math.min(mnX, v.x); mxX = Math.max(mxX, v.x);
      mnY = Math.min(mnY, v.y); mxY = Math.max(mxY, v.y);
      mnZ = Math.min(mnZ, v.z); mxZ = Math.max(mxZ, v.z);
    }
  }
  const g = new VoxelCraftGrid(
    Math.max(8, Math.ceil((mxX - mnX + 5) / skip)),
    Math.max(8, Math.ceil((mxY - mnY + 5) / skip)),
    Math.max(8, Math.ceil((mxZ - mnZ + 5) / skip)),
    { voxelSizeMeters: VOX * skip, materialKeys: MAT_NAMES }
  );
  for (const v of rows) {
    const gx = Math.floor((v.x - mnX + 2) / skip);
    const gy = Math.floor((v.y - mnY + 2) / skip);
    const gz = Math.floor((v.z - mnZ + 2) / skip);
    if (g.inBounds(gx, gy, gz)) g.set(gx, gy, gz, v.color, MAT_SLOT[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = forgeArmor(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = fillVoxelGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(LION_ID, grid, {
    lodLevel,
    id: LION_ID,
    entryId: LION_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_NAMES,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
