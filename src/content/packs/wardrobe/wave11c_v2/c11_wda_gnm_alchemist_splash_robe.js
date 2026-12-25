/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_alchemist_splash_robe.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Gnome Alchemist Splash Robe.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * mid-thigh waxed parchment-canvas protective lab coat with dark oiled double-breasted
 * cross-chest splash apron, diagonal brass-buckled reagent bandolier, three glowing
 * glass reagent vials on the right hip rack, stitched left patch pocket, high turned
 * collar, and oiled gauntlet-style lab cuffs.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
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

const LAB_COAT_ID = 'c11_wda_gnm_alchemist_splash_robe';
const UNIT_M = 0.01;
const GAP_M = 0.036;
const LAB_MATS = Object.freeze(['fabric', 'timber', 'glass', 'brass']);
const KEEP_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: LAB_COAT_ID,
  entryId: LAB_COAT_ID,
  label: 'Gnome Alchemist Splash Robe',
  labelZh: '侏儒炼金防溅工装袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_CLEAR,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/thigh/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [74, 0, 0.2, 16.6, 7.6, 8.8],
  [82, 0, 0.1, 16.6, 8.2, 9.4],
  [85, 0, 0.1, 16.4, 8.5, 9.6],
  [89, 0, 0.0, 15.9, 8.4, 9.7],
  [94, 0, -0.1, 17.1, 8.9, 10.0],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
  [150, 0, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) exact HeroBody arm curves (cm), mirrored cleanly for left (-X)
const HERO_ARM_RINGS = Object.freeze([
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
  [143, 18.4, -1.5, 3.35, 3.9, 3.9],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  let idx = 0;
  while (idx < rings.length - 2 && cy > rings[idx + 1][0]) idx += 1;
  const a = rings[idx];
  const b = rings[idx + 1];
  const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [
    cy,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
    a[5] + (b[5] - a[5]) * t,
  ];
}

function mixAlchemistSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const waxCoat = normalizeHexNumber(s.primary, 0xcabfa5);
  const apron = normalizeHexNumber(s.secondary, 0x5c402c);
  const tealVial = normalizeHexNumber(s.accent, 0x5be3c8);
  const brass = normalizeHexNumber(s.metal, 0xc29c4c);
  return {
    primary: hexNumberToString(waxCoat),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(tealVial),
    metal: hexNumberToString(brass),
    hex: {
      wax: waxCoat,
      waxLit: scaleLinearHex(waxCoat, 1.09),
      waxDark: scaleLinearHex(waxCoat, 0.80),
      oiled: apron,
      oiledLit: scaleLinearHex(apron, 1.18),
      oiledDark: scaleLinearHex(apron, 0.72),
      vialTeal: tealVial,
      vialTealLit: scaleLinearHex(tealVial, 1.15),
      vialAmber: 0xe8a848,
      vialAmberLit: 0xf2c46d,
      brass,
      brassLit: scaleLinearHex(brass, 1.16),
      brassDark: scaleLinearHex(brass, 0.78),
    },
  };
}

function waxedClothTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const sheen = 1 + 0.055 * Math.sin(x * 0.46 + y * 0.30 + phase);
  const patch = ((((Math.floor(x / 3) * 73856093) ^ (Math.floor(y / 3) * 19349663) ^ (Math.floor(z / 3) * 83492791)) >>> 0) % 7 - 3) * 0.013;
  return scaleLinearHex(hex, warp * weft * sheen + patch) & 0xffffff;
}

function labCoatEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isLowerSkirt = y <= 84;
  const isHipSkirt = y >= 85 && y <= 98;
  const isBelt = y >= 101 && y <= 105;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.35;
  let wall = 1.12;

  if (isLowerSkirt) {
    const rise = (y - 77) / 7;
    clearX = 2.4 - rise * 0.35;
    clearF = 1.25 + rise * 0.2;
    clearB = 2.15 + rise * 0.15;
    wall = 1.08;
  } else if (isHipSkirt) {
    const drop = (98 - y) / 13;
    clearX = 1.72 + drop * 0.32;
    clearF = 1.15 + drop * 0.2;
    clearB = 1.72 + drop * 0.42;
    wall = 1.1;
  } else if (isBelt) {
    clearX = 1.4;
    clearF = 1.38;
    clearB = 1.42;
    wall = 1.22;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.12;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
  } else {
    clearX = 0.98;
    clearF = 1.0;
    clearB = 1.06;
    wall = 1.06;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 28.0) ** 2);
  const rearOuterThigh = isLowerSkirt ? Math.max(0, Math.min(1, (ax - 10) / 8)) * 1.45 : 0;
  const bellyBoostF = isLowerSkirt
    ? 0.55 * spineW
    : y <= 115
      ? (y <= 99 ? 1.85 : y <= 106 ? 3.55 : 2.2) * spineW
      : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = isLowerSkirt
    ? (y >= 80 ? 1.85 : 1.05) * hipBackW + rearOuterThigh
    : y <= 115
      ? (y <= 92 ? 4.95 * hipBackW : y <= 97 ? 3.85 * hipBackW : y <= 104 ? 3.35 * spineW : 2.45 * spineW)
      : (y <= 139 ? 1.8 * chestW : 0.65 * chestW);

  const inRx = bodyRx + clearX;
  const inFront = bodyFront + clearF + bellyBoostF;
  const inBack = bodyBack + clearB + backBoostB;
  return {
    cz,
    bodyRx,
    bodyFront,
    bodyBack,
    inRx,
    inFront,
    inBack,
    outRx: inRx + wall,
    outFront: inFront + wall,
    outBack: inBack + wall,
  };
}

function buildAlchemistVoxels(sw) {
  const hex = sw.hex;
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 77 || iy > 149 || Math.abs(ix) > 39 || iz < -16 || iz > 14) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.4;

  // 1. Mid-thigh waxed parchment-canvas protective lab coat + oiled leather apron & bandolier (y=77..145)
  for (let y = 77; y <= 145; y += 1) {
    const env0 = labCoatEnvelope(y, 0);
    const isSkirt = y <= 98;
    const isBelt = y >= 101 && y <= 105;
    const isHemTrim = y <= 79;
    const bone = y <= 115 ? 'spine' : 'chest';

    const zLo = Math.floor(env0.cz - env0.outBack - 2);
    const zHi = Math.ceil(env0.cz + env0.outFront + 2);
    const xLo = Math.floor(-env0.outRx - 2);
    const xHi = Math.ceil(env0.outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - env0.cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const env = labCoatEnvelope(y, ax);

        const rOutZ = dz >= 0 ? env.outFront : env.outBack;
        const rInZ = dz >= 0 ? env.inFront : env.inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / env.outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / env.inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        if (z < -15 || z > 13) continue;

        // Clean skirt walking & tail vents
        if (isSkirt && y >= 85 && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isSkirt && y <= 90 && dz > 3.5 && ax < 2.8 + (90 - y) * 0.22) continue;
        if (isSkirt && y <= 96 && dz < -4.0 && ax < Math.min(5.8, 4.6 + (96 - y) * 0.12)) continue;
        if (y <= 84 && dz >= -2.5 && ax > 19.6) continue;

        // Open front neck V-notch
        if (y >= 139 && dz > 2.0 && ax < 1.8 + (y - 139) * 0.62) continue;
        if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

        // Clean curved armholes & lower ribcage arm channels
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        let base = (y % 5 === 0) ? hex.waxLit : hex.wax;
        let mat = 'fabric';

        const isApronFront = dz > 5.0 && y >= 79 && y <= 136 && ax <= (y < 105 ? 9.8 : 8.2);
        const isBandolier = dz > 4.0 && y >= 105 && y <= 140 && Math.abs(dx - (y - 122) * 0.45) <= 2.0;

        if (isBelt) {
          if (dz > 5.0 && ax <= 2.6) {
            base = (y === 101 || y === 105 || ax >= 1.6) ? hex.brassLit : hex.brass;
            mat = 'brass';
          } else {
            base = (y === 101 || y === 105) ? hex.oiledDark : hex.oiled;
            mat = 'timber';
          }
        } else if (isBandolier) {
          const isBuckle = y === 122 || y === 123;
          base = isBuckle ? hex.brassLit : hex.oiledDark;
          mat = isBuckle ? 'brass' : 'timber';
        } else if (isApronFront) {
          const isButton = y >= 110 && y <= 134 && (y % 6 === 0) && (Math.abs(ax - 5.4) <= 0.9);
          base = isButton ? hex.brassLit : (y % 4 === 0 ? hex.oiledLit : hex.oiled);
          mat = isButton ? 'brass' : 'timber';
        } else if (isHemTrim) {
          base = y === 77 ? hex.oiledDark : hex.oiled;
          mat = 'timber';
        } else if (dz < -4.5 && ax <= 1.2 && y > 105 && y < 143) {
          base = hex.waxDark;
        }
        plot(x, y, z, waxedClothTone(base, x, y, z, y * 0.09), mat, bone, region);
      }
    }
  }

  // 2. High turned alchemist lab collar (y=144..149, chest/BACK, open throat front clearing jaw)
  const collarPow = 2.35;
  for (let y = 144; y <= 149; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.8, bodyRx + 1.12);
    const inBack = Math.max(8.8, bodyBack + 1.2);
    const wall = y >= 148 ? 1.25 : 1.45;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz + 1.5); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > (y >= 148 ? -0.5 : 0.8) || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 11.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const isTrim = y >= 148;
        plot(x, y, z, waxedClothTone(isTrim ? hex.oiled : hex.waxDark, x, y, z, 0.3), isTrim ? 'timber' : 'fabric', 'chest', 'BACK');
      }
    }
  }

  // 3. Right-hip rack with 3 glowing glass reagent vials firmly anchored to front apron (z <= 14)
  const vialOffsets = [6, 9, 12];
  for (let i = 0; i < vialOffsets.length; i += 1) {
    const vx = vialOffsets[i];
    const isAmber = i === 1;
    for (let y = 92; y <= 101; y += 1) {
      const ax = Math.abs(vx + 0.5);
      const env = labCoatEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const vz = Math.min(14, zSurf + 1);
      const isCap = y === 101;
      const isBand = y === 93 || y === 98;
      const col = isCap
        ? hex.brassLit
        : isBand
          ? hex.oiledDark
          : (isAmber ? (y % 2 === 0 ? hex.vialAmberLit : hex.vialAmber) : (y % 2 === 0 ? hex.vialTealLit : hex.vialTeal));
      const mat = isCap ? 'brass' : isBand ? 'timber' : 'glass';
      plot(vx, y, vz, waxedClothTone(col, vx, y, vz, 0.2), mat, 'spine', 'ABDOMEN');
      plot(vx, y, vz - 1, waxedClothTone(hex.oiled, vx, y, vz - 1, 0), 'timber', 'spine', 'ABDOMEN');
    }
  }

  // 4. Left-hem asymmetrical stitched patch pocket anchored solidly onto front coat
  for (let y = 79; y <= 90; y += 1) {
    for (let ox = 7; ox <= 13; ox += 1) {
      const ix = -ox - 1;
      const ax = Math.abs(ix + 0.5);
      const env = labCoatEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const pz = Math.min(13, zSurf + 1);
      const isFlap = y >= 88;
      const isStitch = ox === 7 || ox === 13 || y === 79;
      const col = isFlap ? hex.oiled : (isStitch ? hex.waxDark : hex.wax);
      plot(ix, y, pz, waxedClothTone(col, ix, y, pz, 0.15), isFlap ? 'timber' : 'fabric', 'spine', 'ABDOMEN');
      plot(ix, y, pz - 1, waxedClothTone(hex.waxDark, ix, y, pz - 1, 0), 'fabric', 'spine', 'ABDOMEN');
    }
  }

  // 5. Tailored waxed-canvas lab sleeves with oiled leather gauntlet cuffs (zero shoulder.L/R bricks)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Upper-arm waxed canvas sleeve (y=113..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isShoulderCap = y >= 136;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isShoulderCap ? 1.18 : 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Keep medial sleeve clear of torso ribcage/axilla
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          const isElbowPatch = y >= 114 && y <= 119 && dz < 0.2 && dx * sgn > -1.0;
          const mat = isElbowPatch ? 'timber' : 'fabric';
          const base = isElbowPatch ? hex.oiled : (isShoulderCap ? hex.waxDark : (y % 4 === 0 ? hex.waxLit : hex.wax));
          plot(x, y, z, waxedClothTone(base, x, y, z, sgn * 0.4), mat, uaBone, uaReg);
        }
      }
    }

    // Flared oiled-leather gauntlet-style lab cuffs (y=104..112, forearm.L/R)
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 8;

      const isGauntlet = y <= 109;
      const isBrassTrim = y === 109;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const inRxLatBase = armRx + (y <= 105 ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (y <= 105 ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      // Put subtle gauntlet flare in outer wall thickness so inner clearance stays snug
      const wall = isGauntlet ? 1.18 + Math.max(0, 108 - y) * 0.14 : 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          let mat = 'fabric';
          let base = hex.wax;
          if (isBrassTrim) {
            mat = 'brass';
            base = hex.brassLit;
          } else if (isGauntlet) {
            const isStud = y === 106 && isOuter && Math.abs(dz) < 1.2;
            mat = isStud ? 'brass' : 'timber';
            base = isStud ? hex.brassLit : (y === 104 ? hex.oiledDark : hex.oiled);
          }
          plot(x, y, z, waxedClothTone(base, x, y, z, sgn * 0.65), mat, faBone, faReg);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function finalizeWearable(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return {
    id: LAB_COAT_ID,
    name: LAB_COAT_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: RIG_BONES
      .filter((b) => map.has(b) && map.get(b).length > 0)
      .map((bone) => ({ bone, voxels: map.get(bone) })),
  };
}

function makeVoxelGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = step > 1 ? Math.floor(v.x / step) : v.x;
    const y = step > 1 ? Math.floor(v.y / step) : v.y;
    const z = step > 1 ? Math.floor(v.z / step) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: UNIT_M * step, materialKeys: LAB_MATS },
  );
  const mIdx = { fabric: 1, timber: 2, glass: 3, brass: 4 };
  for (const v of dedup.values()) {
    g.set(
      v.x - minX + 1,
      v.y - minY + 1,
      v.z - minZ + 1,
      v.color,
      mIdx[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const sw = mixAlchemistSwatches(opts);
  const voxels = buildAlchemistVoxels(sw);
  const wearable = finalizeWearable(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = makeVoxelGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(LAB_COAT_ID, grid, {
    lodLevel,
    id: LAB_COAT_ID,
    entryId: LAB_COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: LAB_MATS,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
