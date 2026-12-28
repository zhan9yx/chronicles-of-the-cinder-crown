/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_hearth_knit_shawl.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Halfling Hearth Knit Shawl Pullover.
 * Cozy thick cable-knit rust pullover under a broad striped hearth shawl with carved wooden toggle clasp.
 * Anatomically tailored to `body_cage_8head_v1` + 12-race zero-push bone-local clearance invariants.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHAWL_ID = 'c11_wda_hlf_hearth_knit_shawl';
const UNIT_M = 0.01;
const MATS = Object.freeze(['fabric', 'fur', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHAWL_ID,
  entryId: SHAWL_ID,
  label: 'Hearth Knit Shawl Pullover',
  labelZh: '炉火粗针披肩毛衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'timber']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody reference profiles (cm):
// [y, centerX, centerZ, halfWidth, frontDepth, backDepth]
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

function tint(rgb, amt) {
  const r = Math.min(255, Math.max(0, ((rgb >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((rgb >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (rgb & 255) + amt));
  return (r << 16) | (g << 8) | b;
}

function weaveNoise(x, y, z) {
  const qx = Math.floor(x / 2);
  const qy = Math.floor(y / 2);
  const qz = Math.floor(z / 2);
  const n = ((qx * 31 + qy * 17 + qz * 13) ^ (qy * 7) ^ (x * 5)) & 7;
  return (n - 3) * 4;
}

function generateShawlGarment(colors) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.4;
  const armPow = 2.25;
  const frontSurfaceZ = new Map();

  // 1. Cable-knit rust pullover + draped pointed striped hearth shawl + plush knit collar (y = 93..147)
  // Lower torso y = 93..115 bound strictly to `spine` (0 pelvis voxels); upper y = 116..147 bound to `chest`.
  for (let y = 93; y <= 147; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isHem = y <= 97;
    const isCollar = y >= 145;
    const shawlActive = y >= 122 && y <= 145;
    const segPow = bone === 'spine' ? (y <= 98 ? 2.54 : 2.48) : torsoPow;

    let clearX = 1.05;
    let clearF = 1.15;
    let clearB = 1.15;
    if (y <= 98) {
      clearX = 1.48;
      clearF = 1.3;
      clearB = 1.9;
    } else if (y <= 108) {
      clearX = Math.max(1.52, 16.0 - bodyRx);
      clearF = 1.28;
      clearB = 1.32;
    } else if (y <= 115) {
      clearX = Math.max(1.28, 15.38 - bodyRx);
      clearF = 1.28;
      clearB = 1.32;
    } else if (y <= 128) {
      clearX = 1.0;
      clearF = 1.18;
      clearB = 1.22;
    } else if (y <= 139) {
      clearX = 0.88;
      clearF = 0.84;
      clearB = 0.92;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.8;
      clearB = 0.84;
    } else {
      clearX = 0.9;
      clearF = 0.86;
      clearB = 0.94;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const baseWall = isHem ? 1.25 : (isCollar ? 1.1 : 1.16);

    const zLo = Math.floor(cz - inBack - 8);
    const zHi = Math.ceil(cz + inFront + 8);
    const xLo = Math.floor(-inRx - 5);
    const xHi = Math.ceil(inRx + 5);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      const isFront = dz >= 0;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        const pointDrop = isFront
          ? Math.max(0, 1 - ax / 15.5) * 9.0
          : Math.max(0, 1 - ax / 19.0) * 11.5;
        const inShawl = shawlActive && y >= 134 - pointDrop;
        const wall = inShawl ? 1.35 : baseWall;

        // Smooth central belly & scapula/lumbar easing so all 12 races clear at push = [0,0,0]
        const spineW = Math.max(0, 1 - (ax / 19.5) ** 2);
        const bellyW = Math.exp(-((ax / 9.8) ** 2));
        const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);

        let boostF = 0;
        let boostB = 0;
        if (y <= 98) {
          const fHem = (98 - y) / 5;
          boostF = (1.45 + fHem * 0.35) * spineW;
          boostB = (2.45 + fHem * 1.45) * Math.max(0.55, spineW);
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 108;
          const bellyPeak = isMidBelly ? (1 - Math.abs(y - 103.5) / 6.0) : 0;
          boostF = (1.45 + Math.max(0, bellyPeak) * 2.85) * bellyW + 1.05 * spineW;
          boostB = (y <= 104 ? 2.95 : 2.45) * Math.max(0.45, spineW);
        } else if (y <= 132) {
          const scapPeak = y >= 120 && y <= 131 ? 1.0 : 0.6;
          boostF = (y <= 125 ? 1.85 : 0.55) * Math.max(0.35, chestW);
          boostB = (2.4 * scapPeak) * chestW;
        } else if (y <= 141) {
          boostB = 1.15 * chestW;
        } else {
          boostB = 0.55 * chestW;
        }

        const effInF = inFront + boostF;
        const effOutF = effInF + wall;
        const effInB = inBack + boostB;
        const effOutB = effInB + wall;
        const effOutRx = inRx + wall;

        const rOutZ = isFront ? effOutF : effOutB;
        const rInZ = isFront ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / effOutRx) ** segPow + nzO ** segPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** segPow + nzI ** segPow;
        if (qI < 1.0) continue;

        // Clamp absolute Z envelope so sizeZ stays within +-8% of 0.31m baseline
        if (z < -16 || z > 15) continue;

        // Rear hem tail vent (y <= 96) for tailed races (tiefling/catfolk) & stride clearance
        if (y <= 96 && dz < -4.0 && ax <= 4.8) continue;
        if (y <= 96 && dz > 3.0 && ax <= 13.5) continue;
        // Keep 360-degree continuous waist flank inside exact empty torso-arm corridor; clip only narrow rear arm-kiss at y=104..108
        if (y <= 98 && ax > 16.8 && dz > -6.5 && dz < 4.5) continue;
        if (y >= 99 && y <= 103 && ax > 16.8 && dz > -6.8 && dz < 4.5) continue;
        if (y >= 104 && y <= 108 && ax > 15.8 && dz > -6.8 && dz < -1.0) continue;
        if (y === 109 && ax > 15.2 && dz > -6.8 && dz < 4.5) continue;
        if (y >= 110 && y <= 115 && ax > 15.8 && dz > -6.8 && dz < 4.5) continue;

        // Clean elliptical armholes on chest (y = 116..144) clearing arms in rest + step/stride poses
        if (y >= 116 && y <= 144) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -7.6 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.4;
          const maxChestSideX = y <= 121 ? 15.2 : (y >= 142 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }

        // Smooth rounded knit collar opening (y >= 145) clearing HeroBody & NPC neck/jaw flares
        if (y >= 145 && dz > 2.2) continue;
        if (y >= 146 && dz > -0.5 && ax < 7.8) continue;

        const n = weaveNoise(x, y, z);
        const region = isFront ? (bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';

        if (isCollar) {
          const isCream = y >= 146 || qI < 1.24;
          const stitch = ((x + y + z) & 1) === 0 ? 5 : -4;
          plot(x, y, z, tint(isCream ? colors.cream : colors.rust, n + stitch), isCream ? 'fur' : 'fabric', bone, region);
        } else if (inShawl) {
          const isBorder = y <= 135.5 - pointDrop || y >= 144;
          const isDiamond = ((Math.abs(x) + y) % 8 < 2) && y >= 133 && y <= 141;
          const isAmberBand = y === 136 || y === 137;
          const col = isBorder ? colors.cream : isAmberBand ? colors.amber : isDiamond ? colors.cream : colors.rust;
          const stitch = ((x + y + z) & 1) === 0 ? 5 : -4;
          plot(x, y, z, tint(col, n + stitch), isBorder ? 'fur' : 'fabric', bone, region);
        } else {
          const isRib = y <= 96;
          const cableRidge = (Math.abs(x) % 4 === 0) ? 12 : (Math.abs(x) % 4 === 2 ? -6 : 2);
          const stitch = ((x + y + z) & 1) === 0 ? 5 : -4;
          const col = isRib ? colors.espresso : (y % 7 === 0 ? colors.cream : colors.rust);
          plot(x, y, z, tint(col, n + stitch + (isRib ? 0 : cableRidge)), isRib ? 'fur' : 'fabric', bone, region);
        }
        if (isFront) {
          const fk = `${x},${y}`;
          if (!frontSurfaceZ.has(fk) || z > frontSurfaceZ.get(fk)) frontSurfaceZ.set(fk, z);
        }
      }
    }
  }

  // 1b. Continuous over-trapezius top-shoulder knit bridge (y = 145, ax = 13.0..16.4) closing the shoulder cap
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 13.0 || ax > 16.4) continue;
    for (let z = -5; z <= 2; z += 1) {
      const dz = z + 0.5 - (-1.4);
      if ((Math.abs(dz) / 3.6) ** 2 + ((ax - 14.3) / 2.4) ** 2 > 1.0) continue;
      const isBorder = ax >= 15.6 || Math.abs(dz) > 2.6;
      const col = isBorder ? colors.cream : colors.rust;
      plot(x, 145, z, tint(col, weaveNoise(x, 145, z)), isBorder ? 'fur' : 'fabric', 'chest', dz < 0 ? 'BACK' : 'CHEST');
    }
  }

  // 2. Carved wooden toggle clasp + cream cord loop seated flush on outer shawl surface
  for (let ty = 134; ty <= 136; ty += 1) {
    for (let tx = 2; tx <= 6; tx += 1) {
      const sz = frontSurfaceZ.get(`${tx},${ty}`);
      if (sz == null) continue;
      plot(tx, ty, sz + 1, tint(colors.timber, (tx - 4) * 5), 'timber', 'chest', 'CHEST');
      plot(tx, ty, sz, tint(colors.timber, -8), 'timber', 'chest', 'CHEST');
    }
  }
  for (let tx = -1; tx <= 2; tx += 1) {
    const sz = frontSurfaceZ.get(`${tx},135`);
    if (sz != null) plot(tx, 135, sz + 1, tint(colors.cream, 0), 'fabric', 'chest', 'CHEST');
  }

  // 3. Tailored knitted long sleeves (`upperArm.L/R` y = 112..139, `forearm.L/R` y = 103..111)
  // Zero `shoulder.L/R` bricks; open medial axilla seam prevents torso collision & push ballooning.
  for (const dir of [-1, 1]) {
    const uBone = dir < 0 ? 'upperArm.L' : 'upperArm.R';
    const fBone = dir < 0 ? 'forearm.L' : 'forearm.R';
    const uReg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = dir < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Upper-arm knit sleeve with shawl stripe drape over outer shoulder (y = 112..139)
    for (let y = 112; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * dir;
      const cz = armCz;

      const isShawlCap = y >= 133;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmRearBump = y >= 123 && y <= 132 ? 0.35 : 0;
      const midArmLatBump = y >= 129 && y <= 132 ? 0.24 : 0;

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + midArmLatBump;
      const inRxLatRear = armRx + 2.05 + elbowEase * 0.8 + midArmRearBump;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + (isShawlCap ? 0.85 : 0.72);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.78 + elbowEase * 0.48;
      const wall = isShawlCap ? 1.35 : 1.2;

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
          const isOuter = dx * dir >= 0;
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

          // Open medial axilla/underarm strip so upperArm never crosses into torso cylinder across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.8)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.6)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * dir < -armRx * 0.35 && worldAbsX < 22.0) continue;
          if (worldAbsX < torsoRx + 2.4 && Math.abs(torsoDz) < torsoRz + 1.8) continue;
          if (y >= 137 && worldAbsX < 20.5 && dz > -4.0 && dz < 4.5) continue;
          // At y >= 140, keep lateral deltoid cap strictly outside anterior shoulder-raise zone
          if (y >= 140 && (worldAbsX < 20.8 || dz > 3.2)) continue;

          const isCreamTrim = (y >= 140 || y === 138) || (y % 6 === 0 && !isShawlCap);
          const isAmber = y === 135 || y === 136;
          const col = isCreamTrim ? colors.cream : isAmber ? colors.amber : (isShawlCap ? colors.rust : colors.espresso);
          const mat = (y >= 138) ? 'fur' : 'fabric';
          const knitRib = ((x + z) & 1) === 0 ? 5 : -4;
          plot(x, y, z, tint(col, weaveNoise(x, y, z) + knitRib), mat, uBone, uReg);
        }
      }
    }

    // Forearm knit sleeve + thick cream fur-trimmed cuff (y = 103..111)
    // Includes progressive NPC anterior forearm sweep so forearm clears all 12 races at 0 push.
    for (let y = 103; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 8; // 0 at elbow (111), 1 at cuff bottom (103)
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const cx = armCxR * dir;
      const cz = armCz + npcAntSweep * 0.4;

      const isCuff = y <= 106;
      const elbowFrontBump = y >= 109 ? 1.12 : 0;
      const elbowLatBump = y >= 110 ? 0.78 : (y >= 105 ? 0.46 : 0);
      const inRxLatBase = armRx + 1.55 + elbowLatBump;
      const inRxLatRear = armRx + 1.88 + elbowLatBump;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.1 + elbowFrontBump + npcAntSweep * 0.78;
      const inBackBase = armBack + (y >= 109 ? 1.85 : 1.35);
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.6);
      const wall = isCuff ? 1.55 : 1.25;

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
          const isOuter = dx * dir >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + (isOuter ? wall : 1.25);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + (isOuter ? wall : 1.25);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Keep medial forearm clear of compact-race (halfling/gnome) hips/waist
          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < (y <= 107 ? 23.6 : 22.8) && dx * dir < -armRx * 0.2) continue;

          const col = isCuff ? colors.cream : (y === 108 ? colors.rust : colors.espresso);
          const mat = isCuff ? 'fur' : 'fabric';
          const knitRib = ((x + z) & 1) === 0 ? 5 : -4;
          plot(x, y, z, tint(col, weaveNoise(x, y, z) + knitRib), mat, fBone, fReg);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function packParts(voxels) {
  const byBone = {};
  for (const v of voxels) {
    if (!byBone[v.bone]) byBone[v.bone] = [];
    byBone[v.bone].push(v);
  }
  return Object.keys(byBone).map((bone) => ({ bone, voxels: byBone[bone] }));
}

function voxelizeGrid(voxels, decimate) {
  const step = decimate ? 2 : 1;
  let loX = 1e9, hiX = -1e9, loY = 1e9, hiY = -1e9, loZ = 1e9, hiZ = -1e9;
  for (let i = 0; i < voxels.length; i++) {
    const p = voxels[i];
    if (p.x < loX) loX = p.x; if (p.x > hiX) hiX = p.x;
    if (p.y < loY) loY = p.y; if (p.y > hiY) hiY = p.y;
    if (p.z < loZ) loZ = p.z; if (p.z > hiZ) hiZ = p.z;
  }
  const gw = Math.max(1, Math.ceil((hiX - loX + 1) / step));
  const gh = Math.max(1, Math.ceil((hiY - loY + 1) / step));
  const gd = Math.max(1, Math.ceil((hiZ - loZ + 1) / step));
  const grid = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: UNIT_M * step, materialKeys: MATS });
  for (let i = 0; i < voxels.length; i++) {
    const p = voxels[i];
    grid.set(
      Math.floor((p.x - loX) / step),
      Math.floor((p.y - loY) / step),
      Math.floor((p.z - loZ) / step),
      p.color,
      MATS.indexOf(p.material) + 1,
    );
  }
  return grid;
}

export function build(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const dp = cfg.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const rust = normalizeHexNumber(dp.primary, 0xb85838);
  const cream = normalizeHexNumber(dp.secondary, 0xe6dcc4);
  const espresso = normalizeHexNumber(dp.accent, 0x6b3e28);
  const amber = 0xd98a38;
  const timber = 0x513420;

  const voxels = generateShawlGarment({ rust, cream, espresso, amber, timber });
  const wearable = {
    id: SHAWL_ID,
    name: SHAWL_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: packParts(voxels),
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = voxelizeGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(espresso),
    timber: hexNumberToString(timber),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M };
  const handle = buildCraftAssetHandle(SHAWL_ID, grid, {
    lodLevel,
    id: SHAWL_ID,
    entryId: SHAWL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
