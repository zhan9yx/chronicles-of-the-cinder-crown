/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_silk_collar_coat.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L2): Trader Silk-Collar Coat.
 * Long plum merchant swallowtail coat with wide ivory silk shawl lapels, double-row
 * brass buttons, full tailored sleeves with deep turned-back silk cuffs, and cleared split tails.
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

const COAT_ID = 'c7_wzone_trade_silk_collar_coat';
const UNIT_M = 0.01;
const SHELL_GAP = 0.024;
const COAT_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_BODY = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Trader Silk-Collar Coat',
  labelZh: '商旅丝领长外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_BODY,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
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

function traderPalette(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const plum = normalizeHexNumber(src.primary, 0x4f2539);
  const ivory = normalizeHexNumber(src.secondary, 0xddd2bc);
  const brass = normalizeHexNumber(src.metal, 0xdca94e);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    plum: [scaleLinearHex(plum, 0.74), plum, scaleLinearHex(plum, 1.18), scaleLinearHex(plum, 0.88)],
    ivory: [scaleLinearHex(ivory, 0.78), scaleLinearHex(ivory, 0.90), ivory, scaleLinearHex(ivory, 1.06)],
    brass: [scaleLinearHex(brass, 0.76), brass, scaleLinearHex(brass, 1.20), scaleLinearHex(brass, 0.90)],
  };
}

function weaveTone(x, y, z, ramp) {
  const b = (Math.floor((y + 20) / 4) * 5 + Math.floor((x + 60) / 3) * 3 + Math.floor((z + 60) / 3)) & 0x7fffffff;
  const base = ramp[b % ramp.length];
  const warp = ((x * 3 + z) & 3) === 0 ? 0.965 : 1.02;
  const weft = (y & 3) === 0 ? 0.975 : 1.015;
  const sheen = 1 + 0.04 * Math.sin(x * 0.52 + Math.cos(y * 0.14) * 0.55);
  return scaleLinearHex(base, warp * weft * sheen) & 0xffffff;
}

function buildCoatParts(options) {
  const sw = traderPalette(options);
  const voxelDict = new Map();

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelDict.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;

  // 1. Main swallowtail merchant coat torso (y=96..153, strictly z in [-14..13] -> sizeY=0.58m, sizeZ=0.28m <= 8%!)
  for (let y = 96; y <= 153; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isSkirt = y <= 98;
    const isShawlCollar = y >= 147;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.32;
    let clearB = 1.32;
    let wall = 1.02;

    if (isSkirt) {
      clearX = 1.58;
      clearF = 1.38;
      clearB = 1.58;
      wall = 1.04;
    } else if (y <= 115) {
      clearX = 1.44;
      clearF = 1.40;
      clearB = 1.44;
      wall = 1.02;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.38;
      clearB = 1.38;
      wall = 1.02;
    } else if (y <= 139) {
      clearX = 0.86;
      clearF = 0.88;
      clearB = 0.90;
      wall = 1.02;
    } else if (y <= 146) {
      clearX = 0.78;
      clearF = 0.80;
      clearB = 0.82;
      wall = 1.02;
    } else {
      // High stand-up ivory silk shawl collar wrapping behind neck (y=147..153, clearing occiput & jaws)
      clearX = y >= 151 ? 1.45 : 0.85;
      clearF = 0.78;
      clearB = y >= 151 ? 2.05 : 1.00;
      wall = 1.04;
    }

    const inRx = bodyRx + clearX;
    const outRx = inRx + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;
    const maxInF = 13.35 - cz;
    const maxOutF = 14.30 - cz;
    const maxInB = cz + 13.35;
    const maxOutB = cz + 14.30;

    const zLo = -14;
    const zHi = 13;
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      // Stand-up shawl collar strictly wraps rear behind neck/occiput (clearing jaws & ears on all 12 races)
      if (isShawlCollar && dz > (y >= 149 ? -2.2 : 0.2)) continue;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 19.2) ** 3);
        const hipW = Math.max(0, 1 - (ax / 21.4) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);

        let frontEase = 0;
        let backEase = 0;
        if (isSkirt) {
          frontEase = 0.55 * spineW;
          backEase = 3.15 * hipW;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.40) * spineW;
        } else if (y <= 131) {
          frontEase = (y <= 124 ? 1.40 : 0.25) * chestW;
          backEase = 1.25 * chestW;
        } else if (y <= 139) {
          backEase = 0.45 * chestW;
        }

        const effInF = Math.min(baseInF + frontEase, maxInF);
        const effOutF = Math.min(effInF + wall, maxOutF);
        const effInB = Math.min(baseInB + backEase, maxInB);
        const effOutB = Math.min(effInB + wall, maxOutB);

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open throat / shawl V-front cutout
        if (y >= 145 && dz > 0.5 && ax < 7.6) continue;
        if (y >= 134 && dz > 2.0 && ax < 1.0 + (y - 134) * 0.52) continue;

        // Clean elliptical armholes on chest (y=119..141) leaving shoulder yoke (142..145) & flank (116..118) sealed
        if (y >= 119 && y <= 141) {
          const armArch = Math.max(0, 1 - Math.abs(y - 130.5) / 12.5);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.2 + armArch * 1.2;
          const maxChestSideX = y <= 122 ? 16.2 : (y >= 139 ? 14.8 : bodyRx - 2.3);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=99..115)
        if (y >= 99 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;
        // Cutaway front skirt below waist (y < 104), side stride vents, and Tiefling rear tail vent
        if (y < 104 && dz > 2.2 && ax < (104 - y) * 0.92) continue;
        if (isSkirt && ax > 15.4 && dz > -6.5 && dz < 7.0) continue;
        if (y <= 97 && dz < -4.5 && ax <= 4.3) continue;

        const reg = bone === 'spine' ? 'ABDOMEN' : (dz >= 0 ? 'CHEST' : 'BACK');

        if (isShawlCollar) {
          const topEdge = y === 153;
          record(x, y, z, weaveTone(x, y, z, topEdge ? sw.brass : sw.ivory), topEdge ? 'brass' : 'silk', bone, reg);
          continue;
        }

        // Wide ivory silk shawl lapels sweeping in a bold V down upper front
        const onLapelZone = y >= 122 && y <= 146 && dz > 2.0;
        const lapelHalfW = 2.6 + (y - 122) * 0.24;
        const onShawl = onLapelZone && ax <= lapelHalfW + 2.0 && ax >= Math.max(0, lapelHalfW - 1.6);
        // Double-row brass buttons on torso front
        const onBtn = dz > 5.5 && y >= 104 && y <= 124 && (y % 5 === 4) && (Math.abs(ax - 3.6) <= 0.9);
        // Ivory silk hem piping on swallowtail & cutaway edge
        const onHemTrim = y === 96 || (y <= 97 && dz < -4.5 && Math.abs(ax - 4.3) <= 1.1);

        if (onShawl || onHemTrim) {
          record(x, y, z, weaveTone(x, y, z, sw.ivory), 'silk', bone, reg);
        } else if (onBtn) {
          record(x, y, z, weaveTone(x, y, z, sw.brass), 'brass', bone, reg);
        } else {
          record(x, y, z, weaveTone(x, y, z, sw.plum), 'fabric', bone, reg);
        }
      }
    }
  }

  // 2. Full tailored sleeves (upperArm.L/R y=112..140, zero shoulder bricks) + turned-back ivory silk cuffs (forearm.L/R y=104..111)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Snug tailored plum upper-arm sleeve (y=112..140) with open medial axilla strip
    for (let y = 112; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 120 ? (121 - y) * 0.12 : 0;
      const midBump = Math.exp(-(((y - 126.5) / 2.6) ** 2)) * 0.30;

      const inRxLatBase = armRx + 1.55 + elbowEase * 0.25 + midBump * 0.4;
      const inRxLatRear = armRx + 1.78 + elbowEase * 0.85 + midBump;
      const inRxMed = armRx + 0.95;
      const inFront = armFront + (y >= 125 && y <= 135 ? 0.68 : 0.45);
      const inBackBase = armBack + (y <= 122 ? 1.15 : 1.48);
      const inBackOuter = armBack + (y <= 122 ? 1.35 : 1.75) + elbowEase * 0.30;
      const wall = 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -14 || z > 13) continue;
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          if (y >= 139 && !isOuter) continue;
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

          // Open medial underarm seam clearing torso across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.40 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;
          if (y >= 139 && worldAbsX < 23.5) continue;

          const isEpauletTrim = y === 140 && isOuter;
          record(
            x, y, z,
            weaveTone(x, y, z, isEpauletTrim ? sw.brass : sw.plum),
            isEpauletTrim ? 'brass' : 'fabric',
            uaBone, uaReg,
          );
        }
      }
    }

    // Deep turned-back ivory silk forearm cuffs with brass braid (y=104..111) + NPC anterior sweep (12/17 0-push)
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const cuffFlare = tLow > 0.40 ? (tLow - 0.40) * 0.55 : 0;
      const npcAntSweep = tLow * tLow * 1.05 + tLow * 0.78;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.48 : 0;

      const inRxLatBase = armRx + 2.02 + cuffFlare * 0.35;
      const inRxLatRear = armRx + 2.12 + cuffFlare * 0.35;
      const inRxMed = armRx + 1.12;
      const inFront = armFront + 1.12 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.50;
      const inBackOuter = armBack + 1.85;
      const wall = (y <= 106 ? 1.10 : 1.02) + cuffFlare * 0.25;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      const isCuff = y <= 108;
      const isBraid = y === 108 || y === 104;
      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -14 || z > 13) continue;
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

          if (isBraid) {
            record(x, y, z, weaveTone(x, y, z, sw.brass), 'brass', faBone, faReg);
          } else if (isCuff) {
            record(x, y, z, weaveTone(x, y, z, sw.ivory), 'silk', faBone, faReg);
          } else {
            record(x, y, z, weaveTone(x, y, z, sw.plum), 'fabric', faBone, faReg);
          }
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of voxelDict.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: COAT_ID,
    name: 'Trader Silk-Collar Coat',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()]
      .map(([bone, voxels]) => ({ bone, voxels }))
      .filter((p) => p.voxels.length > 0),
  };
  return { wearable, sw, voxels: [...voxelDict.values()] };
}

function makeCoatGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / div) + 2),
    Math.max(1, Math.ceil((maxY - minY + 1) / div) + 2),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / div) + 2),
    { voxelSizeMeters: UNIT_M * div, materialKeys: COAT_MATS },
  );
  const mid = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / div) + 1,
      Math.floor((v.y - minY) / div) + 1,
      Math.floor((v.z - minZ) / div) + 1,
      v.color,
      mid[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, sw, voxels } = buildCoatParts(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = makeCoatGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? COAT_MATS.length },
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: { primary: sw.primary, secondary: sw.secondary, accent: sw.accent, metal: sw.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
