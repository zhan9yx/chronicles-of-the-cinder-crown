/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_upper_syndicate_tailcoat.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Syndicate Tailcoat.
 * Tailored navy-slate aristocratic tailcoat with peaked satin lapels, cream waistcoat peek,
 * double-breasted brass buttons, fringed shoulder epaulets, and twin swallowtail coattails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TAIL_ID = 'c9_sig_upper_syndicate_tailcoat';
const V_SIZE = 0.01;
const OFFSET_M = 0.036;
const TAIL_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const TAIL_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TAIL_ID,
  entryId: TAIL_ID,
  label: 'Syndicate Tailcoat',
  labelZh: '辛迪加燕尾礼服外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: TAIL_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const HERO_TORSO_RINGS = Object.freeze([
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

function resolveTailPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(dp.primary, 0x233654);
  const cream = normalizeHexNumber(dp.secondary, 0xded8c8);
  const gold = normalizeHexNumber(dp.metal ?? dp.accent, 0xcfa349);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    sw: {
      navyBase: navy,
      navyDeep: scaleLinearHex(navy, 0.64),
      navyMid: scaleLinearHex(navy, 0.84),
      lapelSlate: scaleLinearHex(navy, 1.32),
      lapelHi: scaleLinearHex(navy, 1.48),
      creamBase: cream,
      creamShade: scaleLinearHex(cream, 0.86),
      creamBright: scaleLinearHex(cream, 1.07),
      goldHi: scaleLinearHex(gold, 1.18),
      goldBase: gold,
      goldDark: scaleLinearHex(gold, 0.72),
      collarDark: 0x3b2418,
    },
  };
}

function tailorWeave(hex, x, y, z, amp = 0.05) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
  const micro = 1 + ((h - 4) / 4) * amp;
  const rib = ((x + y * 2) & 3) === 0 ? 0.97 : 1.02;
  return scaleLinearHex(hex, micro * rib) & 0xffffff;
}

function stitchLapelTrim(map, sw) {
  // Tailored aristocratic tailcoat torso (y = 96..148) with HeroBody superellipse (p = 2.40)
  // keeping total Z within [-16..+14] (0.31m, <= +8% of baseline 0.29m).
  const torsoPow = 2.4;
  for (let y = 96; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isCutaway = y <= 98;
    const isCollar = y >= 145;

    let clearX = 1.18;
    let clearF = 1.32;
    let clearB = 1.35;
    let wall = 1.12;

    if (isCutaway) {
      clearX = 1.30;
      clearF = 1.48;
      clearB = 1.62;
      wall = 1.12;
    } else if (y <= 115) {
      clearX = 1.38;
      clearF = 1.48;
      clearB = 1.42;
      wall = 1.12;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.42;
      clearB = 1.42;
      wall = 1.14;
    } else if (y <= 139) {
      clearX = 1.02;
      clearF = 1.08;
      clearB = 1.14;
      wall = 1.12;
    } else if (y <= 144) {
      clearX = 1.00;
      clearF = 1.02;
      clearB = 1.08;
      wall = 1.12;
    } else {
      clearX = 1.05;
      clearF = 1.02;
      clearB = 1.12;
      wall = 1.15;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;

    const zLo = Math.floor(cz - inBack - wall - 6);
    const zHi = Math.ceil(cz + inFront + wall + 5);
    const xLo = Math.floor(-inRx - wall - 3);
    const xHi = Math.ceil(inRx + wall + 3);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.68, 1 - (ax / 28.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);

        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.55 : (isCutaway ? 1.50 : 2.30)) * spineW
          : (y <= 125 ? 1.45 * chestW : 0);
        const backBoostB = isCutaway
          ? (3.15 + (98 - y) * 0.08) * spineBackW
          : (y <= 115
            ? (y <= 103 ? 3.05 : 2.38) * spineBackW
            : (y <= 132 ? 1.48 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (isCutaway && dz < -4.0) ? Math.max(inRx + 1.45, 19.8) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = effInF + wall;
        const effInB = inBack + backBoostB;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / effOutX) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / effInX) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open aristocratic front collar throat & high standing rear collar (y = 145..148)
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && (dz > 1.8 || (y >= 146 && ax > 10.5))) continue;
        if (y >= 141 && dz > 5.0 && ax <= 5.5) continue;

        // Swallowtail cutaway on front & lateral hips below waist (y <= 98)
        if (isCutaway && dz > 1.5 && ax < 9.5) continue;
        if (isCutaway && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
        // Center-back tail vent keyhole at y <= 96
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;

        // Clean curved armholes & waist arm channels (y = 98..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        const region = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        const lapelDist = Math.abs(ax - (4.6 + Math.max(0, y - 104) * 0.14));
        const isFrontVest = dz > 6.0 && ax < 4.2 && y >= 105 && y <= 140;
        const isLapel = dz > 5.0 && y >= 105 && y <= 141 && lapelDist <= 1.9;
        const isButton = dz > 7.5 && Math.abs(ax - 5.2) <= 0.9 && (y === 107 || y === 114 || y === 121 || y === 128);
        const isBackButtons = dz < -8.0 && Math.abs(ax - 3.8) <= 0.9 && (y === 101 || y === 102);
        const isEpaulet = y >= 142 && y <= 144 && ax >= 9.5 && ax <= 15.0 && dz >= -5.5 && dz <= 2.5;

        let color = tailorWeave(dz < -1 ? sw.navyDeep : sw.navyBase, x, y, z, 0.055);
        let material = 'fabric';

        if (isButton || isBackButtons) {
          color = tailorWeave(sw.goldHi, x, y, z, 0.04);
          material = 'brass';
        } else if (isEpaulet) {
          const isFringe = ax >= 13.8 || dz <= -4.5 || dz >= 1.5;
          color = tailorWeave(isFringe ? sw.goldHi : sw.collarDark, x, y, z, 0.04);
          material = isFringe ? 'brass' : 'silk';
        } else if (isFrontVest) {
          const isTie = ax <= 1.1 && y >= 122;
          color = tailorWeave(isTie ? sw.navyDeep : (y % 4 === 0 ? sw.creamShade : sw.creamBase), x, y, z, 0.045);
          material = 'silk';
        } else if (isLapel) {
          color = tailorWeave(lapelDist > 1.3 ? sw.goldBase : (y >= 134 ? sw.lapelHi : sw.lapelSlate), x, y, z, 0.045);
          material = lapelDist > 1.3 ? 'brass' : 'silk';
        } else if (isCollar && dz < 0) {
          color = tailorWeave(y === 148 ? sw.goldHi : sw.collarDark, x, y, z, 0.04);
          material = y === 148 ? 'brass' : 'silk';
        }

        map.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
      }
    }
  }
}

function cutSwallowtails(map, sw) {
  // Twin tapered aristocratic swallowtail coattails hanging cleanly behind pelvis/thighs (z = -15..-16)
  // Center split |x + 0.5| >= 4.4 natively vents tailed races (cinder_tiefling) and clears stride thighs!
  for (const sgn of [-1, 1]) {
    for (let y = 77; y <= 96; y += 1) {
      const f = (96 - y) / 19;
      const inEdge = Math.round(4.4 + f * 0.8);
      const outEdge = Math.round(13.8 - f * 4.2);
      const zFront = -15;
      for (let adx = inEdge; adx <= outEdge; adx += 1) {
        const x = sgn < 0 ? (-1 - adx) : adx;
        const isTrim = adx === inEdge || adx === outEdge || y <= 79;
        const col = isTrim
          ? tailorWeave(y === 77 ? sw.goldHi : sw.goldBase, x, y, zFront, 0.04)
          : tailorWeave(sw.navyDeep, x, y, zFront, 0.055);
        const mat = isTrim ? 'brass' : 'fabric';
        map.set(`${x},${y},${zFront}`, { x, y, z: zFront, color: col, material: mat, bone: 'spine', region: 'BACK' });
        if (y >= 80) {
          map.set(`${x},${y},${zFront - 1}`, {
            x, y, z: zFront - 1, color: isTrim ? sw.goldDark : tailorWeave(sw.navyDeep, x, y, zFront - 1, 0.05), material: mat, bone: 'spine', region: 'BACK',
          });
        }
      }
    }
  }
}

function mountEpaulet() {
  // Epaulets are integrated cleanly onto the chest shoulder yoke and upperArm deltoid cap
  // to avoid shoulder.L/R box collisions into narrow-race chest cages.
}

function tailorSleeves(map, side, sw) {
  const isL = side < 0;
  const sgn = isL ? -1 : 1;
  const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
  const faBone = isL ? 'forearm.L' : 'forearm.R';
  const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

  const torsoPow = 2.4;
  const armPow = 2.25;

  // Tailored navy upper-arm coat sleeves with gold shoulder-epaulet cap fringe (y = 113..139)
  for (let y = 113; y <= 139; y += 1) {
    const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
    const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
    const cx = armCxR * sgn;
    const cz = armCz;

    const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
    const inRxLatBase = armRx + 2.02 + elbowEase * 0.35;
    const inRxLatRear = armRx + 2.38 + elbowEase;
    const inRxMed = armRx + 0.98;
    const inFront = armFront + 0.92;
    const inBackBase = armBack + 1.62;
    const inBackOuter = armBack + 2.08 + elbowEase * 0.45;
    const wall = 1.08;

    const maxX = Math.max(inRxLatRear, inRxMed) + wall;
    const maxB = inBackOuter + wall;
    for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
      const dz = z + 0.5 - cz;
      const isRear = dz < 0;
      for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
        const dx = x + 0.5 - cx;
        const isOuter = dx * sgn >= 0;
        const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
        const rOutX = rInX + wall;
        const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
        const rOutZ = rInZ + wall;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
        if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

        const worldAbsX = Math.abs(x + 0.5);
        const torsoDz = z + 0.5 - torsoCz;
        const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
        if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
        if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
        if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
        if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

        const isEpauletFringe = y >= 138 && isOuter && dz >= -4.5 && dz <= 3.5;
        const col = isEpauletFringe
          ? tailorWeave(y === 139 ? sw.goldHi : sw.goldBase, x, y, z, 0.04)
          : tailorWeave(sw.navyBase, x, y, z, 0.055);
        const mat = isEpauletFringe ? 'brass' : 'fabric';
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: uaBone, region: uaReg });
      }
    }
  }

  // Forearm coat cuffs with twin gold braid rings & cream French shirt cuff (y = 103..112)
  for (let y = 103; y <= 112; y += 1) {
    const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
    const tLow = Math.max(0, (112 - y) / 9);
    const tHigh = 1 - tLow;
    const npcAntSweep = tLow * tLow * 1.25 + tLow * 1.05;
    const cx = armCxR * sgn;
    const cz = armCz;

    const isShirtCuff = y <= 105;
    const isGoldBand = y === 106 || y === 107;
    const inRxLatBase = armRx + (y >= 109 ? 2.40 : 1.98);
    const inRxLatRear = armRx + (y >= 109 ? 2.52 : 2.10);
    const inRxMed = armRx + 1.05;
    const inFront = armFront + (y >= 107 ? 2.15 : 1.78) + npcAntSweep;
    const inBackBase = armBack + 0.92 + tHigh * 0.85;
    const inBackOuter = armBack + 1.08 + tHigh * 1.12;
    const wall = isGoldBand ? 1.16 : 1.06;

    const maxX = Math.max(inRxLatRear, inRxMed) + wall;
    const maxB = inBackOuter + wall;
    for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
      const dz = z + 0.5 - cz;
      const isRear = dz < 0;
      for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
        const dx = x + 0.5 - cx;
        const isOuter = dx * sgn >= 0;
        const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
        const rOutX = rInX + wall;
        const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
        const rOutZ = rInZ + wall;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
        if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

        if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

        const col = isShirtCuff
          ? tailorWeave(sw.creamBright, x, y, z, 0.04)
          : isGoldBand
            ? tailorWeave(y === 106 ? sw.goldHi : sw.goldBase, x, y, z, 0.04)
            : tailorWeave(sw.navyBase, x, y, z, 0.055);
        const mat = isGoldBand ? 'brass' : (isShirtCuff ? 'silk' : 'fabric');
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: faBone, region: faReg });
      }
    }
  }
}

function compileTailcoatHandle(allVoxels, lodLevel) {
  const idxByMat = new Map(TAIL_MATS.map((m, i) => [m, i + 1]));
  const dec = lodLevel >= 1;
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(
    dec ? Math.ceil((hiX - loX + 1) / 2) + 2 : (hiX - loX + 3),
    dec ? Math.ceil((hiY - loY + 1) / 2) + 2 : (hiY - loY + 3),
    dec ? Math.ceil((hiZ - loZ + 1) / 2) + 2 : (hiZ - loZ + 3),
    { voxelSizeMeters: dec ? V_SIZE * 2 : V_SIZE, materialKeys: TAIL_MATS },
  );
  for (const v of allVoxels) {
    const dx = v.x - loX;
    const dy = v.y - loY;
    const dz = v.z - loZ;
    if (dec && (dx % 2 || dy % 2 || dz % 2)) continue;
    g.set(
      dec ? (dx >> 1) + 1 : dx + 1,
      dec ? (dy >> 1) + 1 : dy + 1,
      dec ? (dz >> 1) + 1 : dz + 1,
      v.color,
      idxByMat.get(v.material) || 1,
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveTailPalette(o);
  const map = new Map();
  stitchLapelTrim(map, pal.sw);
  cutSwallowtails(map, pal.sw);
  mountEpaulet(map, -1, pal.sw);
  mountEpaulet(map, 1, pal.sw);
  tailorSleeves(map, -1, pal.sw);
  tailorSleeves(map, 1, pal.sw);

  const allVoxels = [...map.values()];
  const groups = new Map(TAIL_BONES.map((b) => [b, []]));
  for (const v of allVoxels) {
    if (groups.has(v.bone)) groups.get(v.bone).push(v);
  }
  const wearableParts = TAIL_BONES
    .map((bone) => ({ bone, voxels: groups.get(bone) }))
    .filter((p) => p.voxels.length > 0);

  const wearable = {
    id: TAIL_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: V_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = compileTailcoatHandle(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(TAIL_ID, grid, {
    lodLevel,
    id: TAIL_ID,
    entryId: TAIL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: TAIL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
