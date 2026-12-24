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
    'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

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

function cellTone(palette, x, y, z) {
  const cx = Math.floor((x + 64) / 3);
  const cy = Math.floor((y + 64) / 3);
  const cz = Math.floor((z + 64) / 3);
  return palette[((cx * 11 + cy * 23 + cz * 7) & 0x7fff) % palette.length];
}

function vestSlice(y) {
  const tbl = [
    [94, 18.6, 10.6, 11.4],
    [98, 17.6, 10.4, 11.0],
    [104, 16.4, 9.8, 10.4],
    [110, 17.2, 10.6, 10.8],
    [116, 18.6, 11.4, 11.6],
    [122, 19.8, 12.0, 12.4],
    [128, 20.8, 12.6, 12.6],
    [134, 20.0, 12.4, 12.6],
    [138, 18.8, 11.8, 12.2],
    [142, 17.8, 10.4, 11.4],
    [146, 14.0, 7.8, 9.6],
  ];
  if (y <= tbl[0][0]) return { wx: tbl[0][1], df: tbl[0][2], db: tbl[0][3] };
  if (y >= tbl[tbl.length - 1][0]) {
    const l = tbl[tbl.length - 1];
    return { wx: l[1], df: l[2], db: l[3] };
  }
  for (let i = 0; i < tbl.length - 1; i += 1) {
    const a = tbl[i];
    const b = tbl[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const f = (y - a[0]) / (b[0] - a[0]);
      return {
        wx: a[1] + (b[1] - a[1]) * f,
        df: a[2] + (b[2] - a[2]) * f,
        db: a[3] + (b[3] - a[3]) * f,
      };
    }
  }
  return { wx: 19.0, df: 11.5, db: 11.5 };
}

function superEll(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
}

function mapRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L' || bone === 'shoulder.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R' || bone === 'shoulder.R') return 'UPPER_ARM_R';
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
    if (iy === 141 && iz === 5 && (ix === -20 || ix === 19)) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone,
      region: mapRegion(bone, iz),
    });
  };

  for (let y = 95; y <= 145; y += 1) {
    const sl = vestSlice(y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const thick = y <= 98 || y >= 142 ? 2.4 : 2.1;

    for (let z = -17; z <= 17; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? sl.df : sl.db;
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        if (superEll(dx, dz, sl.wx, rz, 2.8) < 1.0) continue;
        if (superEll(dx, dz, sl.wx + thick, rz + thick, 2.8) > 1.0) continue;

        if (y >= 143 && Math.hypot(dx / 8.8, (z + 2.5) / 7.2) < 1.0) continue;
        if (y >= 112 && y <= 145 && Math.abs(dx) >= 16.0 && z >= -10 && z <= 7) continue;

        const vSpan = (y - 126) * 0.52;
        const isShirtV = z > 6 && y >= 127 && Math.abs(dx) < vSpan;
        const isFleeceLapel = z > 6 && y >= 125 && y <= 145 && Math.abs(Math.abs(dx) - Math.max(1.8, vSpan)) <= 1.7;
        const isFleeceHem = y <= 98;
        const isFleeceCollar = y >= 142 && !isShirtV;
        const isBelt = y >= 104 && y <= 107;
        const isPocketBand = z > 8 && y >= 99 && y <= 103 && Math.abs(dx) >= 4.5 && Math.abs(dx) <= 11.5;

        if (isBelt) {
          const isBuckle = z > 9 && Math.abs(dx) <= 2.2;
          plot(x, y, z, cellTone(isBuckle ? pal.fleecePalette : pal.woodPalette, x, y, z), isBuckle ? 'fur' : 'timber', bone);
        } else if (isShirtV) {
          plot(x, y, z, cellTone(pal.shirtPalette, x, y, z), 'fabric', bone);
        } else if (isFleeceHem || isFleeceCollar || isFleeceLapel) {
          plot(x, y, z, cellTone(pal.fleecePalette, x, y, z), 'fur', bone);
        } else if (isPocketBand) {
          plot(x, y, z, y === 103 ? pal.mossTrim : pal.woolPalette[0], 'fabric', bone);
        } else {
          plot(x, y, z, cellTone(pal.woolPalette, x, y, z), 'fabric', bone);
        }
      }
    }
  }

  // Front patch pockets attached solidly onto outer vest shell
  for (const pxCenter of [-8, 7]) {
    for (let y = 98; y <= 103; y += 1) {
      const bone = 'spine';
      const sl = vestSlice(y);
      const zFace = Math.ceil(sl.df + 1.0);
      for (let dx = -3; dx <= 3; dx += 1) {
        const x = pxCenter + dx;
        plot(x, y, zFace - 1, pal.woolPalette[0], 'fabric', bone);
        plot(x, y, zFace, y === 103 ? cellTone(pal.fleecePalette, x, y, zFace) : pal.woolPalette[1], y === 103 ? 'fur' : 'fabric', bone);
      }
    }
  }
  // Wooden toggle buttons connected solidly to front placket
  for (const ty of [110, 116, 122]) {
    const sl = vestSlice(ty);
    const zFace = Math.ceil(sl.df + 2.0);
    const bone = ty <= 115 ? 'spine' : 'chest';
    for (let dx = -1; dx <= 1; dx += 1) {
      plot(dx, ty, zFace, cellTone(pal.woodPalette, dx, ty, zFace), 'timber', bone);
      plot(dx, ty, zFace - 1, pal.woodPalette[0], 'timber', bone);
    }
  }

  // Short rolled peasant linen shirt sleeves strictly outside arm body envelope
  for (const sgn of [-1, 1]) {
    const armBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    for (let y = 127; y <= 141; y += 1) {
      const cx = sgn < 0 ? (-22.5 - (141 - y) * 0.16) : (21.5 + (141 - y) * 0.16);
      const cz = -1.8;
      const isShoulderFur = y >= 139;
      const isCuff = y <= 129;
      const rxIn = y >= 134 ? 6.0 : 5.6;
      const rzIn = y >= 134 ? 8.4 : 7.8;
      const rxOut = rxIn + (isShoulderFur || isCuff ? 2.2 : 1.7);
      const rzOut = rzIn + (isShoulderFur || isCuff ? 2.2 : 1.7);
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -36; x <= 35; x += 1) {
          if (sgn < 0 && x > -21) continue;
          if (sgn > 0 && x < 20) continue;
          const dx = x - cx;
          const dz = z - cz;
          if (superEll(dx, dz, rxIn, rzIn, 2.2) < 1.0) continue;
          if (superEll(dx, dz, rxOut, rzOut, 2.2) > 1.0) continue;

          if (isShoulderFur || isCuff) {
            plot(x, y, z, cellTone(pal.fleecePalette, x, y, z), 'fur', armBone);
          } else {
            plot(x, y, z, cellTone(pal.shirtPalette, x, y, z), 'fabric', armBone);
          }
        }
      }
    }
    const bridgeX = sgn < 0 ? -19 : 18;
    for (let z = 5; z <= 6; z += 1) {
      plot(bridgeX + sgn, 141, z, pal.fleecePalette[1], 'fur', armBone);
      plot(bridgeX, 141, z, pal.fleecePalette[1], 'fur', 'chest');
      plot(bridgeX - sgn, 141, z, pal.fleecePalette[1], 'fur', 'chest');
      plot(bridgeX - sgn * 2, 141, z, pal.fleecePalette[1], 'fur', 'chest');
      plot(bridgeX - sgn * 3, 141, z, pal.fleecePalette[1], 'fur', 'chest');
    }

    // Matching rolled linen lower sleeve cuffs on forearm.L/R
    const fcx = sgn < 0 ? -28.5 : 27.5;
    for (let y = 102; y <= 109; y += 1) {
      const isTrim = y <= 103 || y >= 108;
      for (let s = 0; s < 36; s += 1) {
        const a = (s / 36) * Math.PI * 2;
        const px = Math.round(fcx + Math.cos(a) * 6.8);
        const pz = Math.round(0.2 + Math.sin(a) * 7.2);
        plot(px, y, pz, cellTone(isTrim ? pal.fleecePalette : pal.shirtPalette, px, y, pz), isTrim ? 'fur' : 'fabric', faBone);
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
