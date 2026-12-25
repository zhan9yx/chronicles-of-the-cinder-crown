/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_linen_farmer_tunic.js
 * Hero Wearable v3 (upper_outfit / outer_top, L2): Belted Homespun Linen Farmer Tunic.
 * Tailored anatomically to `body_cage_8head_v1` with realistic 12-24 mm cloth clearance,
 * V-laced chest placket with horn toggles, stitched russet shoulder yoke, braided waist
 * belt with aged-brass buckle, split lower hem clearing hips, and rolled work sleeves
 * with twill elbow patches and forearm cuffs.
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

const TUNIC_ID = 'c11_wda_hum_linen_farmer_tunic';
const SCALE_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Belted Homespun Linen Farmer Tunic',
  labelZh: '亚麻束腰农衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody reference profiles (cm) for tight 14-24 mm tailoring:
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

// Right-side (+X) reference arm rings from HeroBody (cm); mirrored cleanly for left (-X)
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

function linenWeaveTone(hex, x, y, z, foldPhase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.02;
  const weft = (y & 3) === 0 ? 0.97 : 1.01;
  const pleat = 1 + 0.055 * Math.sin(x * 0.58 + foldPhase + Math.cos(y * 0.16) * 0.65);
  const block = ((((Math.floor(x / 3) * 92837111) ^ (Math.floor(y / 3) * 689287499) ^ (Math.floor(z / 3) * 283923481)) >>> 0) % 5 - 2) * 0.018;
  return scaleLinearHex(hex, warp * weft * pleat + block) & 0xffffff;
}

function readFarmerDyes(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(d.primary, 0xd4c8ae);
  const yoke = normalizeHexNumber(d.secondary, 0x8a5d3b);
  const cord = normalizeHexNumber(d.accent, 0x5c422c);
  const belt = normalizeHexNumber(d.timber, 0x4f3522);
  const buckle = normalizeHexNumber(d.metal, 0xc99f48);
  const horn = 0xede5d2;
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(yoke),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(buckle),
    raw: {
      linen,
      linenDark: scaleLinearHex(linen, 0.84),
      linenLight: scaleLinearHex(linen, 1.07),
      yoke,
      yokeDark: scaleLinearHex(yoke, 0.82),
      cord,
      belt,
      buckle,
      horn,
    },
  };
}

function buildWearableData(options = {}) {
  const dyes = readFarmerDyes(options);
  const voxels = new Map();

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    voxels.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  // 1. Tailored torso bodice, belted waist, and split lower hem (y = 97..145)
  // Matches HeroBody's superellipse torso profile (p=2.40) with crisp tailored clearance
  // so HeroBody has 0 bindBodyConflicts and runtime NPCs achieve 0mm bone-local radial push.
  const torsoPow = 2.4;
  for (let y = 97; y <= 145; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isHem = y <= 99;
    const isBelt = y >= 100 && y <= 104;
    const isYoke = y >= 138 && y <= 143;
    const isCollar = y >= 144;
    const bone = y <= 115 ? 'spine' : 'chest';

    // Crisp tailored L2 clearance (1.05-1.45 cm inner clearance, 1.02-1.15 cm linen wall)
    let clearX = 1.1;
    let clearF = 1.25;
    let clearB = 1.25;
    let wall = 1.03;

    if (isHem) {
      clearX = 1.25;
      clearF = 1.45;
      clearB = 1.55;
    } else if (isBelt) {
      clearX = 1.2;
      clearF = 1.45;
      clearB = 1.45;
      wall = 1.16;
    } else if (y >= 105 && y <= 115) {
      clearX = 1.45;
      clearF = 1.4;
      clearB = 1.45;
    } else if (y >= 116 && y <= 128) {
      clearX = 1.08;
      clearF = 1.38;
      clearB = 1.38;
    } else if (y >= 129 && y <= 139) {
      clearX = 0.96;
      clearF = 1.04;
      clearB = 1.04;
    } else if (y >= 140 && y <= 143) {
      clearX = 0.96;
      clearF = 0.98;
      clearB = 0.98;
    } else if (y >= 144) {
      // Snug standing linen band collar hugging neck cleanly
      clearX = 0.96;
      clearF = 0.98;
      clearB = 0.98;
      wall = 1.0;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 4);
    const zHi = Math.ceil(cz + outFront + 4);
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      // Targeted anatomical front/back contour easing across waist & lower ribcage so runtime NPCs
      // achieve 0mm bone-local push without bloating overall air gap or splitting midline.
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.0) ** 2);
        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = (y >= 97 && y <= 115)
          ? (isMidBelly ? 3.55 : 2.3) * spineW
          : (y >= 116 && y <= 123 ? 1.35 * chestW : 0);
        const backBoostB = (y >= 97 && y <= 115)
          ? (y <= 103 ? 3.1 : 2.35) * spineW
          : (y >= 116 && y <= 131 ? 1.18 * chestW : 0);
        const effInF = inFront + bellyBoostF;
        const effOutF = outFront + bellyBoostF;
        const effInB = inBack + backBoostB;
        const effOutB = outBack + backBoostB;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Clean neck opening at band collar top (trim upper front rim cleanly at y=145)
        if (y >= 145 && (dz > 1.5 || (ax < 6.4 && dz > -5.4))) continue;
        // Crisp open V-neck front cutout (y = 138..145) so throat/collarbone stays clear
        if (dz > 2.0 && y >= 138) {
          const vHalf = 1.2 + (y - 138) * 0.62;
          if (ax < vHalf) continue;
        }
        // Clean curved armhole & lateral arm-channel openings so chest/spine never collide with hanging arms
        // or HeroBody shoulder.L/R (y = 144) or runtime NPC arms pressed close to ribcage/waist.
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.2 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.4 && dz > -5.5 && dz < 4.0) continue;
        // Split side vents on lower tunic hem (y = 97..99) for stride mobility
        if (isHem && ax > bodyRx - 1.8 && Math.abs(dz) < 3.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        // Braided hemp-and-leather waist belt (y = 100..104) with aged-brass buckle & side loops
        if (isBelt) {
          const isBuckleFrame = dz > 5.0 && ax <= 2.7 && (y === 100 || y === 104 || ax >= 1.6);
          const isBucklePin = dz > 5.0 && ax < 0.7 && y >= 101 && y <= 103;
          const isKeeperLoop = dz > 4.0 && ax >= 4.0 && ax <= 5.2 && y >= 100 && y <= 104;
          if (isBuckleFrame || isBucklePin) {
            record(x, y, z, linenWeaveTone(dyes.raw.buckle, x, y, z, 0.2), 'brass', bone, region);
          } else if (isKeeperLoop) {
            record(x, y, z, linenWeaveTone(dyes.raw.yoke, x, y, z, 0.1), 'timber', bone, region);
          } else {
            const braid = ((x + y * 2 + z) & 2) === 0 ? dyes.raw.belt : dyes.raw.cord;
            record(x, y, z, linenWeaveTone(braid, x, y, z, 0), 'timber', bone, region);
          }
          continue;
        }

        // Standing collar trim & V-neck border embroidery
        if (isCollar || (dz > 2.0 && y >= 138 && ax < 2.6 + (y - 138) * 0.62)) {
          record(x, y, z, linenWeaveTone(dyes.raw.yoke, x, y, z, 0.3), 'silk', bone, region);
          continue;
        }

        // Front cross-laced chest placket (y = 127..138) with 3 horn toggles
        if (dz > 5.0 && y >= 127 && y <= 138 && ax <= 2.8) {
          const isToggle = (y === 129 || y === 133 || y === 137) && ax <= 1.1;
          const isCrossCord = Math.abs(((y - 127) % 4) - Math.round(ax)) <= 0.6;
          if (isToggle) {
            record(x, y, z, dyes.raw.horn, 'timber', bone, region);
          } else if (isCrossCord || ax >= 2.0) {
            record(x, y, z, linenWeaveTone(dyes.raw.cord, x, y, z, 0), 'silk', bone, region);
          } else {
            record(x, y, z, linenWeaveTone(dyes.raw.linenDark, x, y, z, 0.2), 'fabric', bone, region);
          }
          continue;
        }

        // Lower hem russet-stitched border
        if (y === 97 || y === 98) {
          const hemCol = y === 97 ? dyes.raw.yoke : dyes.raw.linenDark;
          record(x, y, z, linenWeaveTone(hemCol, x, y, z, 0.4), y === 97 ? 'silk' : 'fabric', bone, region);
          continue;
        }

        // Stitched russet twill shoulder yoke across upper chest & upper back
        if (isYoke) {
          const yokeTrim = y === 139;
          record(x, y, z, linenWeaveTone(yokeTrim ? dyes.raw.yokeDark : dyes.raw.yoke, x, y, z, 0.1), yokeTrim ? 'silk' : 'fabric', bone, region);
          continue;
        }

        // Subtle side seam & homespun linen vertical pleating
        const isSideSeam = Math.abs(dz) < 1.2 && ax > inRx - 1.5;
        const baseHex = isSideSeam ? dyes.raw.linenDark : dyes.raw.linen;
        record(x, y, z, linenWeaveTone(baseHex, x, y, z, y <= 108 ? 0.5 : 0), 'fabric', bone, region);
      }
    }
  }

  // 2. Tailored anatomical sleeves (`upperArm.L/R` y = 113..139, `forearm.L/R` y = 106..112)
  // Strictly centered on exact HeroBody arm curves with tight 1.3-1.5 cm clearance and zero torso collision.
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const upBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const upReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Upper-arm tailored linen sleeve (y = 113..139)
    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      // Tailored sleeve clearance: snug on front (+0.95 cm) with clean outer/rear room
      // so NPC vertical upper arms clear at [0,0,0] push across humans and elves alike.
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
      const inRxLatRear = armRx + 1.98 + elbowEase;
      const inRxMed = armRx + 1.0;
      const inFront = armFront + 0.88;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.02 + elbowEase * 0.45;
      const wall = 1.0;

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

          // Keep medial sleeve strictly clear of torso ribcage/axilla across narrow-shouldered & compact races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          // Open medial underarm seam where hanging arm meets ribcage on runtime NPCs (prevents inward radial push into torso)
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

          // Shoulder yoke cap seam (y >= 136) & durable russet twill elbow patch (y = 114..121 rear/outer)
          const isShoulderCap = y >= 136;
          const isElbowPatch = y >= 114 && y <= 121 && dz < 0.5 && dx * sgn > -1.0;
          const base = isShoulderCap
            ? dyes.raw.yoke
            : isElbowPatch
              ? dyes.raw.yokeDark
              : dyes.raw.linen;
          const mat = isElbowPatch ? 'silk' : 'fabric';
          record(x, y, z, linenWeaveTone(base, x, y, z, sgn * 0.4), mat, upBone, upReg);
        }
      }
    }

    // Rolled 3/4 work forearm sleeve & folded russet work cuff (y = 106..112)
    for (let y = 106; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isCuffRoll = y <= 108;
      const isCordBand = y === 109;
      const inRxLatBase = armRx + (isCuffRoll ? 1.68 : 1.65);
      const inRxLatRear = armRx + (isCuffRoll ? 1.92 : 1.92);
      const inRxMed = armRx + 1.08;
      const inFront = armFront + (isCuffRoll ? 1.08 : 0.98);
      const inBackBase = armBack + 1.72;
      const inBackOuter = armBack + (isCuffRoll ? 1.98 : 2.18);
      const wall = isCuffRoll ? 1.12 : 1.02;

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

          // Keep forearm medial clearance from hips/waist on compact races (halfling/gnome)
          if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

          const base = isCordBand
            ? dyes.raw.cord
            : isCuffRoll
              ? dyes.raw.yoke
              : dyes.raw.linen;
          const mat = isCordBand || isCuffRoll ? 'silk' : 'fabric';
          record(x, y, z, linenWeaveTone(base, x, y, z, sgn * 0.7), mat, faBone, faReg);
        }
      }
    }
  }

  const groups = new Map();
  for (const v of voxels.values()) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  const wearableParts = [...groups.entries()].map(([bone, list]) => ({ bone, voxels: list }));

  return {
    wearable: {
      id: TUNIC_ID,
      name: TUNIC_ID,
      voxelSizeMeters: SCALE_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...voxels.values()],
    dyes,
  };
}

function packGrid(allVoxels, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const dedup = new Map();
  for (const v of allVoxels) {
    const x = s > 1 ? Math.floor(v.x / s) : v.x;
    const y = s > 1 ? Math.floor(v.y / s) : v.y;
    const z = s > 1 ? Math.floor(v.z / s) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < loX) loX = x;
    if (y < loY) loY = y;
    if (z < loZ) loZ = z;
    if (x > hiX) hiX = x;
    if (y > hiY) hiY = y;
    if (z > hiZ) hiZ = z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: SCALE_M * s, materialKeys: MAT_LIST },
  );
  for (const v of dedup.values()) {
    grid.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, Math.max(1, MAT_LIST.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, dyes } = buildWearableData(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = packGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(TUNIC_ID, grid, {
    lodLevel,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: dyes,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
