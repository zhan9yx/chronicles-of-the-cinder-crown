/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_bonespike_salamander_jerkin.js
 * Wave-27A Iconic Hero V3 Upper Outfit (outer_top, L2): Bonespike Salamander Hunter Jerkin.
 * Deep plum-obsidian salamander scale jerkin with curved pale glaze shoulder/cuff spikes,
 * diagonal brass-laced chest placket, dorsal ridge, open V-neck lining, and split hunting tails.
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

const JERKIN_ID = 'c11_mhg_bonespike_salamander_jerkin';
const VOXEL_M = 0.01;
const JERKIN_MATS = Object.freeze(['fabric', 'scale', 'brass', 'iron']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const BOUND_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Bonespike Salamander Hunter Jerkin',
  labelZh: '骨刺鲵皮猎裳',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BOUND_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'lining']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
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

function resolveJerkinColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x2c1f35);
  const scale = normalizeHexNumber(src.secondary, 0x52365c);
  const spike = normalizeHexNumber(src.accent, 0xe0d9c8);
  const brass = normalizeHexNumber(src.metal, 0xb0904c);
  const lining = normalizeHexNumber(src.lining, 0x6b3a54);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(scale),
    accent: hexNumberToString(spike),
    metal: hexNumberToString(brass),
    lining: hexNumberToString(lining),
    sw: {
      hide,
      hideShade: scaleLinearHex(hide, 0.72),
      hideLight: scaleLinearHex(hide, 1.24),
      scale,
      scaleHi: scaleLinearHex(scale, 1.28),
      scaleLo: scaleLinearHex(scale, 0.74),
      toxin: 0x6e477c,
      spike,
      spikeTip: 0xf3efe4,
      spikeBase: 0xc2b89f,
      brass,
      brassHi: scaleLinearHex(brass, 1.25),
      iron: 0x3b3e46,
      lining,
      liningDark: scaleLinearHex(lining, 0.76),
    },
  };
}

function scaleMottle(hex, x, y, z, amp = 0.065) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 11;
  const grain = 1 + ((h - 5) / 5) * amp;
  const ridge = 1 + 0.04 * Math.sin(y * 0.55 + Math.atan2(z, x + 0.5) * 4.0);
  return scaleLinearHex(hex, grain * ridge) & 0xffffff;
}

function classifyTorsoBone(y, z) {
  if (y <= 115) return { bone: 'spine', region: 'ABDOMEN' };
  return { bone: 'chest', region: z < -1 ? 'BACK' : 'CHEST' };
}

function traceTorsoSlice(put, sw, y) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const torsoPow = 2.4;
  const inTail = y <= 98;
  const inBelt = y >= 99 && y <= 103;

  let clearX = 1.15;
  let clearF = 1.32;
  let clearB = 1.35;
  let wall = 1.12;

  if (inTail) {
    clearX = 1.30;
    clearF = 1.50;
    clearB = 1.65;
    wall = 1.12;
  } else if (inBelt) {
    clearX = 1.25;
    clearF = 1.45;
    clearB = 1.45;
    wall = 1.22;
  } else if (y <= 115) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.12;
  } else if (y <= 128) {
    clearX = 1.12;
    clearF = 1.42;
    clearB = 1.44;
    wall = 1.14;
  } else if (y <= 139) {
    clearX = 1.02;
    clearF = 1.08;
    clearB = 1.14;
    wall = 1.12;
  } else {
    clearX = 1.00;
    clearF = 1.02;
    clearB = 1.08;
    wall = 1.12;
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
      const spineBackW = Math.max(0.70, 1 - (ax / 28.0) ** 2);
      const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      const bellyBoostF = y <= 115
        ? (isMidBelly ? 3.45 : (inTail ? 1.65 : 2.30)) * spineW
        : (y <= 125 ? 1.50 * chestW : 0);
      const backBoostB = inTail
        ? (3.45 + (98 - y) * 0.08) * spineBackW
        : (y <= 115
          ? (y <= 103 ? 3.10 : 2.40) * spineBackW
          : (y <= 132 ? 1.48 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

      const effInX = (inTail && dz < -4.0) ? Math.max(inRx + 1.45, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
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

      const qO = (ax / effOutX) ** torsoPow + nzO ** torsoPow;
      if (qO > 1.0) continue;
      const qI = (ax / effInX) ** torsoPow + nzI ** torsoPow;
      if (qI < 1.0) continue;

      // Open V-neck front aperture & collar opening
      if (y >= 134 && dz > 3.0 && ax < 2.2 + (y - 134) * 0.52) continue;
      if (y >= 142 && ax < 7.0 && dz > -6.0 && dz < 4.5) continue;
      if (y >= 144 && dz > 1.8) continue;

      // Clean curved armholes & waist arm channels (y = 98..144)
      if (y >= 116 && y <= 144) {
        const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
        const zLoArm = -7.0 - armArch * 1.4;
        const zHiArm = 6.8 + armArch * 1.6;
        const maxChestSideX = y <= 122 ? 15.6 : (y >= 142 ? 13.8 : bodyRx - 2.6);
        if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
      }
      if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

      // Split hunting tails at lower waist/pelvis (clears hanging halfling/gnome arms, stride thighs & tiefling tail!)
      if (inTail && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
      if (y <= 96 && dz < -4.0 && ax < 4.4) continue;
      if (y <= 95 && dz > 4.0 && ax < 3.0) continue;

      const { bone, region } = classifyTorsoBone(y, z);
      const isOuterFace = qO > 0.88;
      const th = Math.atan2(dz, dx);

      // Visible plum inner collar lining on inside rim of V-neck
      if (y >= 136 && !isOuterFace && dz > 1.0) {
        put(x, y, z, scaleMottle(y % 2 === 0 ? sw.lining : sw.liningDark, x, y, z, 0.04), 'fabric', bone, region);
        continue;
      }

      if (inBelt) {
        const buckle = dz > 5.0 && ax <= 2.6 && y >= 100 && y <= 102;
        const stud = Math.abs((x + y) % 5) === 0 && isOuterFace;
        if (buckle) {
          put(x, y, z, scaleMottle(ax <= 1.1 ? sw.brassHi : sw.brass, x, y, z, 0.04), 'brass', bone, region);
        } else if (stud) {
          put(x, y, z, scaleMottle(sw.iron, x, y, z, 0.04), 'iron', bone, region);
        } else {
          put(x, y, z, scaleMottle(y === 99 || y === 103 ? sw.spikeBase : sw.spike, x, y, z, 0.04), 'scale', bone, region);
        }
        continue;
      }

      // Dorsal salamander bone spine ridge down center back (y = 97..143)
      if (dz < -6.0 && ax <= 1.7 && y >= 97 && y <= 143) {
        const crest = y % 4 === 0 || y % 4 === 1;
        put(x, y, z, scaleMottle(crest ? sw.spike : sw.scaleHi, x, y, z, 0.04), 'scale', bone, region);
        if (crest && isOuterFace && z >= -16) {
          put(x, y, z - 1, sw.spikeTip, 'scale', bone, region);
        }
        continue;
      }

      // Diagonal bone-and-brass laced chest placket
      if (!inTail && dz > 5.0 && Math.abs(dx - (y - 122) * 0.22) <= 1.6) {
        const lace = y % 4 === 0;
        put(x, y, z, scaleMottle(lace ? sw.spikeTip : sw.brass, x, y, z, 0.04), lace ? 'scale' : 'brass', bone, region);
        continue;
      }

      // Tail hem brass & scale border
      if (inTail && (y <= 94 || (y <= 96 && dz < -4 && ax < 5.3))) {
        const isBr = Math.abs(x) % 3 === 0;
        put(x, y, z, scaleMottle(isBr ? sw.brass : sw.scaleHi, x, y, z, 0.04), isBr ? 'brass' : 'scale', bone, region);
        continue;
      }

      // Collar & V-neck rim trim
      if (y === 144 || (y >= 134 && dz > 3.0 && Math.abs(ax - (2.4 + (y - 134) * 0.52)) <= 1.4)) {
        const isBr = y % 2 !== 0;
        put(x, y, z, scaleMottle(isBr ? sw.brass : sw.lining, x, y, z, 0.04), isBr ? 'brass' : 'fabric', bone, region);
        continue;
      }

      // Mottled salamander scale pattern over deep plum hide
      const mott = Math.sin(y * 0.52 + th * 6.0);
      if (mott > 0.45) {
        put(x, y, z, scaleMottle(isOuterFace ? sw.toxin : sw.scaleLo, x, y, z, 0.07), 'scale', bone, region);
      } else if (mott < -0.55) {
        put(x, y, z, scaleMottle(dz < 0 ? sw.scaleLo : sw.scale, x, y, z, 0.07), 'scale', bone, region);
      } else {
        const hideCol = dz < 0 ? sw.hideShade : (isOuterFace && (x + y) % 7 === 0 ? sw.hideLight : sw.hide);
        put(x, y, z, scaleMottle(hideCol, x, y, z, 0.07), 'fabric', bone, region);
      }
    }
  }
}

function carveSpikeArc(put, sw, side, cfg) {
  const isLeft = side < 0;
  const bone = cfg.onChest ? 'chest' : (isLeft ? 'upperArm.L' : 'upperArm.R');
  const region = cfg.onChest ? 'BACK' : (isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
  const samples = 18;
  for (let i = 0; i <= samples; i += 1) {
    const u = i / samples;
    const x = Math.round(-0.5 + side * (cfg.bx + u * cfg.len));
    const y = Math.round(cfg.by + Math.sin(u * Math.PI * 0.78) * cfg.rise);
    const z = Math.round(-0.5 + cfg.bz + u * u * cfg.sweep);
    const col = u > 0.66 ? sw.spikeTip : (u < 0.25 ? sw.spikeBase : sw.spike);
    put(x, y, z, col, 'scale', bone, region);
    if (u < 0.68) {
      put(x, y + 1, z, col, 'scale', bone, region);
      put(x, y, z - 1, u < 0.35 ? sw.brass : sw.spikeBase, u < 0.35 ? 'brass' : 'scale', bone, region);
    }
    if (u < 0.35) {
      put(x, y - 1, z, sw.scale, 'scale', bone, region);
    }
  }
}

function wrapSleeveTube(put, sw, side) {
  const isLeft = side < 0;
  const sgn = isLeft ? -1 : 1;
  const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
  const faBone = isLeft ? 'forearm.L' : 'forearm.R';
  const uaReg = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isLeft ? 'FOREARM_L' : 'FOREARM_R';

  const torsoPow = 2.4;
  const armPow = 2.25;

  // Upper arm salamander hide sleeve with scale bands (y = 113..139)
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

        const band = y === 114 || y === 115 || y === 126 || y === 127 || y === 139;
        const col = band
          ? scaleMottle(sw.scaleHi, x, y, z, 0.05)
          : scaleMottle((x + y) % 5 === 0 ? sw.toxin : sw.hide, x, y, z, 0.065);
        put(x, y, z, col, band ? 'scale' : 'fabric', uaBone, uaReg);
      }
    }
  }

  // Forearm spiked salamander scale gauntlet cuff (y = 103..112) with NPC anterior sweep & sleek rear taper
  for (let y = 103; y <= 112; y += 1) {
    const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
    const tLow = Math.max(0, (112 - y) / 9);
    const tHigh = 1 - tLow;
    const npcAntSweep = tLow * tLow * 1.25 + tLow * 1.05;
    const cx = armCxR * sgn;
    const cz = armCz;

    const cuff = y <= 104 || y >= 111;
    const inRxLatBase = armRx + (y >= 109 ? 2.40 : 1.98);
    const inRxLatRear = armRx + (y >= 109 ? 2.52 : 2.10);
    const inRxMed = armRx + 1.05;
    const inFront = armFront + (y >= 107 ? 2.15 : 1.78) + npcAntSweep;
    const inBackBase = armBack + 0.92 + tHigh * 0.85;
    const inBackOuter = armBack + 1.08 + tHigh * 1.12;
    const wall = cuff ? 1.18 : 1.06;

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

        const col = cuff
          ? scaleMottle(sw.brass, x, y, z, 0.04)
          : scaleMottle(y % 3 === 0 ? sw.scale : sw.hideShade, x, y, z, 0.06);
        put(x, y, z, col, cuff ? 'brass' : 'scale', faBone, faReg);
      }
    }
  }

  // Curved bone wrist spikes anchored directly on outer forearm gauntlet (y = 105..107, preserves 0.78m span)
  for (let k = 0; k <= 5; k += 1) {
    const sx = Math.round(-0.5 + sgn * (34.2 + k * 0.85));
    const sy = 105 + (k >= 3 ? 1 : 0);
    const sz = 1 + (k >= 4 ? -1 : 0);
    put(sx, sy, sz, k >= 3 ? sw.spikeTip : sw.spike, 'scale', faBone, faReg);
    if (k <= 2) put(sx, sy - 1, sz, sw.spikeBase, 'scale', faBone, faReg);
  }
}

function assembleWearable(options) {
  const pal = resolveJerkinColors(options);
  const sw = pal.sw;
  const occ = new Map();

  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 93 || iy > 150 || Math.abs(ix) > 40 || Math.abs(iz) > 22) return;
    const key = `${ix},${iy},${iz}`;
    occ.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  for (let y = 93; y <= 144; y += 1) {
    traceTorsoSlice(put, sw, y);
  }

  // Curved pale salamander bone spikes anchored cleanly on outer deltoid sleeve surface (|x| >= 28.5) and dorsal shoulder ridge (chest)
  const spikeDefs = [
    { bx: 28.5, by: 138.5, bz: -0.5, len: 5.5, rise: 4.8, sweep: -2.4, onChest: false },
    { bx: 29.0, by: 135.5, bz: -4.0, len: 5.0, rise: 3.6, sweep: -2.6, onChest: false },
    { bx: 14.5, by: 144.0, bz: -6.5, len: 4.5, rise: 3.5, sweep: -2.5, onChest: true },
  ];
  for (const side of [-1, 1]) {
    wrapSleeveTube(put, sw, side);
    for (const def of spikeDefs) {
      carveSpikeArc(put, sw, side, def);
    }
  }

  // Group voxels by bone
  const byBone = new Map();
  for (const v of occ.values()) {
    let list = byBone.get(v.bone);
    if (!list) {
      list = [];
      byBone.set(v.bone, list);
    }
    list.push(v);
  }

  const wearableParts = [];
  for (const bone of BOUND_BONES) {
    const voxels = byBone.get(bone);
    if (voxels && voxels.length > 0) {
      wearableParts.push({ bone, voxels });
    }
  }

  return {
    pal,
    wearable: {
      id: JERKIN_ID,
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
  };
}

function fillCraftGrid(wearable, lodLevel) {
  const matIdx = new Map();
  JERKIN_MATS.forEach((m, i) => matIdx.set(m, i + 1));
  const grid = new VoxelCraftGrid(84, 72, 48, { voxelSizeMeters: VOXEL_M, materialKeys: JERKIN_MATS });
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (v.y & 1)) continue;
      const gx = v.x + 42;
      const gy = v.y - 84;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 84 && gy >= 0 && gy < 72 && gz >= 0 && gz < 48) {
        grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const { pal, wearable } = assembleWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = fillCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: JERKIN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
