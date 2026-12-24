/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_catfolk_softsole_nightboots.js
 * Wave-27B Hero Wearable v3 (G-OPT1, L2): Catfolk Softsole Nightboots.
 * Low-cut stealth ankle slippers with padded wrap-around paw-welt soles,
 * diagonal silk instep straps, tapered shadow-step toe tips, and swept rear heel tabs.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const NIGHT_ID = 'c11_wdb_catfolk_softsole_nightboots';
const PX_M = 0.01;
const CLEAR_GAP = 0.02;
const NIGHT_MATS = Object.freeze(['fabric', 'silk', 'fur', 'metal']);
const HOLD_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

// Left-foot local 1cm body slice envelope: [minX, maxX, minZ, maxZ]
const FOOT_L_ENV = [
  [-18, -7, -8, 16], // y=0
  [-18, -7, -8, 17], // y=1
  [-18, -7, -8, 17], // y=2
  [-18, -7, -8, 16], // y=3
  [-18, -8, -8, 15], // y=4
  [-17, -8, -8, 12], // y=5
  [-17, -8, -8, 9],  // y=6
  [-16, -8, -7, 7],  // y=7
  [-16, -9, -7, 4],  // y=8
  [-16, -9, -7, 3],  // y=9
  [-16, -9, -6, 2],  // y=10
  [-16, -9, -6, 1],  // y=11
];

const ANKLE_L_ENV = [
  [-15, -9, -6, 2], // y=12 (padded front for stride pose)
  [-15, -9, -6, 1], // y=13
  [-16, -9, -6, 0], // y=14
  [-16, -9, -6, 0], // y=15
  [-16, -9, -7, 0], // y=16
];

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: NIGHT_ID,
  entryId: NIGHT_ID,
  label: 'Catfolk Softsole Nightboots',
  labelZh: '猫族软底夜行短靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_GAP,
  clearanceM: CLEAR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: PX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['foot.L', 'foot.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: HOLD_CLEAR,
  declaredOpenings: Object.freeze(['ankle_opening']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveNightColors(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x262936);
  const wrap = normalizeHexNumber(src.secondary, 0x4b5670);
  const clasp = normalizeHexNumber(src.metal, 0xd4dde8);
  const trim = normalizeHexNumber(src.accent, 0x3b404e);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(wrap),
    accent: hexNumberToString(clasp),
    metal: hexNumberToString(clasp),
    fabric: hexNumberToString(trim),
    sw: { hide, wrap, clasp, trim },
  };
}

function blockShade(baseHex, x, y, z, amp = 0.14) {
  const h = (((x >> 1) * 73856093) ^ ((y >> 1) * 19349663) ^ ((z >> 1) * 83492791)) >>> 0;
  const f = 1 - amp * 0.5 + ((h & 3) / 3) * amp;
  return scaleLinearHex(baseHex, f);
}

function mirrorSlice(slice, isRight) {
  if (!isRight) return slice;
  return [-1 - slice[1], -1 - slice[0], slice[2], slice[3]];
}

function addNightVoxel(map, x, y, z, color, material, bone, region) {
  if (y < 0) return;
  const k = `${x},${y},${z}`;
  map.set(k, { x, y, z, color, material, bone, region });
}

function buildNightSide(isRight, sw) {
  const side = isRight ? 1 : -1;
  const footBone = isRight ? 'foot.R' : 'foot.L';
  const shinBone = isRight ? 'shin.R' : 'shin.L';
  const footReg = isRight ? 'FOOT_R' : 'FOOT_L';
  const shinReg = isRight ? 'SHIN_R' : 'SHIN_L';
  const map = new Map();

  const soleBase = scaleLinearHex(sw.hide, 0.52);
  const furBase = scaleLinearHex(sw.trim, 1.06);

  // Foot shell (y=0..11) hugging outside FOOT_L_ENV with >=1cm clearance
  for (let y = 0; y <= 11; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorSlice(FOOT_L_ENV[y], isRight);
    const padX = y <= 2 ? 2 : 1;
    const padZBack = y <= 2 ? 2 : 1;
    const padZFront = y <= 2 ? 2 : (y <= 6 ? 2 : 1);
    const ox0 = bx0 - padX;
    const ox1 = bx1 + padX;
    const oz0 = bz0 - padZBack;
    const oz1 = bz1 + padZFront;
    const cx = 0.5 * (bx0 + bx1);
    const cz = 0.5 * (bz0 + bz1);
    const rx = (ox1 - ox0) * 0.5 + 0.35;
    const rz = (oz1 - oz0) * 0.5 + 0.35;

    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        // Reject strictly inside body envelope (1cm clearance ring)
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        if (y === 11 && z <= -6) continue;
        // Soft chamfered corners for sleek catfolk silhouette without breaking connectivity
        const isCorner = (x === ox0 || x === ox1) && (z === oz0 || z === oz1);
        if (isCorner && y >= 2) continue;

        let material = 'fabric';
        let baseCol = sw.hide;
        const isStrap = y >= 4 && y <= 9 && Math.abs((z - 6) + (y - 6)) <= 1;
        const isSole = y <= 1;
        const isCollar = y === 11;
        if (isSole) {
          material = 'fabric';
          baseCol = soleBase;
        } else if (isCollar) {
          material = 'fur';
          baseCol = furBase;
        } else if (isStrap) {
          material = 'silk';
          baseCol = sw.wrap;
        }
        addNightVoxel(map, x, y, z, blockShade(baseCol, x, y, z, 0.16), material, footBone, footReg);
      }
    }
  }

  // Tapered stealth toe prow extending forward beyond foot.L/R front (z=18..22)
  const f1 = mirrorSlice(FOOT_L_ENV[1], isRight);
  const fcx = Math.round(0.5 * (f1[0] + f1[1]));
  for (let z = 18; z <= 22; z += 1) {
    const t = (z - 18) / 4;
    const hw = Math.max(1, Math.round(4.0 - t * 2.8));
    const lift = z >= 20 ? 1 : 0;
    const topY = Math.max(lift + 2, Math.round(5 - t * 2.5));
    for (let y = lift; y <= topY; y += 1) {
      for (let x = fcx - hw; x <= fcx + hw; x += 1) {
        const isTipClasp = z === 22 && y === topY;
        const mat = isTipClasp ? 'metal' : (y === lift ? 'fabric' : (y === topY ? 'silk' : 'fabric'));
        const col = isTipClasp ? sw.clasp : (y === lift ? soleBase : (y === topY ? sw.wrap : sw.hide));
        addNightVoxel(map, x, y, z, blockShade(col, x, y, z, 0.14), mat, footBone, footReg);
      }
    }
  }

  // Low fur-rimmed ankle cuff (y=12..15) with side moon-silver clasp
  for (let y = 12; y <= 15; y += 1) {
    const [bx0, bx1, bz0, bz1] = mirrorSlice(ANKLE_L_ENV[y - 12], isRight);
    const flare = y >= 14 ? 1 : 0;
    const ox0 = bx0 - 1 - flare;
    const ox1 = bx1 + 1 + flare;
    const oz0 = bz0 - 1 - flare;
    const oz1 = bz1 + 1 + flare;
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        if (x >= bx0 && x <= bx1 && z >= bz0 && z <= bz1) continue;
        if (y === 12 && z === -2 && (x === 15 || x === -16)) continue;
        const isOuterClasp = y >= 12 && y <= 13 && (isRight ? x === ox1 : x === ox0) && Math.abs(z - (-2)) <= 1;
        const isFurRim = y >= 14;
        const mat = isOuterClasp ? 'metal' : (isFurRim ? 'fur' : 'silk');
        const col = isOuterClasp ? sw.clasp : (isFurRim ? furBase : (y === 12 ? sw.hide : sw.wrap));
        addNightVoxel(map, x, y, z, blockShade(col, x, y, z, 0.15), mat, shinBone, shinReg);
      }
    }
  }

  // Swept cat-tail heel pull tab extending upward-back (z=-8..-12, y=13..18)
  const aTop = mirrorSlice(ANKLE_L_ENV[2], isRight);
  const acx = Math.round(0.5 * (aTop[0] + aTop[1]));
  for (let i = 0; i <= 4; i += 1) {
    const ty = 13 + i;
    const tz = -8 - i;
    for (let dx = -1; dx <= 1; dx += 1) {
      const tip = i === 4 && dx === 0;
      const mat = tip ? 'metal' : (i >= 2 ? 'fur' : 'silk');
      const col = tip ? sw.clasp : (i >= 2 ? furBase : sw.wrap);
      addNightVoxel(map, acx + dx, ty, tz, blockShade(col, acx + dx, ty, tz, 0.12), mat, shinBone, shinReg);
    }
    if (i < 4) {
      addNightVoxel(map, acx + side, ty, tz + 1, blockShade(sw.hide, acx + side, ty, tz + 1, 0.12), 'fabric', shinBone, shinReg);
    }
  }

  // Ensure solid bridge from toe prow back into y=0..4 front wall
  for (let x = fcx - 3; x <= fcx + 3; x += 1) {
    for (let y = 0; y <= 4; y += 1) {
      addNightVoxel(map, x, y, 18, blockShade(y <= 1 ? soleBase : sw.hide, x, y, 18, 0.14), 'fabric', footBone, footReg);
    }
  }

  return [...map.values()];
}

function buildWearable(options = {}) {
  const pal = resolveNightColors(options);
  const leftVoxels = buildNightSide(false, pal.sw);
  const rightVoxels = buildNightSide(true, pal.sw);

  const footL = leftVoxels.filter((v) => v.bone === 'foot.L');
  const shinL = leftVoxels.filter((v) => v.bone === 'shin.L');
  const footR = rightVoxels.filter((v) => v.bone === 'foot.R');
  const shinR = rightVoxels.filter((v) => v.bone === 'shin.R');

  return {
    wearable: {
      id: NIGHT_ID,
      name: 'Catfolk Softsole Nightboots',
      voxelSizeMeters: PX_M,
      hostSlot: 'footwear_shoes',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'footwear',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts: [
        { bone: 'foot.L', voxels: footL },
        { bone: 'shin.L', voxels: shinL },
        { bone: 'foot.R', voxels: footR },
        { bone: 'shin.R', voxels: shinR },
      ],
    },
    pal,
    allVoxels: [...footL, ...shinL, ...footR, ...shinR],
  };
}

function makeGridFromWearable(allVoxels, lodLevel) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const matList = [...NIGHT_MATS];
  const matIdx = new Map(matList.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(
    maxX - minX + 3,
    maxY - minY + 3,
    maxZ - minZ + 3,
    { voxelSizeMeters: PX_M, materialKeys: matList },
  );
  for (const v of allVoxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal, allVoxels } = buildWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const grid = makeGridFromWearable(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(NIGHT_ID, grid, {
    lodLevel,
    id: NIGHT_ID,
    entryId: NIGHT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: CLEAR_GAP,
    clearanceM: CLEAR_GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: NIGHT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
