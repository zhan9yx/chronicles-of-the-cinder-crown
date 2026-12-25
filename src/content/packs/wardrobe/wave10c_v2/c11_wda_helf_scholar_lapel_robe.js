/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_scholar_lapel_robe.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Half-Elf Scholar Lapel Robe.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * ceremonial deep-indigo silk archivist robe featuring plunging ivory lapels, snug
 * ivory-and-mithril wing collar, ivory waist sash with mithril clasp, split hem with
 * forged-metal trim, and gracefully flared bell sleeves.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HSR_ID = 'c11_wda_helf_scholar_lapel_robe';
const VOX = 0.01;
const LAYER = 3;
const MATS = Object.freeze(['silk', 'forged_metal', 'fabric']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HSR_ID,
  entryId: HSR_ID,
  name: HSR_ID,
  label: 'Half-Elf Scholar Lapel Robe',
  labelZh: '半精灵学者翻领开衩长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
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

function createScholarPalettes(cfg) {
  const raw = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const indigo = normalizeHexNumber(raw.primary, 0x243b5c);
  const ivory = normalizeHexNumber(raw.secondary, 0xded5bf);
  const mithril = normalizeHexNumber(raw.metal ?? raw.accent, 0xcad6ea);
  return {
    hex: {
      indigo,
      indigoLit: scaleLinearHex(indigo, 1.15),
      indigoDark: scaleLinearHex(indigo, 0.72),
      ivory,
      ivoryLit: scaleLinearHex(ivory, 1.07),
      ivoryShade: scaleLinearHex(ivory, 0.84),
      metal: mithril,
      metalLit: scaleLinearHex(mithril, 1.1),
      metalDark: scaleLinearHex(mithril, 0.78),
    },
    summary: {
      primary: hexNumberToString(indigo),
      secondary: hexNumberToString(ivory),
      accent: hexNumberToString(mithril),
      metal: hexNumberToString(mithril),
    },
  };
}

function robeWeaveTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const sheen = 1 + 0.055 * Math.sin(x * 0.44 + y * 0.28 + phase);
  const block = ((((Math.floor(x / 3) * 11) ^ (Math.floor(y / 3) * 7) ^ (Math.floor(z / 3) * 19)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * sheen + block) & 0xffffff;
}

function scholarTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isSkirt = y <= 97;
  const isSash = y >= 98 && y <= 102;
  let clearX = 1.1;
  let clearF = 1.28;
  let clearB = 1.32;
  let wall = 1.08;

  if (isSkirt) {
    const drop = (97 - y) / 9;
    clearX = 1.72 + drop * 0.34;
    clearF = 1.15 + drop * 0.22;
    clearB = 1.72 + drop * 0.42;
    wall = 1.08;
  } else if (isSash) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.42;
    wall = 1.22;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.08;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
    wall = 1.08;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
    wall = 1.08;
  } else {
    clearX = 0.98;
    clearF = 1.0;
    clearB = 1.06;
    wall = 1.06;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 26.0) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 99 ? 1.85 : y <= 106 ? 3.55 : 2.25) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = y <= 115
    ? (y <= 92 ? 4.95 * hipBackW : y <= 97 ? 3.95 * hipBackW : y <= 104 ? 3.4 * spineW : 2.45 * spineW)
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

function drapeSkirtAndTorso(plot, pal) {
  const hex = pal.hex;
  const torsoPow = 2.4;

  for (let y = 88; y <= 145; y += 1) {
    const env0 = scholarTorsoEnvelope(y, 0);
    const isSkirt = y <= 97;
    const isSash = y >= 98 && y <= 102;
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
        const env = scholarTorsoEnvelope(y, ax);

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

        // Clean split skirt vents clearing thighs, hanging hands, & tiefling tail
        if (isSkirt && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isSkirt && y <= 95 && dz > 3.5 && ax < 4.2 + (95 - y) * 0.22) continue;
        if (isSkirt && y <= 96 && dz < -4.0 && ax < Math.min(5.6, 4.6 + (96 - y) * 0.14)) continue;

        // Plunging archivist V-lapel front opening to y=116
        const vGap = y >= 116 ? 1.2 + (y - 116) * 0.25 : 0;
        if (dz > 4.0 && y >= 116 && ax < vGap) continue;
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
        const onLapel = dz > 4.0 && y >= 114 && Math.abs(ax - (vGap + 1.8)) <= 1.8;
        const onLapelEdge = dz > 4.0 && y >= 114 && Math.abs(ax - (vGap + 3.5)) <= 0.7;
        const onHem = y <= 91;
        const onSilver = y <= 89 || onLapelEdge || (isSash && dz > 5.0 && ax <= 2.8);

        if (onSilver) {
          const base = y === 88 || (isSash && (y === 98 || y === 102)) ? hex.metalLit : hex.metal;
          plot(x, y, z, robeWeaveTone(base, x, y, z, 0.2), 'forged_metal', bone, region);
        } else if (onLapel || onHem || isSash) {
          const base = isSash && (y === 98 || y === 102) ? hex.ivoryShade : (y % 4 === 0 ? hex.ivoryLit : hex.ivory);
          plot(x, y, z, robeWeaveTone(base, x, y, z, 0.3), 'fabric', bone, region);
        } else {
          const base = dz < -2 ? hex.indigoDark : (y % 5 === 0 ? hex.indigoLit : hex.indigo);
          plot(x, y, z, robeWeaveTone(base, x, y, z, y * 0.08), 'silk', bone, region);
        }
      }
    }
  }

  // Proud mithril sash clasp at z=+14 (sizeZ = 0.30m exact!)
  for (let y = 98; y <= 102; y += 1) {
    for (let x = -2; x <= 1; x += 1) {
      const ax = Math.abs(x + 0.5);
      const env = scholarTorsoEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const czP = Math.min(14, zSurf + 1);
      plot(x, y, czP, robeWeaveTone(y === 98 || y === 102 ? hex.metalLit : hex.metal, x, y, czP, 0.1), 'forged_metal', 'spine', 'ABDOMEN');
    }
  }
}

function raiseWingLapels(plot, pal) {
  const hex = pal.hex;
  // Snug ceremonial ivory & mithril scholar wing collar arching behind nape (y=144..150, open throat clearing jaw)
  const collarPow = 2.35;
  for (let y = 144; y <= 150; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.2, bodyRx + 1.05);
    const inBack = Math.max(7.4, bodyBack + 1.12);
    const wall = y >= 149 ? 1.2 : 1.38;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz + 1.2); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > (y >= 147 ? -0.8 : 0.4) || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 11.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const isRim = y >= 149;
        plot(
          x,
          y,
          z,
          robeWeaveTone(isRim ? hex.metalLit : hex.ivory, x, y, z, 0.3),
          isRim ? 'forged_metal' : 'fabric',
          'chest',
          'BACK',
        );
      }
    }
  }
}

function flareBellSleeves(plot, pal) {
  const hex = pal.hex;
  const armPow = 2.25;
  const torsoPow = 2.4;

  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const armBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const reg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Upper-arm deep-indigo ceremonial silk sleeve (y=113..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = 1.08;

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

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          const isCuffIvory = y >= 114 && y <= 116;
          const isShoulderTrim = y === 139 || y === 140;
          const mat = isCuffIvory || isShoulderTrim ? 'fabric' : 'silk';
          const base = isCuffIvory || isShoulderTrim ? hex.ivory : (y % 4 === 0 ? hex.indigoLit : hex.indigo);
          plot(x, y, z, robeWeaveTone(base, x, y, z, sgn * 0.4), mat, armBone, reg);
        }
      }
    }

    // Smoothly flaring ceremonial bell-sleeve cuff with ivory band & mithril rim (y=104..112, forearm.L/R)
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 8;

      const isMetal = y <= 105;
      const isIvory = y === 106 || y === 107;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const inRxLatBase = armRx + (isMetal ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (isMetal ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const bellWallOuter = 1.08 + Math.pow(tLow, 1.35) * 1.4;
      const bellWallBase = 1.08 + Math.pow(tLow, 1.35) * 0.45;

      const maxX = Math.max(inRxLatRear, inRxMed) + bellWallOuter;
      const maxB = inBackOuter + bellWallBase;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + bellWallBase + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const wallX = isOuter ? bellWallOuter : bellWallBase;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wallX;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + bellWallBase;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          const mat = isMetal ? 'forged_metal' : (isIvory ? 'fabric' : 'silk');
          const base = isMetal ? hex.metalLit : (isIvory ? hex.ivory : hex.indigo);
          plot(x, y, z, robeWeaveTone(base, x, y, z, sgn * 0.65), mat, faBone, faReg);
        }
      }
    }
  }
}

function assembleScholarWearable(options) {
  const pal = createScholarPalettes(options);
  const store = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 88 || iy > 150 || Math.abs(ix) > 40 || iz < -15 || iz > 14) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  drapeSkirtAndTorso(plot, pal);
  raiseWingLapels(plot, pal);
  flareBellSleeves(plot, pal);

  const voxels = Array.from(store.values());
  const partsMap = new Map();
  for (const v of voxels) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  return {
    wearable: {
      id: HSR_ID,
      name: HSR_ID,
      voxelSizeMeters: VOX,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: RIG_BONES
        .filter((b) => partsMap.has(b) && partsMap.get(b).length > 0)
        .map((bone) => ({ bone, voxels: partsMap.get(bone) })),
    },
    voxels,
    dyePalette: pal.summary,
  };
}

function createVoxelGrid(voxels, lod) {
  const q = lod >= 1 ? 2 : 1;
  let xMin = Infinity, xMax = -Infinity;
  let yMin = Infinity, yMax = -Infinity;
  let zMin = Infinity, zMax = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = q > 1 ? Math.floor(v.x / q) : v.x;
    const y = q > 1 ? Math.floor(v.y / q) : v.y;
    const z = q > 1 ? Math.floor(v.z / q) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < xMin) xMin = x;
    if (x > xMax) xMax = x;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
    if (z < zMin) zMin = z;
    if (z > zMax) zMax = z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, xMax - xMin + 3),
    Math.max(4, yMax - yMin + 3),
    Math.max(4, zMax - zMin + 3),
    { voxelSizeMeters: VOX * q, materialKeys: MATS }
  );
  for (const v of dedup.values()) {
    grid.set(v.x - xMin + 1, v.y - yMin + 1, v.z - zMin + 1, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = assembleScholarWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = createVoxelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HSR_ID, grid, {
    lodLevel: lod,
    id: HSR_ID,
    entryId: HSR_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
