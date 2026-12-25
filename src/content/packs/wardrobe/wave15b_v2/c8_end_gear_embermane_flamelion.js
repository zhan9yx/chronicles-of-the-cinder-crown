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

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [89, 0, -0.1, 17.1, 8.6, 10.2],
  [94, 0, -0.1, 17.2, 8.9, 10.2],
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

// Right-side (+X) HeroBody reference arm rings (cm); mirrored cleanly for left (-X)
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

function forgeTone(hex, x, y, z, amp = 0.04) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  return scaleLinearHex(hex, 1 + (h / 4) * amp) & 0xffffff;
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
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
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
    const key = `${ix},${iy},${iz}`;
    if (!store.has(key)) store.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };
  const set = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x); const iy = Math.round(y); const iz = Math.round(z);
    if (iy < 93) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Obsidian cuirass + brass lion-head chest relief + magma fissures + split hip tassets
  // + snug shadowed ember-tipped lion-mane ruff (y=93..150: spine y=93..115, chest y=116..150)
  for (let y = 93; y <= 150; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isTasset = y <= 98;
    const isChest = y >= 116 && y <= 140;
    const isManeZone = y >= 143;
    const bone = y <= 115 ? 'spine' : 'chest';
    const chestSculpt = isChest ? Math.sin(((y - 116) / 24) * Math.PI) * 1.15 : 0;

    let clearX = 1.15;
    let clearF = 1.32;
    let clearB = 1.35;
    let wall = 1.32;
    if (isTasset) {
      clearX = 1.30;
      clearF = 1.24;
      clearB = 1.28;
      wall = 1.28;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.28;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.22;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.20;
    } else if (y <= 144) {
      clearX = 0.84;
      clearF = 0.84;
      clearB = 0.85;
      wall = 1.18;
    } else {
      // Snug inner collar behind neck so spiky outward mane ruff is shadowed (< 37mm p90, < 56mm max)
      clearX = 0.74;
      clearF = 0.74;
      clearB = 0.76;
      wall = 1.16;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const maneT = isManeZone ? (y - 143) / 7 : 0;
    const maneFlare = isManeZone ? (y <= 148 ? 1.20 + Math.sin(maneT * Math.PI) * 1.95 : 0.90 - (y - 148) * 0.35) : 0;

    const zLo = Math.floor(cz - inBack - wall - maneFlare - 6);
    const zHi = Math.ceil(cz + inFront + wall + chestSculpt + 5);
    const xLo = Math.floor(-(inRx + wall + maneFlare) - 2);
    const xHi = Math.ceil((inRx + wall + maneFlare) + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (isTasset) {
          const hipPeak = Math.exp(-(((y - 90.0) / 6.5) ** 2));
          const hipCorner = Math.exp(-(((ax - 13.5) / 3.5) ** 2)) * Math.exp(-(((y - 92.0) / 3.8) ** 2)) * 0.75;
          frontEase = (y >= 96 ? (y - 95) * 0.55 : 0.12) * spineW;
          backEase = (0.72 + hipPeak * 2.75 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW + hipCorner;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.55) * spineW;
        } else if (y <= 135) {
          frontEase = (y <= 124 ? 1.45 : 0.65) * chestW;
          backEase = (y <= 131 ? 1.75 : 0.95) * chestW;
        } else if (y <= 143) {
          backEase = 0.58 * chestW;
        }

        // Outward sculptural thickness: pectoral relief on chest, spiky mane ruff tapering cleanly inside armhole edge
        const ang = Math.atan2(dz, dx);
        const isManeArc = isManeZone && dz < 0.8;
        const maneW = isManeArc ? Math.max(0, 1 - (ax / 13.0) ** 2) : 0;
        const spike = isManeArc && y >= 144 && y <= 149 ? Math.abs(Math.sin(ang * 8)) * (y <= 147 ? 1.80 : 1.10) * maneW : 0;
        const outAddX = isManeArc ? (maneFlare * 0.45 + spike * 0.45) * maneW : 0;
        const outAddB = isManeArc ? (maneFlare * maneW + spike) : (isChest ? chestSculpt * 0.65 : 0);
        const outAddF = isChest ? chestSculpt * Math.max(0, 1 - (ax / 14.0) ** 2) : 0;

        const effInF = inFront + frontEase;
        const effOutF = effInF + wall + outAddF;
        const effInB = inBack + backEase;
        const effOutB = effInB + wall + outAddB;
        const outRx = inRx + wall + outAddX;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open front arc on mane ruff (y>=145) so head/neck/jaw stay unobstructed
        if (y >= 145 && dz > -0.5) continue;
        // Open U-neckline on upper front chest
        if (y >= 138 && dz > 1.0 && ax < 4.5 + (y - 138) * 0.92) continue;
        // Split front & back tasset gaps clearing thighs & cinder_tiefling tail
        if (isTasset && ((dz < 0 && ax <= 4.3) || (dz >= 0 && y <= 96 && ax < 3.4))) continue;
        // Full-height elliptical armholes on chest sides (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=93..115) clearing halfling/gnome arms
        if (y >= 93 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;

        const isBack = dz < -1.5;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (isBack ? 'BACK' : 'ABDOMEN');

        // Layered spiky ember-tipped lion-mane ruff (y>=143 on back/sides)
        if (isManeArc && (y >= 145 || qI > 1.32 || isBack)) {
          const isOuterTip = y >= 146 && spike > 1.10 && qO > 0.78;
          const isCollarBase = y === 143 && qI < 1.32;
          let col = isOuterTip ? (y > 149 ? p.flameHot : p.flame) : (qO > 0.75 ? p.maneLight : (y % 2 === 0 ? p.mane : p.maneDark));
          let mat = isOuterTip ? 'emissive_rune' : 'fur';
          if (isCollarBase) {
            col = p.brassDk;
            mat = 'brass';
          }
          set(x, y, z, forgeTone(col, x, y, z, 0.045), mat, bone, isBack ? 'BACK' : 'CHEST');
          continue;
        }

        const lionDist = Math.hypot(dx, y - 127);
        const isLionMask = isChest && !isBack && dz > 8.0 && lionDist <= 6.2;
        const isEmberCross = isChest && !isBack && dz > 8.0 && (
          (ax <= 1.1 && y >= 122 && y <= 132) ||
          (Math.abs(y - 127) <= 1.0 && ax <= 3.5)
        );
        const isBackMagma = isBack && ax <= 1.1 && y >= 112 && y <= 138;
        const isBrassTrim = y === 98 || y === 104 || y === 115 || (isTasset && (y === 93 || Math.abs(ax - 4.3) <= 1.2));
        const isCollarRim = y >= 138 && dz > 0 && Math.abs(ax - (4.8 + (y - 138) * 0.92)) <= 1.4;
        const isYokePlate = y >= 141 && y <= 144 && ax >= 7.5 && ax <= 15.5;

        let col = (y % 5 === 0) ? p.obsHi : (isBack ? p.obsDk : p.obs);
        let mat = 'forged_metal';
        if (isEmberCross || isBackMagma) {
          col = (ax < 0.7 && y % 2 === 0) ? p.flameHot : p.flame;
          mat = 'emissive_rune';
        } else if (isLionMask) {
          col = lionDist > 4.5 ? p.brassHi : p.brass;
          mat = 'brass';
        } else if (isBrassTrim || isCollarRim || (isYokePlate && y === 142)) {
          col = (y === 104 || isCollarRim) ? p.brassHi : p.brassDk;
          mat = 'brass';
        }
        add(x, y, z, forgeTone(col, x, y, z, 0.04), mat, bone, region);
      }
    }
  }

  // 2. Segmented upper-arm vambraces & domed leonine ember-crested pauldrons (upperArm.L / upperArm.R, y=112..141)
  // Zero solid shoulder.L/R voxel bricks!
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `upperArm.${side}`;
    const region = `UPPER_ARM_${side}`;
    for (let y = 112; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPauldron = y >= 134;
      const pT = isPauldron ? (y - 134) / 7 : 0;
      const pauldronFlare = isPauldron ? Math.sin(pT * Math.PI) * 1.15 + 0.45 : 0;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + (isPauldron ? 0.82 : 0.70);
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54 + elbowEase * 0.35;
      const wall = isPauldron ? 1.32 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall + pauldronFlare;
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
          const rOutX = rInX + wall + (isOuter ? pauldronFlare * 0.55 : 0);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall * (isPauldron ? 0.92 : 1.0);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Clear torso ribcage/axilla across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          if (isPauldron) {
            const isCrest = y >= 137 && Math.abs(dz) <= 1.2 && isOuter && qO >= 0.72;
            const isRim = y === 134 || y === 141 || qO >= 0.88;
            const col = isCrest ? (y % 2 === 0 ? p.flameHot : p.flame) : (isRim ? p.brass : p.obsHi);
            const mat = isCrest ? 'emissive_rune' : (isRim ? 'brass' : 'forged_metal');
            add(x, y, z, forgeTone(col, x, y, z, 0.035), mat, bone, region);
          } else {
            const isTrim = y === 112 || y === 113 || y === 120 || y === 128;
            add(x, y, z, forgeTone(isTrim ? p.brass : p.obs, x, y, z, 0.04), isTrim ? 'brass' : 'forged_metal', bone, region);
          }
        }
      }
    }
  }

  // 3. Ember-trimmed forearm gauntlets (forearm.L / forearm.R, y=104..111)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `forearm.${side}`;
    const region = `FOREARM_${side}`;
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + 1.04 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.32;
      const inBackOuter = armBack + 1.64;
      const wall = 1.16;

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

          // Clear halfling/gnome abdomen on medial forearm
          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          const isEmber = (y === 106 || y === 107) && Math.abs(dz) < 1.3 && isOuter;
          const isBrass = y === 104 || y === 109 || y === 111;
          const col = isEmber ? p.flame : (isBrass ? p.brassHi : p.obsDk);
          const mat = isEmber ? 'emissive_rune' : (isBrass ? 'brass' : 'forged_metal');
          add(x, y, z, forgeTone(col, x, y, z, 0.035), mat, bone, region);
        }
      }
    }
  }

  const buckets = new Map();
  for (const v of store.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']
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
