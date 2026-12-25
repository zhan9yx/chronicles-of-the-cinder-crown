/**
 * @file src/content/packs/wardrobe/wave15c_v2/c2_ward_upper_emeraldbough_leafvein_tunic.js
 * Wave-27A Hero V3 Upper Outfit (L2): Emeraldbough Leafvein Tunic.
 * Woodland cinched-waist tunic with scalloped 6-petal leaf hem, bark belt,
 * silver-sage branching leaf-vein embroidery, open V-neck lining, and petal shoulder caps.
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

const TUNIC_ID = 'c2_ward_upper_emeraldbough_leafvein_tunic';
const STEP_M = 0.01;
const LAYER_LVL = 2;
const GAP_M = 0.022;
const LEAF_MATS = Object.freeze(['silk', 'fabric', 'foliage', 'brass']);
const PROTECTED_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Emeraldbough Leafvein Tunic',
  labelZh: '翠环叶脉银丝束腰长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LAYER_LVL,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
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

function shadeHex(hex, ratio) {
  return scaleLinearHex(hex, ratio);
}

function silkWeaveTone(hex, x, y, z) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.97 : 1.02;
  const grain = ((((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft + grain) & 0xffffff;
}

function woodlandColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const emerald = normalizeHexNumber(s.primary, 0x1e6a49);
  const fern = normalizeHexNumber(s.secondary, 0x3c9163);
  const sage = normalizeHexNumber(s.accent, 0xcfe0d8);
  const goldLeaf = normalizeHexNumber(s.metal, 0xd6b35e);
  return {
    primary: hexNumberToString(emerald),
    secondary: hexNumberToString(fern),
    accent: hexNumberToString(sage),
    metal: hexNumberToString(goldLeaf),
    t: {
      emerald,
      emeraldHi: shadeHex(emerald, 1.24),
      emeraldDk: shadeHex(emerald, 0.70),
      emeraldDeep: shadeHex(emerald, 0.54),
      fern,
      fernHi: shadeHex(fern, 1.18),
      sage,
      sageDk: shadeHex(sage, 0.80),
      bark: 0x523824,
      barkDk: 0x3b2718,
      goldLeaf,
      goldDk: shadeHex(goldLeaf, 0.72),
    },
  };
}

function isBotanicalVein(dx, y) {
  const ax = Math.abs(dx);
  if (y < 114 || y > 138) return false;
  if (ax <= 0.9) return true;
  const band = (y - 114) % 7;
  return ax >= 1.5 && ax <= 11.0 && Math.abs(band - (ax * 0.65) % 7) <= 0.78;
}

class LeafSculptor {
  constructor() {
    this.cells = new Map();
  }

  plot(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }
}

function sculptBotanicalTorso(sc, pal) {
  const t = pal.t;
  const torsoPow = 2.4;

  // Scalloped 6-petal leaf hem (y = 95..99 on spine), cinched bark belt (y = 100..104 on spine),
  // woodland midriff (y = 105..115 on spine), and embroidered leaf-vein bodice + V-neck collar (y = 116..148 on chest).
  for (let y = 95; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isPetalHem = y <= 99;
    const isBelt = y >= 100 && y <= 104;
    const isYoke = y >= 139 && y <= 144;
    const isCollar = y >= 145;
    const segPow = bone === 'spine' ? (y <= 98 ? 2.54 : 2.48) : torsoPow;

    let clearX = 1.02;
    let clearF = 1.15;
    let clearB = 1.15;
    let wall = 1.12;
    if (isPetalHem) {
      clearX = 1.48;
      clearF = 1.25;
      clearB = 1.75;
      wall = 1.12;
    } else if (isBelt) {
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
        if (y <= 99) {
          const fHem = (99 - y) / 4;
          boostF = (1.4 + fHem * 0.3) * spineW;
          boostB = (2.35 + fHem * 0.95) * Math.max(0.55, spineW);
        } else if (y <= 115) {
          const isMidBelly = y >= 100 && y <= 108;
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

        // Rear hem tail vent (y <= 96) & front stride opening
        if (y <= 96 && dz < -4.0 && ax <= 4.8) continue;
        if (y <= 96 && dz > 3.0 && ax <= 13.5) continue;
        // Keep 360-degree continuous waist & belt flank inside exact torso-arm corridor
        if (y <= 99 && ax > 16.8 && dz > -6.5 && dz < 4.5) continue;
        if (y >= 100 && y <= 103 && ax > 16.8 && dz > -6.8 && dz < 4.5) continue;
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

        // Open V-neck cutout & clean jaw/chin clearance at top collar (y = 138..148)
        if (y >= 138 && dz > 1.8) {
          const vHalf = 1.6 + (y - 138) * 0.72;
          if (ax < vHalf) continue;
        }
        if (y >= 145 && dz > 2.2) continue;
        if (y >= 147 && dz > -1.0 && ax < 8.5) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (isFront ? 'CHEST' : 'BACK');

        // Scalloped 6-petal leaf lower hem (y = 95..99)
        if (isPetalHem) {
          const ang = Math.atan2(dz, dx);
          const petalFloor = 95 + Math.round((Math.sin(ang * 6.0) * 0.5 + 0.5) * 2.5);
          if (y < petalFloor) continue;
          if (y === petalFloor) {
            sc.plot(x, y, z, silkWeaveTone(t.sage, x, y, z), 'fabric', bone, region);
            continue;
          }
          if (y === petalFloor + 1) {
            sc.plot(x, y, z, silkWeaveTone(t.fernHi, x, y, z), 'foliage', bone, region);
            continue;
          }
          const rib = Math.abs(Math.sin(ang * 6.0)) < 0.16;
          if (rib) {
            sc.plot(x, y, z, silkWeaveTone(t.fern, x, y, z), 'foliage', bone, region);
            continue;
          }
          const hemCol = dz < 0 ? t.emeraldDk : (((x ^ y) & 3) === 0 ? t.emeraldHi : t.emerald);
          sc.plot(x, y, z, silkWeaveTone(hemCol, x, y, z), 'silk', bone, region);
          continue;
        }

        // Cinched bark belt with leaf-gold central clasp (y = 100..104)
        if (isBelt) {
          const clasp = dz > 4.0 && ax <= 2.6 && y >= 101 && y <= 103;
          if (clasp) {
            const isGold = ax < 1.2 || y === 101 || y === 103;
            sc.plot(x, y, z, isGold ? t.goldLeaf : t.sage, isGold ? 'brass' : 'fabric', bone, region);
          } else {
            const barkCol = ((x + y) & 1) === 0 ? t.bark : t.barkDk;
            sc.plot(x, y, z, silkWeaveTone(barkCol, x, y, z), 'fabric', bone, region);
          }
          continue;
        }

        // Open V-neck collar & leaf-gold top rim (y = 145..148)
        if (isCollar) {
          if (y === 148) {
            sc.plot(x, y, z, t.goldLeaf, 'brass', bone, region);
          } else if (qI < 1.24) {
            sc.plot(x, y, z, silkWeaveTone(t.sage, x, y, z), 'silk', bone, region);
          } else {
            sc.plot(x, y, z, silkWeaveTone(t.fern, x, y, z), 'foliage', bone, region);
          }
          continue;
        }

        // V-neck border lining
        if (y >= 138 && dz > 1.8 && ax < 3.0 + (y - 138) * 0.72) {
          sc.plot(x, y, z, silkWeaveTone(t.sage, x, y, z), 'fabric', bone, region);
          continue;
        }

        // Petal yoke accent across upper shoulders (y = 139..144)
        if (isYoke && ax >= 9.0) {
          const isRim = y === 139;
          sc.plot(x, y, z, silkWeaveTone(isRim ? t.sage : (y % 2 === 0 ? t.fernHi : t.fern), x, y, z), isRim ? 'fabric' : 'foliage', bone, region);
          continue;
        }

        // Center stem vine on midriff & branching botanical leaf-vein embroidery on chest/back
        if (y <= 115 && ax <= 1.1 && dz > 3.5) {
          sc.plot(x, y, z, y % 2 === 0 ? t.sage : t.fernHi, 'foliage', bone, region);
          continue;
        }
        if (isBotanicalVein(dx, y)) {
          sc.plot(x, y, z, dz > 0 ? t.sage : t.fernHi, dz > 0 ? 'fabric' : 'foliage', bone, region);
          continue;
        }

        const baseCol = dz < 0 ? (y % 4 === 0 ? t.emeraldDeep : t.emeraldDk) : t.emerald;
        sc.plot(x, y, z, silkWeaveTone(baseCol, x, y, z), 'silk', bone, region);
      }
    }
  }

  // Continuous over-trapezius top-shoulder petal yoke bridge (y = 145, ax = 13.0..16.4)
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 13.0 || ax > 16.4) continue;
    for (let z = -5; z <= 2; z += 1) {
      const dz = z + 0.5 - (-1.4);
      if ((Math.abs(dz) / 3.6) ** 2 + ((ax - 14.3) / 2.4) ** 2 > 1.0) continue;
      const isRim = ax >= 15.6 || Math.abs(dz) > 2.6;
      sc.plot(x, 145, z, silkWeaveTone(isRim ? t.sage : t.fernHi, x, 145, z), isRim ? 'fabric' : 'foliage', 'chest', dz < 0 ? 'BACK' : 'CHEST');
    }
  }
}

function sculptPetalSleeves(sc, pal) {
  const t = pal.t;
  const torsoPow = 2.4;
  const armPow = 2.25;

  for (const sgn of [-1, 1]) {
    const ua = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const fa = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const rU = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const rF = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Continuous fitted upper-arm emerald sleeves + sculpted petal shoulder cap (y = 112..139)
    // Zero `shoulder.L/R` voxels; open medial axilla seam keeps sleeves clear of torso cylinder.
    for (let y = 112; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPetalCap = y >= 134;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmRearBump = y >= 123 && y <= 132 ? 0.35 : 0;
      const midArmLatBump = y >= 129 && y <= 132 ? 0.24 : 0;

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + midArmLatBump;
      const inRxLatRear = armRx + 2.05 + elbowEase * 0.8 + midArmRearBump;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + (isPetalCap ? 0.85 : 0.72);
      const inBackBase = armBack + 1.38;
      const inBackOuter = armBack + 1.78 + elbowEase * 0.48;
      const wall = isPetalCap ? 1.45 : 1.18;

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

          if (isPetalCap) {
            const rim = y === 134 || y === 139;
            sc.plot(
              x, y, z,
              silkWeaveTone(rim ? t.sage : (y % 2 === 0 ? t.fernHi : t.fern), x, y, z),
              rim ? 'fabric' : 'foliage',
              ua, rU,
            );
          } else {
            const stripe = Math.abs(dz) < 1.0 && y % 3 === 0;
            sc.plot(
              x, y, z,
              silkWeaveTone(stripe ? t.sage : (y > 128 ? t.fern : t.emerald), x, y, z),
              stripe ? 'fabric' : 'silk',
              ua, rU,
            );
          }
        }
      }
    }

    // Continuous flared leaf-cuff forearm sleeves (y = 103..111) with NPC anterior forearm sweep
    for (let y = 103; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (111 - y) / 8;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
      const cx = armCxR * sgn;
      const cz = armCz + npcAntSweep * 0.4;

      const isCuffFlare = y <= 106;
      const flareOut = isCuffFlare ? (107 - y) * 0.34 : 0;
      const elbowFrontBump = y >= 109 ? 1.12 : 0;
      const elbowLatBump = y >= 110 ? 0.78 : (y >= 105 ? 0.46 : 0);
      const inRxLatBase = armRx + 1.55 + elbowLatBump;
      const inRxLatRear = armRx + 1.88 + elbowLatBump;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.1 + elbowFrontBump + npcAntSweep * 0.78;
      const inBackBase = armBack + (y >= 109 ? 1.85 : 1.35);
      const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.6);
      const wall = 1.25 + flareOut;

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

          const trim = y === 103 || y === 104;
          const leafBand = y === 105;
          sc.plot(
            x, y, z,
            trim ? (y === 103 ? t.goldDk : t.sage) : silkWeaveTone(leafBand ? t.fernHi : t.emeraldHi, x, y, z),
            trim ? (y === 103 ? 'brass' : 'fabric') : (leafBand ? 'foliage' : 'silk'),
            fa, rF,
          );
        }
      }
    }
  }
}

function buildWearableObject(sc) {
  const byBone = new Map();
  for (const v of sc.cells.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: TUNIC_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: STEP_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_LVL,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].filter(([bone]) => bone !== 'pelvis').map(([bone, voxels]) => ({
      bone,
      voxels,
    })).filter((p) => p.voxels.length > 0),
  };
}

function buildDisplayGrid(wearable, lodLevel) {
  const vg = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: STEP_M,
    materialKeys: LEAF_MATS,
  });
  const lut = new Map(LEAF_MATS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        vg.set(gx, gy, gz, v.color, lut.get(v.material) || 1);
      }
    }
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const pal = woodlandColors(o);
  const sc = new LeafSculptor();

  sculptBotanicalTorso(sc, pal);
  sculptPetalSleeves(sc, pal);

  const wearable = buildWearableObject(sc);
  if (o.mode === 'wearable') {
    return wearable;
  }

  const grid = buildDisplayGrid(wearable, lod);
  const handle = buildCraftAssetHandle(TUNIC_ID, grid, {
    lodLevel: lod,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_LVL,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: LEAF_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
