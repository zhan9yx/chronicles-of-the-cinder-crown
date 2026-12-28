/**
 * @file src/content/packs/wardrobe/wave15c_v2/c8_end_gear_obsidian_magmaape.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Obsidian Magma-Ape Heavy Cuirass.
 * Heavy volcanic obsidian plate cuirass with glowing magma chest ribs, terraced
 * basalt shoulder pauldrons, open lined gorget, segmented faulds, and banded sleeves.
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

const ITEM_ID = 'c8_end_gear_obsidian_magmaape';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['forged_metal', 'stone', 'emissive_rune', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Obsidian Magma-Ape Heavy Cuirass',
  labelZh: '黑曜重战衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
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

function resolveMagmaPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(s.primary, 0x201d24);
  const basalt = normalizeHexNumber(s.secondary, 0x3e3740);
  const magma = normalizeHexNumber(s.accent, 0xff5a1f);
  const bronze = normalizeHexNumber(s.metal, 0xc2803a);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(basalt),
    accent: hexNumberToString(magma),
    metal: hexNumberToString(bronze),
    swatches: {
      obsDark: scaleLinearHex(obsidian, 0.78),
      obsMid: obsidian,
      obsLit: scaleLinearHex(obsidian, 1.32),
      basDark: scaleLinearHex(basalt, 0.80),
      basMid: basalt,
      basLit: scaleLinearHex(basalt, 1.24),
      magmaCore: 0xffd268,
      magmaHot: 0xff8228,
      magmaMid: magma,
      magmaDeep: scaleLinearHex(magma, 0.65),
      brzDark: scaleLinearHex(bronze, 0.75),
      brzMid: bronze,
      brzBright: scaleLinearHex(bronze, 1.25),
      lining: 0x4b2a1e,
      liningShade: 0x361d14,
    },
  };
}

function jitterTone(baseHex, x, y, z, step) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 5;
  const mul = 1 + (h - 2) * step;
  return scaleLinearHex(baseHex, mul) & 0xffffff;
}

function carveWearableCuirass(options) {
  const pal = resolveMagmaPalette(options);
  const sw = pal.swatches;
  const placed = new Map();

  const setVox = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    placed.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const cx = -0.5;
  const czOrigin = -0.5;
  const torsoPow = 2.4;
  const armPow = 2.25;

  // 1) Volcanic obsidian plate cuirass, abdominal lames & segmented faulds (y = 88..146)
  // Tailored to HeroBody superellipse (p = 2.40) so all 12 eligible races pass at [0,0,0] push
  // with crisp Z bounds (sizeZ ~ 0.32..0.33m, within +/-8% of baseline 0.32m).
  for (let y = 88; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, Math.max(89, y));
    const bone = y <= 115 ? 'spine' : 'chest';
    const inFauld = y <= 98;
    const inAbdomen = y >= 99 && y <= 115;

    let clearX = 1.25;
    let clearF = 1.40;
    let clearB = 1.42;
    let wall = 1.38;

    if (inFauld) {
      const tierBump = (y % 4 === 0) ? 0.35 : 0;
      clearX = 1.35 + tierBump;
      clearF = 1.55 + tierBump;
      clearB = 1.65 + tierBump * 0.5;
      wall = 1.32;
    } else if (inAbdomen) {
      clearX = 1.40;
      clearF = 1.42;
      clearB = 1.45;
      wall = 1.35;
    } else if (y <= 128) {
      clearX = 1.18;
      clearF = 1.48;
      clearB = 1.48;
      wall = 1.48;
    } else if (y <= 139) {
      clearX = 1.08;
      clearF = 1.18;
      clearB = 1.22;
      wall = 1.45;
    } else {
      clearX = 1.04;
      clearF = 1.08;
      clearB = 1.14;
      wall = 1.35;
    }

    const inRx = Math.max(bodyRx + clearX, inFauld ? 18.4 : 0);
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
          ? (isMidBelly ? 3.45 : (inFauld ? 1.75 : 2.35)) * spineW
          : (y <= 125 ? 1.55 * chestW : 0);
        const backBoostB = inFauld
          ? (3.55 + Math.max(0, 98 - y) * 0.08) * spineBackW
          : (inAbdomen
            ? (y <= 103 ? 3.15 : 2.45) * spineBackW
            : (y <= 132 ? 1.55 * chestW : (y <= 139 ? 0.90 * chestW : 0)));

        const effInX = (inFauld && dz < -4.0) ? Math.max(inRx + 1.50, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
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

        // Open front V-notch & gorget throat cutout (y >= 141)
        if (y >= 141 && dz > 2.0 && ax < (y - 139) * 1.15) continue;
        if (y >= 144 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.8) continue;

        // Wide armhole clearance window & waist arm channels (y = 98..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        // Fauld front thigh split, lateral arm-clearance slits & center-back tail vent keyhole (y <= 97)
        if (inFauld && dz > 3.0 && y <= 94) continue;
        if (inFauld && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;

        if (inFauld) {
          const isBelt = y >= 96;
          const isBeltBuckle = isBelt && dz > 7.5 && ax <= 3.5;
          const isHem = y === 88 || (y === 95 && dz > 3.0) || (y <= 96 && dz < -4.0 && ax < 5.3);
          if (isBeltBuckle) {
            setVox(x, y, z, ax <= 1.3 && y === 97 ? sw.magmaCore : sw.brzBright, ax <= 1.3 && y === 97 ? 'emissive_rune' : 'brass', 'spine', 'ABDOMEN');
          } else if (isBelt || isHem) {
            setVox(x, y, z, y === 98 ? sw.brzDark : sw.brzMid, 'brass', 'spine', 'ABDOMEN');
          } else if (y === 92 && (Math.abs(x) % 5 < 2)) {
            setVox(x, y, z, sw.magmaDeep, 'emissive_rune', 'spine', 'ABDOMEN');
          } else {
            const panel = ((Math.floor((dx + 25) / 5) + Math.floor(y / 4)) % 2) === 0;
            const col = panel ? jitterTone(sw.obsMid, x, y, z, 0.045) : jitterTone(sw.basMid, x, y, z, 0.045);
            setVox(x, y, z, col, panel ? 'forged_metal' : 'stone', 'spine', 'ABDOMEN');
          }
        } else if (inAbdomen) {
          const vRib = dz > 5.0 && Math.abs(ax - (y - 96) * 0.65) <= 1.15;
          const dorsalSpine = dz < -7.5 && ax <= 1.4 && (y % 3 !== 0);
          const seam = (y === 104 || y === 110);
          if (vRib || dorsalSpine) {
            setVox(x, y, z, ax < 2.2 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', 'spine', 'ABDOMEN');
          } else if (seam) {
            setVox(x, y, z, sw.brzDark, 'brass', 'spine', 'ABDOMEN');
          } else if (qI < 1.12) {
            setVox(x, y, z, sw.liningShade, 'forged_metal', 'spine', 'ABDOMEN');
          } else {
            const isObs = (Math.floor(y / 3) + Math.floor(ax / 4)) % 2 === 0;
            setVox(x, y, z, jitterTone(isObs ? sw.obsDark : sw.basDark, x, y, z, 0.04), isObs ? 'forged_metal' : 'stone', 'spine', 'ABDOMEN');
          }
        } else {
          const region = dz >= -1 ? 'CHEST' : 'BACK';
          const isCollarRim = y >= 145;
          const isLining = y >= 140 && qI < 1.14;
          const chestHeart = dz > 7.5 && Math.hypot(dx, y - 130) <= 3.1;
          const chestFissure = dz > 6.5 && y >= 119 && y <= 140 && (
            Math.abs(ax - (y - 122) * 0.58) <= 1.05 ||
            (y === 127 && ax <= 11) ||
            (y === 134 && ax <= 13)
          );
          const backFissure = dz < -8.0 && y >= 118 && y <= 140 && (
            Math.abs(dx - Math.sin(y * 0.32) * 3.2) <= 1.15 ||
            (ax >= 4 && ax <= 11 && Math.abs(ax - (142 - y) * 0.45) <= 0.9)
          );
          if (isCollarRim) {
            setVox(x, y, z, dz > 0 ? sw.brzBright : sw.brzMid, 'brass', 'chest', region);
          } else if (isLining) {
            setVox(x, y, z, sw.lining, 'forged_metal', 'chest', region);
          } else if (chestHeart) {
            const core = Math.hypot(dx, y - 130) <= 1.6;
            setVox(x, y, z, core ? sw.magmaCore : sw.magmaHot, 'emissive_rune', 'chest', region);
          } else if (chestFissure || backFissure) {
            setVox(x, y, z, y % 2 === 0 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', 'chest', region);
          } else if (y === 116) {
            setVox(x, y, z, sw.brzMid, 'brass', 'chest', region);
          } else {
            const facet = ((Math.floor((dx + 30) / 3) + Math.floor(y / 3)) % 2) === 0;
            const base = facet ? sw.obsLit : sw.basMid;
            setVox(x, y, z, jitterTone(base, x, y, z, 0.05), facet ? 'forged_metal' : 'stone', 'chest', region);
          }
        }
      }
    }
  }

  // 2) Seated terraced volcanic pauldrons on shoulder.L / shoulder.R (y = 145..152, grounded over shoulder dome)
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const bone = side === 'L' ? 'shoulder.L' : 'shoulder.R';
    const armBone = side === 'L' ? 'upperArm.L' : 'upperArm.R';
    const region = side === 'L' ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let tier = 0; tier < 3; tier += 1) {
      const yMin = 145 + tier * 2;
      const yMax = 148 + tier * 2;
      const centerX = cx + sgn * (22.0 + tier * 1.5);
      const radX = 5.4 - tier * 0.5;
      const radZ = 7.0 - tier * 0.8;
      for (let y = yMin; y <= yMax; y += 1) {
        for (let dz = -Math.ceil(radZ); dz <= Math.ceil(radZ); dz += 1) {
          for (let dx = -Math.ceil(radX); dx <= Math.ceil(radX); dx += 1) {
            const gx = Math.round(centerX + dx);
            const gz = Math.round(czOrigin + dz);
            if (y <= 145 && Math.abs(gx + 0.5) < 23.0 && gz > -6 && gz < 4) continue;
            const d2 = (dx / radX) ** 2 + (dz / radZ) ** 2;
            if (d2 > 1.0 || d2 < 0.28) continue;

            const isEdge = d2 > 0.72;
            if (isEdge && y === yMin) {
              setVox(gx, y, gz, sw.magmaMid, 'emissive_rune', bone, region);
            } else if (tier === 2 && Math.abs(dz) <= 1 && dx * sgn >= 0) {
              setVox(gx, y, gz, sw.brzBright, 'brass', bone, region);
            } else {
              const col = tier === 1 ? sw.basLit : sw.obsMid;
              setVox(gx, y, gz, jitterTone(col, gx, y, gz, 0.04), tier === 1 ? 'stone' : 'forged_metal', bone, region);
            }
          }
        }
      }
    }
    // Sculpted bronze-and-obsidian yoke bridge seating pauldron onto chest collar ridge (bxOff = 15..20, clear of neck)
    for (let bxOff = 15; bxOff <= 20; bxOff += 1) {
      const bx = Math.round(cx + sgn * bxOff);
      for (let bz = -3; bz <= -1; bz += 1) {
        setVox(bx, 146, bz, bz === -3 ? sw.brzDark : sw.obsMid, bz === -3 ? 'brass' : 'forged_metal', bone, region);
        if (bxOff >= 16) setVox(bx, 147, bz, sw.basMid, 'stone', bone, region);
      }
    }
    // Curved outer deltoid armor lames connecting upperArm sleeve smoothly up into the seated pauldron (y = 139..144)
    for (let y = 139; y <= 144; y += 1) {
      const dx = Math.round(cx + sgn * 28.5);
      for (let bz = -3; bz <= 1; bz += 1) {
        const isTrim = y === 144 || bz === -3 || bz === 1;
        setVox(dx, y, bz, isTrim ? sw.brzDark : sw.obsDark, isTrim ? 'brass' : 'forged_metal', armBone, region);
      }
    }
  }

  // 3) Upper arm armored volcanic sleeves (y = 113..139) & forearm battle bracers (y = 103..112)
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const uaBone = side === 'L' ? 'upperArm.L' : 'upperArm.R';
    const faBone = side === 'L' ? 'forearm.L' : 'forearm.R';
    const uaReg = side === 'L' ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = side === 'L' ? 'FOREARM_L' : 'FOREARM_R';

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const ax = armCxR * sgn;
      const az = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 2.05 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.40 + elbowEase;
      const inRxMed = armRx + 1.00;
      const inFront = armFront + 0.96;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.12 + elbowEase * 0.45;
      const wall = 1.20;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let gz = Math.floor(az - maxB - 1); gz <= Math.ceil(az + inFront + wall + 1); gz += 1) {
        const dz = gz + 0.5 - az;
        const isRear = dz < 0;
        for (let gx = Math.floor(ax - maxX - 1); gx <= Math.ceil(ax + maxX + 1); gx += 1) {
          const rx = gx + 0.5 - ax;
          const isOuter = rx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(rx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(rx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(gx + 0.5);
          const torsoDz = gz + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (rx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          const isBand = y === 113 || y === 127 || y === 139;
          const isMagmaStripe = !isBand && isOuter && Math.abs(dz) <= 1.5 && y >= 117 && y <= 137;
          if (isBand) {
            setVox(gx, y, gz, sw.brzMid, 'brass', uaBone, uaReg);
          } else if (isMagmaStripe) {
            setVox(gx, y, gz, y % 3 === 0 ? sw.magmaHot : sw.magmaMid, 'emissive_rune', uaBone, uaReg);
          } else {
            const panel = (Math.floor(y / 4) % 2) === 0;
            setVox(gx, y, gz, jitterTone(panel ? sw.obsMid : sw.basMid, gx, y, gz, 0.045), panel ? 'forged_metal' : 'stone', uaBone, uaReg);
          }
        }
      }
    }

    // Forearm battle bracers (y = 103..112) with NPC anterior sweep & sleek rear taper
    for (let y = 103; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 9);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.25 + tLow * 1.05;
      const fx = armCxR * sgn;
      const fz = armCz;

      const isTrim = y === 103 || y === 112;
      const inRxLatBase = armRx + (y >= 109 ? 2.42 : 2.02);
      const inRxLatRear = armRx + (y >= 109 ? 2.54 : 2.12);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.15 : 1.78) + npcAntSweep;
      const inBackBase = armBack + 0.94 + tHigh * 0.85;
      const inBackOuter = armBack + 1.10 + tHigh * 1.12;
      const wall = isTrim ? 1.25 : 1.14;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let gz = Math.floor(fz - maxB - 1); gz <= Math.ceil(fz + inFront + wall + 1); gz += 1) {
        const dz = gz + 0.5 - fz;
        const isRear = dz < 0;
        for (let gx = Math.floor(fx - maxX - 1); gx <= Math.ceil(fx + maxX + 1); gx += 1) {
          const rx = gx + 0.5 - fx;
          const isOuter = rx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(rx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(rx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          if (Math.abs(gx + 0.5) < 23.6 && rx * sgn < -armRx * 0.20) continue;

          const isVein = !isTrim && y >= 105 && y <= 110 && Math.abs(dz) <= 1.0 && isOuter;
          if (isTrim) {
            setVox(gx, y, gz, sw.brzBright, 'brass', faBone, faReg);
          } else if (isVein) {
            setVox(gx, y, gz, sw.magmaHot, 'emissive_rune', faBone, faReg);
          } else {
            setVox(gx, y, gz, jitterTone(y % 2 === 0 ? sw.obsDark : sw.basDark, gx, y, gz, 0.045), y % 2 === 0 ? 'forged_metal' : 'stone', faBone, faReg);
          }
        }
      }
    }
  }

  // Group into wearableParts by bone
  const byBone = new Map();
  for (const v of placed.values()) {
    let arr = byBone.get(v.bone);
    if (!arr) {
      arr = [];
      byBone.set(v.bone, arr);
    }
    arr.push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }

  return {
    pal,
    wearable: {
      id: ITEM_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...placed.values()],
  };
}

function buildDisplayGrid(allVoxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const ox = 2 - minX;
  const oy = 2 - minY;
  const oz = 2 - minZ;
  const matIdx = new Map();
  for (let i = 0; i < MAT_KEYS.length; i += 1) matIdx.set(MAT_KEYS[i], i + 1);

  if (lodLevel >= 1) {
    const sx = Math.max(8, Math.ceil((maxX - minX + 5) / 2) + 2);
    const sy = Math.max(8, Math.ceil((maxY - minY + 5) / 2) + 2);
    const sz = Math.max(8, Math.ceil((maxZ - minZ + 5) / 2) + 2);
    const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M * 2, materialKeys: MAT_KEYS });
    for (const v of allVoxels) {
      if (((v.x & 1) !== 0) || ((v.y & 1) !== 0)) continue;
      const gx = Math.floor((v.x + ox) / 2);
      const gy = Math.floor((v.y + oy) / 2);
      const gz = Math.floor((v.z + oz) / 2);
      if (gx >= 0 && gx < sx && gy >= 0 && gy < sy && gz >= 0 && gz < sz) {
        grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
      }
    }
    return grid;
  }

  const sx = maxX - minX + 5;
  const sy = maxY - minY + 5;
  const sz = maxZ - minZ + 5;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of allVoxels) {
    grid.set(v.x + ox, v.y + oy, v.z + oz, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = carveWearableCuirass(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildDisplayGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
