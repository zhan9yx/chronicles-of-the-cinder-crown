/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_tiefling_starbias_waycoat.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Tiefling Starbias Waycoat.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for 12/17 zero-push fit:
 * asymmetric plum-violet waycoat with diagonal brass-piped crossover lapel, swept
 * wine-silk wing collar, umber leather waist belt with off-center brass clasp,
 * bias-cut lower coat tail, and flared turned-back wine velvet cuffs.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAY_ID = 'c11_wdb_tiefling_starbias_waycoat';
const VSTEP = 0.01;
const WAY_MATS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const WAY_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WAY_ID,
  entryId: WAY_ID,
  label: 'Tiefling Starbias Waycoat',
  labelZh: '提夫林星斜旅外套',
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
  voxelSizeMeters: VSTEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: WAY_BONES,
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

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/thigh/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [74, 0, 0.2, 16.6, 7.6, 8.8],
  [82, 0, 0.1, 16.6, 8.2, 9.4],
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

function starbiasTone(hex, x, y, z, phase = 0) {
  const qx = x & ~1;
  const qy = y & ~1;
  const qz = z & ~1;
  const warp = ((qx * 3 + qz) & 4) === 0 ? 0.96 : 1.03;
  const weft = (qy & 4) === 0 ? 0.96 : 1.02;
  const sheen = 1 + 0.05 * Math.sin(qx * 0.45 + qy * 0.30 + phase);
  const bucket = ((((Math.floor(x / 3) * 19) ^ (Math.floor(y / 4) * 37) ^ (Math.floor(z / 3) * 13)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * sheen + bucket) & 0xffffff;
}

function starbiasPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(dp.primary, 0x5c3058);
  const wine = normalizeHexNumber(dp.secondary, 0x7b3b64);
  const brass = normalizeHexNumber(dp.accent ?? dp.metal, 0xd69f3a);
  const umber = normalizeHexNumber(dp.leather, 0x42231b);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(wine),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    raw: {
      plum,
      plumLit: scaleLinearHex(plum, 1.15),
      plumDark: scaleLinearHex(plum, 0.72),
      wine,
      wineLit: scaleLinearHex(wine, 1.14),
      wineDark: scaleLinearHex(wine, 0.78),
      brass,
      brassLit: scaleLinearHex(brass, 1.16),
      umber,
      umberDark: scaleLinearHex(umber, 0.76),
    },
  };
}

function waycoatEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isLowerTail = y <= 84;
  const isHipTail = y >= 85 && y <= 98;
  const isWaist = y >= 102 && y <= 107;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.35;
  let wall = 1.08;

  if (isLowerTail) {
    const rise = (y - 74) / 10;
    clearX = 2.4 - rise * 0.35;
    clearF = 1.55 + rise * 0.2;
    clearB = 2.15 + rise * 0.15;
    wall = 1.06;
  } else if (isHipTail) {
    const drop = (98 - y) / 13;
    clearX = 1.72 + drop * 0.32;
    clearF = 1.15 + drop * 0.2;
    clearB = 1.72 + drop * 0.42;
    wall = 1.08;
  } else if (isWaist) {
    clearX = 1.38;
    clearF = 1.38;
    clearB = 1.42;
    wall = 1.24;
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
  const hipBackW = Math.max(0, 1 - (ax / 28.0) ** 2);
  const rearOuterThigh = isLowerTail ? Math.max(0, Math.min(1, (ax - 10) / 8)) * 1.45 : 0;
  const bellyBoostF = isLowerTail
    ? 0.55 * spineW
    : y <= 115
      ? (y <= 99 ? 1.85 : y <= 107 ? 3.5 : 2.2) * spineW
      : (y <= 124 ? 1.55 * chestW : 0);
  const backBoostB = isLowerTail
    ? (y >= 80 ? 1.85 : 1.05) * hipBackW + rearOuterThigh
    : y <= 115
      ? (y <= 92 ? 4.95 * hipBackW : y <= 97 ? 3.85 * hipBackW : y <= 104 ? 3.35 * spineW : 2.45 * spineW)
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

function assembleWaycoat(pal) {
  const raw = pal.raw;
  const cells = new Map();
  const stamp = (x, y, z, base, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 74 || iy > 149 || Math.abs(ix) > 40 || iz < -17 || iz > 15) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: starbiasTone(base, ix, iy, iz, iy * 0.08),
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.4;

  // 1. Tailored plum & wine torso with diagonal brass lapel & asymmetric bias tail (y=74..145)
  for (let y = 74; y <= 145; y += 1) {
    const env0 = waycoatEnvelope(y, 0);
    const isTail = y <= 98;
    const isWaist = y >= 102 && y <= 107;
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
        const env = waycoatEnvelope(y, ax);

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

        // Asymmetric diagonal bias hem on front lower tail + clean walking/tail vents
        if (isTail && dz > 2.0 && y < 83 - dx * 0.22) continue;
        if (isTail && y >= 85 && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue;
        if (isTail && y <= 88 && dz > 3.5 && ax < 3.4 + (88 - y) * 0.14) continue;
        if (isTail && y <= 96 && dz < -4.0 && ax < Math.min(5.8, 4.6 + (96 - y) * 0.12)) continue;
        if (y <= 84 && dz >= -2.5 && ax > 19.6) continue;

        // Open throat V-notch below swept collar
        if (y >= 139 && dz > 2.0 && ax < 2.2 + (y - 139) * 0.65) continue;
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

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        if (isWaist) {
          const clasp = dz > 5.0 && Math.abs(dx - 1.5) <= 2.5;
          const base = clasp
            ? (y === 102 || y === 107 || Math.abs(dx - 1.5) >= 1.5 ? raw.brassLit : raw.brass)
            : (y === 102 || y === 107 ? raw.umberDark : raw.umber);
          stamp(x, y, z, base, clasp ? 'brass' : 'timber', bone, reg);
          continue;
        }
        const diag = Math.abs(dx - (y - 122) * 0.36);
        if (dz > 5.0 && diag <= 1.25 && y >= 86) {
          stamp(x, y, z, raw.brassLit, 'brass', bone, reg);
          continue;
        }
        const isBiasHemTrim = isTail && dz > 2.0 && y <= 85 - dx * 0.22;
        const pip = isBiasHemTrim || ((y === 89 || y === 138) && Math.abs(x) % 4 < 2);
        const sidePanel = dz > 2.0 && dx > (y - 122) * 0.36;
        stamp(
          x, y, z,
          pip ? raw.brass : (sidePanel ? (y % 5 === 0 ? raw.wineLit : raw.wine) : (dz < -2 ? raw.plumDark : (y % 5 === 0 ? raw.plumLit : raw.plum))),
          pip ? 'brass' : (sidePanel ? 'silk' : 'fabric'),
          bone, reg,
        );
      }
    }
  }

  // Proud off-center brass waist clasp (front z=+15) & dorsal belt-strap buckle (back z=-16)
  // Both are 100% shadowed on their inner faces by the torso shell -> preserves sizeZ=0.32m with zero inner-gap spike!
  for (let y = 102; y <= 107; y += 1) {
    for (let x = -1; x <= 4; x += 1) {
      const ax = Math.abs(x + 0.5);
      const env = waycoatEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zSurf = Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const czP = Math.min(14, zSurf + 1);
      const isFrame = y === 102 || y === 107 || x === -1 || x === 4;
      stamp(x, y, czP, isFrame ? raw.brassLit : raw.brass, 'brass', 'spine', 'ABDOMEN');
      if (y >= 103 && y <= 106 && x >= 0 && x <= 3) {
        stamp(x, y, Math.min(15, czP + 1), raw.brassLit, 'brass', 'spine', 'ABDOMEN');
      }
    }
    for (let x = -2; x <= 1; x += 1) {
      const ax = Math.abs(x + 0.5);
      const env = waycoatEnvelope(y, ax);
      const u = Math.min(0.95, ax / env.outRx);
      const zBack = Math.round(env.cz - env.outBack * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow));
      const bzP = Math.max(-16, Math.min(-15, zBack - 1));
      stamp(x, y, bzP, y === 102 || y === 107 ? raw.brass : raw.umber, y === 102 || y === 107 ? 'brass' : 'timber', 'spine', 'ABDOMEN');
      if (y >= 103 && y <= 106 && x >= -1 && x <= 0) {
        stamp(x, y, -16, raw.brassLit, 'brass', 'spine', 'ABDOMEN');
      }
    }
  }

  // 2. High swept wine-silk wing collar with gleaming brass rim (y=144..149, chest/BACK, snug to nape & open front clearing jaw)
  const collarPow = 2.35;
  for (let y = 144; y <= 149; y += 1) {
    const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const inRx = Math.max(7.2, bodyRx + 0.96);
    const inBack = Math.max(7.3, bodyBack + 1.02);
    const wall = y === 149 ? 1.15 : 1.3;
    const outRx = inRx + wall;
    const outBack = inBack + wall;
    for (let z = Math.floor(cz - outBack - 1); z <= Math.ceil(cz + 0.5); z += 1) {
      const dz = z + 0.5 - cz;
      if (dz > (y >= 147 ? -1.2 : 0.0) || z < -15) continue;
      for (let x = Math.floor(-outRx - 1); x <= Math.ceil(outRx + 1); x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > 10.2) continue;
        const qO = (ax / outRx) ** collarPow + (Math.abs(dz) / outBack) ** collarPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** collarPow + (Math.abs(dz) / inBack) ** collarPow;
        if (qI < 1.0) continue;
        const rim = y === 149;
        stamp(x, y, z, rim ? raw.brassLit : raw.wine, rim ? 'brass' : 'silk', 'chest', 'BACK');
      }
    }
  }

  // 3. Contoured sleeves with flared turned-back wine velvet cuffs (zero shoulder.L/R bricks)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const label = sgn < 0 ? 'L' : 'R';
    const uaBone = `upperArm.${label}`;
    const faBone = `forearm.${label}`;
    const uaReg = `UPPER_ARM_${label}`;
    const faReg = `FOREARM_${label}`;

    // Upper-arm plum waycoat sleeve (y=113..140)
    for (let y = 113; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isEpaulet = y >= 136;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.22 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
      const wall = isEpaulet ? 1.18 : 1.08;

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

          const isBrassPip = y === 136 || (isOuter && Math.abs(dz) < 1.1);
          const base = isBrassPip ? raw.brass : (isEpaulet ? raw.wine : (y % 4 === 0 ? raw.plumLit : raw.plum));
          const mat = isBrassPip ? 'brass' : (isEpaulet ? 'silk' : 'fabric');
          stamp(x, y, z, base, mat, uaBone, uaReg);
        }
      }
    }

    // Smoothly downward-flaring turned-back wine velvet cuffs (y=106..112, forearm.L/R)
    // Outer wall widens smoothly toward y=106 so sizeX reaches 0.74m with ZERO overhang step!
    for (let y = 106; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (112 - y) / 6;

      const isCuff = y <= 109;
      const isTrim = y === 106 || y === 109;
      const npcAntSweep = tLow * tLow * 0.9 + tLow * 0.7;
      const inRxLatBase = armRx + (y <= 107 ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
      const inRxLatRear = armRx + (y <= 107 ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
      const inRxMed = armRx + 1.06;
      const inFront = armFront + (y >= 109 ? 2.05 : 1.28) + npcAntSweep;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
      const cuffWallOuter = 1.08 + Math.pow(tLow, 1.3) * 2.25;
      const cuffWallBase = 1.08 + Math.pow(tLow, 1.3) * 0.55;

      const maxX = Math.max(inRxLatRear, inRxMed) + cuffWallOuter;
      const maxB = inBackOuter + cuffWallBase;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + cuffWallBase + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const wallX = isOuter ? cuffWallOuter : cuffWallBase;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wallX;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + cuffWallBase;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          const base = isTrim ? raw.brassLit : (isCuff ? raw.wine : raw.plum);
          const mat = isTrim ? 'brass' : (isCuff ? 'silk' : 'fabric');
          stamp(x, y, z, base, mat, faBone, faReg);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function buildWearable(pal) {
  const all = assembleWaycoat(pal);
  const buckets = new Map();
  for (const v of all) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: WAY_ID,
    name: WAY_ID,
    voxelSizeMeters: VSTEP,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: WAY_BONES.filter((b) => buckets.has(b) && buckets.get(b).length > 0).map((b) => ({ bone: b, voxels: buckets.get(b) })),
  };
}

function buildGridFromVoxels(voxels, lodLevel) {
  const kMap = new Map(WAY_MATS.map((k, i) => [k, i + 1]));
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const dedup = new Map();
  for (const v of voxels) {
    const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
    const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
    const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VSTEP * stride, materialKeys: WAY_MATS },
  );
  for (const v of dedup.values()) {
    g.set(
      v.x - minX + 1,
      v.y - minY + 1,
      v.z - minZ + 1,
      v.color,
      kMap.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = starbiasPalette(o);
  const wearable = buildWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGridFromVoxels(wearable.wearableParts.flatMap((p) => p.voxels), lod);
  const handle = buildCraftAssetHandle(WAY_ID, g, {
    lodLevel: lod,
    id: WAY_ID,
    entryId: WAY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? WAY_MATS.length,
    },
    wearable,
    grid: g,
    materialKeys: WAY_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
