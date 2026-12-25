/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_drow_nightcap_tunic.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Drow Nightcap Lounge Tunic.
 * Underdark twilight-violet spider-silk tunic with resting back cowl-hood, glowing cyan
 * gossamer web piping, asymmetrical pointed hem, and relaxed banded sleeves.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c11_wdb_drow_nightcap_tunic';
const VOXEL_M = 0.01;
const DROW_MATS = Object.freeze(['silk', 'fabric', 'forged_metal', 'emissive_rune']);
const DROW_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [76, 0, -0.3, 17.0, 9.0, 9.5],
  [84, 0, -0.2, 17.1, 8.9, 9.8],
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

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Drow Nightcap Lounge Tunic',
  labelZh: '卓尔夜帽轻绒居家衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: DROW_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(baseHex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((baseHex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((baseHex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((baseHex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function blockFactor(x, y, z, step = 2) {
  const h = Math.abs(Math.imul(Math.floor(x / step), 73856093)
    ^ Math.imul(Math.floor(y / step), 19349663)
    ^ Math.imul(Math.floor(z / step), 83492791)) % 7;
  const twill = ((x + y) & 1) === 0 ? 1.015 : 0.985;
  return (0.88 + h * 0.04) * twill;
}

function buildDrowPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(dp.primary, 0x35244d);
  const dusk = normalizeHexNumber(dp.secondary, 0x583c7a);
  const glow = normalizeHexNumber(dp.accent, 0x7ae2eb);
  const silver = normalizeHexNumber(dp.metal, 0xc8d2de);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(dusk),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(silver),
    raw: { plum, dusk, glow, silver, deepPlum: shadeHex(plum, 0.72) },
  };
}

function synthesizeNightcapVoxels(pal) {
  const store = new Map();
  const putVox = (x, y, z, baseCol, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const color = shadeHex(baseCol, blockFactor(ix, iy, iz, 2));
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Main twilight spider-silk tunic shell (spine y=82..115, chest y=116..148) with asymmetric hem
  for (let y = 82; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isSkirt = y <= 98;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.12;
    let clearF = 1.26;
    let clearB = 1.24;
    let wall = 1.16;
    if (isSkirt) {
      const flare = (98 - y) / 16;
      clearX = 1.30 + flare * 0.14;
      clearF = 1.22 + flare * 0.12;
      clearB = 1.26 + flare * 0.10;
      wall = 1.16;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.18;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.18;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.16;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.86;
      clearB = 0.88;
      wall = 1.12;
    } else {
      clearX = 0.78;
      clearF = 0.76;
      clearB = 0.80;
      wall = 1.08;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 5);
    const zHi = Math.ceil(cz + outFront + 5);
    const xLo = Math.floor(-outRx - 2);
    const xHi = Math.ceil(outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        // Asymmetric diagonal hemline dipping lower on left (-X)
        const floorY = 85 + Math.round((dx / outRx) * 3.5);
        if (y < floorY) continue;

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (isSkirt) {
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

        const effInF = inFront + frontEase;
        const effOutF = outFront + frontEase;
        const effInB = inBack + backEase;
        const effOutB = outBack + backEase;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / outRx) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / inRx) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Keep neck cutout open around head/neck
        if (y >= 141 && dz > 1.0 && ax < 2.4 + (y - 141) * 0.75) continue;
        if (y >= 146 && dz > 0.5 && ax < 7.8) continue;
        // Full-height elliptical armholes on chest (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=99..115) & lower tunic side stride vents (y<=98)
        if (y >= 99 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        if (isSkirt && ax > 15.4 && dz > -6.5 && dz < 7.2) continue;
        // Symmetric front riding split & centered rear tail vent clearing thighs and cinder_tiefling tail
        if (y <= 94 && dz > 1.5 && ax <= 3.2 + (94 - y) * 0.25) continue;
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const isHem = y <= floorY + 1 || (y <= 94 && dz > 1.5 && Math.abs(ax - (3.2 + (94 - y) * 0.25)) <= 1.2);
        const isSash = y >= 102 && y <= 106;
        const isWebVein = dz > 5.0 && y >= 112 && y <= 141
          && (Math.abs(ax - Math.round((y - 122) * 0.58)) <= 0.7 || ax <= 0.7);
        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : (dz < -1 ? 'BACK' : 'ABDOMEN');

        if (isHem) {
          putVox(x, y, z, pal.raw.glow, 'emissive_rune', bone, reg);
        } else if (isSash) {
          const isBrooch = dz > 5.0 && ax <= 2.3;
          putVox(x, y, z, isBrooch ? pal.raw.silver : pal.raw.dusk, isBrooch ? 'forged_metal' : 'fabric', bone, reg);
        } else if (isWebVein) {
          putVox(x, y, z, pal.raw.silver, 'forged_metal', bone, reg);
        } else {
          putVox(x, y, z, dz < -1 ? pal.raw.deepPlum : pal.raw.plum, 'silk', bone, reg);
        }
      }
    }
  }

  // 2. Resting nightcap cowl-hood draped contoured along dorsal upper-back shell (chest / BACK, y=126..144)
  // Follows the exact back shell contour outward so every hood cell is shadowed by the snug dorsal shell!
  for (let y = 126; y <= 144; y += 1) {
    const [, , cz, , , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const f = (144 - y) / 18;
    const hw = 8.4 - f * 3.8;
    const backEase = y <= 131 ? 1.75 : (y <= 135 ? 0.95 : 0.58);
    const shellBackZ = Math.floor(cz - (bodyBack + 1.02 + backEase + 1.15));
    const cowlDepth = Math.round(1.5 + Math.sin(f * Math.PI) * 2.2);
    const zMin = shellBackZ - cowlDepth;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const px = Math.round(-0.5 + dx);
      for (let pz = zMin; pz <= shellBackZ; pz += 1) {
        const edge = Math.abs(Math.abs(dx) - hw) <= 1.1 || y === 126 || y === 144;
        const col = edge ? pal.raw.glow : pal.raw.dusk;
        const mat = edge ? 'emissive_rune' : 'silk';
        putVox(px, y, pz, col, mat, 'chest', 'BACK');
      }
    }
  }

  // 3. Relaxed banded twilight sleeves (upperArm.L/R y=112..141, forearm.L/R y=104..111)
  // Zero solid shoulder.L/R voxel bricks!
  for (const sgn of [-1, 1]) {
    const tag = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${tag}`;
    const faBone = `forearm.${tag}`;
    const uaReg = `UPPER_ARM_${tag}`;
    const faReg = `FOREARM_${tag}`;

    for (let y = 112; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));
      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + (y >= 134 ? 0.82 : 0.72);
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54 + elbowEase * 0.35;
      const wall = y >= 139 ? 1.24 : 1.08;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          const isCapTrim = y >= 140;
          putVox(x, y, z, isCapTrim ? pal.raw.dusk : pal.raw.plum, 'silk', uaBone, uaReg);
        }
      }
    }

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
      const isCuff = y <= 105;
      const isBand = y >= 106 && y <= 108;
      const wall = isCuff || isBand ? 1.30 : 1.12;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          const col = isCuff ? pal.raw.glow : (isBand ? pal.raw.dusk : pal.raw.plum);
          const mat = isCuff ? 'emissive_rune' : (isBand ? 'fabric' : 'silk');
          putVox(x, y, z, col, mat, faBone, faReg);
        }
      }
    }
  }

  return Array.from(store.values());
}

function buildWearableObject(pal) {
  const all = synthesizeNightcapVoxels(pal);
  const byBone = new Map();
  for (const v of all) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of DROW_BONES) {
    const voxels = byBone.get(bone);
    if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
  }
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function rasterizeToGrid(allVoxels, lodLevel) {
  const matIdx = new Map();
  DROW_MATS.forEach((m, i) => matIdx.set(m, i + 1));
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
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.max(2, Math.floor((maxX - minX) / stride) + 3);
  const sy = Math.max(2, Math.floor((maxY - minY) / stride) + 3);
  const sz = Math.max(2, Math.floor((maxZ - minZ) / stride) + 3);
  const vg = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * stride,
    materialKeys: DROW_MATS,
  });
  for (const v of allVoxels) {
    const gx = Math.floor((v.x - minX) / stride) + 1;
    const gy = Math.floor((v.y - minY) / stride) + 1;
    const gz = Math.floor((v.z - minZ) / stride) + 1;
    if (vg.inBounds(gx, gy, gz)) vg.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildDrowPalette(o);
  const wearable = buildWearableObject(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const vg = rasterizeToGrid(allVoxels, lod);
  const handle = buildCraftAssetHandle(ITEM_ID, vg, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? DROW_MATS.length,
    },
    wearable,
    grid: vg,
    materialKeys: DROW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
