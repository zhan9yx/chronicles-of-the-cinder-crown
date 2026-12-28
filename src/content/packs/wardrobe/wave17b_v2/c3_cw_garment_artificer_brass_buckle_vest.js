/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_cw_garment_artificer_brass_buckle_vest.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Artificer Multi-Pocket Copper-Buckle Work Vest.
 * Riveted canvas and dark hide-toned work waistcoat with triple brass front buckles,
 * twin protruding chest utility pockets, open lined collar, and fitted inner work-shirt sleeves.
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

const VEST_ID = 'c3_cw_garment_artificer_brass_buckle_vest';
const SCALE_M = 0.01;
const VEST_LAYER = 2;
const VEST_MATS = Object.freeze(['fabric', 'brass', 'forged_metal']);
const VEST_MAT_MAP = Object.freeze({ fabric: 1, brass: 2, forged_metal: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Artificer Multi-Pocket Copper-Buckle Work Vest',
  labelZh: '工匠多袋铜扣皮背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: VEST_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.023,
  clearanceM: 0.023,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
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

function artificerToneMap(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slate = normalizeHexNumber(d.primary, 0x3b4856);
  const hide = normalizeHexNumber(d.secondary, 0x623b24);
  const brass = normalizeHexNumber(d.metal, 0xd0893e);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    tones: {
      canvasLight: scaleLinearHex(slate, 1.22),
      canvasBase: slate,
      canvasShadow: scaleLinearHex(slate, 0.72),
      hideLight: scaleLinearHex(hide, 1.18),
      hideBase: hide,
      hideDark: scaleLinearHex(hide, 0.60),
      liner: 0xbfb29d,
      linerShadow: 0xa69984,
      brassBright: scaleLinearHex(brass, 1.22),
      brassBase: brass,
      brassAged: scaleLinearHex(brass, 0.68),
      ironPin: 0x454a52,
      ironEdge: 0x2d3138,
    },
  };
}

function vestRegionTag(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z < -1 ? 'BACK' : 'CHEST';
}

function checkerTone(x, y, z, cell, a, b) {
  const k = (Math.floor((x + 64) / cell) ^ Math.floor((y + 64) / cell) ^ Math.floor((z + 64) / cell)) & 1;
  return k === 0 ? a : b;
}

function twillWeave(hex, x, y, z) {
  const diag = ((x + y + z) & 3) === 0 ? 1.05 : ((x - y) & 3) === 0 ? 0.94 : 1.0;
  return scaleLinearHex(hex, diag) & 0xffffff;
}

function assembleVestData(opts) {
  const pal = artificerToneMap(opts);
  const t = pal.tones;
  const cells = new Map();
  const stamp = (x, y, z, color, material, bone, regionOverride) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region: regionOverride || vestRegionTag(bone, iz) });
  };

  const torsoPow = 2.4;
  const armPow = 2.25;
  const frontSurfaceZ = new Map();

  // 1. Fitted riveted canvas & hide work vest spanning y = 94..146 (`spine` <= 115, `chest` >= 116)
  for (let y = 94; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isHem = y <= 97;
    const isYoke = y >= 135;
    const segPow = bone === 'spine' ? (y <= 98 ? 2.54 : 2.48) : torsoPow;

    let clearX = 1.02;
    let clearF = 1.15;
    let clearB = 1.15;
    let wall = 1.15;
    if (y <= 98) {
      clearX = 1.48;
      clearF = 1.25;
      clearB = 1.85;
      wall = 1.15;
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
        if (y <= 98) {
          const fHem = (98 - y) / 4;
          boostF = (1.4 + fHem * 0.3) * spineW;
          boostB = (2.35 + fHem * 1.25) * Math.max(0.55, spineW);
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

        // Keep Z envelope strictly within +-8% of 0.28m baseline (z = -15..+14 => 30 vox = 0.30m)
        if (z < -15 || z > 13) continue;

        // Rear tail vent & front stride clearance on lower waist hem
        if (y <= 96 && dz < -4.0 && ax <= 4.8) continue;
        if (y <= 96 && dz > 3.0 && ax <= 13.5) continue;
        // Keep 360-degree continuous waist flank inside exact torso-arm corridor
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

        // Open U-shaped collar opening clearing neck & jaw flares
        if (y >= 136 && dz > 2.2 && ax < (y - 135) * 0.85 + 1.0) continue;
        if (y >= 145 && dz > 2.0) continue;

        const isStrap = dz > 4.0 && (y === 100 || y === 101 || y === 111 || y === 112 || y === 121 || y === 122);
        const isCenterSeam = dz > 4.0 && ax <= 1.25;
        const isBackStrap = dz < -4.0 && (y === 106 || y === 107);

        let col = twillWeave(checkerTone(x, y, z, 3, t.canvasBase, t.canvasLight), x, y, z);
        let mat = 'fabric';

        if (y >= 143 && ax <= 14.0 && qI < 1.35) {
          col = t.liner;
          mat = 'fabric';
        } else if (isStrap && ax <= 2.6) {
          col = checkerTone(x, y, z, 2, t.brassBright, t.brassBase);
          mat = 'brass';
        } else if (isStrap || isCenterSeam || isBackStrap) {
          col = isBackStrap && ax <= 2.2 ? (y === 106 ? t.ironEdge : t.ironPin) : t.hideDark;
          mat = isBackStrap && ax <= 2.2 ? 'forged_metal' : 'fabric';
        } else if (isYoke || isHem) {
          col = twillWeave(checkerTone(x, y, z, 2, t.hideBase, t.hideLight), x, y, z);
          mat = 'fabric';
        } else if (dz < -4.0 && ax <= 1.25) {
          col = t.canvasShadow;
          mat = 'fabric';
        }

        stamp(x, y, z, col, mat, bone);
        if (isFront) {
          const fk = `${x},${y}`;
          if (!frontSurfaceZ.has(fk) || z > frontSurfaceZ.get(fk)) frontSurfaceZ.set(fk, z);
        }
        // Raised brass buckle plate (1 vox proud, clamped to z <= 14)
        if (isStrap && ax <= 2.2 && z + 1 <= 14) {
          stamp(x, y, z + 1, y === 101 ? t.brassAged : t.brassBright, 'brass', bone);
        }
        if (isHem && dz > 5.0 && (x === -10 || x === -5 || x === 5 || x === 10)) {
          stamp(x, y, z, y === 96 ? t.brassAged : (y === 95 ? t.ironEdge : t.hideDark), y === 96 ? 'brass' : (y === 95 ? 'forged_metal' : 'fabric'), bone);
        }
      }
    }
  }

  // 1b. Continuous over-trapezius leather shoulder strap bridge (y = 145, ax = 13.0..16.4)
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 13.0 || ax > 16.4) continue;
    for (let z = -5; z <= 2; z += 1) {
      const dz = z + 0.5 - (-1.4);
      if ((Math.abs(dz) / 3.6) ** 2 + ((ax - 14.3) / 2.4) ** 2 > 1.0) continue;
      const col = twillWeave(checkerTone(x, 145, z, 2, t.hideBase, t.hideLight), x, 145, z);
      stamp(x, 145, z, col, 'fabric', 'chest');
    }
  }

  // 2. Twin protruding riveted chest utility pockets seated directly onto outer front vest shell
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -12 : 5;
    const x1 = side < 0 ? -6 : 11;
    for (let y = 124; y <= 132; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const surfZ = frontSurfaceZ.get(`${x},${y}`);
        if (surfZ == null) continue;
        const zPocket = Math.min(14, surfZ + 1);
        const isFlap = y >= 130;
        const isRivet = y === 130 && (x === x0 + 1 || x === x1 - 1);
        const col = isRivet
          ? (side < 0 ? t.brassBright : t.brassAged)
          : (isFlap ? (y === 132 ? t.ironEdge : t.hideDark) : checkerTone(x, y, zPocket, 2, t.hideBase, t.hideLight));
        const mat = isRivet ? 'brass' : (y === 132 ? 'forged_metal' : 'fabric');
        stamp(x, y, zPocket, col, mat, 'chest');
      }
    }
  }

  // 3. Fitted inner canvas work-shirt sleeves (`upperArm.L/R` y = 112..139, `forearm.L/R` y = 103..111)
  // Zero `shoulder.L/R` bricks; open medial axilla seam prevents torso cylinder collision.
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const uaReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const faReg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Upper work-shirt sleeve with leather shoulder-tab trim (y = 112..139)
    for (let y = 112; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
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
      const wall = y >= 134 ? 1.35 : 1.2;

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

          // Open medial axilla strip to prevent torso cylinder intersection
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.8)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.6)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.0) continue;
          if (worldAbsX < torsoRx + 2.4 && Math.abs(torsoDz) < torsoRz + 1.8) continue;
          if (y >= 137 && worldAbsX < 20.5 && dz > -4.0 && dz < 4.5) continue;

          const isTrim = y === 133 || y === 139;
          const isElbowPad = y >= 114 && y <= 119 && dz < 0.2 && dx * sgn > -0.5;
          const col = isTrim
            ? t.hideBase
            : isElbowPad
              ? t.hideDark
              : twillWeave(checkerTone(x, y, z, 2, t.liner, t.linerShadow), x, y, z);
          stamp(x, y, z, col, 'fabric', uaBone, uaReg);
        }
      }
    }

    // Rolled work-shirt forearm sleeve with hide cuff & brass stud (y = 103..111)
    for (let y = 103; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 8;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const cx = armCxR * sgn;
      const cz = armCz + npcAntSweep * 0.4;

      const isCuff = y <= 105;
      const elbowFrontBump = y >= 109 ? 1.12 : 0;
      const elbowLatBump = y >= 110 ? 0.78 : (y >= 105 ? 0.46 : 0);
      const inRxLatBase = armRx + 1.55 + elbowLatBump;
      const inRxLatRear = armRx + 1.88 + elbowLatBump;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.1 + elbowFrontBump + npcAntSweep * 0.78;
      const inBackBase = armBack + (y >= 109 ? 1.85 : 1.35);
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.6);
      const wall = isCuff ? 1.5 : 1.2;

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
          const rOutX = rInX + (isOuter ? wall : 1.15);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + (isOuter ? wall : 1.15);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Keep medial forearm clear of compact-race hips/waist
          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < (y <= 107 ? 23.6 : 22.8) && dx * sgn < -armRx * 0.2) continue;

          const isStud = y === 104 && isOuter && Math.abs(dz) < 1.2;
          const col = isStud
            ? t.brassBright
            : isCuff
              ? (y === 103 ? t.hideDark : t.hideBase)
              : twillWeave(checkerTone(x, y, z, 2, t.liner, t.linerShadow), x, y, z);
          stamp(x, y, z, col, isStud ? 'brass' : 'fabric', faBone, faReg);
        }
      }
    }
  }

  const grouped = new Map();
  for (const v of cells.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearable = {
    id: VEST_ID,
    name: VEST_ID,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: VEST_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...cells.values()] };
}

function toCraftGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / stride) + 2,
    Math.ceil((hiY - loY + 1) / stride) + 2,
    Math.ceil((hiZ - loZ + 1) / stride) + 2,
    { voxelSizeMeters: SCALE_M * stride, materialKeys: VEST_MATS }
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - loX) / stride) + 1,
      Math.floor((v.y - loY) / stride) + 1,
      Math.floor((v.z - loZ) / stride) + 1,
      v.color,
      VEST_MAT_MAP[v.material] || 1
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = assembleVestData(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = toCraftGrid(voxels, lod);
  const handle = buildCraftAssetHandle(VEST_ID, grid, {
    lodLevel: lod,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: VEST_LAYER,
    shellOffsetMeters: 0.023,
    clearanceM: 0.023,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? VEST_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: VEST_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
