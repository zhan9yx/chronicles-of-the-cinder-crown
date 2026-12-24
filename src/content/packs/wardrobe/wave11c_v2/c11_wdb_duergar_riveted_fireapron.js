/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_duergar_riveted_fireapron.js
 * Wave-27B Hero Wearable v3 (lower_outfit, outer_bottom, L3): Duergar Riveted Fire Apron.
 * Heavy layer-3 volcanic forge apron with armored iron front guard plates,
 * forged-metal edge straps, ember-brass forge rivet rows, and wide stride vents.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const APRON_ID = 'c11_wdb_duergar_riveted_fireapron';
const CELL = 0.01;
const FORGE_MATS = Object.freeze(['fabric', 'iron', 'forged_metal', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: APRON_ID,
  entryId: APRON_ID,
  label: 'Duergar Riveted Fire Apron',
  labelZh: '灰矮人铆钉耐火围裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgeGrain(colorNum, bx, by, bz, jitter) {
  const seed = Math.imul(bx + 11, 374761393) ^ Math.imul(by + 7, 668265263) ^ Math.imul(bz + 3, 2147483647);
  const norm = ((seed >>> 0) % 1000) / 1000;
  const d = Math.round((norm * 2 - 1) * jitter);
  const r = Math.max(0, Math.min(255, ((colorNum >> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((colorNum >> 8) & 255) + d));
  const b = Math.max(0, Math.min(255, (colorNum & 255) + d));
  return (r << 16) | (g << 8) | b;
}

function resolveForgeColors(o) {
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const sootCloth = normalizeHexNumber(src.primary, 0x3b2c26);
  const ironPlate = normalizeHexNumber(src.metal, 0x4e5561);
  const strap = 0x2c3038;
  const emberBrass = normalizeHexNumber(src.accent, 0xc96e32);
  return {
    primary: hexNumberToString(sootCloth),
    secondary: hexNumberToString(ironPlate),
    accent: hexNumberToString(emberBrass),
    metal: hexNumberToString(ironPlate),
    cols: { sootCloth, ironPlate, strap, emberBrass },
  };
}

function smithApronVoxels(pal) {
  const grouped = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const taken = new Set();
  const emit = (x, y, z, color, material, bone, region) => {
    if (bone === 'pelvis' && y <= 92 && z >= 9 && x >= 6 && x <= 13) return;
    const k = `${x},${y},${z}`;
    if (taken.has(k)) return;
    taken.add(k);
    grouped[bone].push({ x, y, z, color, material, bone, region });
  };

  const c = pal.cols;
  const ox = -0.5;
  const oz = -0.5;

  // Heavy double-buckled forged belt around pelvis (wider L3 offset): y=89..100
  for (let y = 89; y <= 100; y += 1) {
    const rx = 20.6;
    const rz = y <= 91 ? 14.2 : 13.4;
    for (let z = -17; z <= 17; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const oE = (dx / rx) ** 2 + (dz / rz) ** 2;
        const iE = (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2;
        if (oE > 1.0 || iE < 1.0) continue;
        if (x >= -17 && x <= 16 && z >= -10 && z <= (y <= 91 ? 11 : 8) && y <= 98) continue;

        const isBuckle = y >= 92 && y <= 98 && dz > 9.5 && Math.abs(dx) <= 4.2;
        const isStrapRim = y === 90 || y === 99;
        const isRivet = y === 94 && Math.abs(Math.round(dx)) % 6 === 0;
        const bx = x >> 1, by = y >> 1, bz = z >> 1;
        if (isBuckle || isRivet) {
          emit(x, y, z, forgeGrain(c.emberBrass, bx, by, bz, 15), 'brass', 'pelvis', 'PELVIS');
        } else if (isStrapRim) {
          emit(x, y, z, forgeGrain(c.strap, bx, by, bz, 10), 'forged_metal', 'pelvis', 'PELVIS');
        } else {
          emit(x, y, z, forgeGrain(c.sootCloth, bx, by, bz, 12), 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // Thick armored forge apron flaps below y=89 with riveted front iron plates
  for (let y = 38; y <= 88; y += 1) {
    const t = (88 - y) / 50;
    const isShin = y <= 44;
    const rx = 20.8 + t * 3.0;
    const rz = 13.6 + t * 2.2;
    const wall = 2.6;

    for (let z = -19; z <= 18; z += 1) {
      for (let x = -26; x <= 25; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const outE = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inE = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;

        // Wide rectangular side vents for heavy forge boots
        if (y <= 78 && Math.abs(dz) < 4.4 && Math.abs(dx) > 13.0) continue;
        // Back panel ends higher at y=50 with rear center vent
        if (dz < 0 && y < 50) continue;
        if (dz < -8 && y < 68 && Math.abs(dx) < 3.6) continue;
        // Split cleanly at center seam below y=85
        if (y <= 85 && Math.abs(dx) < 0.7 && dz < 7.0 && dz > -7.0) continue;
        // Shin-level front plate flaps only
        if (isShin && dz <= 4.0) continue;

        // Clearance from HeroBody
        if (isShin) {
          if (x >= -17 && x <= -7 && z >= -9 && z <= 6) continue;
          if (x >= 6 && x <= 16 && z >= -9 && z <= 6) continue;
        } else {
          if (x >= -18 && x <= 17 && z >= -10 && z <= 9) continue;
        }

        const left = x <= -1;
        const bone = isShin ? (left ? 'shin.L' : 'shin.R') : (left ? 'thigh.L' : 'thigh.R');
        const reg = isShin ? (left ? 'SHIN_L' : 'SHIN_R') : (left ? 'THIGH_L' : 'THIGH_R');

        const isFrontPlate = dz >= 8.5 && y >= 42 && y <= 84 && Math.abs(dx) <= 11.5;
        const isPlateFrame = isFrontPlate && (y === 42 || y === 84 || y === 62 || Math.abs(Math.round(Math.abs(dx)) - 11) <= 1);
        const isHemGuard = y <= 41 && dz > 5.0;
        const isRivet = (isFrontPlate && y % 7 === 0 && Math.abs(Math.round(dx)) % 4 === 0) || (y === 82 && dz < -7 && Math.abs(Math.round(dx)) % 5 === 0);

        const bx = x >> 1, by = y >> 1, bz = z >> 1;
        if (isRivet) {
          emit(x, y, z, forgeGrain(c.emberBrass, bx, by, bz, 16), 'brass', bone, reg);
        } else if (isPlateFrame || isHemGuard) {
          emit(x, y, z, forgeGrain(c.strap, bx, by, bz, 10), 'forged_metal', bone, reg);
        } else if (isFrontPlate) {
          emit(x, y, z, forgeGrain(c.ironPlate, bx, by, bz, 14), 'iron', bone, reg);
        } else {
          emit(x, y, z, forgeGrain(c.sootCloth, bx, by, bz, 13), 'fabric', bone, reg);
        }
      }
    }
  }

  return ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']
    .map((bone) => ({ bone, voxels: grouped[bone] }))
    .filter((entry) => entry.voxels.length > 0);
}

function buildWearableContract(o) {
  const pal = resolveForgeColors(o);
  return {
    id: APRON_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: smithApronVoxels(pal),
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel === 1 || o.lod === 1 ? 1 : 0;
  const wearable = buildWearableContract(o);
  if (o.mode === 'wearable') {
    return wearable;
  }

  const pal = resolveForgeColors(o);
  const all = wearable.wearableParts.flatMap((p) => p.voxels);
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < all.length; i += 1) {
    const pt = all[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.z < minZ) minZ = pt.z;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
    if (pt.z > maxZ) maxZ = pt.z;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: CELL,
    materialKeys: FORGE_MATS,
  });
  for (let i = 0; i < all.length; i += 1) {
    const pt = all[i];
    if (lod >= 1 && (pt.y & 1)) continue;
    grid.set(pt.x - minX + 1, pt.y - minY + 1, pt.z - minZ + 1, pt.color, FORGE_MATS.indexOf(pt.material) + 1);
  }

  const handle = buildCraftAssetHandle(APRON_ID, grid, {
    lodLevel: lod,
    id: APRON_ID,
    entryId: APRON_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT12',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: FORGE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
