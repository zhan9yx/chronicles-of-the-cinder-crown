/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_mf_garment_indigo_batik_herbalist_robe.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Indigo Batik Herbalist Robe.
 * Wrap-front indigo silk herbalist robe with cream batik botanical hem motifs,
 * wide flowing apothecary bell sleeves, russet waist sash with brass clasp, and side slits.
 * Anatomically tailored to `body_cage_8head_v1` + 12-race zero-push bone-local clearance invariants.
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

const ROBE_ID = 'c3_mf_garment_indigo_batik_herbalist_robe';
const VOX_M = 0.01;
const ROBE_LAYER = 2;
const ROBE_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const ROBE_MAT_IDX = Object.freeze({ silk: 1, fabric: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Indigo Batik Herbalist Robe',
  labelZh: '靛蓝蜡染草药师开衩袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: ROBE_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js',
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

function herbalistSwatches(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x243a63);
  const batik = normalizeHexNumber(src.secondary, 0xdce3db);
  const sash = normalizeHexNumber(src.accent, 0x6b4528);
  const brass = normalizeHexNumber(src.metal, 0xc3a258);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(batik),
    accent: hexNumberToString(sash),
    metal: hexNumberToString(brass),
    c: {
      indigoHi: scaleLinearHex(indigo, 1.22),
      indigoMid: indigo,
      indigoLo: scaleLinearHex(indigo, 0.68),
      batikHi: scaleLinearHex(batik, 1.06),
      batikMid: batik,
      batikLo: scaleLinearHex(batik, 0.80),
      herb: 0x6e9c82,
      herbLo: 0x4d7360,
      sashHi: scaleLinearHex(sash, 1.18),
      sashMid: sash,
      sashLo: scaleLinearHex(sash, 0.66),
      brassHi: scaleLinearHex(brass, 1.16),
      brassMid: brass,
    },
  };
}

function zoneTag(bone, z) {
  switch (bone) {
    case 'spine': return 'ABDOMEN';
    case 'chest': return z < -1 ? 'BACK' : 'CHEST';
    case 'upperArm.L': return 'UPPER_ARM_L';
    case 'upperArm.R': return 'UPPER_ARM_R';
    case 'forearm.L': return 'FOREARM_L';
    case 'forearm.R': return 'FOREARM_R';
    default: return 'CHEST';
  }
}

function dyeBlock(x, y, z, a, b, sz = 3) {
  return ((Math.floor((x + 100) / sz) + Math.floor((y + 100) / sz) + Math.floor((z + 100) / sz)) & 1) ? b : a;
}

function batikGrain(hex, x, y, z) {
  const shimmer = ((x * 5 + y * 3 + z) & 3) === 0 ? 1.04 : ((x + y * 2) & 3) === 1 ? 0.96 : 1.0;
  return scaleLinearHex(hex, shimmer) & 0xffffff;
}

function sculptBatikRobe(options) {
  const pal = herbalistSwatches(options);
  const c = pal.c;
  const map = new Map();
  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region: zoneTag(bone, iz) });
  };

  const torsoPow = 2.4;
  const armPow = 2.25;

  // 1. Wrap-front indigo silk herbalist robe (y = 95..147; `spine` <= 115, `chest` >= 116)
  for (let y = 95; y <= 147; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isHem = y <= 98;
    const isSash = y >= 99 && y <= 104;
    const isCollar = y >= 143;
    const segPow = bone === 'spine' ? (y <= 98 ? 2.54 : 2.48) : torsoPow;

    let clearX = 1.02;
    let clearF = 1.15;
    let clearB = 1.15;
    let wall = 1.15;
    if (isHem) {
      clearX = 1.48;
      clearF = 1.25;
      clearB = 1.82;
      wall = 1.15;
    } else if (isSash) {
      clearX = Math.max(1.5, 16.0 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.28;
    } else if (y <= 108) {
      clearX = Math.max(1.52, 16.0 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.15;
    } else if (y <= 115) {
      clearX = Math.max(1.28, 15.38 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.15;
    } else if (y <= 128) {
      clearX = 1.0;
      clearF = 1.18;
      clearB = 1.22;
      wall = 1.15;
    } else if (y <= 139) {
      clearX = 0.88;
      clearF = 0.84;
      clearB = 0.92;
      wall = 1.15;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.8;
      clearB = 0.84;
      wall = 1.12;
    } else {
      clearX = 0.92;
      clearF = 0.88;
      clearB = 0.96;
      wall = 1.1;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;

    const zLo = Math.floor(cz - inBack - 7);
    const zHi = Math.ceil(cz + inFront + 7);
    const xLo = Math.floor(-inRx - 4);
    const xHi = Math.ceil(inRx + 4);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      const isFront = dz >= 0;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        const spineW = Math.max(0, 1 - (ax / 19.5) ** 2);
        const bellyW = Math.exp(-((ax / 9.8) ** 2));
        const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);

        let boostF = 0;
        let boostB = 0;
        if (isHem) {
          const fHem = (98 - y) / 3;
          boostF = (1.4 + fHem * 0.3) * spineW;
          boostB = (2.35 + fHem * 0.95) * Math.max(0.55, spineW);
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
          boostB = 1.25 * chestW;
        } else {
          boostB = 0.65 * chestW;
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

        // Keep Z envelope strictly within +-8% of 0.28m baseline (z = -15..+13 => 29 vox = 0.29m)
        if (z < -15 || z > 13) continue;

        // Rear tail vent (y <= 96), front stride clearance, and side slits
        if (y <= 96 && dz < -4.0 && ax <= 4.8) continue;
        if (y <= 96 && dz > 3.0 && ax <= 13.5) continue;
        if (isHem && Math.abs(dz) <= 3.5 && ax > bodyRx - 1.2) continue;
        // Keep 360-degree continuous waist & sash flank inside exact torso-arm corridor
        if (y <= 98 && ax > 16.8 && dz > -6.5 && dz < 4.5) continue;
        if (y >= 99 && y <= 103 && ax > 16.8 && dz > -6.8 && dz < 4.5) continue;
        if (y >= 104 && y <= 108 && ax > 15.8 && dz > -6.8 && dz < -1.0) continue;
        if (y === 109 && ax > 15.2 && dz > -6.8 && dz < 4.5) continue;
        if (y >= 110 && y <= 115 && ax > 15.8 && dz > -6.8 && dz < 4.5) continue;

        // Clean elliptical armholes on chest (y = 116..145) clearing arms in rest + step/stride poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -7.6 - armArch * 1.4;
          const zHiArm = 6.4 + armArch * 1.4;
          const maxChestSideX = y <= 121 ? 15.2 : (y >= 142 ? 13.6 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }

        // Open wrap-front V-neck & clean jaw/chin clearance at collar (y = 139..147)
        if (y >= 139 && dz > 1.8 && ax < 1.5 + (y - 139) * 0.72) continue;
        if (y >= 145 && dz > 2.0) continue;

        let col = batikGrain(dyeBlock(x, y, z, c.indigoMid, c.indigoHi, 4), x, y, z);
        let mat = 'silk';

        const wrapX = (y - 105) * 0.30 - 3.0;
        const onWrap = dz > 4.0 && y >= 105 && y <= 143 && Math.abs(dx - wrapX) <= 1.8;
        const onHemBatik = y <= 96 && (Math.abs((x + y) % 5) < 2 || Math.abs((x - y + 120) % 5) < 2);
        const onHerbBand = y === 97 || y === 98;
        const onBackBotanical = !isFront && y >= 116 && y <= 136 && ((Math.abs(x) + y) % 9 < 2) && ax <= 10.0;

        if (isSash) {
          const clasp = dz > 4.0 && ax <= 2.4 && y >= 100 && y <= 103;
          col = clasp ? dyeBlock(x, y, z, c.brassHi, c.brassMid, 2) : dyeBlock(x, y, z, c.sashMid, c.sashHi, 2);
          mat = clasp ? 'brass' : 'fabric';
        } else if (onWrap) {
          col = dyeBlock(x, y, z, c.batikHi, c.batikMid, 2);
          mat = 'fabric';
        } else if (isCollar && (qI < 1.32 || y >= 146)) {
          col = y === 147 ? c.batikHi : c.batikLo;
          mat = 'fabric';
        } else if (onHemBatik) {
          col = dyeBlock(x, y, z, c.batikMid, c.batikLo, 2);
          mat = 'silk';
        } else if (onHerbBand) {
          col = dyeBlock(x, y, z, c.herb, c.herbLo, 2);
          mat = 'fabric';
        } else if (onBackBotanical) {
          col = c.batikMid;
          mat = 'fabric';
        }
        add(x, y, z, col, mat, bone);
      }
    }
  }

  // 1b. Continuous over-trapezius top-shoulder indigo silk bridge (y = 145, ax = 13.0..16.4)
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 13.0 || ax > 16.4) continue;
    for (let z = -5; z <= 2; z += 1) {
      const dz = z + 0.5 - (-1.4);
      if ((Math.abs(dz) / 3.6) ** 2 + ((ax - 14.3) / 2.4) ** 2 > 1.0) continue;
      const isTrim = ax >= 15.6;
      add(x, 145, z, isTrim ? c.batikLo : batikGrain(dyeBlock(x, 145, z, c.indigoMid, c.indigoHi, 4), x, 145, z), isTrim ? 'fabric' : 'silk', 'chest');
    }
  }

  // 2. Wide flowing apothecary bell sleeves (`upperArm.L/R` y = 112..139, `forearm.L/R` y = 103..111)
  // Zero `shoulder.L/R` bricks; open medial axilla seam prevents torso collision & push ballooning.
  for (const dir of [-1, 1]) {
    const uaBone = dir < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = dir < 0 ? 'forearm.L' : 'forearm.R';

    // Flowing upper-arm indigo silk sleeve (y = 112..139)
    for (let y = 112; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * dir;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmRearBump = y >= 123 && y <= 132 ? 0.35 : 0;
      const midArmLatBump = y >= 129 && y <= 132 ? 0.24 : 0;
      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + midArmLatBump;
      const inRxLatRear = armRx + 2.05 + elbowEase * 0.8 + midArmRearBump;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + (y >= 134 ? 0.85 : 0.72);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.78 + elbowEase * 0.48;
      const wall = y <= 118 ? 1.55 : 1.35;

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
          const rOutX = rInX + (isOuter ? wall : 1.2);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + (isOuter ? wall : 1.2);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Open medial axilla strip to prevent torso cylinder intersection
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.8)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.6)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * dir < -armRx * 0.35 && worldAbsX < 22.0) continue;
          if (worldAbsX < torsoRx + 2.4 && Math.abs(torsoDz) < torsoRz + 1.8) continue;
          if (y >= 137 && worldAbsX < 20.5 && dz > -4.0 && dz < 4.5) continue;

          const isShoulderTrim = y === 139;
          const col = isShoulderTrim
            ? c.batikLo
            : batikGrain(dyeBlock(x, y, z, c.indigoMid, c.indigoLo, 4), x, y, z);
          add(x, y, z, col, isShoulderTrim ? 'fabric' : 'silk', uaBone);
        }
      }
    }

    // Wide flowing bell forearm cuff with sage-herb trim & batik cream border (y = 103..111)
    for (let y = 103; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 8;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const cx = armCxR * dir;
      const cz = armCz + npcAntSweep * 0.4;

      const cuff = y <= 107;
      const bellFlare = tLow * 1.35;
      const elbowFrontBump = y >= 109 ? 1.12 : 0;
      const elbowLatBump = y >= 110 ? 0.78 : (y >= 105 ? 0.46 : 0);
      const inRxLatBase = armRx + 1.55 + elbowLatBump;
      const inRxLatRear = armRx + 1.88 + elbowLatBump;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.1 + elbowFrontBump + npcAntSweep * 0.78;
      const inBackBase = armBack + (y >= 109 ? 1.85 : 1.35);
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.6);
      const wall = 1.45 + bellFlare;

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
          const rOutX = rInX + (isOuter ? wall : 1.2);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + (isOuter ? wall : 1.2);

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

          let col = batikGrain(dyeBlock(x, y, z, c.indigoMid, c.indigoLo, 4), x, y, z);
          let mat = 'silk';
          if (cuff) {
            col = y >= 106 ? c.herb : dyeBlock(x, y, z, c.batikHi, c.batikMid, 3);
            mat = y >= 106 ? 'fabric' : 'silk';
          }
          add(x, y, z, col, mat, faBone);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of map.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: ROBE_ID,
    name: ROBE_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: ROBE_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...map.values()] };
}

function makeGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const k = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / k) + 2,
    Math.ceil((y1 - y0 + 1) / k) + 2,
    Math.ceil((z1 - z0 + 1) / k) + 2,
    { voxelSizeMeters: VOX_M * k, materialKeys: ROBE_MATS }
  );
  for (const v of voxels) {
    g.set(Math.floor((v.x - x0) / k) + 1, Math.floor((v.y - y0) / k) + 1, Math.floor((v.z - z0) / k) + 1, v.color, ROBE_MAT_IDX[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = sculptBatikRobe(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = makeGrid(voxels, lod);
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel: lod,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: ROBE_LAYER,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? ROBE_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
