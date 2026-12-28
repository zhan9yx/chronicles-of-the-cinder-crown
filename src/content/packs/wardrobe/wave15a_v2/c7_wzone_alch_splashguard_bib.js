/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_wzone_alch_splashguard_bib.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L3): Alchemist Splashguard Bib.
 * Heavy waxed-oilskin splashguard apron-bib over linen work-smock with reagent vial rack,
 * brass grommets, forged iron rivets, cross-back harness straps, and rolled short sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BIB_ID = 'c7_wzone_alch_splashguard_bib';
const VS = 0.01;
const CLEAR_M = 0.036;
const BIB_MATS = Object.freeze(['fabric', 'brass', 'glaze', 'forged_metal']);
const SAFE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BIB_ID,
  entryId: BIB_ID,
  label: 'Alchemist Splashguard Bib',
  labelZh: '炼金防溅围兜工装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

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

function resolveBibPalette(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const oilskin = normalizeHexNumber(d.primary, 0x5c412c);
  const linen = normalizeHexNumber(d.secondary, 0xc9bfa8);
  const vial = normalizeHexNumber(d.accent, 0x3ba87a);
  const brass = normalizeHexNumber(d.metal, 0xc47942);
  const iron = 0x3a3d42;
  return {
    primary: hexNumberToString(oilskin),
    secondary: hexNumberToString(linen),
    accent: hexNumberToString(vial),
    metal: hexNumberToString(brass),
    oilskin,
    linen,
    vial,
    brass,
    iron,
    oilStops: [
      scaleLinearHex(oilskin, 0.66),
      scaleLinearHex(oilskin, 0.84),
      oilskin,
      scaleLinearHex(oilskin, 1.16),
    ],
    linenStops: [
      scaleLinearHex(linen, 0.82),
      scaleLinearHex(linen, 0.92),
      linen,
      scaleLinearHex(linen, 1.06),
    ],
    vialStops: [
      scaleLinearHex(vial, 0.78),
      vial,
      scaleLinearHex(vial, 1.18),
    ],
    brassStops: [
      scaleLinearHex(brass, 0.76),
      brass,
      scaleLinearHex(brass, 1.16),
    ],
    ironStops: [
      iron,
      scaleLinearHex(iron, 1.24),
    ],
  };
}

function alchGrain(hex, x, y, z, amp = 0.055) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
  const micro = 1 + ((h - 4) / 4) * amp;
  const sheen = 1 + 0.025 * Math.sin(x * 0.48 + y * 0.22);
  return scaleLinearHex(hex, micro * sheen) & 0xffffff;
}

function regionForBone(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z >= -1 ? 'CHEST' : 'BACK';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return 'CHEST';
}

function generateSplashguardVoxels(pal) {
  const voxMap = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: (color & 0xffffff) >>> 0,
      material,
      bone,
      region: regionForBone(bone, iz),
    });
  };

  // 1) Linen under-smock + sculpted waxed-oilskin splashguard front apron-bib (y = 96..145)
  const torsoPow = 2.4;
  for (let y = 96; y <= 145; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isBibOnly = y <= 97;

    let clearX = 1.15;
    let clearF = 1.38;
    let clearB = 1.25;
    let wall = 1.12;

    if (y <= 115) {
      clearX = 1.38;
      clearF = 1.48;
      clearB = 1.25;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.45;
      clearB = 1.28;
    } else if (y <= 139) {
      clearX = 1.02;
      clearF = 1.10;
      clearB = 1.10;
    } else {
      clearX = 1.00;
      clearF = 1.02;
      clearB = 1.06;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;

    const bibHalfW = y > 128 ? (11.2 - (y - 128) * 0.22) : (y < 106 ? (11.8 + (106 - y) * 0.12) : 11.8);

    const zLo = Math.floor(cz - inBack - wall - 5);
    const zHi = Math.ceil(cz + inFront + wall + 6);
    const xLo = Math.floor(-inRx - wall - 2);
    const xHi = Math.ceil(inRx + wall + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.68, 1 - (ax / 27.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);
        const chestBackW = Math.max(0.62, 1 - (ax / 22.0) ** 2);

        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.50 : (isBibOnly ? 1.65 : 2.35)) * spineW
          : (y <= 125 ? 1.55 * chestW : 0);
        const backBoostB = y <= 115
          ? (y <= 103 ? 2.85 : 2.30) * spineBackW
          : (y <= 132 ? 1.38 * chestBackW : (y <= 139 ? 0.85 * chestBackW : 0));

        const inBibPanel = y >= 96 && y <= 139 && dz > 3.5 && ax <= bibHalfW;
        const bibRelief = inBibPanel ? 0.95 : 0;

        const effInX = (y >= 98 && y <= 103 && dz < -4.0) ? inRx + 0.65 : inRx;
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = effInF + wall + bibRelief;
        const effInB = inBack + backBoostB;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / effOutX) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / effInX) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Below y=98 ONLY the front oilskin splashguard bib continues (no rear pelvis overhang -> minZ stays -14)
        if (isBibOnly && !inBibPanel) continue;

        // Open neck throat & chest V-slit (y >= 137)
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.8) continue;
        if (y >= 137 && dz > 2.5 && ax < (y - 136) * 0.65) continue;

        // Widened armholes & waist arm channels
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;

        if (inBibPanel) {
          const isEdge = Math.abs(ax - bibHalfW) <= 1.2 || y <= 97 || y === 139;
          const isTopGrommet = y === 137 && Math.abs(ax - 7.5) <= 1.0;
          const isBeltRivet = y === 107 && Math.abs(x) % 5 === 0;
          const isPocketFlap = y >= 98 && y <= 104 && ax <= 8.5;
          const isPocketTrim = isPocketFlap && (y === 104 || ax >= 7.8);

          if (isTopGrommet || isBeltRivet) {
            put(x, y, z, alchGrain(pal.brass, x, y, z, 0.045), 'brass', bone);
          } else if (isPocketTrim) {
            put(x, y, z, alchGrain(pal.iron, x, y, z, 0.045), 'forged_metal', bone);
          } else if (isEdge || isPocketFlap) {
            put(x, y, z, alchGrain(pal.oilStops[0], x, y, z, 0.05), 'fabric', bone);
          } else {
            put(x, y, z, alchGrain(pal.oilskin, x, y, z, 0.06), 'fabric', bone);
          }
          continue;
        }

        const isBackCross = dz < -4.5 && y >= 106 && y <= 142 &&
          (Math.abs((y - 124) - dx * 0.92) <= 2.1 || Math.abs((y - 124) + dx * 0.92) <= 2.1);
        const isWaistStrap = y >= 105 && y <= 108;
        const isNeckTrim = y >= 143 && dz <= 3.0;

        if (isWaistStrap) {
          const isBackBuckle = dz < -7.0 && ax <= 2.5;
          put(x, y, z, alchGrain(isBackBuckle ? pal.brass : pal.oilskin, x, y, z, 0.05), isBackBuckle ? 'brass' : 'fabric', bone);
        } else if (isBackCross) {
          const isCrossRivet = ax <= 1.3 && Math.abs(y - 124) <= 1.3;
          put(x, y, z, alchGrain(isCrossRivet ? pal.iron : pal.oilskin, x, y, z, 0.05), isCrossRivet ? 'forged_metal' : 'fabric', bone);
        } else if (isNeckTrim) {
          put(x, y, z, alchGrain(pal.oilskin, x, y, z, 0.05), 'fabric', bone);
        } else {
          put(x, y, z, alchGrain(pal.linen, x, y, z, 0.05), 'fabric', bone);
        }
      }
    }
  }

  // 2) Reagent vial rack: 3 emerald glazed glass vials in brass bands mounted on front bib chest (y = 118..125, z <= 16)
  for (const vxOff of [-5, 0, 5]) {
    const baseZ = 16;
    for (let dy = 0; dy <= 7; dy += 1) {
      const y = 118 + dy;
      const isBand = dy === 0 || dy === 4 || dy === 7;
      const isCork = dy === 7;
      for (let dx = 0; dx <= 1; dx += 1) {
        const x = vxOff + dx;
        put(x, y, baseZ - 1, isBand ? pal.brassStops[0] : pal.oilStops[1], isBand ? 'brass' : 'fabric', 'chest');
        if (isCork) {
          put(x, y, baseZ, pal.oilStops[0], 'fabric', 'chest');
        } else if (isBand) {
          put(x, y, baseZ, alchGrain(pal.brass, x, y, baseZ, 0.04), 'brass', 'chest');
        } else {
          put(x, y, baseZ, alchGrain(pal.vial, x, y, baseZ, 0.05), 'glaze', 'chest');
        }
      }
    }
  }

  // 3) Short rolled linen sleeves (`upperArm.L/R` y = 123..139) & linen work-smock forearm cuffs (`forearm.L/R` y = 104..112)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    for (let y = 123; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isCuff = y <= 126;
      const inRxLatBase = armRx + 2.02;
      const inRxLatRear = armRx + 2.38;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 2.08;
      const wall = isCuff ? 1.20 : 1.06;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
          if (y >= 123 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          put(x, y, z, alchGrain(isCuff ? pal.oilskin : pal.linen, x, y, z, 0.055), 'fabric', uaBone);
        }
      }
    }

    // Fitted linen work-smock forearm cuffs (y = 104..112) with NPC anterior sweep & sleek rear taper
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const cx = armCxR * sgn;
      const cz = armCz;

      const trim = y <= 105 || y >= 111;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = trim ? 1.16 : 1.04;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          if (Math.abs(x + 0.5) < 23.6 && dx * sgn < -armRx * 0.20) continue;

          put(x, y, z, alchGrain(trim ? pal.oilskin : pal.linen, x, y, z, 0.05), 'fabric', faBone);
        }
      }
    }
  }

  return Array.from(voxMap.values());
}

function buildWearableObject(pal, voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: BIB_ID,
    name: BIB_ID,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(byBone.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function populateGridFromVoxels(voxels, lodLevel) {
  const matIdx = new Map();
  BIB_MATS.forEach((m, i) => matIdx.set(m, i + 1));

  const src = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) & 1) === 0) && ((Math.abs(v.y) & 1) === 0))
    : voxels;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of src) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VS, materialKeys: BIB_MATS },
  );
  for (const v of src) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = resolveBibPalette(o);
  const voxels = generateSplashguardVoxels(pal);
  const wearable = buildWearableObject(pal, voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = populateGridFromVoxels(voxels, lod);
  const handle = buildCraftAssetHandle(BIB_ID, g, {
    lodLevel: lod,
    id: BIB_ID,
    entryId: BIB_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? BIB_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: BIB_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
