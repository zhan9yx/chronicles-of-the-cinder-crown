/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_duergar_obsidian_workcoat.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L3): Duergar Obsidian Workcoat.
 * Heavy foundry double-breasted workcoat in obsidian-charcoal fabric with riveted iron
 * shoulder yokes, high furnace stand-collar, brass clasps, and armored-cuff coat sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c11_wdb_duergar_obsidian_workcoat';
const V_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'iron', 'brass', 'forged_metal']);
const BONE_ORDER = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Duergar Obsidian Workcoat',
  labelZh: '灰矮人黑曜工装大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_ORDER,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(hex, k) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >>> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >>> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function foundryBand(x, y, z) {
  const cell = (Math.floor(x / 4) * 31 + Math.floor(y / 3) * 17 + Math.floor(z / 4) * 13) & 3;
  return 0.87 + cell * 0.08;
}

function loadSwatches(options) {
  const p = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(p.primary, 0x262930);
  const iron = normalizeHexNumber(p.secondary, 0x4b515c);
  const brass = normalizeHexNumber(p.metal, 0xc7923e);
  const forgeTrim = normalizeHexNumber(p.accent, 0x624838);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(forgeTrim),
    metal: hexNumberToString(brass),
    raw: { obsidian, iron, brass, forgeTrim, obsidianLite: tint(obsidian, 1.32) },
  };
}

// Reference HeroBody torso rings (cm): [y, cz, bodyRx, bodyFront, bodyBack]
const HERO_TORSO_RINGS = Object.freeze([
  [80, 0.0, 15.6, 8.4, 9.8],
  [89, 0.0, 15.9, 8.4, 9.7],
  [94, -0.1, 17.1, 8.9, 10.0],
  [99, -0.5, 15.4, 9.0, 8.7],
  [104, -0.6, 14.1, 8.6, 7.8],
  [110, -1.0, 14.7, 9.4, 8.1],
  [117, -1.3, 16.5, 10.4, 8.5],
  [126, -1.4, 18.7, 12.1, 9.5],
  [134, -1.5, 19.2, 12.0, 10.0],
  [140, -1.2, 18.6, 10.7, 9.1],
  [144, -1.3, 16.05, 8.8, 7.9],
  [147, -1.5, 10.3, 6.9, 6.0],
  [150, -1.8, 6.05, 4.8, 5.0],
  [156, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
const HERO_ARM_RINGS = Object.freeze([
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  for (let i = 1; i < rings.length; i += 1) {
    const b = rings[i];
    if (cy <= b[0]) {
      const a = rings[i - 1];
      const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, idx) => (idx === 0 ? cy : v + (b[idx] - v) * t));
    }
  }
  return rings[rings.length - 1];
}

function carveWorkcoatVoxels(pal) {
  const voxels = new Map();
  const add = (x, y, z, hex, material, bone, region) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    voxels.set(`${xi},${yi},${zi}`, {
      x: xi,
      y: yi,
      z: zi,
      color: tint(hex, foundryBand(xi, yi, zi)),
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.42;
  const armPow = 2.25;

  // Heavy double-breasted foundry coat torso (y=96..145) + high furnace stand-collar (y=146..155)
  // + open-front split rear forge coattail (y=80..95).
  for (let y = 80; y <= 155; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isTail = y <= 95;
    const isBelt = y >= 102 && y <= 107;
    const isYoke = y >= 137 && y <= 145;
    const isCollar = y >= 146;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.25;
    let clearB = 1.30;
    let wall = isBelt ? 1.15 : isCollar ? 1.08 : 1.04;

    if (isTail) {
      const tDrop = (95 - y) / 15;
      clearX = 1.40;
      clearF = 1.35;
      clearB = 3.6 + tDrop * 0.6;
    } else if (y <= 98) {
      clearX = 1.90;
      clearF = 1.40;
      clearB = 2.35;
    } else if (y <= 115) {
      clearX = 1.65;
      clearF = 1.45;
      clearB = 1.60;
    } else if (y <= 128) {
      clearX = 1.08;
      clearF = 1.20;
      clearB = 1.25;
    } else if (y <= 145) {
      clearX = 0.98;
      clearF = 1.00;
      clearB = 1.12;
    } else {
      const cRise = (y - 146) / 9;
      clearX = 1.75 + cRise * 2.0;
      clearF = 1.30;
      clearB = 1.95 + cRise * 0.6;
    }

    const rxIn = isCollar ? Math.max(8.2 + Math.max(0, y - 151) * 0.55, bodyRx + clearX) : bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    const xLo = Math.floor(-rxOut - 1);
    const xHi = Math.ceil(rxOut + 1);

    for (let x = xLo; x <= xHi; x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 21.5) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.45 : 1.5) * spineW
        : (y <= 125 ? 1.45 * chestW : 0);
      const backBoost = isTail
        ? 1.5 * spineW
        : (y <= 115)
          ? (y <= 98 ? 2.45 : y <= 107 ? 2.55 : 2.30) * spineW
          : (y <= 129 ? 1.85 * chestW : y <= 138 ? 1.40 * chestW : 0);

      const inF = baseInF + frontBoost;
      const outF = inF + wall;
      const inB = baseInB + backBoost;
      const outB = inB + wall;

      const zLo = Math.floor(cz - outB - 1);
      const zHi = Math.ceil(cz + outF + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = dz >= 0 ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open front coat parting on lower rear coattail (y <= 95) clearing thighs, pelvis sides & hands
        if (isTail && (z > -11 || ax > 12.0)) continue;
        // Classic rear forge coattail split vent (y <= 98) clearing Tiefling tail cleanly
        if (y <= 98 && dz < -6.0 && ax <= 3.6) continue;
        // Open front notch on high furnace stand-collar (clears chin/jaw/ears across all 12 races)
        if (isCollar && dz > (y >= 154 ? -1.5 : 1.5) && ax <= (y >= 154 ? 9.5 : 6.8)) continue;
        if (y === 145 && dz > 2.5 && ax <= 3.8) continue;
        // Clean armholes & lateral waist arm channels clearing all 12 races + 4 poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 96 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        const lapel = dz > 5 && y >= 108 && y <= 137 && Math.abs(dx - 3.6) <= 1.6;
        const clasp = dz > 6 && (y === 114 || y === 123 || y === 132) && Math.abs(dx - 3.6) <= 1.9;
        const buckle = isBelt && dz > 6 && ax <= 2.6;
        const hem = y <= 83;

        if (isCollar) {
          const rim = y === 155;
          add(x, y, z, rim ? pal.raw.brass : pal.raw.forgeTrim, rim ? 'brass' : 'forged_metal', bone, reg);
        } else if (clasp || buckle) {
          add(x, y, z, pal.raw.brass, 'brass', bone, reg);
        } else if (isBelt || hem) {
          add(x, y, z, pal.raw.forgeTrim, 'forged_metal', bone, reg);
        } else if (isYoke) {
          const rivet = (y === 139 || y === 144) && Math.abs(Math.round(dx)) % 5 === 0;
          add(x, y, z, rivet ? pal.raw.brass : pal.raw.iron, rivet ? 'brass' : 'iron', bone, reg);
        } else if (lapel) {
          add(x, y, z, pal.raw.obsidianLite, 'fabric', bone, reg);
        } else {
          add(x, y, z, pal.raw.obsidian, 'fabric', bone, reg);
        }
      }
    }
  }

  // Heavy foundry sleeves down to armored iron cuffs (upperArm y=113..139, forearm y=101..112)
  for (const side of [-1, 1]) {
    const sLabel = side < 0 ? 'L' : 'R';
    const upBone = `upperArm.${sLabel}`;
    const faBone = `forearm.${sLabel}`;
    const upReg = `UPPER_ARM_${sLabel}`;
    const faReg = `FOREARM_${sLabel}`;

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * side;
      const cz = armCz;

      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const midArmEase = (y >= 124 && y <= 132) ? 0.35 : 0;
      const inRxLatBase = armRx + 1.85 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.02 + elbowEase + midArmEase;
      const inRxMed = armRx + 1.00;
      const inFront = armFront + 0.90;
      const inBackBase = armBack + 1.65;
      const inBackOuter = armBack + 2.00 + elbowEase * 0.45 + midArmEase * 0.5;
      const wall = 1.04;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * side >= 0;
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
          if (dx * side < -armRx * 0.35 && worldAbsX < 22.6) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;

          const isYokeBand = y >= 137;
          add(x, y, z, isYokeBand ? pal.raw.iron : pal.raw.obsidian, isYokeBand ? 'iron' : 'fabric', upBone, upReg);
        }
      }
    }

    // Swept forearm sleeves & riveted iron foundry cuffs (y=101..112)
    for (let y = 101; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (112 - y) / 11;
      const elbowTop = y >= 110 ? 0.65 : 0;
      const cx = (armCxR + tLow * 0.5) * side;
      const cz = armCz + tLow * 1.4;

      const isCuff = y <= 104;
      const npcAntSweep = tLow * tLow * 1.3 + tLow * 1.5;
      const inRxLatBase = armRx + 1.95 + elbowTop + tLow * 0.85;
      const inRxLatRear = armRx + 2.15 + elbowTop + tLow * 0.85;
      const inRxMed = armRx + 1.35;
      const inFront = armFront + 1.30 + elbowTop * 0.9 + npcAntSweep;
      const inBackBase = armBack + 1.80 + tLow * 0.25;
      const inBackOuter = armBack + 2.05 + tLow * 0.35;
      const wall = isCuff ? 1.12 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      for (let z = Math.floor(cz - maxB - 1); z <= Math.ceil(cz + inFront + wall + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = Math.floor(cx - maxX - 1); x <= Math.ceil(cx + maxX + 1); x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * side >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;
          if (Math.abs(x + 0.5) < 23.5) continue;

          const isStud = isCuff && y === 102 && (Math.abs(x) + Math.abs(z)) % 4 === 0;
          const hex = isStud ? pal.raw.brass : (isCuff ? pal.raw.iron : pal.raw.obsidian);
          const mat = isStud ? 'brass' : (isCuff ? 'iron' : 'fabric');
          add(x, y, z, hex, mat, faBone, faReg);
        }
      }
    }
  }

  return Array.from(voxels.values());
}

function packWearable(pal) {
  const list = carveWorkcoatVoxels(pal);
  const grouped = new Map();
  for (const v of list) {
    const bucket = grouped.get(v.bone) || [];
    bucket.push(v);
    grouped.set(v.bone, bucket);
  }
  const wearableParts = BONE_ORDER
    .filter((b) => grouped.has(b))
    .map((b) => ({ bone: b, voxels: grouped.get(b) }));
  return {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: V_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function toCraftGrid(voxels, lodLevel) {
  const mMap = Object.fromEntries(MAT_LIST.map((m, idx) => [m, idx + 1]));
  const step = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
    loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
    loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
  }
  const grid = new VoxelCraftGrid(
    Math.max(2, Math.floor((hiX - loX) / step) + 3),
    Math.max(2, Math.floor((hiY - loY) / step) + 3),
    Math.max(2, Math.floor((hiZ - loZ) / step) + 3),
    { voxelSizeMeters: V_M * step, materialKeys: MAT_LIST },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - loX) / step) + 1,
      Math.floor((v.y - loY) / step) + 1,
      Math.floor((v.z - loZ) / step) + 1,
      v.color,
      mMap[v.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = loadSwatches(opts);
  const wearable = packWearable(pal);
  if (opts.mode === 'wearable') return wearable;

  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = toCraftGrid(flat, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_LIST.length,
    },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
