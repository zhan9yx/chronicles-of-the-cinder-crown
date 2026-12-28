/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_dragonborn_scaleweave_robe.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Dragonborn Scaleweave Robe.
 * Ceremonial crimson and obsidian-scale quilted robe with standing mandarin collar,
 * diagonal brass-trimmed lapel, braided timber-dyed obi sash with brass clasp, and flared sleeves.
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

const ROBE_ID = 'c11_wdb_dragonborn_scaleweave_robe';
const V_M = 0.01;
const ROBE_MATS = Object.freeze(['silk', 'scale', 'brass', 'timber']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Dragonborn Scaleweave Robe',
  labelZh: '龙裔鳞纹织袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dragonShade(hex, x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 3);
  const bz = Math.floor(z / 2);
  const k = (((bx * 31337) ^ (by * 65521) ^ (bz * 179424673)) >>> 0) % 7;
  return scaleLinearHex(hex, 0.88 + k * 0.04) & 0xffffff;
}

function dragonbornDyeSet(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(src.primary, 0x7a1f24);
  const obsidianScale = normalizeHexNumber(src.secondary, 0x2b262c);
  const goldTrim = normalizeHexNumber(src.metal, 0xd8a74a);
  const sashTrim = normalizeHexNumber(src.timber, 0x452b1f);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(obsidianScale),
    accent: hexNumberToString(goldTrim),
    metal: hexNumberToString(goldTrim),
    raw: {
      crimson,
      crimsonDark: scaleLinearHex(crimson, 0.62),
      obsidianScale,
      goldTrim,
      sashTrim,
    },
  };
}

// Reference HeroBody torso rings (cm): [y, cz, bodyRx, bodyFront, bodyBack]
const HERO_TORSO_RINGS = Object.freeze([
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
  [155, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
const HERO_ARM_RINGS = Object.freeze([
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

function generateRobe(options = {}) {
  const pal = dragonbornDyeSet(options);
  const vox = new Map();

  const write = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    vox.set(`${ix},${iy},${iz}`, {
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

  // Tailored ceremonial scaleweave robe (y=95..146) + standing mandarin collar (y=147..154)
  for (let y = 95; y <= 154; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const isCollar = y >= 147;
    const isObi = y >= 98 && y <= 103;
    const isScaleYoke = y >= 132 && y <= 145;
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.25;
    let clearB = 1.30;
    let wall = isObi ? 1.08 : isCollar ? 1.08 : 1.02;

    if (y <= 95) {
      clearX = 2.25;
      clearF = 1.40;
      clearB = 2.60;
    } else if (y <= 98) {
      clearX = 1.90;
      clearF = 1.40;
      clearB = 2.30;
    } else if (y <= 115) {
      clearX = 1.68;
      clearF = 1.55;
      clearB = 1.65;
    } else if (y <= 128) {
      clearX = 1.12;
      clearF = 1.28;
      clearB = 1.35;
    } else if (y <= 146) {
      clearX = 1.02;
      clearF = 1.05;
      clearB = 1.20;
    } else {
      clearX = 1.85;
      clearF = 1.35;
      clearB = 2.05;
    }

    const rxIn = isCollar ? Math.max(8.2, bodyRx + clearX) : bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    for (let x = Math.floor(-rxOut - 1); x <= Math.ceil(rxOut + 1); x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 21.5) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      // Keep outer Z strictly within [-14..+14] (<=0.29m, +7.4% <= 8% of 0.27m baseline)
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.55 : y >= 108 ? 2.45 : 1.5) * spineW
        : (y <= 125 ? 1.5 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 2.55 : y <= 107 ? 2.60 : 2.35) * spineW
        : (y <= 129 ? 2.0 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = Math.min(13.40 - cz, baseInF + frontBoost);
      const outF = Math.min(14.42 - cz, inF + wall);
      const inB = Math.min(13.45 + cz, baseInB + backBoost);
      const outB = Math.min(14.42 + cz, inB + wall);

      for (let z = Math.floor(cz - outB - 1); z <= Math.ceil(cz + outF + 1); z += 1) {
        const dz = z + 0.5 - cz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = dz >= 0 ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open front mandarin collar notch clearing chin/jaw/ears across all 12 races
        if (isCollar && dz > (y >= 154 ? 0.5 : 1.5) && ax <= (y >= 154 ? 8.6 : 6.8)) continue;
        if (y === 146 && dz > 2.0 && ax <= 4.6) continue;
        // Clean armholes & lateral waist arm channels clearing all 12 races + 4 poses
        if (y >= 116 && y <= 146) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.0 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.2 : (y >= 143 ? 13.8 : Math.min(16.2, bodyRx - 2.4));
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 95 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;
        // Arched rear hem slit & tail-vent keyhole clearing lower pelvis back & Tiefling tail
        if (y === 95 && dz < -6.0 && ax <= 12.0) continue;
        if (y <= 98 && dz < -6.0 && ax <= 3.6) continue;

        const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        const lapelLine = z > 6 && y >= 104 && y <= 145 && Math.abs(dx - (142 - y) * 0.25) <= 1.4;
        const scaleDiamond = isScaleYoke && (((Math.abs(Math.round(dx)) + y) % 4 === 0) || (Math.abs(Math.round(dx) - y) % 4 === 0));
        const hemTrim = y === 95 || y === 154;

        if (isObi) {
          const clasp = z > 6 && ax <= 2.4 && y >= 99 && y <= 102;
          write(x, y, z, dragonShade(clasp ? pal.raw.goldTrim : pal.raw.sashTrim, x, y, z), clasp ? 'brass' : 'timber', bone, region);
        } else if (lapelLine || hemTrim) {
          write(x, y, z, dragonShade(pal.raw.goldTrim, x, y, z), 'brass', bone, region);
        } else if (scaleDiamond) {
          write(x, y, z, dragonShade(pal.raw.obsidianScale, x, y, z), 'scale', bone, region);
        } else {
          write(x, y, z, dragonShade(dz < -1 ? pal.raw.crimsonDark : pal.raw.crimson, x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  // Wide flared ceremonial bell sleeves with scaleweave upper bands & brass cuffs (y=102..140)
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const upBone = isL ? 'upperArm.L' : 'upperArm.R';
    const foBone = isL ? 'forearm.L' : 'forearm.R';
    const upReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const foReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    for (let y = 113; y <= 139; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * side;
      const cz = armCz;
      const drop = (139 - y) / 26;

      const elbowEase = y <= 122 ? (123 - y) * 0.15 : 0;
      const midArmEase = (y >= 124 && y <= 130) ? 0.35 : 0;
      const inRxLatBase = armRx + 1.85 + drop * 1.0 + elbowEase * 0.35;
      const inRxLatRear = armRx + 2.05 + drop * 1.0 + elbowEase + midArmEase;
      const inRxMed = armRx + 1.05;
      const inFront = armFront + 1.00 + drop * 0.25;
      const inBackBase = armBack + 1.70 + drop * 0.25;
      const inBackOuter = armBack + 2.05 + drop * 0.35 + elbowEase * 0.45 + midArmEase * 0.4;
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

          const isScaleBand = y >= 126 && y <= 139 && (((Math.abs(x) + y + Math.abs(z)) % 4) < 2 || y >= 137);
          const base = isScaleBand ? pal.raw.obsidianScale : pal.raw.crimson;
          const mat = isScaleBand ? 'scale' : 'silk';
          write(x, y, z, dragonShade(base, x, y, z), mat, upBone, upReg);
        }
      }
    }

    // Flared brass-trimmed bell forearm sleeves (y=102..112) with anterior sweep & medial clearance
    for (let y = 102; y <= 112; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const tLow = (112 - y) / 10;
      const elbowTop = y >= 110 ? 0.55 : 0;
      const cx = (armCxR + tLow * 0.65) * side;
      const cz = armCz + tLow * 1.1;

      const isCuff = y <= 104;
      const bellFlare = tLow * 1.8;
      const npcAntSweep = tLow * tLow * 1.1 + tLow * 1.25;
      const inRxLatBase = armRx + 2.15 + elbowTop + bellFlare;
      const inRxLatRear = armRx + 2.35 + elbowTop + bellFlare;
      const inRxMed = armRx + 1.45;
      const inFront = armFront + 1.50 + elbowTop * 0.8 + npcAntSweep;
      const inBackBase = armBack + 1.90 + bellFlare * 0.2;
      const inBackOuter = armBack + 2.15 + bellFlare * 0.25;
      const wall = isCuff ? 1.12 : 1.03;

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

          const base = isCuff ? pal.raw.goldTrim : pal.raw.crimson;
          const mat = isCuff ? 'brass' : 'silk';
          write(x, y, z, dragonShade(base, x, y, z), mat, foBone, foReg);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of vox.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    wearable: {
      id: ROBE_ID,
      name: ROBE_ID,
      voxelSizeMeters: V_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...vox.values()],
    pal,
  };
}

function buildGrid(allVoxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const cells = new Map();
  for (const v of allVoxels) {
    const x = step > 1 ? Math.floor(v.x / step) : v.x;
    const y = step > 1 ? Math.floor(v.y / step) : v.y;
    const z = step > 1 ? Math.floor(v.z / step) : v.z;
    const key = `${x},${y},${z}`;
    if (cells.has(key)) continue;
    cells.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: V_M * step, materialKeys: ROBE_MATS },
  );
  for (const v of cells.values()) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, Math.max(1, ROBE_MATS.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = generateRobe(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? ROBE_MATS.length },
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
