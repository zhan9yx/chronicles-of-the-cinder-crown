/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js
 * Wave-27A Hero V3 Upper Outfit (L3, armor_chest): Pauldron-Belted Adventurer Doublet.
 * Quilted russet cuirass, asymmetric 3-lame forged steel shoulder pauldron on left arm,
 * riveted diagonal chest baldric, iron-studded cinch belt, and reinforced forearm bracers.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DOUBLET_ID = 'c5_wrd_upper_pauldron_belted_adventurer_doublet';
const STEP_M = 0.01;
const MATS = Object.freeze(['fabric', 'forged_metal', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DOUBLET_ID,
  entryId: DOUBLET_ID,
  label: 'Pauldron-Belted Adventurer Doublet',
  labelZh: '肩甲束带冒险家皮甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'armor_chest',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js',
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

function doubletTone(hex, x, y, z, amp = 0.05) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  const grain = 1 + (h / 4) * amp;
  const weave = ((y & 3) === 0 ? 0.975 : 1.015) * (((x * 3 + z) & 3) === 0 ? 0.98 : 1.015);
  return scaleLinearHex(hex, grain * weave) & 0xffffff;
}

function computeDoubletColors(dyePalette) {
  const d = dyePalette && typeof dyePalette === 'object' ? dyePalette : {};
  const cuirass = normalizeHexNumber(d.primary, 0x5f3c26);
  const quilt = normalizeHexNumber(d.secondary, 0x3b2c22);
  const steel = normalizeHexNumber(d.metal, 0x8d97a4);
  const brass = normalizeHexNumber(d.accent, 0xd4a448);
  return {
    primary: hexNumberToString(cuirass),
    secondary: hexNumberToString(quilt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    c: {
      cuirass,
      cuirassLt: scaleLinearHex(cuirass, 1.18),
      cuirassDk: scaleLinearHex(cuirass, 0.72),
      quilt,
      quiltDk: scaleLinearHex(quilt, 0.68),
      steel,
      steelHi: scaleLinearHex(steel, 1.2),
      steelDk: scaleLinearHex(steel, 0.68),
      iron: 0x4f5660,
      brass,
      brassDk: scaleLinearHex(brass, 0.7),
      lining: 0x9b8e78,
      strap: 0x452b1b,
    },
  };
}

function buildDoubletVoxels(c) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.85;

  // 1. Tailored cuirass (chest y=116..145), belted waist (spine y=99..115), and fauld skirt (spine y=97..98)
  for (let y = 97; y <= 145; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isFauld = y <= 98;
    const isBelt = y >= 101 && y <= 106;
    const isGorgetBand = y >= 143;

    let clearX = 1.25;
    let clearF = 0.95;
    let clearB = 1.15;
    let wall = 1.04;

    if (isFauld) {
      clearX = 1.75;
      clearF = 1.40;
      clearB = 1.70;
      wall = 1.06;
    } else if (isBelt) {
      clearX = 1.68;
      clearF = 1.40;
      clearB = 1.55;
      wall = 1.10;
    } else if (y <= 115) {
      clearX = 1.65;
      clearF = 1.40;
      clearB = 1.55;
      wall = 1.04;
    } else if (y <= 128) {
      clearX = 1.42;
      clearF = 1.12;
      clearB = 1.25;
      wall = 1.04;
    } else if (y <= 139) {
      clearX = 0.86;
      clearF = 0.88;
      clearB = 0.90;
      wall = 1.02;
    } else if (y <= 142) {
      clearX = 0.80;
      clearF = 0.80;
      clearB = 0.84;
      wall = 1.02;
    } else {
      clearX = 0.62;
      clearF = 0.65;
      clearB = 0.68;
      wall = 1.02;
    }

    const inRx = bodyRx + clearX;
    const outRx = inRx + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;
    const maxInF = 11.35 - cz;
    const maxOutF = 12.30 - cz;
    const maxInB = cz + 12.35;
    const maxOutB = cz + 13.30;

    const zLo = -13;
    const zHi = 11;
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 22.0) ** 4);
        const chestW = Math.max(0, 1 - (ax / 18.5) ** 4);

        let frontEase = 0;
        let backEase = 0;
        if (isFauld) {
          frontEase = 0.65 * spineW;
          backEase = 3.35 * hipW;
        } else if (y <= 115) {
          frontEase = (y >= 99 && y <= 107 ? 2.65 : 2.15) * spineW;
          backEase = (y <= 103 ? 3.20 : 2.65) * spineW;
        } else if (y <= 131) {
          frontEase = (y <= 124 ? 1.40 : 0.25) * chestW;
          backEase = 1.45 * chestW;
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

        // Open throat / gorget neck aperture
        if (y >= 145 && (dz > 1.5 || (ax < 6.6 && dz > -5.5))) continue;
        if (y >= 143 && ax < 6.8 && dz > -6.5 && dz < 3.5) continue;

        // Clean elliptical armholes on chest (y=119..141) leaving shoulder yoke (y=142..145) & flank (116..118) sealed
        if (y >= 119 && y <= 141) {
          const armArch = Math.max(0, 1 - Math.abs(y - 130.5) / 12.5);
          const zLoArm = -6.8 - armArch * 1.4;
          const zHiArm = 5.2 + armArch * 1.2;
          const maxChestSideX = y <= 122 ? 16.2 : (y >= 139 ? 14.8 : bodyRx - 2.3);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=99..115)
        if (y >= 99 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.5) continue;
        // Fauld lower vents: side stride vents and Tiefling rear tail vent
        if (isFauld && ax > 15.4 && dz > -6.5 && dz < 7.0) continue;
        if (y <= 97 && dz < -4.5 && ax <= 4.3) continue;

        const reg = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        if (isFauld) {
          const isTrim = y === 97;
          const isSidePlate = ax > 11.5 && y === 98;
          if (isTrim) {
            const isBrass = Math.abs(x) % 3 === 0;
            plot(x, y, z, doubletTone(isBrass ? c.brass : c.iron, x, y, z, 0.04), isBrass ? 'brass' : 'iron', bone, reg);
          } else if (isSidePlate) {
            plot(x, y, z, doubletTone(c.steelHi, x, y, z, 0.04), 'forged_metal', bone, reg);
          } else {
            plot(x, y, z, doubletTone(dz < 0 ? c.quiltDk : c.cuirassDk, x, y, z, 0.055), 'fabric', bone, reg);
          }
          continue;
        }

        if (bone === 'spine') {
          const isBuckle = dz > 0 && isBelt && ax <= 2.5;
          const isStud = isBelt && !isBuckle && (Math.abs(x) % 4 === 0) && (y === 103 || y === 104);
          if (isBuckle) {
            plot(x, y, z, doubletTone(ax < 0.9 ? c.brassDk : c.brass, x, y, z, 0.035), 'brass', bone, reg);
          } else if (isStud) {
            plot(x, y, z, doubletTone(c.steelHi, x, y, z, 0.035), 'iron', bone, reg);
          } else if (isBelt) {
            plot(x, y, z, doubletTone((y === 101 || y === 106) ? c.quiltDk : c.strap, x, y, z, 0.05), 'fabric', bone, reg);
          } else {
            const seam = Math.abs(Math.round(dx)) % 5 === 0;
            plot(x, y, z, doubletTone(dz < 0 ? c.quilt : (seam ? c.cuirassDk : c.cuirass), x, y, z, 0.055), 'fabric', bone, reg);
          }
          continue;
        }

        // Chest cuirass with gorget, diagonal riveted baldric, and diamond quilting
        const baldricDist = Math.abs((y - 130) - dx * 0.92);
        const isCollarLining = y === 145 && ax < 9.0;
        const onDiamondSeam = ((Math.abs(x + y) % 6 === 0) || (Math.abs(x - y) % 6 === 0));

        if (isCollarLining) {
          plot(x, y, z, doubletTone(c.lining, x, y, z, 0.04), 'fabric', bone, reg);
        } else if (isGorgetBand && z > -10) {
          const isBrass = Math.abs(x) % 4 === 0;
          plot(x, y, z, doubletTone(isBrass ? c.brass : c.steel, x, y, z, 0.035), isBrass ? 'brass' : 'forged_metal', bone, reg);
        } else if (baldricDist <= 2.1 && ax < 16.5) {
          const isBuckle = dz > 0 && ax <= 2.2 && Math.abs(y - 130) <= 2.3;
          const isRivet = Math.abs(baldricDist) < 0.7 && (Math.abs(x) % 5 === 0);
          if (isBuckle) {
            plot(x, y, z, doubletTone((ax < 0.8 && y === 130) ? c.brassDk : c.brass, x, y, z, 0.035), 'brass', bone, reg);
          } else if (isRivet) {
            plot(x, y, z, doubletTone(c.brass, x, y, z, 0.035), 'brass', bone, reg);
          } else {
            plot(x, y, z, doubletTone(c.strap, x, y, z, 0.045), 'fabric', bone, reg);
          }
        } else if (dz < 0) {
          plot(x, y, z, doubletTone(onDiamondSeam ? c.quiltDk : c.quilt, x, y, z, 0.055), 'fabric', bone, reg);
        } else {
          const baseCol = onDiamondSeam ? c.quilt : ((y % 3 === 0) ? c.cuirassLt : c.cuirass);
          plot(x, y, z, doubletTone(baseCol, x, y, z, 0.055), 'fabric', bone, reg);
        }
      }
    }
  }

  // 2. Arms: LEFT gets articulated 3-lame forged steel pauldron on upperArm.L (zero shoulder.L/R bricks!);
  // RIGHT gets quilted leather upper sleeve with buckled arm strap; both get snug forearm bracers (y=104..111).
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const isLeft = sgn < 0;
    const side = isLeft ? 'L' : 'R';
    const uaBone = `upperArm.${side}`;
    const faBone = `forearm.${side}`;
    const uaReg = `UPPER_ARM_${side}`;
    const faReg = `FOREARM_${side}`;

    // Snug upper-arm sleeve & asymmetric left 3-lame forged steel pauldron (y=112..140)
    for (let y = 112; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isLame = isLeft && y >= 128 && y <= 140;
      const isStrap = !isLeft && y >= 123 && y <= 125;
      const pT = isLame ? (y - 128) / 12 : 0;
      const pauldronFlare = isLame ? Math.sin(pT * Math.PI) * 0.55 + 0.20 : (isStrap ? 0.25 : 0);
      const elbowEase = y <= 120 ? (121 - y) * 0.12 : 0;
      const midBump = Math.exp(-(((y - 126.5) / 2.6) ** 2)) * 0.30;

      const inRxLatBase = armRx + 1.55 + elbowEase * 0.25 + midBump * 0.4;
      const inRxLatRear = armRx + 1.78 + elbowEase * 0.85 + midBump;
      const inRxMed = armRx + 0.95;
      const inFront = armFront + (y >= 125 && y <= 135 ? 0.68 : 0.45);
      const inBackBase = armBack + (y <= 122 ? 1.15 : 1.48);
      const inBackOuter = armBack + (y <= 122 ? 1.35 : 1.75) + elbowEase * 0.30;
      const wall = isLame ? 1.12 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall + pauldronFlare;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -13 || z > 11) continue;
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          if (y >= 139 && !isOuter) continue;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall + (isOuter ? pauldronFlare : 0);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Open medial underarm / axilla strip so sleeves never cross into torso cylinder
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.5)) ** 2.42 + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** 2.42 < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.40 && worldAbsX < 21.8) continue;
          if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;
          if (y >= 139 && worldAbsX < 23.5) continue;

          if (isLame && (isOuter || y >= 134)) {
            const lameSeam = y === 140 || y === 136 || y === 132 || y === 128;
            const rivet = lameSeam && (Math.abs(Math.round(dz)) % 3 === 0) && isOuter;
            const col = rivet ? c.brass : (y === 140 ? c.steelHi : (lameSeam ? c.steelDk : c.steel));
            plot(x, y, z, doubletTone(col, x, y, z, 0.035), rivet ? 'brass' : 'forged_metal', uaBone, uaReg);
          } else if (isStrap) {
            const isBuckle = isOuter && Math.abs(dz) <= 1.6;
            plot(x, y, z, doubletTone(isBuckle ? c.brass : c.strap, x, y, z, 0.04), isBuckle ? 'brass' : 'fabric', uaBone, uaReg);
          } else {
            const isShoulderLeather = !isLeft && y >= 134;
            const baseCol = isShoulderLeather ? (y === 140 ? c.strap : c.cuirass) : ((y % 4 === 0) ? c.quiltDk : c.quilt);
            plot(x, y, z, doubletTone(baseCol, x, y, z, 0.05), 'fabric', uaBone, uaReg);
          }
        }
      }
    }

    // Snug reinforced forearm bracers (y=104..111) with NPC anterior forearm sweep (0 arm push)
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const npcAntSweep = tLow * tLow * 1.05 + tLow * 0.78;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.48 : 0;

      const inRxLatBase = armRx + 2.02;
      const inRxLatRear = armRx + 2.12;
      const inRxMed = armRx + 1.12;
      const inFront = armFront + 1.12 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.50;
      const inBackOuter = armBack + 1.85;
      const wall = (y <= 106) ? 1.10 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      const isBand = y === 104 || y === 107 || y === 111;
      for (let z = zLo; z <= zHi; z += 1) {
        if (z < -13 || z > 11) continue;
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

          const isRivet = isBand && isOuter && (Math.abs(Math.round(dz)) % 3 === 0);
          const col = isRivet ? c.brass : (isBand ? c.steel : c.strap);
          const mat = isRivet ? 'brass' : (isBand ? 'iron' : 'fabric');
          plot(x, y, z, doubletTone(col, x, y, z, 0.04), mat, faBone, faReg);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function makeDoubletWearable(opts) {
  const pal = computeDoubletColors(opts?.dyePalette);
  const all = buildDoubletVoxels(pal.c);
  const partMap = {};
  for (const v of all) {
    if (!partMap[v.bone]) partMap[v.bone] = [];
    partMap[v.bone].push(v);
  }
  const wearableParts = Object.keys(partMap).map((bone) => ({ bone, voxels: partMap[bone] }));
  return {
    wearable: {
      id: DOUBLET_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: STEP_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'armor_chest',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    all,
    pal,
  };
}

function packGrid(voxels, lodLevel) {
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
  const pad = 2;
  const grid = new VoxelCraftGrid(
    maxX - minX + 1 + pad * 2,
    maxY - minY + 1 + pad * 2,
    maxZ - minZ + 1 + pad * 2,
    { voxelSizeMeters: STEP_M, materialKeys: MATS },
  );
  const matTable = { fabric: 1, forged_metal: 2, iron: 3, brass: 4 };
  const brushMap = new Map();
  const halfRes = lodLevel >= 1;

  for (const v of voxels) {
    if (halfRes && (((v.x - minX) % 2) || ((v.y - minY) % 2))) continue;
    const gx = v.x - minX + pad;
    const gy = v.y - minY + pad;
    const gz = v.z - minZ + pad;
    const bk = `${v.material}_${v.color}`;
    let brush = brushMap.get(bk);
    if (!brush) {
      const mKind = (v.material === 'fabric') ? 'silk' : 'metal';
      brush = makeScaledPaint(mKind, v.color, STEP_M, { blendBase: 0.28 });
      brushMap.set(bk, brush);
    }
    grid.set(gx, gy, gz, brush(gx, gy, gz), matTable[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, all, pal } = makeDoubletWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packGrid(all, lodLevel);
  const handle = buildCraftAssetHandle(DOUBLET_ID, grid, {
    lodLevel,
    id: DOUBLET_ID,
    entryId: DOUBLET_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
