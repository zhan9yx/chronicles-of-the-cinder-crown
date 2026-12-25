/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_dragonborn_tailslit_kilt.js
 * Wave-27B Hero Wearable v3 (lower_outfit, outer_bottom, L2): Dragonborn Tail-Slit War Kilt.
 * Studded overlapping scale war-kilt with deep side battle slits, chevron hem scales,
 * centerline tabard trim, and sculpted rear tail-cut notch.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KILT_ID = 'c11_wdb_dragonborn_tailslit_kilt';
const SCALE_M = 0.01;
const KILT_MATS = Object.freeze(['scale', 'timber', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KILT_ID,
  entryId: KILT_ID,
  label: 'Dragonborn Tail-Slit War Kilt',
  labelZh: '龙裔尾缝战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R', 'tail_notch']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function perturbColor(rgbInt, u, v, w, range) {
  const n = ((u * 73856093) ^ (v * 19349663) ^ (w * 83492791)) & 0xff;
  const off = Math.round(((n / 255) * 2 - 1) * range);
  const rr = Math.max(0, Math.min(255, ((rgbInt >> 16) & 255) + off));
  const gg = Math.max(0, Math.min(255, ((rgbInt >> 8) & 255) + off));
  const bb = Math.max(0, Math.min(255, (rgbInt & 255) + off));
  return (rr << 16) | (gg << 8) | bb;
}

function readKiltDyes(options) {
  const bag = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const hide = normalizeHexNumber(bag.primary, 0x5c2b21);
  const dragonScale = normalizeHexNumber(bag.secondary, 0x2a5649);
  const bronze = normalizeHexNumber(bag.metal, 0xc28f3d);
  const lining = normalizeHexNumber(bag.accent, 0x7c2320);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(dragonScale),
    accent: hexNumberToString(lining),
    metal: hexNumberToString(bronze),
    values: { hide, dragonScale, bronze, lining },
  };
}

function forgeKiltGeometry(dyes) {
  const rows = { pelvis: [], 'thigh.L': [], 'thigh.R': [] };
  const used = new Set();
  const add = (x, y, z, color, material, bone, region) => {
    const id = `${x}|${y}|${z}`;
    if (used.has(id)) return;
    used.add(id);
    rows[bone].push({ x, y, z, color, material, bone, region });
  };

  const v = dyes.values;
  const xMid = -0.5;
  const zMid = -0.5;

  // Heavy bronze-studded war belt around pelvis: y=89..98
  for (let y = 89; y <= 98; y += 1) {
    const isTopRim = y === 98 || y === 90;
    const radX = isTopRim ? 20.4 : 19.8;
    const radZ = y <= 91 ? 13.8 : (isTopRim ? 13.0 : 12.6);
    for (let z = -16; z <= 16; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const ax = x - xMid;
        const az = z - zMid;
        const outside = (ax / radX) ** 2 + (az / radZ) ** 2;
        const inside = (ax / (radX - 2.6)) ** 2 + (az / (radZ - 2.6)) ** 2;
        if (outside > 1.0 || inside < 1.0) continue;
        // Smooth elliptical inner bore clearance (no rectangular corner holes)
        if ((ax / (radX - 2.6)) ** 2 + (az / (radZ - 2.6)) ** 2 < 1.0) continue;

        const isBuckle = az > 8.5 && Math.abs(ax) <= 3.5 && y >= 91 && y <= 97;
        const isStud = (y === 94 && Math.abs(Math.round(ax)) % 5 === 0) || (az > 8.5 && (y === 91 || y === 97) && Math.abs(Math.round(ax)) % 6 === 0);
        const bx = x >> 1, by = y >> 1, bz = z >> 1;
        if (isBuckle || isStud) {
          add(x, y, z, perturbColor(v.bronze, bx, by, bz, 15), 'brass', 'pelvis', 'PELVIS');
        } else if (y === 89) {
          add(x, y, z, perturbColor(v.lining, bx, by, bz, 11), 'fabric', 'pelvis', 'PELVIS');
        } else {
          add(x, y, z, perturbColor(v.hide, bx, by, bz, 12), 'timber', 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // Tiered overlapping war-kilt plates below y=89 with clean side slits and rear tail notch
  for (let y = 52; y <= 88; y += 1) {
    const f = (88 - y) / 36;
    const tierStep = Math.floor(f * 3) * 0.6;
    const rx = 20.2 + f * 3.6 + tierStep;
    const rz = 13.0 + f * 3.0 + tierStep * 0.5;
    const wall = 2.6;

    for (let z = -19; z <= 18; z += 1) {
      for (let x = -26; x <= 25; x += 1) {
        const ax = x - xMid;
        const az = z - zMid;
        const outE = (ax / rx) ** 2 + (az / rz) ** 2;
        const inE = (ax / (rx - wall)) ** 2 + (az / (rz - wall)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;

        // Distinct rear tail-slit notch carved up into the back of the kilt
        if (y <= 80 && az < -7.5 && Math.abs(ax) <= 4.0) continue;
        // Clean lateral battle slits starting below hip band
        if (y <= 76 && Math.abs(az) < 3.6 && Math.abs(ax) > 13.0) continue;
        // Split cleanly at center seam below y=86
        if (y <= 86 && Math.abs(ax) < 0.7 && az < 6.0 && az > -6.0) continue;
        // Smooth chevron hem cutouts without detached teeth
        const zig = Math.abs((Math.round(ax) % 6));
        if (y < 54 + Math.min(2, zig > 3 ? 6 - zig : zig)) continue;

        // Smooth elliptical inner bore clearance keeping outer hip wall solid
        if ((ax / (rx - wall)) ** 2 + (az / (rz - wall)) ** 2 < 1.0) continue;

        const leftSide = x <= -1;
        const bone = leftSide ? 'thigh.L' : 'thigh.R';
        const region = leftSide ? 'THIGH_L' : 'THIGH_R';
        const bx = x >> 1, by = y >> 1, bz = z >> 1;

        const isScaleBand = y <= 68 || (Math.abs(ax) > 14.5 && y <= 76);
        const isBronzeRivet = (y === 82 || y === 70 || y === 58) && (Math.round(Math.abs(ax)) % 4 === 0) && Math.abs(az) > 6.5;
        const isTabard = az > 8.0 && Math.abs(ax) <= 4.2 && y >= 55;
        const isTabardBorder = isTabard && (Math.abs(ax) >= 3.2 || y <= 57);

        if (isBronzeRivet || isTabardBorder) {
          add(x, y, z, perturbColor(v.bronze, bx, by, bz, 15), 'brass', bone, region);
        } else if (isTabard) {
          add(x, y, z, perturbColor(v.lining, bx, by, bz, 12), 'fabric', bone, region);
        } else if (isScaleBand) {
          add(x, y, z, perturbColor(v.dragonScale, bx, by, bz, 16), 'scale', bone, region);
        } else {
          add(x, y, z, perturbColor(v.hide, bx, by, bz, 12), 'timber', bone, region);
        }
      }
    }
  }

  return ['pelvis', 'thigh.L', 'thigh.R']
    .filter((b) => rows[b].length > 0)
    .map((bone) => ({ bone, voxels: rows[bone] }));
}

function assembleWearable(options) {
  const dyes = readKiltDyes(options);
  return {
    id: KILT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: forgeKiltGeometry(dyes),
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lodLevel = opts.lodLevel === 1 || opts.lod === 1 ? 1 : 0;
  const wearable = assembleWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const dyes = readKiltDyes(opts);
  const all = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) all.push(v);
  }
  let mnX = 999, mnY = 999, mnZ = 999, mxX = -999, mxY = -999, mxZ = -999;
  for (const v of all) {
    if (v.x < mnX) mnX = v.x;
    if (v.y < mnY) mnY = v.y;
    if (v.z < mnZ) mnZ = v.z;
    if (v.x > mxX) mxX = v.x;
    if (v.y > mxY) mxY = v.y;
    if (v.z > mxZ) mxZ = v.z;
  }
  const grid = new VoxelCraftGrid(mxX - mnX + 3, mxY - mnY + 3, mxZ - mnZ + 3, {
    voxelSizeMeters: SCALE_M,
    materialKeys: KILT_MATS,
  });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - mnX + 1, v.y - mnY + 1, v.z - mnZ + 1, v.color, KILT_MATS.indexOf(v.material) + 1);
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });

  const handle = buildCraftAssetHandle(KILT_ID, grid, {
    lodLevel,
    id: KILT_ID,
    entryId: KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT12',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: KILT_MATS,
    dyePalette: dyes,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
