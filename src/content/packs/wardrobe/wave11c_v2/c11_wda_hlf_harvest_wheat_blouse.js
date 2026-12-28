/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_harvest_wheat_blouse.js
 * Wave-27E Hero Wearable v3 (L2, outer_top): Halfling Harvest Wheat Linen Blouse.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours for 12/17 zero-push fit: cream linen blouse with scooped neckline,
 * gathered puffed peasant sleeves, wheat-gold laced bodice corset with brass eyelets,
 * and scalloped peplum hem.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLOUSE_ID = 'c11_wda_hlf_harvest_wheat_blouse';
const VOX = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BLOUSE_ID,
  entryId: BLOUSE_ID,
  label: 'Harvest Wheat Linen Blouse',
  labelZh: '丰收麦穗亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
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

function linenTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const pleat = 1 + 0.055 * Math.sin(x * 0.54 + y * 0.25 + phase);
  const block = ((((Math.floor(x / 2) * 73856093) ^ (Math.floor(y / 2) * 19349663) ^ (Math.floor(z / 2) * 83492791)) >>> 0) % 7 - 3) * 0.014;
  return scaleLinearHex(hex, warp * weft * pleat + block) & 0xffffff;
}

function blouseTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isPeplum = y <= 97;
  const isCorset = y >= 98 && y <= 116;
  let clearX = 1.1;
  let clearF = 1.25;
  let clearB = 1.28;
  let wall = 1.1;

  if (isPeplum) {
    const drop = (97 - y) / 3;
    clearX = 1.65 + drop * 0.25;
    clearF = 1.22 + drop * 0.14;
    clearB = 1.72 + drop * 0.3;
    wall = 1.15;
  } else if (isCorset) {
    clearX = 1.46;
    clearF = 1.4;
    clearB = 1.46;
    wall = 1.16;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.34;
    clearB = 1.38;
    wall = 1.14;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.04;
    clearB = 1.12;
    wall = 1.12;
  } else {
    clearX = 0.96;
    clearF = 0.98;
    clearB = 1.06;
    wall = 1.08;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 24.5) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.2 : y <= 107 ? 3.45 : 2.3) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = y <= 115
    ? (y <= 97 ? 4.35 * hipBackW : y <= 104 ? 3.5 * spineW : 2.5 * spineW)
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

function assembleBlouseVoxels(palette) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94 || iy > 144 || Math.abs(ix) > 39 || iz < -15 || iz > 13) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const linenBase = palette.linen;
  const linenLit = scaleLinearHex(linenBase, 1.06);
  const linenDark = scaleLinearHex(linenBase, 0.86);
  const wheatBase = palette.wheat;
  const wheatLit = scaleLinearHex(wheatBase, 1.12);
  const corsetBase = palette.corset;
  const corsetDark = scaleLinearHex(corsetBase, 0.78);
  const brassBase = palette.brass;
  const brassLit = scaleLinearHex(brassBase, 1.18);

  const torsoPow = 2.4;

  // 1. Peplum blouse torso shell & laced bodice corset (y=94..144)
  for (let y = 94; y <= 144; y += 1) {
    const env0 = blouseTorsoEnvelope(y, 0);
    const isPeplum = y <= 97;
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
        const env = blouseTorsoEnvelope(y, ax);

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

        // Scalloped peplum vents clearing thighs, hanging hands, & tiefling tail
        if (isPeplum && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isPeplum && y <= 95 && dz > 3.5 && ax < 4.2 + (95 - y) * 0.22) continue;
        if (isPeplum && y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue;

        // Wide peasant scooped neckline opening
        if (y >= 136 && dz > 1.5 && ax < 6.8 + (y - 136) * 0.35) continue;
        if (y >= 141 && (dz > 0.5 || (ax < 7.2 && dz > -6.0))) continue;

        // Clean elliptical armholes & lower ribcage arm channels
        if (y >= 116 && y <= 144) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        const inCorset = y >= 98 && y <= 116;
        const onLaceCol = inCorset && dz > 5.0 && ax <= 2.8;
        const isEyelet = onLaceCol && (y === 101 || y === 105 || y === 109 || y === 113) && Math.abs(ax - 2.1) <= 0.7;
        const isCrossLace = onLaceCol && ax < 1.8 && ((y + Math.round(ax)) % 4 === 0);
        const isNeckTrim = y >= 135 && dz > 1.2 && ax < 8.4 + Math.max(0, y - 136) * 0.35;
        const isWheatEmb = (y === 117 || y === 118 || (y >= 132 && y <= 134 && dz > 3.0) || isNeckTrim) && (Math.abs(x) % 3 !== 1);
        const isHemTrim = y <= 96;

        if (isEyelet) {
          put(x, y, z, linenTone(brassLit, x, y, z, 0.2), 'brass', bone, region);
        } else if (isCrossLace) {
          put(x, y, z, linenTone(linenLit, x, y, z, 0.3), 'silk', bone, region);
        } else if (inCorset) {
          const hex = y % 4 === 0 ? wheatBase : (y === 98 || y === 116 ? corsetDark : corsetBase);
          put(x, y, z, linenTone(hex, x, y, z, y * 0.1), y % 4 === 0 ? 'silk' : 'fabric', bone, region);
        } else if (isWheatEmb || isHemTrim) {
          const hex = y === 94 ? wheatLit : wheatBase;
          put(x, y, z, linenTone(hex, x, y, z, 0.4), 'silk', bone, region);
        } else {
          const pleat = isPeplum && Math.abs(x) % 4 === 0 ? linenDark : (y % 4 === 0 ? linenLit : linenBase);
          put(x, y, z, linenTone(pleat, x, y, z, y <= 105 ? 0.5 : 0), 'fabric', bone, region);
        }
      }
    }
  }

  // 2. Sculpted puffed peasant sleeves (snug inner arm fit + puffed pleated outer shell for green clearance!)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Puffed upper peasant sleeve (y=113..140) with wheat-gold shoulder & elbow bands
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPuffZone = y >= 115;
      const fPuff = isPuffZone ? (140 - y) / 25 : 0;
      const puffWall = isPuffZone ? Math.pow(Math.sin(fPuff * Math.PI), 1.6) * 0.72 : 0;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const baseWall = 1.06;

      const maxX = Math.max(inRxLatRear, inRxMed) + baseWall + puffWall + 1;
      const maxB = inBackOuter + baseWall + puffWall + 1;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + baseWall + puffWall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          // Smooth tapered peasant sleeve puff strictly on outer wall so zero overhang ledge faces downward
          const wallX = baseWall + (isOuter ? puffWall : 0);
          const wallZ = baseWall + puffWall * 0.55;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wallX;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wallZ;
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

          const isWheatBand = y === 120 || y === 121 || y === 139 || y === 140;
          const isGatherFold = isPuffZone && !isWheatBand && (Math.abs(z) % 3 === 0);
          const hex = isWheatBand ? wheatBase : (isGatherFold ? linenDark : linenBase);
          put(x, y, z, linenTone(hex, x, y, z, sgn * 0.4), isWheatBand ? 'silk' : 'fabric', uaBone, uaReg);
        }
      }
    }

    // Rolled linen forearm cuff with wheat-gold trim bands (y=106..112, forearm.L/R)
    for (let y = 106; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 6;

      const isWheatBand = y === 106 || y === 111;
      const npcAntSweep = tLow * tLow * 0.9 + tLow * 0.7;
      const inRxLatBase = armRx + (y <= 107 ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (y <= 107 ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.28) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const wall = isWheatBand ? 1.22 : 1.1;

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

          const hex = isWheatBand ? wheatLit : (y <= 106 ? linenLit : linenBase);
          put(x, y, z, linenTone(hex, x, y, z, sgn * 0.7), isWheatBand ? 'silk' : 'fabric', faBone, faReg);
        }
      }
    }
  }

  return [...map.values()];
}

function groupByBone(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  return RIG_BONES
    .filter((b) => buckets.has(b) && buckets.get(b).length > 0)
    .map((bone) => ({ bone, voxels: buckets.get(bone) }));
}

function buildGridFromVoxels(voxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
    const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
    const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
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
  const sx = Math.max(4, maxX - minX + 3);
  const sy = Math.max(4, maxY - minY + 3);
  const sz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX * stride, materialKeys: MAT_LIST });
  for (const v of dedup.values()) {
    const matIdx = MAT_LIST.indexOf(v.material) + 1;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx > 0 ? matIdx : 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const srcPal = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const linen = normalizeHexNumber(srcPal.primary, 0xe9dfc8);
  const wheat = normalizeHexNumber(srcPal.secondary, 0xd8a33e);
  const corset = normalizeHexNumber(srcPal.accent, 0x6f4326);
  const brass = normalizeHexNumber(srcPal.metal, 0xc99c46);

  const voxels = assembleBlouseVoxels({ linen, wheat, corset, brass });
  const wearable = {
    id: BLOUSE_ID,
    name: BLOUSE_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const dyePalette = {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(wheat),
    accent: hexNumberToString(corset),
    metal: hexNumberToString(brass),
  };
  const metaCopy = { ...ASSET_ENTRY, voxelSizeMeters: VOX };
  const handle = buildCraftAssetHandle(BLOUSE_ID, grid, {
    lodLevel,
    id: BLOUSE_ID,
    entryId: BLOUSE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: metaCopy,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette,
    garmentMeta: metaCopy,
    meta: metaCopy,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
