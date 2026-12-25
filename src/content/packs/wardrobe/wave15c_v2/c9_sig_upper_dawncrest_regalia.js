/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_upper_dawncrest_regalia.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Dawncrest Sunburst Regalia.
 * Radiant paladin ceremonial surcoat in alabaster-ivory and burnished sun-gold with a
 * radiating amber sunburst breastplate crest, winged-sun pauldrons, open crimson-lined
 * collar, pointed heraldic tabards, and gold-banded vambrace sleeves.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DAWN_ID = 'c9_sig_upper_dawncrest_regalia';
const VOX_M = 0.01;
const CLEARANCE_M = 0.032;
const DAWN_MATS = Object.freeze(['silk', 'fabric', 'brass', 'emissive_rune']);
const DAWN_PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const BONE_ORDER = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DAWN_ID,
  entryId: DAWN_ID,
  label: 'Dawncrest Sunburst Regalia',
  labelZh: '晨曦纹章礼服战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEARANCE_M,
  clearanceM: CLEARANCE_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_ORDER,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: DAWN_PROTECT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [76, 0, -0.4, 16.4, 8.2, 9.2],
  [84, 0, -0.3, 16.6, 8.3, 9.6],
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

function regaliaTone(hex, x, y, z, amp = 0.04) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  const grain = 1 + (h / 4) * amp;
  const weave = ((y & 3) === 0 ? 0.98 : 1.015) * (((x * 3 + z) & 3) === 0 ? 0.985 : 1.012);
  return scaleLinearHex(hex, grain * weave) & 0xffffff;
}

function resolveDawnSwatches(opts) {
  const dye = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(dye.primary, 0xeae2d0);
  const crimson = normalizeHexNumber(dye.secondary, 0x9e242a);
  const amber = normalizeHexNumber(dye.accent, 0xffaa2b);
  const gold = normalizeHexNumber(dye.metal, 0xebbd4a);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(gold),
    shades: {
      ivoryLight: scaleLinearHex(ivory, 1.04),
      ivoryBase: ivory,
      ivoryMid: scaleLinearHex(ivory, 0.89),
      ivoryDark: scaleLinearHex(ivory, 0.77),
      crimsonBright: scaleLinearHex(crimson, 1.15),
      crimsonBase: crimson,
      crimsonDeep: scaleLinearHex(crimson, 0.72),
      amberCore: scaleLinearHex(amber, 1.22),
      amberGlow: amber,
      amberDeep: scaleLinearHex(amber, 0.80),
      goldHi: scaleLinearHex(gold, 1.14),
      goldBase: gold,
      goldShade: scaleLinearHex(gold, 0.78),
    },
  };
}

function createVoxelBag() {
  const map = new Map();
  return {
    set(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
    },
    del(x, y, z) {
      map.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
    },
    values() {
      return [...map.values()];
    },
  };
}

function dawncrestSolarMask(dx, dy) {
  const dist = Math.hypot(dx, dy);
  if (dist <= 2.2) return 'core';
  if (dist <= 3.9) return 'halo';
  const ang = Math.atan2(dy, dx);
  if (dist <= 9.8 && Math.abs(Math.sin(ang * 6)) > 0.76) return 'ray';
  return null;
}

function stampTorsoSurcoat(bag, sh) {
  const torsoPow = 2.42;

  // Tailored ceremonial paladin surcoat: twin split rear tabards (y=76..97, spine),
  // crimson-and-gold waist sash (y=98..103, spine), sunburst cuirass & collar (y=116..148, chest).
  for (let y = 76; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isTabardTail = y <= 88;
    const isLowerSkirt = y >= 89 && y <= 97;
    const isSash = y >= 98 && y <= 103;
    const isCollar = y >= 144;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.18;
    let clearF = 1.38;
    let clearB = 1.42;
    let wall = 1.08;

    if (isTabardTail) {
      clearX = 1.60;
      clearF = 1.35;
      clearB = y >= 85 ? 1.55 : 0.95;
      wall = 1.04;
    } else if (isLowerSkirt) {
      const flare = (97 - y) / 8;
      clearX = 1.65 + flare * 0.22;
      clearF = 1.40;
      clearB = 1.62 + flare * 0.16;
      wall = 1.06;
    } else if (isSash) {
      clearX = 1.45;
      clearF = 1.42;
      clearB = 1.45;
      wall = 1.12;
    } else if (y <= 115) {
      clearX = 1.44;
      clearF = 1.38;
      clearB = 1.44;
      wall = 1.04;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.36;
      clearB = 1.38;
      wall = 1.04;
    } else if (y <= 139) {
      clearX = 0.86;
      clearF = 0.88;
      clearB = 0.90;
      wall = 1.04;
    } else if (y <= 143) {
      clearX = 0.80;
      clearF = 0.80;
      clearB = 0.84;
      wall = 1.02;
    } else {
      // Snug crimson-lined standing collar below halfling/gnome jaw flare (y=144..148)
      clearX = 0.62;
      clearF = 0.65;
      clearB = 0.68;
      wall = 1.02;
    }

    const inRx = bodyRx + clearX;
    const outRx = inRx + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    const zLo = Math.floor(cz - baseInB - wall - 5);
    const zHi = Math.ceil(cz + baseInF + wall + 5);
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      if (z < -16 || z > 14) continue;
      const dz = z + 0.5 - cz;
      // Below y=88, only keep the twin pointed heraldic rear tabard panels
      if (isTabardTail && dz >= -2.0) continue;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 19.4) ** 3);
        const hipW = Math.max(0, 1 - (ax / 21.6) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);

        let frontEase = 0;
        let backEase = 0;
        if (isTabardTail) {
          const hipPeak = Math.exp(-(((y - 90) / 5.0) ** 2));
          backEase = (y >= 85 ? (1.25 + hipPeak * 2.45) : (0.55 + hipPeak * 1.15)) * hipW;
        } else if (y <= 97) {
          const hipPeak = Math.exp(-(((y - 90) / 6.5) ** 2));
          frontEase = (y >= 95 ? (y - 94) * 0.55 : 0.25) * spineW;
          backEase = (1.35 + hipPeak * 2.75 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.45) * spineW;
        } else if (y <= 131) {
          frontEase = (y <= 124 ? 1.40 : 0.25) * chestW;
          backEase = 1.25 * chestW;
        } else if (y <= 139) {
          backEase = 0.45 * chestW;
        }

        const effInF = baseInF + frontEase;
        const effOutF = effInF + wall;
        const effInB = baseInB + backEase;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open throat & crimson collar front V-cutout (clearing neck and halfling/gnome jaw)
        if (y >= 145 && dz > 0.5 && ax < 7.8) continue;
        if (y >= 141 && dz > 1.5 && ax <= 2.4 + (y - 141) * 0.78) continue;
        if (y >= 145 && Math.hypot(dx, z + 2.0) < 7.0) continue;

        // Clean elliptical armholes on chest (y=119..141) leaving shoulder yoke (142..145) & flank (116..118) sealed
        if (y >= 119 && y <= 141) {
          const armArch = Math.max(0, 1 - Math.abs(y - 130.5) / 12.5);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.2 + armArch * 1.2;
          const maxChestSideX = y <= 122 ? 16.2 : (y >= 139 ? 14.8 : bodyRx - 2.3);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=98..115)
        if (y >= 98 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;

        // Lower skirt (y=89..97): side stride vents, front cutaway around center belt-tabard, rear Tiefling tail vent
        if (isLowerSkirt) {
          if (ax > 15.4 && dz > -6.5 && dz < 7.2) continue;
          // Rear tail vent clearing cinder_tiefling tail cleanly
          if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;
          // Front cutaway clearing swinging thighs in step/stride poses (keep short central pointed front tabard at y=93..97)
          if (dz > -1.0) {
            if (y <= 92) continue;
            const frontTabardW = Math.max(0, 4.4 - (97 - y) * 0.75);
            if (ax > frontTabardW) continue;
          }
        }

        // Twin pointed heraldic rear tabards (y=76..88) flanking the rear tail vent
        if (isTabardTail) {
          const f = (88 - y) / 12;
          const outerLim = 11.2 - f * 4.2;
          const innerLim = 4.3 + f * 1.2;
          if (ax < innerLim || ax > outerLim) continue;
        }

        const region = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        const isInner = qI < 1.22;

        let color = sh.ivoryBase;
        let material = 'silk';

        // Radiating amber sunburst breastplate crest on chest front
        if (bone === 'chest' && dz >= 6.5) {
          const sun = dawncrestSolarMask(dx, y - 129);
          if (sun === 'core') {
            color = sh.amberCore;
            material = 'emissive_rune';
          } else if (sun === 'halo') {
            color = sh.goldHi;
            material = 'brass';
          } else if (sun === 'ray') {
            const isGoldRay = (Math.abs(x) + y) % 2 === 0;
            color = isGoldRay ? sh.goldBase : sh.amberGlow;
            material = isGoldRay ? 'brass' : 'emissive_rune';
          }
        }

        // Raised solar emblem on upper back
        if (bone === 'chest' && dz <= -8.0 && ax <= 5.2 && y >= 124 && y <= 136) {
          const dBack = Math.hypot(dx, y - 130);
          if (dBack <= 2.2) {
            color = sh.amberGlow;
            material = 'emissive_rune';
          } else if (dBack <= 4.6 && ax <= 1.4) {
            color = sh.goldBase;
            material = 'brass';
          }
        }

        // Standing crimson collar with gold crown rim
        if (isCollar) {
          if (y === 148) {
            color = sh.goldHi;
            material = 'brass';
          } else if (isInner || dz < -4) {
            color = sh.crimsonBase;
            material = 'fabric';
          } else {
            color = sh.ivoryLight;
            material = 'silk';
          }
        } else if (isSash) {
          // Crimson & gold ceremonial waist sash with sunburst gold buckle
          const isBuckle = dz >= 6.0 && ax <= 3.2;
          if (isBuckle) {
            color = (ax <= 1.2 && y >= 100 && y <= 101) ? sh.amberGlow : sh.goldHi;
            material = (ax <= 1.2 && y >= 100 && y <= 101) ? 'emissive_rune' : 'brass';
          } else if (y === 98 || y === 103) {
            color = sh.goldShade;
            material = 'brass';
          } else {
            color = sh.crimsonBase;
            material = 'fabric';
          }
        } else if (isTabardTail) {
          const f = (88 - y) / 12;
          const outerLim = 11.2 - f * 4.2;
          const innerLim = 4.3 + f * 1.2;
          const isEdge = y <= 77 || ax <= innerLim + 1.1 || ax >= outerLim - 1.1;
          const isRune = !isEdge && y >= 81 && y <= 85 && Math.abs(ax - 7.5) <= 1.0;
          color = isEdge ? sh.goldBase : (isRune ? sh.amberGlow : sh.crimsonBase);
          material = isEdge ? 'brass' : (isRune ? 'emissive_rune' : 'fabric');
        } else if (isLowerSkirt && dz > -1.0) {
          const frontTabardW = Math.max(0, 4.4 - (97 - y) * 0.75);
          const isEdge = y === 93 || ax >= frontTabardW - 1.1;
          color = isEdge ? sh.goldHi : sh.crimsonBase;
          material = isEdge ? 'brass' : 'fabric';
        } else if (isLowerSkirt && dz <= -1.0) {
          const isVentRim = (y <= 96 && ax <= 5.5) || y === 89;
          color = isVentRim ? sh.goldBase : (isInner ? sh.crimsonDeep : sh.ivoryMid);
          material = isVentRim ? 'brass' : (isInner ? 'fabric' : 'silk');
        } else if (material === 'silk') {
          if (isInner) {
            color = sh.crimsonDeep;
            material = 'fabric';
          } else if (y >= 141 && ax >= 7.5 && ax <= 15.5) {
            color = y === 141 ? sh.goldBase : sh.crimsonBase;
            material = y === 141 ? 'brass' : 'fabric';
          } else if (dz < -2) {
            color = (Math.abs(x + y) % 5 === 0) ? sh.ivoryDark : sh.ivoryMid;
          } else if (ax < 1.8 && y > 103 && y < 120) {
            color = sh.goldBase;
            material = 'brass';
          } else {
            color = ((x + y) % 6 === 0) ? sh.ivoryLight : sh.ivoryBase;
          }
        }

        const toneCol = material === 'emissive_rune' ? color : regaliaTone(color, x, y, z, material === 'brass' ? 0.03 : 0.045);
        bag.set(x, y, z, toneCol, material, bone, region);
      }
    }
  }
}

function sculptCeremonialArm(bag, side, sh) {
  const isLeft = side < 0;
  const sgn = isLeft ? -1 : 1;
  const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
  const faBone = isLeft ? 'forearm.L' : 'forearm.R';
  const uaRegion = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faRegion = isLeft ? 'FOREARM_L' : 'FOREARM_R';
  const armPow = 2.25;
  const torsoPow = 2.42;

  // 1. Snug ceremonial upper-arm sleeve + winged-sun pauldrons (y=112..140, zero shoulder.L/R bricks!)
  for (let y = 112; y <= 140; y += 1) {
    const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
    const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
    const cx = armCxR * sgn;
    const cz = armCz;

    const isPauldron = y >= 131;
    const pT = isPauldron ? (y - 131) / 9 : 0;
    const wingFlare = isPauldron ? Math.sin(pT * Math.PI) * 0.55 + 0.20 : 0;
    const elbowEase = y <= 120 ? (121 - y) * 0.12 : 0;
    const midBump = Math.exp(-(((y - 126.5) / 2.6) ** 2)) * 0.30;

    const inRxLatBase = armRx + 1.55 + elbowEase * 0.25 + midBump * 0.4;
    const inRxLatRear = armRx + 1.78 + elbowEase * 0.85 + midBump;
    const inRxMed = armRx + 0.95;
    const inFront = armFront + (y >= 125 && y <= 135 ? 0.68 : 0.45);
    const inBackBase = armBack + (y <= 122 ? 1.15 : 1.48);
    const inBackOuter = armBack + (y <= 122 ? 1.35 : 1.75) + elbowEase * 0.30;
    const wall = isPauldron ? 1.12 : 1.02;

    const maxX = Math.max(inRxLatRear, inRxMed) + wall + wingFlare;
    const maxB = inBackOuter + wall;
    const xLo = Math.floor(cx - maxX - 1);
    const xHi = Math.ceil(cx + maxX + 1);
    const zLo = Math.floor(cz - maxB - 1);
    const zHi = Math.ceil(cz + inFront + wall + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      if (z < -16 || z > 14) continue;
      const dz = z + 0.5 - cz;
      const isRear = dz < 0;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5 - cx;
        const isOuter = dx * sgn >= 0;
        if (y >= 139 && !isOuter) continue;
        const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
        const rOutX = rInX + wall + (isOuter ? wingFlare : 0);
        const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
        const rOutZ = rInZ + wall;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
        if (qO > 1.0) continue;
        const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
        if (qI < 1.0) continue;

        // Open medial underarm / axilla strip clearing torso across all 12 races
        const worldAbsX = Math.abs(x + 0.5);
        const torsoDz = z + 0.5 - torsoCz;
        const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
        const insideTorsoMargin =
          (worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0;
        if (insideTorsoMargin) continue;
        if (dx * sgn < -armRx * 0.40 && worldAbsX < 21.8) continue;
        if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;
        if (y >= 139 && worldAbsX < 23.5) continue;

        let color = sh.ivoryBase;
        let material = 'silk';
        if (isPauldron) {
          const isRim = y === 140 || y === 131 || qO >= 0.87;
          const isWingCrest = isOuter && Math.abs(dz) <= 1.2 && y >= 134;
          if (isWingCrest) {
            color = sh.amberGlow;
            material = 'emissive_rune';
          } else if (isRim) {
            color = y >= 137 ? sh.goldHi : sh.goldBase;
            material = 'brass';
          } else {
            color = y <= 133 ? sh.crimsonDeep : sh.crimsonBase;
            material = 'fabric';
          }
        } else if (y <= 115) {
          color = sh.goldShade;
          material = 'brass';
        } else if (Math.abs(dz) <= 1.3 && isOuter) {
          color = sh.crimsonBright;
          material = 'fabric';
        } else if (dz < -2) {
          color = sh.ivoryMid;
        }
        const toneCol = material === 'emissive_rune' ? color : regaliaTone(color, x, y, z, material === 'brass' ? 0.03 : 0.045);
        bag.set(x, y, z, toneCol, material, uaBone, uaRegion);
      }
    }
  }

  // 2. Snug burnished gold-banded vambrace forearm sleeves (y=104..111) with NPC anterior sweep (12/17 0-push)
  for (let y = 104; y <= 111; y += 1) {
    const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
    const cx = armCxR * sgn;
    const cz = armCz;

    const tLow = (111 - y) / 7;
    const cuffFlare = tLow > 0.45 ? (tLow - 0.45) * 0.45 : 0;
    const npcAntSweep = tLow * tLow * 1.05 + tLow * 0.78;
    const elbowFrontEase = y >= 108 ? (y - 107) * 0.48 : 0;

    const inRxLatBase = armRx + 2.02 + cuffFlare * 0.25;
    const inRxLatRear = armRx + 2.12 + cuffFlare * 0.25;
    const inRxMed = armRx + 1.12;
    const inFront = armFront + 1.12 + npcAntSweep + elbowFrontEase;
    const inBackBase = armBack + 1.50;
    const inBackOuter = armBack + 1.85;
    const wall = (y <= 106 ? 1.10 : 1.02) + cuffFlare * 0.20;

    const maxX = Math.max(inRxLatRear, inRxMed) + wall;
    const maxB = inBackOuter + wall;
    const xLo = Math.floor(cx - maxX - 1);
    const xHi = Math.ceil(cx + maxX + 1);
    const zLo = Math.floor(cz - maxB - 1);
    const zHi = Math.ceil(cz + inFront + wall + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      if (z < -16 || z > 14) continue;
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
        if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.25) continue;

        const isVambrace = y <= 108;
        const isRim = y === 104 || y === 108 || y === 111;
        const isSunStud = y === 106 && isOuter && Math.abs(dz) <= 1.1;
        let color;
        let material;
        if (isSunStud) {
          color = sh.amberGlow;
          material = 'emissive_rune';
        } else if (isRim) {
          color = regaliaTone(sh.goldHi, x, y, z, 0.03);
          material = 'brass';
        } else if (isVambrace) {
          color = regaliaTone(sh.goldBase, x, y, z, 0.035);
          material = 'brass';
        } else {
          color = regaliaTone(sh.crimsonBase, x, y, z, 0.045);
          material = 'fabric';
        }
        bag.set(x, y, z, color, material, faBone, faRegion);
      }
    }
  }
}

function assembleDawnParts(opts) {
  const pal = resolveDawnSwatches(opts);
  const bag = createVoxelBag();
  stampTorsoSurcoat(bag, pal.shades);
  sculptCeremonialArm(bag, -1, pal.shades);
  sculptCeremonialArm(bag, 1, pal.shades);

  const grouped = new Map();
  for (const b of BONE_ORDER) grouped.set(b, []);
  for (const v of bag.values()) {
    if (grouped.has(v.bone)) grouped.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of BONE_ORDER) {
    const voxels = grouped.get(bone);
    if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
  }
  return {
    pal,
    allVoxels: bag.values(),
    wearable: {
      id: DAWN_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOX_M,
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

function packDisplayGrid(allVoxels, lodLevel) {
  const matIdxMap = new Map(DAWN_MATS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const sx = decimate ? Math.ceil((maxX - minX + 1) / 2) + 2 : (maxX - minX + 3);
  const sy = decimate ? Math.ceil((maxY - minY + 1) / 2) + 2 : (maxY - minY + 3);
  const sz = decimate ? Math.ceil((maxZ - minZ + 1) / 2) + 2 : (maxZ - minZ + 3);
  const cellM = decimate ? VOX_M * 2 : VOX_M;
  const vg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: cellM, materialKeys: DAWN_MATS });
  for (const v of allVoxels) {
    const lx = v.x - minX;
    const ly = v.y - minY;
    const lz = v.z - minZ;
    if (decimate && (((lx & 1) !== 0) || ((ly & 1) !== 0) || ((lz & 1) !== 0))) continue;
    const gx = decimate ? (lx >> 1) + 1 : lx + 1;
    const gy = decimate ? (ly >> 1) + 1 : ly + 1;
    const gz = decimate ? (lz >> 1) + 1 : lz + 1;
    vg.set(gx, gy, gz, v.color, matIdxMap.get(v.material) || 1);
  }
  return vg;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, allVoxels, wearable } = assembleDawnParts(o);
  if (o.mode === 'wearable') return wearable;
  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = packDisplayGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(DAWN_ID, grid, {
    lodLevel,
    id: DAWN_ID,
    entryId: DAWN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEARANCE_M,
    clearanceM: CLEARANCE_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: DAWN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
