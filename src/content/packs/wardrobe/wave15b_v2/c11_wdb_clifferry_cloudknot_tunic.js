/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_clifferry_cloudknot_tunic.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Clifferry Cloudknot Tunic.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * sky-cerulean silk wind-ferryman tunic with snug mandarin stand collar, horizontal
 * cloud-knot frogging with brass beads, indigo waist sash, side-vented cloud hem,
 * and gracefully flared bell cuffs.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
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

const CLOUD_ID = 'c11_wdb_clifferry_cloudknot_tunic';
const UNIT = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CLOUD_ID,
  entryId: CLOUD_ID,
  label: 'Clifferry Cloudknot Tunic',
  labelZh: '崖渡云结短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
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

function silkWeaveTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const sheen = 1 + 0.055 * Math.sin(x * 0.45 + y * 0.30 + phase);
  const block = ((((Math.floor(x / 3) * 4129) ^ (Math.floor(y / 2) * 8191) ^ (Math.floor(z / 3) * 16381)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * sheen + block) & 0xffffff;
}

function resolveDyes(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sky = normalizeHexNumber(dp.primary, 0x4f7fa6);
  const cloud = normalizeHexNumber(dp.secondary, 0xe8edf2);
  const indigo = normalizeHexNumber(dp.accent, 0x263f63);
  const brass = normalizeHexNumber(dp.metal, 0xd4b05a);
  return {
    primary: hexNumberToString(sky),
    secondary: hexNumberToString(cloud),
    accent: hexNumberToString(indigo),
    metal: hexNumberToString(brass),
    raw: {
      sky,
      skyLit: scaleLinearHex(sky, 1.12),
      skyShade: scaleLinearHex(sky, 0.78),
      cloud,
      cloudShade: scaleLinearHex(cloud, 0.88),
      indigo,
      indigoDark: scaleLinearHex(indigo, 0.76),
      brass,
      brassLit: scaleLinearHex(brass, 1.15),
    },
  };
}

function tunicTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isHem = y <= 98;
  const isSash = y >= 101 && y <= 106;
  let clearX = 1.1;
  let clearF = 1.25;
  let clearB = 1.28;
  let wall = 1.08;

  if (isHem) {
    const drop = (98 - y) / 7;
    clearX = 1.65 + drop * 0.3;
    clearF = 1.18 + drop * 0.14;
    clearB = 1.72 + drop * 0.35;
    wall = 1.06;
  } else if (isSash) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.44;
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
    clearX = 0.96;
    clearF = 0.98;
    clearB = 1.05;
    wall = 1.06;
  }

  const spineW = Math.max(0, 1 - (ax / 20.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const hipBackW = Math.max(0, 1 - (ax / 24.5) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.25 : y <= 107 ? 3.5 : 2.3) * spineW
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

function constructWearable(options = {}) {
  const pal = resolveDyes(options);
  const raw = pal.raw;
  const store = new Map();

  const emit = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 91 || iy > 149 || Math.abs(ix) > 40 || iz < -15 || iz > 13) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.4;

  // 1. Tailored cloudknot tunic torso & side-vented cloud hem (y=91..145)
  for (let y = 91; y <= 145; y += 1) {
    const env0 = tunicTorsoEnvelope(y, 0);
    const isHem = y <= 98;
    const isSash = y >= 101 && y <= 106;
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
        const env = tunicTorsoEnvelope(y, ax);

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

        // Side-vented hem clearing thighs, hanging hands, & tiefling tail
        if (isHem && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isHem && y <= 95 && dz > 3.5 && ax < 4.2 + (95 - y) * 0.22) continue;
        if (isHem && y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue;

        // Open mandarin throat notch at collar transition
        if (y >= 141 && dz > 2.0 && ax < 2.2 + (y - 141) * 0.55) continue;
        if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

        // Clean elliptical armholes & lower ribcage arm channels
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        const isFront = dz > 4.5;
        const isCenterSeam = isFront && ax <= 0.9 && y >= 107 && y <= 142;
        const isFrog = isFront && ax <= 4.4 && (y === 115 || y === 123 || y === 131 || y === 139);
        const isKnotBead = isFrog && ax <= 1.2;
        const isHemCloud = y <= 95 && (y <= 92 || ((Math.abs(x) + y) % 5 < 2));

        if (isSash) {
          const isStripe = y === 103 || y === 104;
          const isClasp = isFront && ax <= 2.0 && isStripe;
          const base = isClasp ? raw.brassLit : (isStripe ? raw.cloud : (y === 101 || y === 106 ? raw.indigoDark : raw.indigo));
          const mat = isClasp ? 'brass' : (isStripe ? 'silk' : 'fabric');
          emit(x, y, z, silkWeaveTone(base, x, y, z, 0.2), mat, bone, region);
        } else if (isKnotBead) {
          emit(x, y, z, silkWeaveTone(raw.brassLit, x, y, z, 0.3), 'brass', bone, region);
        } else if (isFrog) {
          emit(x, y, z, silkWeaveTone(raw.cloud, x, y, z, 0.1), 'silk', bone, region);
        } else if (isCenterSeam) {
          emit(x, y, z, silkWeaveTone(raw.indigo, x, y, z, 0), 'fabric', bone, region);
        } else if (isHemCloud) {
          const base = y <= 91 ? raw.indigo : raw.cloud;
          emit(x, y, z, silkWeaveTone(base, x, y, z, 0.4), y <= 91 ? 'fabric' : 'silk', bone, region);
        } else {
          const base = dz < -2 ? raw.skyShade : (y % 5 === 0 ? raw.skyLit : raw.sky);
          emit(x, y, z, silkWeaveTone(base, x, y, z, y * 0.08), 'silk', bone, region);
        }
      }
    }
  }

  // 2. Snug indigo & cloud-rimmed mandarin stand collar (y=144..149, chest/BACK, open throat clearing jaw)
  const collarPow = 2.35;
  for (let y = 144; y <= 149; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.2, bodyRx + 1.02);
    const inBack = Math.max(7.3, bodyBack + 1.08);
    const wall = y === 149 ? 1.15 : 1.3;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz + 1.2); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > (y >= 147 ? -0.8 : 0.4) || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 10.6) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const isRim = y === 149;
        emit(x, y, z, silkWeaveTone(isRim ? raw.cloud : raw.indigo, x, y, z, 0.3), 'silk', 'chest', 'BACK');
      }
    }
  }

  // 3. Tailored wind-ferryman sleeves with smoothly downward-flaring bell cuffs (zero shoulder.L/R bricks)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const upB = `upperArm.${side}`;
    const foB = `forearm.${side}`;
    const upReg = `UPPER_ARM_${side}`;
    const foReg = `FOREARM_${side}`;

    // Upper-arm cerulean silk sleeve (y=113..140)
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

          const isShoulderTrim = y === 139 || y === 140;
          const isOuterSeam = isOuter && Math.abs(dz) < 1.1;
          const base = isShoulderTrim ? raw.indigo : (isOuterSeam ? raw.cloud : (y % 4 === 0 ? raw.skyLit : raw.sky));
          emit(x, y, z, silkWeaveTone(base, x, y, z, sgn * 0.35), isShoulderTrim ? 'fabric' : 'silk', upB, upReg);
        }
      }
    }

    // Smoothly downward-flaring wind-catching bell cuffs (y=104..112, forearm.L/R)
    // Outer wall widens smoothly toward y=104 so sizeX reaches 0.74m (-6.3% of 0.79m) with ZERO overhang step!
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 8;

      const isEdge = y <= 105;
      const isBand = y === 106 || y === 107;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const inRxLatBase = armRx + (isEdge ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (isEdge ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const bellWallOuter = 1.08 + Math.pow(tLow, 1.35) * 1.45;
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

          const base = isEdge ? raw.indigo : (isBand ? raw.cloud : raw.sky);
          const mat = isEdge ? 'fabric' : 'silk';
          emit(x, y, z, silkWeaveTone(base, x, y, z, sgn * 0.65), mat, foB, foReg);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = RIG_BONES
    .filter((b) => byBone.has(b) && byBone.get(b).length > 0)
    .map((bone) => ({ bone, voxels: byBone.get(bone) }));

  return {
    wearable: {
      id: CLOUD_ID,
      name: CLOUD_ID,
      voxelSizeMeters: UNIT,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...store.values()],
    pal,
  };
}

function toCraftGrid(allVoxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const kept = new Map();
  for (const v of allVoxels) {
    const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
    const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
    const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
    const key = `${x},${y},${z}`;
    if (kept.has(key)) continue;
    kept.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: UNIT * stride, materialKeys: MAT_KEYS },
  );
  for (const v of kept.values()) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, Math.max(1, MAT_KEYS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = constructWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const g = toCraftGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(CLOUD_ID, g, {
    lodLevel,
    id: CLOUD_ID,
    entryId: CLOUD_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
