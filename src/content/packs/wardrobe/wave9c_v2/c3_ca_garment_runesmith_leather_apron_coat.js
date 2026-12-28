/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_ca_garment_runesmith_leather_apron_coat.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L3): Copperanvil Runesmith Leather Apron-Coat.
 * Heavy wide-shouldered forge coat with bronze-runed chest bib, harness straps, tool belt,
 * rolled short-forearm smith sleeves, open lined collar, and split apron flaps.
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

const COAT_ID = 'c3_ca_garment_runesmith_leather_apron_coat';
const UNIT = 0.01;
const LAYER_NUM = 3;
const MAT_PALETTE = Object.freeze(['fabric', 'forged_metal', 'brass', 'emissive_rune']);
const MAT_INDEX = Object.freeze({ fabric: 1, forged_metal: 2, brass: 3, emissive_rune: 4 });
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Runesmith Leather Apron-Coat',
  labelZh: '符文铁匠皮革围裙外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: LAYER_NUM,
  layerToken: 'L3',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/commonwealth_copperanvil/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical `body_cage_8head_v1` HeroBody reference profiles (cm)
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

function resolveForgeColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const apronBase = normalizeHexNumber(src.secondary, 0x5c341f);
  const coatBase = normalizeHexNumber(src.primary, 0x2f3339);
  const brassBase = normalizeHexNumber(src.metal, 0xcc8842);
  const runeBase = normalizeHexNumber(src.accent, 0xf2a93b);
  return {
    primary: hexNumberToString(coatBase),
    secondary: hexNumberToString(apronBase),
    accent: hexNumberToString(runeBase),
    metal: hexNumberToString(brassBase),
    swatches: {
      apronHi: scaleLinearHex(apronBase, 1.18),
      apronMid: apronBase,
      apronLo: scaleLinearHex(apronBase, 0.70),
      apronDeep: scaleLinearHex(apronBase, 0.50),
      coatHi: scaleLinearHex(coatBase, 1.25),
      coatMid: coatBase,
      coatLo: scaleLinearHex(coatBase, 0.72),
      lining: 0x8f6b47,
      brassHi: scaleLinearHex(brassBase, 1.18),
      brassMid: brassBase,
      brassLo: scaleLinearHex(brassBase, 0.68),
      runeHot: scaleLinearHex(runeBase, 1.16),
      runeMid: runeBase,
      runeDim: scaleLinearHex(runeBase, 0.74),
    },
  };
}

function forgeRegionFor(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z < -1 ? 'BACK' : 'CHEST';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return 'CHEST';
}

function forgeGrain(hex, x, y, z, amp = 0.055) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 11;
  const grain = 1 + ((h - 5) / 5) * amp;
  const seam = ((y % 6 === 0) ? 0.96 : 1.02) * (((x + z) & 3) === 0 ? 0.97 : 1.01);
  return scaleLinearHex(hex, grain * seam) & 0xffffff;
}

function buildRunesmithWearable(options) {
  const pal = resolveForgeColors(options);
  const s = pal.swatches;
  const voxMap = new Map();
  const putVox = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    voxMap.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region: forgeRegionFor(bone, iz) });
  };

  // 1) Tailored runesmith forge coat, leather apron & brass belt (y = 92..147)
  // Uses HeroBody superellipse (p = 2.40) with localized waist/pelvis/tail-vent contouring
  // so HeroBody + all 12 eligible runtime NPCs pass at [0,0,0] radial push.
  const torsoPow = 2.4;
  for (let y = 92; y <= 147; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const inApron = y <= 98;
    const inBelt = y >= 99 && y <= 104;
    const isCollar = y >= 144;

    let clearX = 1.22;
    let clearF = 1.38;
    let clearB = 1.38;
    let wall = 1.12;

    if (inApron) {
      clearX = 1.30;
      clearF = 1.55;
      clearB = 1.65;
      wall = 1.10;
    } else if (inBelt) {
      clearX = 1.25;
      clearF = 1.45;
      clearB = 1.48;
      wall = 1.22;
    } else if (y <= 115) {
      clearX = 1.42;
      clearF = 1.42;
      clearB = 1.48;
      wall = 1.14;
    } else if (y <= 128) {
      clearX = 1.15;
      clearF = 1.40;
      clearB = 1.45;
      wall = 1.16;
    } else if (y <= 139) {
      clearX = 1.04;
      clearF = 1.10;
      clearB = 1.15;
      wall = 1.14;
    } else if (y <= 143) {
      clearX = 1.02;
      clearF = 1.04;
      clearB = 1.10;
      wall = 1.14;
    } else {
      // Open lined forge collar (y = 144..147)
      clearX = 1.02;
      clearF = 1.02;
      clearB = 1.08;
      wall = 1.10;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 6);
    const zHi = Math.ceil(cz + outFront + 5);
    const xLo = Math.floor(-outRx - 1);
    const xHi = Math.ceil(outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.68, 1 - (ax / 28.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);

        // Localized NPC belly / rear-pelvis / dorsal-chest contour easing (zero center split, sizeZ <= 0.31m)
        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.35 : (inApron ? 1.60 : 2.25)) * spineW
          : (y <= 125 ? 1.35 * chestW : 0);
        const backBoostB = y <= 98
          ? (3.15 + (98 - y) * 0.06) * spineBackW
          : (y <= 115
            ? (y <= 103 ? 3.05 : 2.35) * spineBackW
            : (y <= 132 ? 1.45 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (inApron && dz < -4.0) ? Math.max(inRx + 1.45, 19.8) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = outFront + bellyBoostF;
        const effInB = inBack + backBoostB;
        const effOutB = outBack + backBoostB;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / effOutX) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / effInX) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open throat & lined forge collar cutout (y >= 141)
        if (y >= 144 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.5) continue;
        if (dz > 2.0 && y >= 140 && ax < 1.8 + (y - 140) * 0.65) continue;

        // Clean curved armhole & lateral arm-channel openings so chest/spine never collide with hanging or swinging arms
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        // Split lower apron riding vents (lateral clearance for hanging arms/hands + stride thighs)
        if (inApron && ax > 14.8 && dz > -7.5 && dz < 5.2) continue;
        // Curved front apron bottom corner clearing swinging HeroBody thighs in step/stride
        if (y <= 93 && dz > 3.5 && ax > 12.2) continue;
        // Center-back tail vent keyhole for tailed races (y <= 96) + rear stride clearance
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;
        // Front apron split notch for HeroBody stride thigh clearance
        if (y <= 94 && dz > 4.0 && ax < 2.2) continue;

        let color = forgeGrain(s.coatMid, x, y, z, 0.065);
        let mat = 'forged_metal';

        if (isCollar) {
          const isRim = y >= 146 || (dz > 1.0 && ax <= 8.5);
          color = forgeGrain(isRim ? s.lining : s.coatHi, x, y, z, 0.05);
          mat = isRim ? 'fabric' : 'forged_metal';
        } else if (inBelt) {
          const isBuckle = dz > 5.0 && ax <= 3.0 && y >= 100 && y <= 103;
          const isLoop = dz > 4.5 && (Math.abs(x) % 7 === 0);
          if (isBuckle || isLoop) {
            color = forgeGrain(isBuckle && ax <= 1.2 ? s.brassHi : s.brassMid, x, y, z, 0.05);
            mat = 'brass';
          } else {
            color = forgeGrain(y === 99 || y === 104 ? s.apronDeep : s.apronLo, x, y, z, 0.06);
            mat = 'fabric';
          }
        } else if (inApron) {
          const isHemTrim = y === 92 || (y <= 96 && dz < -4 && ax < 5.4);
          if (isHemTrim) {
            color = forgeGrain(s.brassMid, x, y, z, 0.05);
            mat = 'brass';
          } else if (dz > 0 && ax <= 2.4) {
            color = forgeGrain(s.apronDeep, x, y, z, 0.05);
            mat = 'fabric';
          } else {
            color = forgeGrain(dz > 0 ? s.apronMid : s.coatLo, x, y, z, 0.065);
            mat = dz > 0 ? 'fabric' : 'forged_metal';
          }
        } else {
          const onBib = dz > 4.5 && ax <= 10.2 && y >= 105 && y <= 135;
          const onStrap = Math.abs(ax - 8.6) <= 1.7 && y >= 127 && y <= 144;
          const onYoke = y >= 139 && y <= 143;
          if (onBib) {
            const glyphBar = ax <= 3.2 && (y === 112 || y === 118 || y === 124 || (ax <= 1.1 && y >= 111 && y <= 126));
            if (glyphBar) {
              color = forgeGrain(ax <= 1.1 ? s.runeHot : s.runeMid, x, y, z, 0.04);
              mat = 'emissive_rune';
            } else if (ax > 8.8 || y === 105 || y === 135) {
              color = forgeGrain(s.brassLo, x, y, z, 0.05);
              mat = 'brass';
            } else {
              color = forgeGrain(s.apronMid, x, y, z, 0.065);
              mat = 'fabric';
            }
          } else if (onStrap) {
            const rivet = y % 4 === 0 && Math.abs(ax - 8.6) <= 0.8;
            color = forgeGrain(rivet ? s.brassHi : s.apronDeep, x, y, z, 0.05);
            mat = rivet ? 'brass' : 'fabric';
          } else if (onYoke) {
            const trim = y === 139;
            color = forgeGrain(trim ? s.brassMid : s.coatHi, x, y, z, 0.055);
            mat = trim ? 'brass' : 'forged_metal';
          } else if (dz < -3 && y >= 117 && y <= 137 && ax <= 11.5) {
            const rib = y % 5 === 0;
            color = forgeGrain(rib ? s.coatHi : s.coatLo, x, y, z, 0.06);
            mat = 'forged_metal';
          }
        }

        putVox(x, y, z, color, mat, bone);
      }
    }
  }

  // Sculpted front-right leather smith tool pouch with brass clasp (y = 93..99, x = 6..13, clear of hanging FOREARM_R)
  for (let y = 93; y <= 99; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      const zFace = y >= 97 ? 13 : 12;
      for (let z = zFace; z <= zFace + 1; z += 1) {
        const isFlap = y >= 98;
        const isClasp = x >= 9 && x <= 10 && y === 97 && z === zFace + 1;
        const isRivet = (x === 6 || x === 13) && (y === 94 || y === 98) && z === zFace + 1;
        const col = (isClasp || isRivet)
          ? forgeGrain(s.brassHi, x, y, z, 0.04)
          : forgeGrain(isFlap ? s.apronDeep : s.apronLo, x, y, z, 0.06);
        putVox(x, y, z, col, (isClasp || isRivet) ? 'brass' : 'fabric', 'spine');
      }
    }
  }

  // 2) Tailored rolled smith sleeves (`upperArm.L/R` y = 113..140, `forearm.L/R` y = 104..112)
  // Matches HeroBody arm superellipse (p = 2.25) with NPC elbow & forearm anterior sweep easing.
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    // Upper-arm forge coat sleeve + rolled leather elbow fold (y = 113..139)
    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isRoll = y >= 114 && y <= 118;
      const isShoulderCap = y >= 136;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const rollBump = isRoll ? 0.35 : 0;
      const inRxLatBase = armRx + 2.02 + elbowEase * 0.35 + rollBump * 0.3;
      const inRxLatRear = armRx + 2.38 + elbowEase + rollBump * 0.3;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92 + rollBump * 0.25;
      const inBackBase = armBack + 1.62 + rollBump * 0.25;
      const inBackOuter = armBack + 2.08 + elbowEase * 0.45 + rollBump * 0.25;
      const wall = isRoll ? 1.18 : 1.08;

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

          // Keep medial sleeve clear of torso ribcage/axilla across narrow & compact races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 113 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          // Top anterior bevel for shoulder slope clearance
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          const isBrassTrim = (isShoulderCap && y === 139) || (isRoll && y === 118);
          const col = isBrassTrim
            ? forgeGrain(s.brassMid, x, y, z, 0.04)
            : isRoll
              ? forgeGrain(y === 115 || y === 116 ? s.apronHi : s.apronMid, x, y, z, 0.06)
              : isShoulderCap
                ? forgeGrain(s.coatHi, x, y, z, 0.055)
                : forgeGrain(s.coatMid, x, y, z, 0.06);
          const mat = isBrassTrim ? 'brass' : (isRoll ? 'fabric' : 'forged_metal');
          putVox(x, y, z, col, mat, uaBone);
        }
      }
    }

    // Leather-and-brass forearm smith bracer cuffs (y = 104..112) with NPC anterior sweep & sleek rear taper
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const cx = armCxR * sgn;
      const cz = armCz;

      const isRim = y === 104 || y === 111;
      const isStrap = y === 107;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = isRim ? 1.18 : 1.06;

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
          if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

          const col = isRim
            ? forgeGrain(s.brassHi, x, y, z, 0.04)
            : isStrap
              ? forgeGrain(s.brassLo, x, y, z, 0.05)
              : forgeGrain(s.apronMid, x, y, z, 0.065);
          const mat = (isRim || isStrap) ? 'brass' : 'fabric';
          putVox(x, y, z, col, mat, faBone);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of voxMap.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_NUM,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...voxMap.values()] };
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
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / step) + 2,
    Math.ceil((maxY - minY + 1) / step) + 2,
    Math.ceil((maxZ - minZ + 1) / step) + 2,
    { voxelSizeMeters: UNIT * step, materialKeys: MAT_PALETTE }
  );
  for (const v of voxels) {
    g.set(Math.floor((v.x - minX) / step) + 1, Math.floor((v.y - minY) / step) + 1, Math.floor((v.z - minZ) / step) + 1, v.color, MAT_INDEX[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = buildRunesmithWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = packGrid(voxels, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_NUM,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_PALETTE.length)),
    },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
