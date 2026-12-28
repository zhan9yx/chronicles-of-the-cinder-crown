/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_morningstar_brocade_doublet.js
 * Wave-27A Hero V3 Upper Outfit (L2): Morningstar Brocade Doublet.
 * Tailored hourglass royal doublet with diamond brocade weave, tabbed peplum,
 * crimson-lined split mandarin collar, gold button placket, and puffed paned sleeves.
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

const ENTRY_ID = 'c2_ward_upper_morningstar_brocade_doublet';
const VS = 0.01;
const LYR = 2;
const CLEAR = 0.024;
const DOUBLET_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Morningstar Brocade Doublet',
  labelZh: '晨星织锦紧身上衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LYR,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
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

function brocadePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(src.primary, 0x1f2f4e);
  const crimson = normalizeHexNumber(src.secondary, 0x842533);
  const gold = normalizeHexNumber(src.metal, 0xe0b44e);
  const cream = normalizeHexNumber(src.accent, 0xe6dfd0);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(gold),
    h: {
      navy,
      navyHi: scaleLinearHex(navy, 1.24),
      navyDk: scaleLinearHex(navy, 0.66),
      navyDeep: scaleLinearHex(navy, 0.50),
      crimson,
      crimsonHi: scaleLinearHex(crimson, 1.22),
      crimsonDk: scaleLinearHex(crimson, 0.68),
      gold,
      goldHi: scaleLinearHex(gold, 1.22),
      goldDk: scaleLinearHex(gold, 0.72),
      cream,
      creamDk: scaleLinearHex(cream, 0.84),
    },
  };
}

function silkLuster(hex, x, y, z) {
  const sheen = ((x * 3 + y + z) & 3) === 0 ? 1.04 : ((x + y * 3) & 3) === 1 ? 0.96 : 1.0;
  return scaleLinearHex(hex, sheen) & 0xffffff;
}

function diamondBrocade(x, y, z, h, isBack) {
  const p = Math.abs(((x + y) % 6 + 6) % 6 - 3);
  const q = Math.abs(((x - y) % 6 + 6) % 6 - 3);
  if (p + q === 3) return silkLuster(h.navyHi, x, y, z);
  if (p + q === 0) return h.goldDk;
  return silkLuster(isBack ? h.navyDk : h.navy, x, y, z);
}

function assembleDoubletShell(pal) {
  const h = pal.h;
  const voxels = new Map();
  const emit = (x, y, z, color, material, bone, region) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    voxels.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.4;
  const armPow = 2.25;

  // 1. Torso: tabbed peplum (y = 94..98 on spine), crimson waist sash (y = 99..103 on spine),
  // diamond brocade doublet bodice (y = 104..144), and crimson-lined split mandarin collar (y = 145..148 on chest).
  for (let y = 94; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isPeplum = y <= 98;
    const isSash = y >= 99 && y <= 103;
    const isCollar = y >= 145;
    const segPow = bone === 'spine' ? (y <= 98 ? 2.54 : 2.48) : torsoPow;

    let clearX = 1.02;
    let clearF = 1.15;
    let clearB = 1.15;
    let wall = 1.12;
    if (isPeplum) {
      clearX = 1.48;
      clearF = 1.25;
      clearB = 1.85;
      wall = 1.12;
    } else if (isSash) {
      clearX = Math.max(1.5, 16.0 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.24;
    } else if (y <= 108) {
      clearX = Math.max(1.52, 16.0 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.12;
    } else if (y <= 115) {
      clearX = Math.max(1.28, 15.38 - bodyRx);
      clearF = 1.26;
      clearB = 1.32;
      wall = 1.12;
    } else if (y <= 128) {
      clearX = 1.0;
      clearF = 1.18;
      clearB = 1.22;
      wall = 1.12;
    } else if (y <= 139) {
      clearX = 0.88;
      clearF = 0.84;
      clearB = 0.92;
      wall = 1.12;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.8;
      clearB = 0.84;
      wall = 1.1;
    } else {
      clearX = 0.92;
      clearF = 0.88;
      clearB = 0.96;
      wall = 1.08;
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
        if (isPeplum) {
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
        } else if (y <= 144) {
          boostB = 0.65 * chestW;
        } else {
          boostB = 0.6 * chestW;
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

        // Keep Z envelope strictly within +-8% of 0.27m baseline (z = -15..+13 => 29 vox = 0.29m)
        if (z < -15 || z > 13) continue;

        // Rear hem tail vent (y <= 96) + front stride relief + tabbed peplum slits
        if (y <= 96 && dz < -4.0 && ax <= 4.8) continue;
        if (y <= 96 && dz > 3.0 && ax <= 13.5) continue;
        if (isPeplum && y <= 96) {
          const ang = Math.atan2(dz, dx);
          if (Math.abs(Math.sin(ang * 4.0)) < 0.16) continue;
        }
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

        // Split mandarin collar front opening + jaw-flare safety at y = 147..148
        if (y >= 141 && dz > 1.2 && ax <= 3.6) continue;
        if (y >= 146 && dz > 2.2) continue;
        if (y >= 147 && dz > -0.5 && ax < 7.8) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (isFront ? 'CHEST' : 'BACK');

        // Crimson-lined split mandarin collar with gold top braid (y = 145..148)
        if (isCollar) {
          if (y === 148) {
            emit(x, y, z, h.goldHi, 'brass', bone, region);
          } else if (qI < 1.24) {
            emit(x, y, z, y % 2 === 0 ? h.crimsonHi : h.crimson, 'silk', bone, region);
          } else {
            emit(x, y, z, silkLuster(h.navyDk, x, y, z), 'silk', bone, region);
          }
          continue;
        }

        // Gold hem edge on tabbed peplum bottom & upper peplum seam
        if (y === 94 || (isPeplum && y === 98)) {
          emit(x, y, z, h.gold, 'brass', bone, region);
          continue;
        }

        // Crimson royal waist sash & gold central buckle clasp (y = 99..103)
        if (isSash) {
          const isClasp = dz > 4.0 && ax <= 2.4 && y >= 100 && y <= 102;
          emit(x, y, z, isClasp ? h.goldHi : silkLuster(y === 101 ? h.crimsonHi : h.crimson, x, y, z), isClasp ? 'brass' : 'silk', bone, region);
          continue;
        }

        // Crimson front button placket with gold buttons (y = 104..141)
        if (dz > 3.5 && ax <= 1.7 && y >= 104 && y <= 141) {
          const isBtn = y % 4 === 0;
          emit(x, y, z, isBtn ? h.goldHi : h.crimsonDk, isBtn ? 'brass' : 'silk', bone, region);
          continue;
        }

        // Diagonal gold royal court chevron trim on front chest
        const onCourtTrim = dz > 2.0 && y >= 108 && y <= 140 && Math.abs(ax - (y - 108) * 0.42 - 2.5) < 0.85;
        if (onCourtTrim) {
          emit(x, y, z, h.gold, 'brass', bone, region);
          continue;
        }

        // Shoulder yoke gold welt seam at y = 144
        if (y === 144 && ax >= 9.0) {
          emit(x, y, z, h.gold, 'brass', bone, region);
          continue;
        }

        const col = diamondBrocade(x, y, z, h, !isFront);
        emit(x, y, z, col, col === h.goldDk ? 'brass' : 'silk', bone, region);
      }
    }
  }

  // 1b. Continuous over-trapezius top-shoulder brocade welt bridge (y = 145, ax = 13.0..16.4)
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 13.0 || ax > 16.4) continue;
    for (let z = -5; z <= 2; z += 1) {
      const dz = z + 0.5 - (-1.4);
      if ((Math.abs(dz) / 3.6) ** 2 + ((ax - 14.3) / 2.4) ** 2 > 1.0) continue;
      const isWelt = ax >= 15.6;
      emit(x, 145, z, isWelt ? h.gold : silkLuster(h.navy, x, 145, z), isWelt ? 'brass' : 'silk', 'chest', dz < 0 ? 'BACK' : 'CHEST');
    }
  }

  // 2. Iconic puffed paned sleeves (`upperArm.L/R` y = 112..139) & fitted buttoned cuffs + cream lace ruffles (`forearm.L/R` y = 103..111)
  // Zero `shoulder.L/R` solid bricks; open medial axilla seam prevents torso collision & push ballooning.
  for (const side of [-1, 1]) {
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const rU = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const rF = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Upper-arm paned puff sleeve tapering cleanly to elbow (y = 112..139)
    for (let y = 112; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * side;
      const cz = armCz;

      const f = (139 - y) / 27;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmRearBump = y >= 123 && y <= 132 ? 0.35 : 0;
      const midArmLatBump = y >= 129 && y <= 132 ? 0.24 : 0;
      const puffWallX = f < 0.52 ? Math.sin((f / 0.52) * Math.PI) * 0.85 : 0;
      const puffWallZ = f < 0.52 ? Math.sin((f / 0.52) * Math.PI) * 0.16 : 0;

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + midArmLatBump;
      const inRxLatRear = armRx + 2.05 + elbowEase * 0.8 + midArmRearBump;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + (y >= 134 ? 0.85 : 0.72);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.78 + elbowEase * 0.48;
      const wallX = 1.2 + puffWallX;
      const wallZ = 1.15 + puffWallZ;

      const maxX = Math.max(inRxLatRear, inRxMed) + wallX;
      const maxB = inBackOuter + wallZ;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wallZ + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * side >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + (isOuter ? wallX : 1.15);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + (isOuter ? wallZ : 1.15);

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
          if (dx * side < -armRx * 0.35 && worldAbsX < 22.0) continue;
          if (worldAbsX < torsoRx + 2.4 && Math.abs(torsoDz) < torsoRz + 1.8) continue;
          if (y >= 137 && worldAbsX < 20.5 && dz > -4.0 && dz < 4.5) continue;

          const isPane = f < 0.58 && ((Math.round(Math.atan2(dz, dx) * 3.0) & 1) === 0);
          const isGoldBand = y === 139 || y === 124 || y === 112;
          const col = isGoldBand
            ? h.gold
            : isPane
              ? silkLuster(y >= 133 ? h.crimsonHi : h.crimson, x, y, z)
              : silkLuster(((x + y) & 3) === 0 ? h.navyDeep : h.navy, x, y, z);
          emit(x, y, z, col, isGoldBand ? 'brass' : 'silk', uaBone, rU);
        }
      }
    }

    // Fitted forearm sleeves + gold cuff braid + cream lace ruffle (y = 103..111)
    for (let y = 103; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 8;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const cx = armCxR * side;
      const cz = armCz + npcAntSweep * 0.4;

      const isRuffle = y <= 104;
      const elbowFrontBump = y >= 109 ? 1.12 : 0;
      const elbowLatBump = y >= 110 ? 0.78 : (y >= 105 ? 0.46 : 0);
      const inRxLatBase = armRx + 1.55 + elbowLatBump;
      const inRxLatRear = armRx + 1.88 + elbowLatBump;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.1 + elbowFrontBump + npcAntSweep * 0.78;
      const inBackBase = armBack + (y >= 109 ? 1.85 : 1.35);
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.6);
      const wall = isRuffle ? 2.0 : 1.25;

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
          const isOuter = dx * side >= 0;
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
          if (worldAbsX < (y <= 107 ? 23.6 : 22.8) && dx * side < -armRx * 0.2) continue;

          let col = silkLuster(h.navy, x, y, z);
          let mat = 'silk';
          if (isRuffle) {
            col = (x + z) % 2 === 0 ? h.cream : h.creamDk;
            mat = 'fabric';
          } else if (y === 105 || y === 106) {
            col = h.goldHi;
            mat = 'brass';
          } else if (y % 3 === 0 && dz > 1.5) {
            col = h.gold;
            mat = 'brass';
          }
          emit(x, y, z, col, mat, faBone, rF);
        }
      }
    }
  }

  return voxels;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const pal = brocadePalette(o);
  const voxelMap = assembleDoubletShell(pal);

  const grouped = new Map();
  for (const v of voxelMap.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearable = {
    id: ENTRY_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LYR,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].filter(([bone]) => bone !== 'pelvis').map(([bone, voxels]) => ({
      bone,
      voxels,
    })).filter((p) => p.voxels.length > 0),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: VS,
    materialKeys: DOUBLET_MATS,
  });
  const mLut = new Map(DOUBLET_MATS.map((m, i) => [m, i + 1]));
  const decimate = lod >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        g.set(gx, gy, gz, v.color, mLut.get(v.material) || 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LYR,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: DOUBLET_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
