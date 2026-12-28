/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_cook_white_chef_coat.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): White Double-Breasted Chef Coat.
 * Crisp ivory cotton coat with standing mandarin collar, charcoal satin piping,
 * twin rows of brass buttons, chest thermometer pocket, and turned elbow cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c7_wzone_cook_white_chef_coat';
const STEP = 0.01;
const GAP_M = 0.024;
const COAT_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'White Double-Breasted Chef Coat',
  labelZh: '双排扣白棉厨师服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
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

function chefPalette(cfg) {
  const s = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const cotton = normalizeHexNumber(s.primary, 0xebe7de);
  const piping = normalizeHexNumber(s.secondary, 0x3a3530);
  const brass = normalizeHexNumber(s.metal, 0xc8a44d);
  return {
    primary: hexNumberToString(cotton),
    secondary: hexNumberToString(piping),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    cotton,
    piping,
    brass,
    cottonRamp: [
      scaleLinearHex(cotton, 0.78),
      scaleLinearHex(cotton, 0.86),
      scaleLinearHex(cotton, 0.93),
      cotton,
      scaleLinearHex(cotton, 1.04),
    ],
    pipingRamp: [
      scaleLinearHex(piping, 0.76),
      scaleLinearHex(piping, 0.92),
      piping,
      scaleLinearHex(piping, 1.25),
    ],
    brassRamp: [
      scaleLinearHex(brass, 0.76),
      scaleLinearHex(brass, 0.94),
      brass,
      scaleLinearHex(brass, 1.15),
    ],
    badge: 0x8e3b2e,
  };
}

function cottonWeave(hex, x, y, z, amp = 0.045) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9;
  const micro = 1 + ((h - 4) / 4) * amp;
  const fold = 1 + 0.025 * Math.sin(x * 0.45 + y * 0.16);
  return scaleLinearHex(hex, micro * fold) & 0xffffff;
}

function boneRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function sculptChefCoat(pal) {
  const store = new Map();
  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: (color & 0xffffff) >>> 0,
      material,
      bone,
      region: boneRegion(bone, iz),
    });
  };

  // 1) Crisp ivory double-breasted cotton chef coat (y = 95..148)
  const torsoPow = 2.4;
  for (let y = 95; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isCollar = y >= 145;
    const isLowerHem = y <= 98;

    let clearX = 1.15;
    let clearF = 1.35;
    let clearB = 1.38;
    let wall = 1.12;

    if (isLowerHem) {
      clearX = 1.30;
      clearF = 1.50;
      clearB = 1.62;
      wall = 1.12;
    } else if (y <= 115) {
      clearX = 1.38;
      clearF = 1.42;
      clearB = 1.44;
      wall = 1.12;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.42;
      clearB = 1.44;
      wall = 1.14;
    } else if (y <= 139) {
      clearX = 1.02;
      clearF = 1.08;
      clearB = 1.14;
      wall = 1.12;
    } else if (y <= 144) {
      clearX = 1.00;
      clearF = 1.02;
      clearB = 1.08;
      wall = 1.12;
    } else {
      // Standing mandarin collar (y = 145..148)
      clearX = 1.08;
      clearF = 1.05;
      clearB = 1.18;
      wall = 1.20;
    }

    const inRx = Math.max(bodyRx + clearX, isLowerHem ? 18.4 : 0);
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
          ? (isMidBelly ? 3.45 : (isLowerHem ? 1.65 : 2.30)) * spineW
          : (y <= 125 ? 1.50 * chestW : 0);
        const backBoostB = isLowerHem
          ? (3.45 + (98 - y) * 0.08) * spineBackW
          : (y <= 115
            ? (y <= 103 ? 3.10 : 2.40) * spineBackW
            : (y <= 132 ? 1.50 * chestW : (y <= 139 ? 0.85 * chestW : 0)));

        const effInX = (isLowerHem && dz < -4.0) ? Math.max(inRx + 1.45, 19.9) : (y >= 99 && y <= 103 && dz < -4.0 ? inRx + 0.55 : inRx);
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

        // Open throat notch at mandarin collar
        if (y >= 143 && ax < 7.2 && dz > -6.0 && dz < 4.5) continue;
        if (isCollar && dz > 1.8 && ax < 3.6) continue;
        if (y >= 146 && ax > 10.5) continue;

        // Widened armholes & waist arm channels (clearing hanging & swinging arms across all races/poses)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
          const zLoArm = -7.0 - armArch * 1.4;
          const zHiArm = 6.8 + armArch * 1.6;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.8 : bodyRx - 2.6);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 98 && y <= 115 && ax > 15.2 && dz > -6.5 && dz < 4.5) continue;
        if (isLowerHem && ax > 14.8 && dz > -7.5 && dz < 5.5) continue;
        // Rear tail vent keyhole (y <= 96)
        if (y <= 96 && dz < -4.0 && ax < 4.4) continue;

        const isHemPipe = y <= 96 || (y <= 96 && dz < -4 && ax < 5.3);
        const isCollarPipe = y === 148 || (isCollar && dz > 0 && Math.abs(ax - 3.8) <= 0.9);
        const isFrontOverlap = dz > 5.5 && y >= 100 && y <= 144 && Math.abs(dx - 2.4) <= 0.95;
        const isBrassBtn = dz > 6.5 && y >= 106 && y <= 138 && (y % 6 === 2) && Math.abs(ax - 4.4) <= 0.95;
        const isPocketTop = dz > 6.0 && y === 131 && dx >= -11 && dx <= -5;
        const isPocketPatch = dz > 6.0 && y >= 125 && y <= 130 && dx >= -11 && dx <= -5;
        const isBackBelt = dz < -7.0 && y >= 108 && y <= 110 && ax <= 10.0;

        if (isBrassBtn) {
          add(x, y, z, cottonWeave(pal.brass, x, y, z, 0.04), 'brass', bone);
        } else if (isHemPipe || isCollarPipe || isFrontOverlap || isPocketTop) {
          add(x, y, z, cottonWeave(pal.piping, x, y, z, 0.05), 'silk', bone);
        } else if (isBackBelt) {
          const isBackBtn = Math.abs(ax - 7.0) <= 0.9 && y === 109;
          add(x, y, z, cottonWeave(isBackBtn ? pal.brass : pal.piping, x, y, z, 0.04), isBackBtn ? 'brass' : 'silk', bone);
        } else if (isPocketPatch && Math.abs(dx + 8) <= 0.8 && y === 128) {
          add(x, y, z, pal.badge, 'silk', bone);
        } else {
          add(x, y, z, cottonWeave(isPocketPatch ? pal.cottonRamp[2] : pal.cotton, x, y, z, 0.048), 'fabric', bone);
        }
      }
    }
  }

  // 2) Rolled elbow-length chef sleeves (`upperArm.L/R` y = 117..139) & turned wrist cuffs (`forearm.L/R` y = 104..112)
  const armPow = 2.25;
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';

    for (let y = 117; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isRoll = y <= 121;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const rollBump = isRoll ? 0.35 : 0;
      const inRxLatBase = armRx + 2.02 + elbowEase * 0.35 + rollBump * 0.3;
      const inRxLatRear = armRx + 2.38 + elbowEase + rollBump * 0.3;
      const inRxMed = armRx + 0.98;
      const inFront = armFront + 0.92 + rollBump * 0.25;
      const inBackBase = armBack + 1.62 + rollBump * 0.25;
      const inBackOuter = armBack + 2.08 + elbowEase * 0.45 + rollBump * 0.25;
      const wall = isRoll ? 1.24 : 1.08;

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
          if (y >= 117 && y <= 139 && worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 138 && dz > 3.5 && worldAbsX < 22.0) continue;

          if (y === 121) {
            add(x, y, z, cottonWeave(pal.piping, x, y, z, 0.04), 'silk', uaBone);
          } else if (isRoll) {
            add(x, y, z, cottonWeave(pal.cottonRamp[1], x, y, z, 0.04), 'fabric', uaBone);
          } else {
            add(x, y, z, cottonWeave(pal.cotton, x, y, z, 0.048), 'fabric', uaBone);
          }
        }
      }
    }

    // Crisp turned-up chef forearm cuffs (y = 104..112) with NPC anterior sweep & sleek rear taper
    for (let y = 104; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = Math.max(0, (112 - y) / 8);
      const tHigh = 1 - tLow;
      const npcAntSweep = tLow * tLow * 1.15 + tLow * 0.95;
      const cx = armCxR * sgn;
      const cz = armCz;

      const isTrim = y === 104 || y === 112;
      const inRxLatBase = armRx + (y >= 109 ? 2.38 : 1.95);
      const inRxLatRear = armRx + (y >= 109 ? 2.48 : 2.05);
      const inRxMed = armRx + 1.05;
      const inFront = armFront + (y >= 107 ? 2.12 : 1.75) + npcAntSweep;
      const inBackBase = armBack + 0.92 + tHigh * 0.85;
      const inBackOuter = armBack + 1.08 + tHigh * 1.12;
      const wall = isTrim ? 1.18 : 1.06;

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

          add(x, y, z, cottonWeave(isTrim ? pal.piping : pal.cotton, x, y, z, 0.045), isTrim ? 'silk' : 'fabric', faBone);
        }
      }
    }
  }

  return Array.from(store.values());
}

function packWearable(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    let arr = groups.get(v.bone);
    if (!arr) {
      arr = [];
      groups.set(v.bone, arr);
    }
    arr.push(v);
  }
  return {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: STEP,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Array.from(groups.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function buildGrid(voxels, lodLevel) {
  const mMap = { fabric: 1, silk: 2, brass: 3 };
  const list = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) + Math.abs(v.z)) & 1) === 0 && (Math.abs(v.y) & 1) === 0)
    : voxels;

  let loX = 999, hiX = -999, loY = 999, hiY = -999, loZ = 999, hiZ = -999;
  for (const v of list) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: STEP, materialKeys: COAT_MATS },
  );
  for (const v of list) {
    grid.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, mMap[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const pal = chefPalette(opts);
  const voxels = sculptChefCoat(pal);
  const wearable = packWearable(voxels);

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = buildGrid(voxels, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? COAT_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
