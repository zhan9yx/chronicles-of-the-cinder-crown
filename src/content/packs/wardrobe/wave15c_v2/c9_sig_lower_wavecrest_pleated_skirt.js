/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_lower_wavecrest_pleated_skirt.js
 * Hero Wearable v3 Lower Outfit (L2, skirt): Wavecrest Pleated Skirt.
 * High-low asymmetric ocean-wave pleated silk skirt with diagonal silver-clasp hip sash,
 * crisp knife-pleat ridges, shorter front apron, sweeping rear surf-foam trim, and clean L/R split below y=88.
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

const CREST_ID = 'c9_sig_lower_wavecrest_pleated_skirt';
const CREST_NAME = 'Wavecrest Pleated Skirt';
const GRID_UNIT = 0.01;
const CREST_MATS = Object.freeze(['silk', 'fabric', 'glaze', 'forged_metal']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CREST_ID,
  entryId: CREST_ID,
  label: CREST_NAME,
  labelZh: '浪冠百褶长裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['skirt']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: GRID_UNIT,
  materialId: 'silk',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  expectedConnectedComponents: 1,
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  preserveMask: PRESERVE,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function oceanPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cerulean = normalizeHexNumber(s.primary, 0x1c5d8c);
  const seafoam = normalizeHexNumber(s.secondary, 0x72d4c8);
  const surf = normalizeHexNumber(s.accent, 0xe4f3f6);
  const steel = normalizeHexNumber(s.metal, 0xc3cfd9);
  return {
    primary: hexNumberToString(cerulean),
    secondary: hexNumberToString(seafoam),
    accent: hexNumberToString(surf),
    metal: hexNumberToString(steel),
    q: {
      cerulean,
      deepSea: scaleLinearHex(cerulean, 0.60),
      crestBlue: scaleLinearHex(cerulean, 1.24),
      seafoam,
      seafoamDk: scaleLinearHex(seafoam, 0.74),
      seafoamLt: scaleLinearHex(seafoam, 1.16),
      surf,
      surfDk: scaleLinearHex(surf, 0.84),
      steel,
      steelDk: scaleLinearHex(steel, 0.74),
      steelLt: scaleLinearHex(steel, 1.15),
    },
  };
}

function pleatColor(x, y, z, base, dk, lt) {
  const band = (((x >> 1) * 19) ^ ((y >> 2) * 7) ^ ((z >> 1) * 23)) & 7;
  if (band <= 1) return dk;
  if (band === 6) return lt;
  return base;
}

function craftWavecrestVoxels(opts) {
  const { q } = oceanPalette(opts);
  const cells = new Map();

  const BONE_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const setCell = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonicalRegion = BONE_REGION[bone] || region;
    cells.set(`${ix}|${iy}|${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonicalRegion });
  };

  // Pelvis waist sash with diagonal clasp ribbon (y=88..97)
  for (let y = 88; y <= 97; y += 1) {
    const swing = y <= 92 ? (93 - y) * 0.70 : 0;
    const innerRx = 18.8 + (97 - y) * 0.12 + swing * 0.25;
    const innerRz = 11.4 + (97 - y) * 0.08 + swing;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -17; z <= 18; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isDiagonalRibbon = Math.abs((y - 92.5) - dx * 0.14) <= 1.6;
        const isClasp = dz > innerRz - 0.5 && Math.abs(dx - 3.5) <= 2.2 && y >= 92 && y <= 95;
        if (isClasp) {
          setCell(x, y, z + 1, pleatColor(x, y, z, q.steel, q.steelDk, q.steelLt), 'forged_metal', 'pelvis', 'pearl_clasp');
        } else if (isDiagonalRibbon) {
          setCell(x, y, z, pleatColor(x, y, z, q.surf, q.surfDk, q.seafoamLt), 'fabric', 'pelvis', 'diagonal_sash');
        } else {
          setCell(x, y, z, pleatColor(x, y, z, q.deepSea, q.deepSea, q.cerulean), 'silk', 'pelvis', 'pelvis_waist');
        }
      }
    }
  }

  // Knife-pleated asymmetric high-low panels split cleanly L/R below y=88
  for (const side of ['L', 'R']) {
    const isL = side === 'L';
    const bThigh = isL ? 'thigh.L' : 'thigh.R';
    const bShin = isL ? 'shin.L' : 'shin.R';

    for (let y = 24; y <= 88; y += 1) {
      const f = (88 - y) / 64;
      const inShin = y <= 44;
      const bone = inShin ? bShin : bThigh;
      const cx = inShin
        ? (isL ? (-11.5 - ((44 - y) / 20) * 0.5) : (10.5 + ((44 - y) / 20) * 0.5))
        : (isL ? (-9.5 - ((88 - y) / 43) * 2.0) : (8.5 + ((88 - y) / 43) * 2.0));
      const cz = inShin
        ? (1.0 - ((44 - y) / 20) * 3.5)
        : (-0.8 + ((88 - y) / 43) * 1.8);

      const innerRx = inShin ? (6.8 + f * 2.0) : (9.2 + f * 0.4);
      const innerRzFront = inShin ? (7.6 + f * 1.4) : (10.6 + f * 0.4);
      const innerRzBack = inShin ? (8.2 + f * 2.8) : (10.8 + f * 1.6);

      for (let z = Math.floor(cz - innerRzBack - 5); z <= Math.ceil(cz + innerRzFront + 5); z += 1) {
        for (let x = Math.floor(cx - innerRx - 5); x <= Math.ceil(cx + innerRx + 5); x += 1) {
          if (y < 88 && ((isL && x > -1) || (!isL && x < 0))) continue;
          if (y <= 86 && Math.abs(x + 0.5) <= 1.2 && z >= 2 && z <= 7) continue;
          if (y >= 86 && (((x + 0.5) / 18.8) ** 2 + ((z + 1.0) / 11.4) ** 2 < 1.0)) continue;
          const dx = x - cx;
          const dz = z - cz;
          const ang = Math.atan2(dz, dx);
          const pleatPhase = Math.sin(ang * 10);
          const pleatOut = Math.max(0, pleatPhase) * (0.6 + 0.9 * f);
          const rx = innerRx + 2.0 + pleatOut;
          const irz = dz < 0 ? innerRzBack : innerRzFront;
          const rz = irz + 2.0 + pleatOut * 0.7;

          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / irz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;

          const waveFloor = dz > 0
            ? 38 + Math.round(Math.sin(ang * 3) * 2.0)
            : 24 + Math.round((1 - Math.abs(dz) / Math.max(1, innerRzBack)) * 8.0);
          if (y < waveFloor) continue;

          const isSurfRim = y <= waveFloor + 2;
          const isFoamStripe = y <= waveFloor + 6 && y > waveFloor + 2;
          const isPleatCrest = pleatPhase > 0.55;

          if (isSurfRim) {
            setCell(x, y, z, pleatColor(x, y, z, q.surf, q.surfDk, 0xf2fbfc), 'fabric', bone, 'surf_hem');
          } else if (isFoamStripe) {
            setCell(x, y, z, pleatColor(x, y, z, q.seafoam, q.seafoamDk, q.seafoamLt), 'glaze', bone, 'seafoam_band');
          } else if (isPleatCrest) {
            setCell(x, y, z, pleatColor(x, y, z, q.crestBlue, q.cerulean, 0x3b8ec4), 'silk', bone, 'pleat_ridge');
          } else {
            setCell(x, y, z, pleatColor(x, y, z, q.cerulean, q.deepSea, 0x164a70), 'silk', bone, 'pleat_fold');
          }
        }
      }
    }
  }

  return [...cells.values()];
}

function createWearable(opts) {
  const voxels = craftWavecrestVoxels(opts);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: CREST_ID,
    name: CREST_NAME,
    voxelSizeMeters: GRID_UNIT,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts([...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }))),
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = createWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = oceanPalette(opts);
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of flat) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }

  const grid = new VoxelCraftGrid(
    Math.max(8, maxX - minX + 5),
    Math.max(8, maxY - minY + 5),
    Math.max(8, maxZ - minZ + 5),
    { voxelSizeMeters: GRID_UNIT, materialKeys: CREST_MATS },
  );

  for (const v of flat) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = CREST_MATS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, matIdx > 0 ? matIdx : 1);
  }

  const handle = buildCraftAssetHandle(CREST_ID, grid, {
    lodLevel,
    id: CREST_ID,
    entryId: CREST_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 2,
    voxelSizeMeters: GRID_UNIT,
    materialKeys: CREST_MATS,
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
    materialKeys: CREST_MATS,
    dyePalette: handle.dyePalette,
    garmentMeta: ASSET_ENTRY,
    meta: ASSET_ENTRY,
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default buildVisual;

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-13,93,8","-2,85,6","1,85,6","1,85,7","10,89,12","12,92,9","12,93,8","13,88,11","14,90,9","9,92,10"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
