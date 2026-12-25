/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_whitefur_apehide_hunting_coat.js
 * Wave-27A V3 Hero Garment: Frostcrest Apehide Hunter Coat (upper_outfit / outer_top / L2).
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * frost-grey apehide hunting coat bound by crimson crossed harness straps and waist belt
 * with aged-brass buckle, pale ivory glaze deltoid shoulder caps with brass rims, standing
 * fur-lined collar, and segmented apehide sleeves with crimson-and-brass forearm cuffs.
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

const COAT_ID = 'c11_mhg_whitefur_apehide_hunting_coat';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['fur', 'fabric', 'glaze', 'brass']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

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
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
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

function furGrainTone(hex, x, y, z, phase = 0) {
  const strand = ((x * 3 + z) & 3) === 0 ? 0.95 : 1.03;
  const layer = (y & 3) === 0 ? 0.96 : 1.02;
  const tuft = 1 + 0.06 * Math.sin(x * 0.52 + y * 0.31 + phase);
  const hash = ((((Math.floor(x / 2) * 73856093) ^ (Math.floor(y / 2) * 19349663) ^ (Math.floor(z / 2) * 83492791)) >>> 0) % 7 - 3) * 0.014;
  return scaleLinearHex(hex, strand * layer * tuft + hash) & 0xffffff;
}

function coatTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isHem = y <= 96;
  const isBelt = y >= 97 && y <= 102;
  let clearX = 1.1;
  let clearF = 1.25;
  let clearB = 1.28;
  let wall = 1.12;

  if (isHem) {
    const drop = (96 - y) / 6;
    clearX = 1.65 + drop * 0.28;
    clearF = 1.18 + drop * 0.12;
    clearB = 1.72 + drop * 0.35;
    wall = 1.06;
  } else if (isBelt) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.42;
    wall = 1.22;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.38;
    clearB = 1.44;
    wall = 1.06;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
    wall = 1.06;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
    wall = 1.06;
  } else {
    clearX = 0.96;
    clearF = 0.98;
    clearB = 1.05;
    wall = 1.04;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 24.5) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.25 : y <= 107 ? 3.45 : 2.3) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = y <= 115
    ? (y <= 92 ? 4.95 * hipBackW : y <= 97 ? 4.35 * hipBackW : y <= 104 ? 3.5 * spineW : 2.5 * spineW)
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

function createCoatSectionBuilder(bank) {
  const cells = new Map();

  function addVox(x, y, z, bone, region, material, color) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 90 || iy > 147 || Math.abs(ix) > 38 || iz < -17 || iz > 13) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }

  function buildTorsoShell() {
    const torsoPow = 2.4;
    for (let y = 90; y <= 145; y += 1) {
      const env0 = coatTorsoEnvelope(y, 0);
      const isHem = y <= 93;
      const isBelt = y >= 97 && y <= 102;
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
          const env = coatTorsoEnvelope(y, ax);

          const rOutZ = dz >= 0 ? env.outFront : env.outBack;
          const rInZ = dz >= 0 ? env.inFront : env.inBack;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (ax / env.outRx) ** torsoPow + nzO ** torsoPow;
          if (qO > 1.0) continue;
          const qI = (ax / env.inRx) ** torsoPow + nzI ** torsoPow;
          if (qI < 1.0) continue;

          // Keep clean Z bounds (z in [-15..13] => sizeZ = 0.29m, +3.6% vs 0.28m baseline)
          if (z < -15 || z > 13) continue;

          // Split lower hem vents clearing thighs, hanging hands, & tiefling tail
          if (y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
          if (y <= 95 && dz > 3.5 && ax < 4.4 + (95 - y) * 0.25) continue;
          if (y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue;

          // Open V-collar front at top of chest (visible crimson lining on rim)
          const collarGap = y >= 136 ? 1.5 + (y - 136) * 0.68 : 0;
          if (dz > 2.0 && y >= 136 && ax < collarGap) continue;
          if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

          // Clean elliptical armholes & lower ribcage arm channels (no torso-vs-arm crossing)
          if (y >= 116 && y <= 145) {
            const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
            const zLoArm = -6.8 - armArch * 1.4;
            const zHiArm = 5.4 + armArch * 1.4;
            const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
            if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
          }
          if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

          const region = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
          const isFront = dz > 3.5;

          // Crossed crimson harness straps, collar rim, brass belt buckle & shoulder yoke accents
          const onStrap = y >= 114 && y <= 138 && isFront && (
            Math.abs((y - 126) - dx * 0.72) <= 1.25 ||
            Math.abs((y - 126) + dx * 0.72) <= 1.25
          );
          const onStrapCenterStud = onStrap && ax <= 1.8 && Math.abs(y - 126) <= 1.5;
          const onCollarRim = isFront && y >= 136 && Math.abs(ax - (collarGap + 1.1)) <= 1.15;
          const onBeltBuckle = isBelt && isFront && ax <= 2.6 && y >= 98 && y <= 101;
          const onBand = !isBelt && !isHem && y % 9 === 0 && !isFront;
          const onBackSeam = dz < -3.5 && ax <= 1.2 && y >= 103 && y <= 142;
          const onUpperYokeTrim = y >= 140 && y <= 143 && ax >= 9.5 && ax <= 14.5 && dz < 3.0;

          let mat = 'fur';
          let baseHex = (y % 4 === 0) ? bank.furHi : bank.furMid;
          if (onBeltBuckle || onStrapCenterStud) {
            mat = 'brass';
            baseHex = (y === 98 || y === 101 || ax >= 1.8) ? bank.brassHi : bank.brassLo;
          } else if (onUpperYokeTrim) {
            mat = y === 140 ? 'brass' : 'glaze';
            baseHex = y === 140 ? bank.brassLo : bank.ivoryHi;
          } else if (isBelt || onStrap || onCollarRim) {
            mat = 'fabric';
            baseHex = (y === 97 || y === 102) ? bank.crimLo : bank.crimMid;
          } else if (isHem || onBand || onBackSeam) {
            mat = 'fur';
            baseHex = isHem && y === 93 ? bank.slateLo : bank.slateHi;
          }
          addVox(x, y, z, bone, region, mat, furGrainTone(baseHex, x, y, z, y * 0.12));
        }
      }
    }

    // Standing frost-fur collar arching snugly behind nape (y=144..147, chest/BACK)
    const collarPow = 2.35;
    for (let y = 144; y <= 147; y += 1) {
      const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
      const inRx = bodyRx + 0.92;
      const inBack = bodyBack + 0.98;
      const wall = y === 147 ? 1.15 : 1.25;
      const outRx = inRx + wall;
      const outBack = inBack + wall;
      for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz - 2.0); z += 1) {
        const dz = z + 0.5 - cz;
        if (dz > -2.5 || z < -15) continue;
        for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
          const ax = Math.abs(x + 0.5);
          if (ax > 9.5) continue;
          const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
          if (qO > 1.0) continue;
          const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
          if (qI < 1.0) continue;
          const isRim = y === 147;
          const mat = isRim ? 'fabric' : 'fur';
          const hex = isRim ? bank.crimMid : (y === 146 ? bank.furHi : bank.furMid);
          addVox(x, y, z, 'chest', 'BACK', mat, furGrainTone(hex, x, y, z, 0.4));
        }
      }
    }
  }

  function buildArmSleeve(sgn) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faBone = `forearm.${side}`;
    const faReg = `FOREARM_${side}`;
    const armPow = 2.25;
    const torsoPow = 2.4;

    // 1. Upper-arm apehide sleeve (y=113..140) topped with pale ivory glaze ape-bone deltoid cap (y=134..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isBoneCap = y >= 134;
      const isBrassBand = y === 134 || y === 140;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isBoneCap ? 1.22 : 1.08;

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

          // Keep medial sleeve strictly clear of torso ribcage/axilla across narrow & compact races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          let mat = 'fur';
          let hex = bank.furMid;
          if (isBrassBand) {
            mat = 'brass';
            hex = y === 134 ? bank.brassHi : bank.brassLo;
          } else if (isBoneCap) {
            const onCapRidge = isOuter && Math.abs(dz) < 1.3;
            mat = onCapRidge ? 'brass' : 'glaze';
            hex = onCapRidge ? bank.brassHi : (y >= 138 ? bank.ivoryHi : bank.ivoryLo);
          } else if (y <= 116) {
            mat = 'fur';
            hex = bank.slateHi;
          } else {
            const isOuterFlute = isOuter && Math.abs(dz) < 1.1;
            mat = isOuterFlute ? 'fabric' : 'fur';
            hex = isOuterFlute ? bank.crimMid : (y % 4 === 0 ? bank.furHi : bank.furMid);
          }
          addVox(x, y, z, uaBone, uaReg, mat, furGrainTone(hex, x, y, z, sgn * 0.35));
        }
      }
    }

    // 2. Forearm hunting cuff with brass band, crimson wrap & slate fur trim (y=107..112)
    for (let y = 107; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 5;

      const isBrassBand = y === 110 || y === 107;
      const isFurEdge = y === 111 || y === 112;
      const npcAntSweep = tLow * tLow * 0.8 + tLow * 0.6;
      const inRxLatBase = armRx + (y <= 108 ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (y <= 108 ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.28) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const wall = isBrassBand ? 1.24 : 1.1;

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

          // Keep medial forearm clear of hips/waist on compact races (halfling/gnome)
          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          let mat = 'fabric';
          let hex = bank.crimMid;
          if (isBrassBand) {
            mat = 'brass';
            hex = y === 110 ? bank.brassHi : bank.brassLo;
          } else if (isFurEdge) {
            mat = 'fur';
            hex = y === 111 ? bank.slateHi : bank.furLo;
          } else {
            mat = 'fabric';
            hex = y === 108 ? bank.crimHi : bank.crimMid;
          }
          addVox(x, y, z, faBone, faReg, mat, furGrainTone(hex, x, y, z, sgn * 0.65));
        }
      }
    }
  }

  return {
    compile() {
      buildTorsoShell();
      buildArmSleeve(-1);
      buildArmSleeve(1);
      const buckets = new Map();
      for (const v of cells.values()) {
        if (!buckets.has(v.bone)) buckets.set(v.bone, []);
        buckets.get(v.bone).push(v);
      }
      return RIG_BONES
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
  const dedup = new Map();
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
      const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
      const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
      const key = `${x},${y},${z}`;
      if (dedup.has(key)) continue;
      dedup.set(key, { x, y, z, color: v.color, material: v.material });
      all.push({ x, y, z, color: v.color, material: v.material });
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: CELL_M * stride, materialKeys: MAT_PALETTE }
  );
  for (const v of all) {
    const mIdx = MAT_PALETTE.indexOf(v.material) + 1;
    grid.set(
      v.x - minX + 1,
      v.y - minY + 1,
      v.z - minZ + 1,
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
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_PALETTE.length },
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
