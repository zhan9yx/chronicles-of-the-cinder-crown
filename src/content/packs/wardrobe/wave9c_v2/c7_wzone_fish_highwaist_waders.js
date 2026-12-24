/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_fish_highwaist_waders.js
 * Hero Wearable v3 Lower Outfit (L3, outer_bottom): High-Waist Harbor Waders.
 * Tarred sea-green oilskin chest-high waders with waterproof chest pocket,
 * brass buckle clips, ribbed knee pads, and reinforced wading cuff hems.
 * Zero three imports. Zero U+00B7. Zero emojis. Zero top-level build().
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

const WADER_ID = 'c7_wzone_fish_highwaist_waders';
const WADER_NAME = 'High-Waist Harbor Waders';
const VOX = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WADER_ID,
  entryId: WADER_ID,
  label: WADER_NAME,
  labelZh: '高腰港口防水涉水裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  expectedConnectedComponents: 1,
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  preserveMask: KEEP,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveHarborPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(d.primary, 0x2f4d43);
  const patch = normalizeHexNumber(d.secondary, 0x2c241e);
  const brass = normalizeHexNumber(d.metal, 0xd4a246);
  const iron = normalizeHexNumber(d.accent, 0x5c666d);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(patch),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(brass),
    shades: {
      oilBase: oil,
      oilDeep: scaleLinearHex(oil, 0.72),
      oilLit: scaleLinearHex(oil, 1.18),
      oilSea: scaleLinearHex(oil, 0.86),
      patchBase: patch,
      patchDeep: scaleLinearHex(patch, 0.74),
      patchLit: scaleLinearHex(patch, 1.24),
      brassBase: brass,
      brassDeep: scaleLinearHex(brass, 0.76),
      brassLit: scaleLinearHex(brass, 1.16),
      ironBase: iron,
      ironDeep: scaleLinearHex(iron, 0.74),
      ironLit: scaleLinearHex(iron, 1.18),
    },
  };
}

function blockTint(x, y, z, base, deep, lit) {
  const h = (((x >> 1) * 37) ^ ((y >> 1) * 53) ^ ((z >> 1) * 19)) & 7;
  if (h === 0 || h === 1) return deep;
  if (h === 6) return lit;
  return base;
}

function assembleWaderVoxels(opts) {
  const { shades } = resolveHarborPalette(opts);
  const voxelMap = new Map();

  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const b = bone === 'spine' ? 'pelvis' : bone;
    const canonicalRegion = b === 'pelvis' ? 'PELVIS'
      : b === 'thigh.L' ? 'THIGH_L'
      : b === 'thigh.R' ? 'THIGH_R'
      : b === 'shin.L' ? 'SHIN_L'
      : b === 'shin.R' ? 'SHIN_R'
      : region;
    voxelMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: b, region: canonicalRegion });
  };

  // High-waist pelvis shell (y=88..98) clearing body pelvis [-17,16] x [-10,8]
  for (let y = 88; y <= 98; y += 1) {
    const beltBand = y >= 95 && y <= 97;
    const lowClear = y <= 94 ? (95 - y) * 1.4 : 0;
    const innerRx = 19.2 + lowClear * 0.45;
    const innerRz = 11.8 + lowClear;
    const wall = 2.0;
    const rx = innerRx + wall;
    const rz = innerRz + wall;
    for (let z = -17; z <= 17; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        const isBeltBuckle = beltBand && dz > innerRz - 0.5 && Math.abs(dx) <= 3.2;
        const isSideDring = beltBand && Math.abs(dz) <= 1.8 && Math.abs(dx) >= innerRx - 0.5;
        const isSeam = Math.abs(dx) <= 1.0 && dz > innerRz - 1.0;
        if (isBeltBuckle) {
          plot(x, y, z, blockTint(x, y, z, shades.brassBase, shades.brassDeep, shades.brassLit), 'brass', 'pelvis', 'waist_buckle');
        } else if (isSideDring) {
          plot(x, y, z, blockTint(x, y, z, shades.ironBase, shades.ironDeep, shades.ironLit), 'iron', 'pelvis', 'belt_ring');
        } else if (beltBand) {
          plot(x, y, z, blockTint(x, y, z, shades.patchBase, shades.patchDeep, shades.patchLit), 'silk', 'pelvis', 'waist_belt');
        } else {
          const c = isSeam ? shades.oilDeep : blockTint(x, y, z, shades.oilBase, shades.oilDeep, shades.oilLit);
          plot(x, y, z, c, 'fabric', 'pelvis', 'pelvis_wader');
        }
      }
    }
  }

  // Spine chest-high wader bib (y=99..112) clearing spine [-16,15] x [-10,8]
  for (let y = 99; y <= 112; y += 1) {
    const t = (y - 99) / 13;
    const innerRx = 18.0 + t * 1.4;
    const innerRz = 11.2 + t * 1.0;
    const wall = 2.0;
    const rx = innerRx + wall;
    const rz = innerRz + wall;
    for (let z = -16; z <= 15; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        if (y >= 107 && Math.abs(dz) < 3.8 && Math.abs(dx) > 13.0) continue;
        const isFrontPocket = y >= 102 && y <= 108 && dz > innerRz - 1.5 && Math.abs(dx) <= 6.2;
        const isPocketFlap = y === 108 && dz > innerRz - 1.5 && Math.abs(dx) <= 6.5;
        const isClip = y >= 110 && y <= 112 && dz > innerRz - 2.0 && Math.abs(Math.abs(dx) - 8.5) <= 1.8;
        const isBackStrapAnchor = y >= 109 && y <= 112 && dz < -(innerRz - 2.0) && Math.abs(Math.abs(dx) - 8.0) <= 1.8;
        const pz = isFrontPocket ? z + 1 : z;
        if (isClip || isBackStrapAnchor) {
          plot(x, y, pz, blockTint(x, y, z, shades.brassBase, shades.brassDeep, shades.brassLit), 'brass', 'spine', 'bib_clip');
        } else if (isPocketFlap) {
          plot(x, y, pz, blockTint(x, y, z, shades.ironBase, shades.ironDeep, shades.ironLit), 'iron', 'spine', 'bib_flap');
        } else if (isFrontPocket) {
          plot(x, y, pz, blockTint(x, y, z, shades.patchBase, shades.patchDeep, shades.patchLit), 'silk', 'spine', 'chest_pocket');
        } else {
          const isTrim = y === 112 || y === 106;
          const c = isTrim ? shades.oilSea : blockTint(x, y, z, shades.oilBase, shades.oilDeep, shades.oilLit);
          plot(x, y, z, c, 'fabric', 'spine', 'chest_bib');
        }
      }
    }
  }

  // Segmented waterproof leg tubes (thigh.L/R y=45..89, shin.L/R y=15..44)
  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const sgn = isLeft ? -1 : 1;
    const thighBone = isLeft ? 'thigh.L' : 'thigh.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';

    // Thigh segment clearing body thigh envelope in all 4 poses
    for (let y = 45; y <= 89; y += 1) {
      const f = (89 - y) / 44;
      const cx = isLeft ? (-9.5 - f * 2.0) : (8.5 + f * 2.0);
      const cz = -1.0 + f * 1.4;
      const innerRx = 9.6 - f * 2.4;
      const innerRz = 12.0 - f * 3.4;
      const wall = 2.0;
      const rx = innerRx + wall;
      const rz = innerRz + wall;
      for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          if (y < 88) {
            if (isLeft && x > -1) continue;
            if (!isLeft && x < 0) continue;
          }
          if (y <= 86 && Math.abs(x + 0.5) <= 1.2 && z >= 2 && z <= 7) continue;
          // Avoid pelvis crotch wedge at y=86..89
          if (y >= 86 && Math.abs(x + 0.5) < 17.5 && z >= -11 && z <= 9) {
            if (((x + 0.5) / 18.8) ** 2 + ((z + 1.0) / 11.4) ** 2 < 1.0) continue;
          }
          if (y >= 83 && z >= 5 && z <= 9 && Math.abs(x + 0.5) <= 2.5) continue;
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;
          const isKneePad = y >= 45 && y <= 55 && dz > 3.5 && Math.abs(dx) <= 4.4;
          const isSideSeam = Math.abs(dz) <= 1.0 && Math.sign(dx) === sgn;
          const isThighPocket = y >= 68 && y <= 78 && Math.sign(dx) === sgn && Math.abs(dz) <= 3.8;
          if (isKneePad) {
            plot(x, y, z + 1, blockTint(x, y, z, shades.patchBase, shades.patchDeep, shades.patchLit), 'silk', thighBone, 'knee_pad');
          } else if (isThighPocket) {
            plot(x, y, z, blockTint(x, y, z, shades.ironBase, shades.ironDeep, shades.ironLit), 'iron', thighBone, 'thigh_patch');
          } else {
            const c = isSideSeam ? shades.oilDeep : blockTint(x, y, z, shades.oilBase, shades.oilDeep, shades.oilLit);
            plot(x, y, z, c, 'fabric', thighBone, 'thigh_wader');
          }
        }
      }
    }

    // Shin segment (overlapping cleanly at y=44..45 with thigh)
    for (let y = 15; y <= 44; y += 1) {
      const f = (44 - y) / 29;
      const cx = isLeft ? (-12.0 - f * 0.2) : (11.0 + f * 0.2);
      const cz = -1.2 - f * 1.4;
      const innerRx = 6.8 - f * 1.6;
      const innerRz = 8.4 - f * 2.2;
      const wall = 2.0;
      const rx = innerRx + wall;
      const rz = innerRz + wall;
      const isCuff = y <= 19;
      const isRivetRow = y === 19 || y === 42;
      for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          if (isLeft && x > -2) continue;
          if (!isLeft && x < 1) continue;
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;
          const isKneeLower = y >= 40 && dz > 3.5 && Math.abs(dx) <= 4.2;
          const isRivet = isRivetRow && Math.abs(dz) <= 1.2 && Math.sign(dx) === sgn;
          if (isRivet) {
            plot(x, y, z, shades.brassBase, 'brass', shinBone, 'cuff_rivet');
          } else if (isKneeLower) {
            plot(x, y, z + 1, blockTint(x, y, z, shades.patchBase, shades.patchDeep, shades.patchLit), 'silk', shinBone, 'knee_guard_lower');
          } else if (isCuff) {
            plot(x, y, z, blockTint(x, y, z, shades.patchBase, shades.patchDeep, shades.patchLit), 'silk', shinBone, 'wader_cuff');
          } else {
            plot(x, y, z, blockTint(x, y, z, shades.oilBase, shades.oilDeep, shades.oilLit), 'fabric', shinBone, 'shin_wader');
          }
        }
      }
    }
  }

  return [...voxelMap.values()];
}

function buildWearableObject(opts) {
  const voxels = assembleWaderVoxels(opts);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: WADER_ID,
    name: WADER_NAME,
    voxelSizeMeters: VOX,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearableObject(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = resolveHarborPalette(opts);
  const allVox = wearable.wearableParts.flatMap((p) => p.voxels);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of allVox) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const sx = Math.max(8, maxX - minX + 5);
  const sy = Math.max(8, maxY - minY + 5);
  const sz = Math.max(8, maxZ - minZ + 5);
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX, materialKeys: MATS });

  for (const v of allVox) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = MATS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, matIdx > 0 ? matIdx : 1);
  }

  const handle = buildCraftAssetHandle(WADER_ID, grid, {
    lodLevel,
    id: WADER_ID,
    entryId: WADER_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    voxelSizeMeters: VOX,
    materialKeys: MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: handle.dyePalette,
    garmentMeta: ASSET_ENTRY,
    meta: ASSET_ENTRY,
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default buildVisual;
