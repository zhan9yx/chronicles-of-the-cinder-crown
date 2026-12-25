/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_birchleaf_tunic.js
 * Wave-27E Hero Wearable v3 (outer_top, L2): Elf Birchleaf Ranger Tunic.
 * Slender hip-length forest-sage wool tunic with scalloped pointed leaf-tip hem,
 * V-neck cream-silk laced collar, woven waist cinch belt with brass leaf clasp,
 * subtle vertical vein embroidery, and short contoured bicep-length sleeves.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const TUNIC_NAME = 'c11_wda_elf_birchleaf_tunic';
const CELL_M = 0.01;
const AIR_GAP = 0.022;
const TUNIC_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_NAME,
  entryId: TUNIC_NAME,
  label: 'Elf Birchleaf Tunic',
  labelZh: '精灵桦叶游侠短袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: AIR_GAP,
  clearanceM: AIR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [76, 0, -0.3, 17.0, 9.0, 9.5],
  [84, 0, -0.2, 17.1, 8.9, 9.8],
  [89, 0, -0.1, 17.1, 8.6, 10.2],
  [94, 0, -0.1, 17.2, 8.9, 10.2],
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

function fetchElfBirchPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sage = normalizeHexNumber(d.primary, 0x4b6e4d);
  const birch = normalizeHexNumber(d.secondary, 0xd8d1bc);
  const brass = normalizeHexNumber(d.accent, 0xc9a34c);
  return {
    primary: hexNumberToString(sage),
    secondary: hexNumberToString(birch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    sageShades: [0x4b6e4d, 0x3f5e41, 0x59805b, 0x334d35, 0x658f67],
    birchSilk: [0xd8d1bc, 0xe5dfc9, 0xc4bda7, 0xcfc8b2],
    barkBelt: [0x5a422c, 0x4a3523, 0x6b4f36],
    leafBrass: [0xc9a34c, 0xdbb760, 0xa88638, 0xe8c874],
  };
}

function bandColor(arr, x, y, z) {
  const n = (Math.floor(x / 3) * 7 + Math.floor(y / 3) * 19 + Math.floor(z / 3) * 11) & 1023;
  return arr[Math.abs(n) % arr.length];
}

function scallopedHemY(dx) {
  // Smooth continuous scalloped birchleaf hem (no isolated tip pixels)
  const wave = Math.abs(Math.sin(dx * 0.36));
  return 76 + Math.round(wave * 5);
}

function generateTunicVoxels(pal) {
  const out = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    out.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Slender L2 forest-sage birchleaf tunic with scalloped rear hem (y=76..146)
  // Crisp L2 wall thickness keeps sizeZ <= 0.30m (within +/-8% of 0.28m baseline) and 12/17 zero-push.
  for (let y = 76; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isSkirt = y <= 98;
    const isBelt = y >= 102 && y <= 105;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.12;
    let clearF = 1.24;
    let clearB = 1.26;
    let wall = 1.02;
    if (isSkirt) {
      clearX = 1.28;
      clearF = 1.22;
      clearB = 1.24;
      wall = 1.02;
    } else if (isBelt) {
      clearX = 1.28;
      clearF = 1.30;
      clearB = 1.32;
      wall = 1.12;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.30;
      clearB = 1.34;
      wall = 1.02;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.04;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.02;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.86;
      clearB = 0.88;
      wall = 1.00;
    } else {
      clearX = 0.78;
      clearF = 0.76;
      clearB = 0.80;
      wall = 1.00;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    const zLo = Math.floor(cz - outBack - 5);
    const zHi = Math.ceil(cz + outFront + 5);
    const xLo = Math.floor(-outRx - 2);
    const xHi = Math.ceil(outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const hemLimit = scallopedHemY(dx);
        if (y < hemLimit) continue;
        // Classic open front below hip (y <= 96) with flowing scalloped rear birchleaf coattail
        if (y <= 96 && dz > -1.5) continue;

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (isSkirt) {
          const hipPeak = Math.exp(-(((y - 90.0) / 6.5) ** 2));
          const hipCorner = Math.exp(-(((ax - 13.5) / 3.5) ** 2)) * Math.exp(-(((y - 92.0) / 3.8) ** 2)) * 0.75;
          frontEase = (y >= 96 ? (y - 95) * 0.55 : 0.12) * spineW;
          backEase = (0.72 + hipPeak * 2.75 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW + hipCorner;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.45 : 2.25) * spineW;
          backEase = (y <= 103 ? 3.05 : 2.50) * spineW;
        } else if (y <= 135) {
          frontEase = (y <= 124 ? 1.40 : 0.65) * chestW;
          backEase = (y <= 131 ? 1.70 : 0.92) * chestW;
        } else if (y <= 143) {
          backEase = 0.56 * chestW;
        }

        const effInF = inFront + frontEase;
        const effOutF = outFront + frontEase;
        const effInB = inBack + backEase;
        const effOutB = outBack + backEase;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // V-neck front cutout (y=135..146)
        if (y >= 135 && dz > 2.0 && ax < (y - 134) * 0.56 + 1.0) continue;
        if (y >= 145 && dz > 0.5 && ax < 6.8) continue;
        // Full-height elliptical armholes on chest (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=97..115) & lower skirt side vents
        if (y >= 97 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        if (y <= 96 && ax > 15.4 && dz > -6.5) continue;
        // Centered rear tail vent clearing cinder_tiefling tail (y <= 96)
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const region = bone === 'spine' ? (dz < -1 ? 'BACK' : 'ABDOMEN') : (dz < -1 ? 'BACK' : 'CHEST');
        let color = bandColor(pal.sageShades, x, y, z);
        let mat = 'fabric';

        const isHemTrim = y <= hemLimit + 2 || (y === 97 && dz > -1.5);
        const isVEdge = y >= 134 && dz > 2.0 && Math.abs(ax - ((y - 134) * 0.56 + 1.0)) <= 1.4;
        const isNeckRim = y >= 145;
        const isVeinEmbroider = dz > 4.0 && ax <= 1.1 && y > 106 && y < 135;

        if (isBelt) {
          if (dz > 5.0 && ax <= 2.6) {
            color = bandColor(pal.leafBrass, x, y, z);
            mat = 'brass';
          } else {
            color = bandColor(pal.barkBelt, x, y, z);
            mat = 'fabric';
          }
        } else if (isVEdge || isNeckRim || isHemTrim) {
          color = bandColor(pal.birchSilk, x, y, z);
          mat = 'silk';
        } else if (isVeinEmbroider) {
          color = y % 4 === 0 ? bandColor(pal.leafBrass, x, y, z) : bandColor(pal.birchSilk, x, y, z);
          mat = y % 4 === 0 ? 'brass' : 'silk';
        }
        stamp(x, y, z, color, mat, bone, region);
      }
    }
  }

  // 2. Short contoured bicep-length sleeves (upperArm.L/R, y=121..140) & fitted birch-silk forearm cuffs (y=104..111)
  for (const sgn of [-1, 1]) {
    const sLabel = sgn < 0 ? 'L' : 'R';
    const armBone = `upperArm.${sLabel}`;
    const faBone = `forearm.${sLabel}`;
    const armReg = `UPPER_ARM_${sLabel}`;
    const faReg = `FOREARM_${sLabel}`;

    for (let y = 121; y <= 140; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));
      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + 0.72;
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54 + elbowEase * 0.35;
      const wall = 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const isCuff = y <= 123;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          if ((worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          stamp(
            x, y, z,
            isCuff ? bandColor(pal.birchSilk, x, y, z) : bandColor(pal.sageShades, x, y, z),
            isCuff ? 'silk' : 'fabric',
            armBone,
            armReg,
          );
        }
      }
    }

    // Fitted birch-silk forearm cuffs (forearm.L/R, y=104..111)
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;
      const tLow = (111 - y) / 7;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + 1.04 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.32;
      const inBackOuter = armBack + 1.64;
      const wall = 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const trim = y <= 105 || y >= 110;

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
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;

          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          stamp(
            x, y, z,
            trim ? bandColor(pal.birchSilk, x, y, z) : bandColor(pal.sageShades, x, y, z),
            trim ? 'silk' : 'fabric',
            faBone,
            faReg,
          );
        }
      }
    }
  }

  return Array.from(out.values());
}

function toWearableSchema(voxels) {
  const partsMap = new Map();
  for (const v of voxels) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
  const wearableParts = order
    .filter((b) => partsMap.has(b) && partsMap.get(b).length > 0)
    .map((b) => ({ bone: b, voxels: partsMap.get(b) }));
  return {
    id: TUNIC_NAME,
    name: TUNIC_NAME,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildCraftGrid(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const scale = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.floor((maxX - minX) / scale) + 3),
    Math.max(4, Math.floor((maxY - minY) / scale) + 3),
    Math.max(4, Math.floor((maxZ - minZ) / scale) + 3),
    { voxelSizeMeters: CELL_M * scale, materialKeys: TUNIC_MATS },
  );
  const idx = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / scale) + 1;
    const gy = Math.floor((v.y - minY) / scale) + 1;
    const gz = Math.floor((v.z - minZ) / scale) + 1;
    if (grid.inBounds(gx, gy, gz)) grid.set(gx, gy, gz, v.color, idx[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = fetchElfBirchPalette(o);
  const voxels = generateTunicVoxels(pal);
  const wearable = toWearableSchema(voxels);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(TUNIC_NAME, grid, {
    lodLevel,
    id: TUNIC_NAME,
    entryId: TUNIC_NAME,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: AIR_GAP,
    clearanceM: AIR_GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: TUNIC_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
