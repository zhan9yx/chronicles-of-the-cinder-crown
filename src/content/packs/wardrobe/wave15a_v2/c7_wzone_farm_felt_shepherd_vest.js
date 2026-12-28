/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_wzone_farm_felt_shepherd_vest.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L3): Felt Shepherd Vest.
 * Rustic thick-wool shepherd vest over a cream peasant linen under-shirt with
 * plush shearling fur collar, V-lapels, hem trim, wooden toggle buttons, patch pockets,
 * and braided timber-tone waist belt.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VEST_ID = 'c7_wzone_farm_felt_shepherd_vest';
const UNIT_M = 0.01;
const OFFSET_M = 0.032;
const VEST_MATERIALS = Object.freeze(['fabric', 'fur', 'timber']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Felt Shepherd Vest',
  labelZh: '毛毡牧羊人背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE,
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

function shepherdPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x7b634a);
  const fleece = normalizeHexNumber(s.secondary, 0xe4dac6);
  const shirt = normalizeHexNumber(s.accent, 0xc7bba0);
  const wood = normalizeHexNumber(s.metal, 0x5c462e);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(fleece),
    accent: hexNumberToString(shirt),
    metal: hexNumberToString(wood),
    wool,
    fleece,
    shirt,
    wood,
    woolPalette: [
      scaleLinearHex(wool, 0.72),
      scaleLinearHex(wool, 0.86),
      wool,
      scaleLinearHex(wool, 1.14),
    ],
    fleecePalette: [
      scaleLinearHex(fleece, 0.84),
      scaleLinearHex(fleece, 0.93),
      fleece,
      scaleLinearHex(fleece, 1.05),
    ],
    shirtPalette: [
      scaleLinearHex(shirt, 0.86),
      shirt,
      scaleLinearHex(shirt, 1.09),
    ],
    woodPalette: [
      scaleLinearHex(wood, 0.74),
      wood,
      scaleLinearHex(wood, 1.22),
    ],
    mossTrim: 0x5c6642,
  };
}

function feltGrain(hex, x, y, z, amp = 0.06) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 11;
  const grain = 1 + ((h - 5) / 5) * amp;
  const tuft = (((x + y * 2 + z) & 3) === 0) ? 0.96 : 1.02;
  return scaleLinearHex(hex, grain * tuft) & 0xffffff;
}

function mapRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function assembleVest(pal) {
  const map = new Map();
  const plot = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: (color & 0xffffff) >>> 0,
      material,
      bone,
      region: mapRegion(bone, iz),
    });
  };

  // 1) Rustic thick-wool felt shepherd vest with shearling fur trim & timber belt (y = 95..145)
  const torsoPow = 2.4;
  for (let y = 95; y <= 145; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isFleeceHem = y <= 98;
    const isFleeceCollar = y >= 142;

    let clearX = 1.18;
    let clearF = 1.38;
    let clearB = 1.40;
    let wall = (isFleeceHem || isFleeceCollar) ? 1.28 : 1.18;

    if (isFleeceHem) {
      clearX = 1.32;
      clearF = 1.50;
      clearB = 1.62;
    } else if (y <= 115) {
      clearX = 1.38;
      clearF = 1.42;
      clearB = 1.44;
    } else if (y <= 128) {
      clearX = 1.14;
      clearF = 1.42;
      clearB = 1.44;
    } else if (y <= 139) {
      clearX = 1.04;
      clearF = 1.10;
      clearB = 1.14;
    } else {
      clearX = 1.02;
      clearF = 1.04;
      clearB = 1.10;
    }

    const inRx = Math.max(bodyRx + clearX, isFleeceHem ? 18.4 : 0);
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;

    const zLo = Math.floor(cz - inBack - wall - 6);
    const zHi = Math.ceil(cz + inFront + wall + 5);
    const xLo = Math.floor(-inRx - wall - 3);
    const xHi = Math.ceil(inRx + wall + 3);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const spineW = Math.max(0, 1 - (ax / 18.0) ** 2);
        const spineBackW = Math.max(0.70, 1 - (ax / 28.0) ** 2);
        const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);

        const isMidBelly = y >= 99 && y <= 107;
        const bellyBoostF = y <= 115
          ? (isMidBelly ? 3.45 : (isFleeceHem ? 1.65 : 2.30)) * spineW
          : (y <= 125 ? 1.50 * chestW : 0);
        const backBoostB = isFleeceHem
          ? (3.45 + (98 - y) * 0.08) * spineBackW
          : (y <= 115
            ? (y <= 103 ? 3.10 : 2.40) * spineBackW
            : (y <= 132 ? 1.50 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (isFleeceHem && dz < -4.0) ? Math.max(inRx + 1.45, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
        const effOutX = effInX + wall;
        const effInF = inFront + bellyBoostF;
        const effOutF = effInF + wall;
        const effInB = inBack + backBoostB;
        const effOutB = effInB + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / effOutX) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / effInX) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open throat & neck window (y >= 142)
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 1.8) continue;

        // Widened armholes & waist arm channels (clearing hanging & swinging arms across all races/poses)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;
        if (isFleeceHem && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;

        const vSpan = (y - 126) * 0.52;
        const isShirtV = dz > 5.0 && y >= 127 && ax < vSpan;
        const isFleeceLapel = dz > 5.0 && y >= 125 && y <= 145 && Math.abs(ax - Math.max(1.8, vSpan)) <= 1.7;
        const isBelt = y >= 104 && y <= 107;
        const isToggle = dz > 6.5 && ax <= 1.8 && (y === 110 || y === 116 || y === 122);
        const isPocketBand = dz > 6.5 && y >= 99 && y <= 103 && ax >= 4.5 && ax <= 11.2;

        if (isToggle) {
          plot(x, y, z, feltGrain(pal.wood, x, y, z, 0.05), 'timber', bone);
        } else if (isBelt) {
          const isBuckle = dz > 6.5 && ax <= 2.4;
          plot(x, y, z, feltGrain(isBuckle ? pal.fleece : pal.wood, x, y, z, 0.055), isBuckle ? 'fur' : 'timber', bone);
        } else if (isShirtV) {
          plot(x, y, z, feltGrain(pal.shirt, x, y, z, 0.045), 'fabric', bone);
        } else if (isFleeceHem || isFleeceCollar || isFleeceLapel) {
          plot(x, y, z, feltGrain(pal.fleece, x, y, z, 0.065), 'fur', bone);
        } else if (isPocketBand) {
          plot(x, y, z, y === 103 ? pal.mossTrim : feltGrain(pal.woolPalette[0], x, y, z, 0.05), 'fabric', bone);
        } else {
          plot(x, y, z, feltGrain(pal.wool, x, y, z, 0.06), 'fabric', bone);
        }
      }
    }
  }

  // 2) Short rolled peasant linen shirt sleeves (`upperArm.L/R` y = 123..139) & forearm cuffs (`forearm.L/R` y = 104..112)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const armBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    for (let y = 123; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isShoulderFur = y >= 137;
      const isCuff = y <= 125;
      const inRxLatBase = armRx + 2.02;
      const inRxLatRear = armRx + 2.38;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92;
      const inBackBase = armBack + 1.62;
      const inBackOuter = armBack + 2.08;
      const wall = (isShoulderFur || isCuff) ? 1.24 : 1.08;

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

          if (isShoulderFur || isCuff) {
            plot(x, y, z, feltGrain(pal.fleece, x, y, z, 0.065), 'fur', armBone);
          } else {
            plot(x, y, z, feltGrain(pal.shirt, x, y, z, 0.05), 'fabric', armBone);
          }
        }
      }
    }

    // Matching rolled linen lower sleeve cuffs (y = 104..112) with shearling trim & NPC forearm sweep
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const cx = armCxR * sgn;
      const cz = armCz;

      const isTrim = y <= 105 || y >= 111;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = isTrim ? 1.22 : 1.06;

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

          plot(x, y, z, feltGrain(isTrim ? pal.fleece : pal.shirt, x, y, z, 0.055), isTrim ? 'fur' : 'fabric', faBone);
        }
      }
    }
  }

  return Array.from(map.values());
}

function toWearableSchema(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: VEST_ID,
    name: VEST_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(buckets.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function makeVoxelGrid(voxels, lodLevel) {
  const matTable = { fabric: 1, fur: 2, timber: 3 };
  const chosen = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) & 1) === 0) && ((Math.abs(v.y) & 1) === 0))
    : voxels;

  let xMin = 999, xMax = -999, yMin = 999, yMax = -999, zMin = 999, zMax = -999;
  for (const v of chosen) {
    if (v.x < xMin) xMin = v.x;
    if (v.x > xMax) xMax = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.y > yMax) yMax = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.z > zMax) zMax = v.z;
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, xMax - xMin + 3),
    Math.max(4, yMax - yMin + 3),
    Math.max(4, zMax - zMin + 3),
    { voxelSizeMeters: UNIT_M, materialKeys: VEST_MATERIALS },
  );
  for (const v of chosen) {
    vg.set(v.x - xMin + 1, v.y - yMin + 1, v.z - zMin + 1, v.color, matTable[v.material] || 1);
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const pal = shepherdPalette(cfg);
  const voxels = assembleVest(pal);
  const wearable = toWearableSchema(voxels);

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const g = makeVoxelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(VEST_ID, g, {
    lodLevel: lod,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? VEST_MATERIALS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: VEST_MATERIALS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
