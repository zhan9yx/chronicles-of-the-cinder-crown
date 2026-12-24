/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_lower_buckled_knee_riding_breeches.js
 * Hero Wearable v3 Lower Outfit (outer_bottom, L2): Buckled Knee Riding Breeches.
 * Sculpted equestrian ballooned thighs, reinforced medial riding patches,
 * curved pelvis waistband with belt loops and fly seam, twin buckled knee cuffs.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const BREECH_ID = 'c5_wrd_lower_buckled_knee_riding_breeches';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BREECH_ID,
  entryId: BREECH_ID,
  label: 'Buckled Knee Riding Breeches',
  labelZh: '束扣及膝骑马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist', 'knee.L', 'knee.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveBreechesPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primaryHex = normalizeHexNumber(d.primary, 0x9b8361);
  const secondaryHex = normalizeHexNumber(d.secondary, 0x4b3324);
  const accentHex = normalizeHexNumber(d.accent, 0xcfa24a);
  return {
    primary: hexNumberToString(primaryHex),
    secondary: hexNumberToString(secondaryHex),
    accent: hexNumberToString(accentHex),
    metal: hexNumberToString(accentHex),
    twill: [
      0x9b8361, 0x8e7756, 0xa7906e, 0x7e694b,
      0x6d593e,
    ],
    patch: [
      0x5c3e2c, 0x4f3424, 0x694834, 0x432b1e,
    ],
    lining: [
      0x3c2d23, 0x49382b, 0x30231b,
    ],
    brass: [
      0xd8aa4c, 0xe6be66, 0xb88c34,
    ],
  };
}

function blockShade(palette, x, y, z, bias = 0) {
  const idx = (Math.abs(((x >> 1) * 19 + (y >> 1) * 37 + (z >> 1) * 13 + bias)) % palette.length);
  return palette[idx];
}

function bodyHalfDims(y, side) {
  if (y >= 88) {
    return { cx: -0.5, cz: -1.0, rx: 19.6, rz: 12.0 };
  }
  const sgn = side === 'L' ? -1 : 1;
  if (y >= 45) {
    const t = (y - 45) / 43; // 0 knee, 1 hip
    const cx = side === 'L' ? (-11.5 + t * 2.5) : (10.5 - t * 2.5);
    const cz = 1.0 - t * 1.9;
    const rx = 5.9 + t * 3.1;
    const rz = 6.2 + t * 3.7;
    return { cx, cz, rx, rz, sgn };
  }
  const t = Math.max(0, (45 - y) / 7);
  const cx = side === 'L' ? (-11.5 - t * 0.4) : (10.5 + t * 0.4);
  const cz = 1.0 - t * 2.4;
  return { cx, cz, rx: 5.7, rz: 5.9, sgn };
}

function superNorm(dx, dz, rx, rz, p = 3.0) {
  return (Math.abs(dx) / Math.max(0.5, rx)) ** p + (Math.abs(dz) / Math.max(0.5, rz)) ** p;
}

function generateBreechesVoxels(pal) {
  const voxelMap = new Map();
  const CANON_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const put = (x, y, z, color, material, bone, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const region = CANON_REGION[bone] || _region;
    voxelMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // 1. Curved pelvis waistband and upper hip yoke (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const t = (y - 88) / 10;
    const rxIn = 20.5 - t * 0.5;
    const rzIn = 13.8 - t * 0.6;
    const rxOut = rxIn + 2.2;
    const rzOut = rzIn + 2.2;
    const cx = -0.5;
    const cz = -1.0;

    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (superNorm(dx, dz, rxOut, rzOut, 3.0) > 1.0) continue;
        if (superNorm(dx, dz, rxIn, rzIn, 3.0) < 1.0) continue;

        const isBeltBand = y >= 94 && y <= 97;
        const isBeltLoop = isBeltBand && (Math.abs(Math.round(dx)) === 10 || Math.abs(Math.round(dx)) === 18);
        const isClasp = isBeltBand && dz > rzIn && Math.abs(dx) <= 2.4 && y >= 94 && y <= 97;
        const isFly = y >= 88 && y <= 93 && dz > rzIn && Math.abs(dx) <= 1.2;

        if (isClasp) {
          put(x, y, z, blockShade(pal.brass, x, y, z, 2), 'brass', 'pelvis', 'hip');
        } else if (isBeltBand || isBeltLoop) {
          put(x, y, z, blockShade(pal.patch, x, y, z, 1), 'timber', 'pelvis', 'hip');
        } else if (isFly) {
          put(x, y, z, blockShade(pal.lining, x, y, z, 3), 'silk', 'pelvis', 'hip');
        } else {
          put(x, y, z, blockShade(pal.twill, x, y, z, 0), 'fabric', 'pelvis', 'hip');
        }
      }
    }
  }

  // 2. Sculpted left/right ballooned riding thighs (y=45..89)
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const bone = `thigh.${side}`;
    const region = side === 'L' ? 'thigh_l' : 'thigh_r';

    for (let y = 45; y <= 89; y += 1) {
      const f = (y - 45) / 44; // 0 at knee, 1 at hip
      const d = bodyHalfDims(Math.min(87, y), side);
      // Characteristic equestrian balloon flaring outward around mid-thigh
      const balloon = Math.sin(f * Math.PI * 0.85) * 3.4;
      const rxIn = d.rx + 1.8;
      const rzIn = d.rz + 2.0;
      const rxOuter = rxIn + 2.0 + balloon;
      const rxInner = rxIn + 1.6;
      const rzFront = rzIn + 2.0 + balloon * 0.35;
      const rzBack = rzIn + 2.0 + balloon * 0.45;

      for (let z = Math.floor(d.cz - rzBack - 1); z <= Math.ceil(d.cz + rzFront + 1); z += 1) {
        for (let x = Math.floor(d.cx - rxOuter - 1); x <= Math.ceil(d.cx + rxOuter + 1); x += 1) {
          if (y <= 88) {
            if (side === 'L' && x > -1) continue;
            if (side === 'R' && x < 0) continue;
          }
          const dx = x - d.cx;
          const dz = z - d.cz;
          const isMedial = sgn * dx < 0;
          const rxUse = isMedial ? rxInner : rxOuter;
          const rzUse = dz >= 0 ? rzFront : rzBack;

          if (superNorm(dx, dz, rxUse, rzUse, 3.0) > 1.0) continue;
          if (superNorm(dx, dz, rxIn, rzIn, 3.0) < 1.0) continue;
          if (y >= 88 && superNorm(x + 0.5, z + 1.0, 20.7, 14.0, 3.0) < 1.0) continue;

          const isRidingPatch = isMedial && y >= 50 && y <= 78 && Math.abs(dz) <= 5.5;
          const isOuterSeam = !isMedial && Math.abs(dz) <= 1.2 && superNorm(dx, dz, rxUse, rzUse, 3.0) > 0.72;
          const targetBone = y >= 89 ? 'pelvis' : bone;
          const targetRegion = y >= 89 ? 'hip' : region;

          if (isRidingPatch) {
            put(x, y, z, blockShade(pal.patch, x, y, z, 5), 'timber', targetBone, targetRegion);
          } else if (isOuterSeam) {
            put(x, y, z, blockShade(pal.lining, x, y, z, 2), 'silk', targetBone, targetRegion);
          } else {
            put(x, y, z, blockShade(pal.twill, x, y, z, 0), 'fabric', targetBone, targetRegion);
          }
        }
      }
    }
  }

  // 3. Snug buckled knee cuffs (y=38..45)
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? -1 : 1;
    const bone = `shin.${side}`;
    const region = side === 'L' ? 'shin_l' : 'shin_r';

    for (let y = 38; y <= 45; y += 1) {
      const d = bodyHalfDims(y, side);
      const rxIn = d.rx + 1.0;
      const rzIn = d.rz + 1.0;
      const rxOut = rxIn + 1.9;
      const rzOut = rzIn + 1.9;

      for (let z = Math.floor(d.cz - rzOut - 1); z <= Math.ceil(d.cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(d.cx - rxOut - 1); x <= Math.ceil(d.cx + rxOut + 1); x += 1) {
          const dx = x - d.cx;
          const dz = z - d.cz;
          if (superNorm(dx, dz, rxOut, rzOut, 3.0) > 1.0) continue;
          if (superNorm(dx, dz, rxIn, rzIn, 3.0) < 1.0) continue;

          const isOuterSide = sgn * dx > rxIn * 0.52;
          const isStrap = y === 39 || y === 40 || y === 43 || y === 44;
          const isBuckle = isStrap && isOuterSide && Math.abs(dz) <= 1.8;
          const targetBone = y >= 45 ? `thigh.${side}` : bone;
          const targetRegion = y >= 45 ? (side === 'L' ? 'thigh_l' : 'thigh_r') : region;

          if (isBuckle) {
            put(x, y, z, blockShade(pal.brass, x, y, z, 4), 'brass', targetBone, targetRegion);
          } else if (isStrap) {
            put(x, y, z, blockShade(pal.patch, x, y, z, 2), 'timber', targetBone, targetRegion);
          } else {
            put(x, y, z, blockShade(pal.lining, x, y, z, 1), 'silk', targetBone, targetRegion);
          }
        }
      }
    }
  }

  return [...voxelMap.values()];
}

function groupByBone(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
}

function createWearableObject(voxels) {
  return {
    id: BREECH_ID,
    name: 'Buckled Knee Riding Breeches',
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };
}

function buildGridFromVoxels(voxels, lodLevel) {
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
  const w = (maxX - minX) + 5;
  const h = (maxY - minY) + 5;
  const d = (maxZ - minZ) + 5;
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = MAT_KEYS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, matIdx > 0 ? matIdx : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveBreechesPalette(o);
  const voxels = generateBreechesVoxels(pal);
  const wearable = createWearableObject(voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(BREECH_ID, grid, {
    lodLevel,
    id: BREECH_ID,
    entryId: BREECH_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
