/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_harbor_striped_shirt.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Freeport Striped Sailor Shirt.
 * Maritime indigo-and-ivory striped torso, wide boatneck, rope-laced placket with brass grommets,
 * contoured 3/4 rolled-cuff sleeves segmented cleanly onto arm bones.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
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

const SHIRT_ID = 'c11_wda_hum_harbor_striped_shirt';
const VOX_M = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHIRT_ID,
  entryId: SHIRT_ID,
  label: 'Freeport Striped Sailor Shirt',
  labelZh: '自由港条纹水手衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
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

function shadeBlock(baseHex, x, y, z, amp = 0.08) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const h = (((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) >>> 0) % 7;
  const f = 1 + (h - 3) * (amp / 3);
  return scaleLinearHex(baseHex, f) & 0xffffff;
}

function makeSailorPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(d.primary, 0xe8e0cf);
  const indigo = normalizeHexNumber(d.secondary, 0x223b5e);
  const rope = normalizeHexNumber(d.accent, 0xc7a774);
  const brass = normalizeHexNumber(d.metal, 0xd8aa4c);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(rope),
    metal: hexNumberToString(brass),
    raw: {
      ivory,
      ivoryShade: scaleLinearHex(ivory, 0.88),
      indigo,
      indigoDeep: scaleLinearHex(indigo, 0.68),
      rope,
      brass,
    },
  };
}

function generateWearable(options = {}) {
  const pal = makeSailorPalette(options);
  const voxMap = new Map();

  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Torso horizontal-striped sailor shell (spine y=94..115, chest y=116..147)
  // Crisp L2 wall keeps sizeZ <= 0.30m (within +/-8% of 0.28m baseline) and 12/17 zero-push.
  for (let y = 94; y <= 147; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const stripeIdx = Math.floor((y - 94) / 4);
    const isIndigo = stripeIdx % 2 === 0;
    const isHem = y <= 96;
    const isBoatneckRim = y >= 145;

    let clearX = 1.12;
    let clearF = 1.24;
    let clearB = 1.24;
    let wall = 1.02;
    if (y <= 98) {
      clearX = 1.28;
      clearF = 1.22;
      clearB = 1.24;
      wall = 1.02;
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

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (y <= 98) {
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

        if ((ax / outRx) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / inRx) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Wide boatneck opening at shoulder line + front notch for rope-laced placket
        if (y >= 145 && ax < 7.5 && dz > -4.5) continue;
        if (y >= 141 && dz > 1.5 && ax < 2.2 + (y - 141) * 0.55) continue;
        // Full-height elliptical armholes on chest (y=116..145)
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=94..115)
        if (y >= 94 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        // Centered rear tail vent clearing cinder_tiefling tail (y<=96)
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const region = bone === 'spine' ? (dz < -1 ? 'BACK' : 'ABDOMEN') : (dz < -1 ? 'BACK' : 'CHEST');

        if (dz > 5.0 && y >= 127 && y <= 142 && ax <= 2.4) {
          const isLace = (y % 4 === 0) && ax <= 1.2;
          const isEyelet = (y % 4 === 0) && ax > 1.2 && ax <= 2.4;
          if (isEyelet) {
            put(x, y, z, shadeBlock(pal.raw.brass, x, y, z, 0.09), 'brass', bone, region);
          } else if (isLace) {
            put(x, y, z, shadeBlock(pal.raw.rope, x, y, z, 0.08), 'silk', bone, region);
          } else {
            put(x, y, z, shadeBlock(pal.raw.indigoDeep, x, y, z, 0.08), 'fabric', bone, region);
          }
          continue;
        }

        if (isHem || isBoatneckRim) {
          put(x, y, z, shadeBlock(pal.raw.indigoDeep, x, y, z, 0.07), 'fabric', bone, region);
        } else {
          const base = isIndigo ? pal.raw.indigo : (dz < -2 ? pal.raw.ivoryShade : pal.raw.ivory);
          put(x, y, z, shadeBlock(base, x, y, z, 0.07), 'fabric', bone, region);
        }
      }
    }
  }

  // 2. Contoured 3/4 striped sleeves (upperArm.L/R y=112..140, forearm.L/R y=104..111 with rolled cuff)
  // Zero solid shoulder.L/R voxel bricks!
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const armBone = `upperArm.${side}`;
    const foreBone = `forearm.${side}`;
    const armRegion = `UPPER_ARM_${side}`;
    const foreRegion = `FOREARM_${side}`;

    for (let y = 112; y <= 140; y += 1) {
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
      const wall = 1.04;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const stripe = Math.floor((144 - y) / 4) % 2 === 0;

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

          put(x, y, z, shadeBlock(stripe ? pal.raw.indigo : pal.raw.ivory, x, y, z, 0.08), 'fabric', armBone, armRegion);
        }
      }
    }

    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const isRolled = y <= 107;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + 1.04 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.32;
      const inBackOuter = armBack + 1.64;
      const wall = isRolled ? 1.32 : 1.08;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const stripe = Math.floor((144 - y) / 4) % 2 === 0;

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

          const col = isRolled
            ? shadeBlock(pal.raw.indigoDeep, x, y, z, 0.09)
            : shadeBlock(stripe ? pal.raw.indigo : pal.raw.ivory, x, y, z, 0.08);
          put(x, y, z, col, isRolled ? 'silk' : 'fabric', foreBone, foreRegion);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of voxMap.values()) {
    let arr = byBone.get(v.bone);
    if (!arr) {
      arr = [];
      byBone.set(v.bone, arr);
    }
    arr.push(v);
  }
  const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
  const wearableParts = order
    .filter((b) => byBone.has(b) && byBone.get(b).length > 0)
    .map((b) => ({ bone: b, voxels: byBone.get(b) }));

  return {
    wearable: {
      id: SHIRT_ID,
      name: SHIRT_ID,
      voxelSizeMeters: VOX_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...voxMap.values()],
    pal,
  };
}

function voxelsToGrid(allVoxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const sampled = [];
  const seen = new Set();
  for (const v of allVoxels) {
    const sx = step > 1 ? Math.floor(v.x / step) : v.x;
    const sy = step > 1 ? Math.floor(v.y / step) : v.y;
    const sz = step > 1 ? Math.floor(v.z / step) : v.z;
    const k = `${sx},${sy},${sz}`;
    if (seen.has(k)) continue;
    seen.add(k);
    sampled.push({ x: sx, y: sy, z: sz, color: v.color, material: v.material });
    if (sx < minX) minX = sx;
    if (sy < minY) minY = sy;
    if (sz < minZ) minZ = sz;
    if (sx > maxX) maxX = sx;
    if (sy > maxY) maxY = sy;
    if (sz > maxZ) maxZ = sz;
  }

  const nx = Math.max(4, maxX - minX + 3);
  const ny = Math.max(4, maxY - minY + 3);
  const nz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: VOX_M * step,
    materialKeys: MATS,
  });
  for (const v of sampled) {
    const mIdx = Math.max(1, MATS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mIdx);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = generateWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = voxelsToGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(SHIRT_ID, grid, {
    lodLevel,
    id: SHIRT_ID,
    entryId: SHIRT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
