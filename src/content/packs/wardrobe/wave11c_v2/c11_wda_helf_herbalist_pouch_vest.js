/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_helf_herbalist_pouch_vest.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Half-Elf Herbalist Pouch Vest.
 * Sleeveless moss-green utility vest with dark wood-toned leather-look trim, dual sculpted
 * specimen pouches with brass clasps, and a row of corked glass herb vials on the chest band.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPV_ID = 'c11_wda_helf_herbalist_pouch_vest';
const SCALE = 0.01;
const LAYER = 3;
const MATS = Object.freeze(['fabric', 'timber', 'brass', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HPV_ID,
  entryId: HPV_ID,
  name: HPV_ID,
  label: 'Half-Elf Herbalist Pouch Vest',
  labelZh: '半精灵采药双袋马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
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
  [150, 0, -1.8, 6.05, 4.8, 5.0],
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

function mulHex(color, k) {
  const r = Math.min(255, Math.max(0, Math.round(((color >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((color >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((color & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function getHerbalistShades(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const moss = normalizeHexNumber(d.primary, 0x385e40);
  const bark = normalizeHexNumber(d.secondary ?? d.leather, 0x5c3c28);
  const brass = normalizeHexNumber(d.metal ?? d.accent, 0xc9a04a);
  const vialA = 0x5ec9b8;
  const vialB = 0xd98636;
  return {
    moss: [0.76, 0.89, 1.0, 1.12].map((f) => mulHex(moss, f)),
    bark: [0.75, 0.88, 1.0, 1.12].map((f) => mulHex(bark, f)),
    brass: [0.78, 0.90, 1.0, 1.12].map((f) => mulHex(brass, f)),
    glass: [vialA, mulHex(vialA, 0.82), vialB, mulHex(vialB, 0.85)],
    hexMap: {
      primary: hexNumberToString(moss),
      secondary: hexNumberToString(bark),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(brass),
    },
  };
}

function patchTone(list, x, y, z, mod) {
  const a = Math.floor((x + 80) / mod);
  const b = Math.floor((y + 80) / mod);
  const c = Math.floor((z + 80) / mod);
  return list[Math.abs(a * 13 + b * 7 + c * 29) % list.length];
}

function buildHerbalistData(options) {
  const sh = getHerbalistShades(options);
  const gridMap = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // Stage 1: Main sleeveless moss-green utility vest shell (spine y=94..115, chest y=116..148)
  for (let y = 94; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.12;
    let clearF = 1.26;
    let clearB = 1.24;
    let wall = 1.18;
    if (y <= 98) {
      clearX = 1.30;
      clearF = 1.24;
      clearB = 1.28;
      wall = 1.18;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.20;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.20;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.18;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.86;
      clearB = 0.88;
      wall = 1.14;
    } else {
      clearX = 0.78;
      clearF = 0.76;
      clearB = 0.80;
      wall = 1.08;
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
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.55) * spineW;
        } else if (y <= 135) {
          frontEase = (y <= 124 ? 1.45 : 0.65) * chestW;
          backEase = (y <= 131 ? 1.75 : 0.95) * chestW;
        } else if (y <= 143) {
          backEase = 0.58 * chestW;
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

        // Open deep armholes clear of shoulder and upperArm across all 12 races
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=94..115)
        if (y >= 94 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        // Centered rear tail vent (y<=96)
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;
        // Open front V-neck plunging to y=132
        if (y >= 132 && dz > 1.5 && ax < (y - 130) * 0.54 + 0.8) continue;
        if (y >= 146 && dz > 0.5 && ax < 7.8) continue;

        const isHemTrim = y <= 95;
        const isVTrim = y >= 131 && dz > 1.5 && Math.abs(ax - ((y - 130) * 0.54 + 0.8)) <= 1.5;
        const isWaistBand = y >= 101 && y <= 104;
        const isCenterZip = dz > 5.0 && y >= 94 && y <= 131 && ax <= 1.3;
        const isButton = isCenterZip && (y % 6 === 0);

        const region = bone === 'spine' ? (dz < -1 ? 'BACK' : 'ABDOMEN') : (dz < -1 ? 'BACK' : 'CHEST');
        if (isButton) {
          plot(x, y, z, patchTone(sh.brass, x, y, z, 2), 'brass', bone, region);
        } else if (isHemTrim || isVTrim || isWaistBand || isCenterZip) {
          plot(x, y, z, patchTone(sh.bark, x, y, z, 3), 'timber', bone, region);
        } else {
          plot(x, y, z, patchTone(sh.moss, x, y, z, 3), 'fabric', bone, region);
        }
      }
    }
  }

  // Stage 2: Twin embossed front specimen pouches welded flush OUTSIDE lower waist shell (y=97..106, z=13..16)
  for (const dir of [-1, 1]) {
    const px0 = dir < 0 ? -9 : 4;
    const px1 = dir < 0 ? -4 : 9;
    for (let y = 97; y <= 106; y += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const zMax = y <= 98 ? 14 : 15;
        for (let z = 13; z <= zMax; z += 1) {
          const isClasp = z === zMax && y >= 100 && y <= 101 && Math.abs(x - (px0 + px1) / 2) <= 1.1;
          const isFlap = y >= 103 && y <= 105 && z >= 14;
          plot(
            x,
            y,
            z,
            patchTone(isClasp ? sh.brass : sh.bark, x, y, z, isClasp ? 2 : 3),
            isClasp ? 'brass' : 'timber',
            'spine',
            'ABDOMEN'
          );
          if (isFlap) {
            plot(x, y, 16, patchTone(sh.bark, x, y, 16, 2), 'timber', 'spine', 'ABDOMEN');
          }
        }
      }
    }
  }

  // Stage 3: Chest bandolier strap holding 3 corked glass herb vials strictly OUTSIDE right upper chest (z = 14..15)
  for (let i = 0; i < 3; i += 1) {
    const vx = 4 + i * 3;
    for (let y = 123; y <= 130; y += 1) {
      const isCork = y >= 129;
      const isCap = y === 123 || y === 126;
      const mat = isCork ? 'timber' : (isCap ? 'brass' : 'glass');
      const tone = isCork ? sh.bark : (isCap ? sh.brass : sh.glass);
      plot(vx, y, 15, patchTone(tone, vx, y, 15, 1), mat, 'chest', 'CHEST');
      plot(vx + 1, y, 15, patchTone(tone, vx + 1, y, 15, 1), mat, 'chest', 'CHEST');
    }
  }
  for (let x = 3; x <= 11; x += 1) {
    plot(x, 125, 14, patchTone(sh.bark, x, 125, 14, 2), 'timber', 'chest', 'CHEST');
    plot(x, 126, 14, patchTone(sh.bark, x, 126, 14, 2), 'timber', 'chest', 'CHEST');
  }

  // Stage 4: Rear rolled herb-drying mat tucked strictly OUTSIDE lower back shell (z = -16..-14)
  for (let x = -10; x <= 9; x += 1) {
    for (let y = 100; y <= 105; y += 1) {
      for (let z = -16; z <= -14; z += 1) {
        const strap = Math.abs(x + 5) <= 0.6 || Math.abs(x - 4) <= 0.6;
        plot(
          x,
          y,
          z,
          patchTone(strap ? sh.brass : sh.moss, x, y, z, 2),
          strap ? 'brass' : 'fabric',
          'spine',
          'BACK'
        );
      }
    }
  }

  // Stage 5: Matching herbalist under-sleeves (upperArm.L/R, y=114..125) & buckled forearm wraps (y=104..111)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const uBone = `upperArm.${side}`;
    const fBone = `forearm.${side}`;
    const uReg = `UPPER_ARM_${side}`;
    const fReg = `FOREARM_${side}`;

    for (let y = 114; y <= 125; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 123 ? 0.52 : 0;
      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + 0.72;
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54 + elbowEase * 0.35;
      const wall = 1.06;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const isTrim = y <= 115 || y >= 124;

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

          const col = isTrim ? patchTone(sh.bark, x, y, z, 2) : patchTone(sh.moss, x, y, z, 3);
          plot(x, y, z, col, isTrim ? 'timber' : 'fabric', uBone, uReg);
        }
      }
    }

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
      const wall = 1.14;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);
      const isBand = y === 105 || y === 110;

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

          const col = isBand ? patchTone(sh.brass, x, y, z, 2) : patchTone(sh.bark, x, y, z, 2);
          plot(x, y, z, col, isBand ? 'brass' : 'timber', fBone, fReg);
        }
      }
    }
  }

  const voxels = Array.from(gridMap.values());
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
  return {
    wearable: {
      id: HPV_ID,
      name: HPV_ID,
      voxelSizeMeters: SCALE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: order.filter((b) => byBone.has(b)).map((b) => ({ bone: b, voxels: byBone.get(b) })),
    },
    voxels,
    dyePalette: sh.hexMap,
  };
}

function fillVoxelGrid(voxels, lod) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }
  const factor = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((maxX - minX) / factor) + 3,
    Math.floor((maxY - minY) / factor) + 3,
    Math.floor((maxZ - minZ) / factor) + 3,
    { voxelSizeMeters: SCALE * factor, materialKeys: MATS }
  );
  const visited = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / factor) + 1;
    const gy = Math.floor((v.y - minY) / factor) + 1;
    const gz = Math.floor((v.z - minZ) / factor) + 1;
    const id = `${gx}:${gy}:${gz}`;
    if (factor > 1 && visited.has(id)) continue;
    visited.add(id);
    g.set(gx, gy, gz, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = buildHerbalistData(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = fillVoxelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HPV_ID, grid, {
    lodLevel: lod,
    id: HPV_ID,
    entryId: HPV_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
