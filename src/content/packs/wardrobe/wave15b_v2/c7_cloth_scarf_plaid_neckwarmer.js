/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_scarf_plaid_neckwarmer.js
 * Hero Wearable v3 (upper_outfit / outer_top, L3): Plaid Neckwarmer Shawl.
 * Highland tartan plaid turtleneck neckwarmer flaring into a diamond-pointed fringed
 * handkerchief shoulder shawl fastened with a gilded brass kilt pin.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PLAID_ID = 'c7_cloth_scarf_plaid_neckwarmer';
const PX_M = 0.01;
const PLAID_MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PLAID_ID,
  entryId: PLAID_ID,
  label: 'Plaid Neckwarmer Shawl',
  labelZh: '格子护颈围脖',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'shawl',
  mountSlots: Object.freeze(['shawl']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: PX_M,
  materialId: 'fabric',
  materialKeys: PLAID_MATS,
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['chest']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tartanSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const forest = normalizeHexNumber(dp.primary, 0x265238);
  const crimson = normalizeHexNumber(dp.secondary, 0xa32c32);
  const mustard = normalizeHexNumber(dp.accent, 0xd9a83c);
  const navy = normalizeHexNumber(dp.leather, 0x1e304c);

  return {
    dyePalette: {
      primary: hexNumberToString(forest),
      secondary: hexNumberToString(crimson),
      accent: hexNumberToString(mustard),
      metal: hexNumberToString(mustard),
    },
    p: {
      forestHi: scaleLinearHex(forest, 1.18),
      forestMid: forest,
      forestLo: scaleLinearHex(forest, 0.74),
      crimHi: scaleLinearHex(crimson, 1.14),
      crimMid: crimson,
      crimLo: scaleLinearHex(crimson, 0.72),
      goldHi: scaleLinearHex(mustard, 1.16),
      goldMid: mustard,
      goldLo: scaleLinearHex(mustard, 0.76),
      navyHi: scaleLinearHex(navy, 1.25),
      navyMid: navy,
      navyLo: scaleLinearHex(navy, 0.78),
    },
  };
}

function sampleTartan(x, y, z, p) {
  const bx = Math.abs(Math.round(x)) % 8;
  const by = Math.round(y) % 8;
  const tier = Math.abs(Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) % 3;
  if (bx === 4 || by === 4) {
    return { color: tier === 0 ? p.goldHi : (tier === 1 ? p.goldMid : p.goldLo), material: 'silk' };
  }
  if (bx <= 1 || by <= 1) {
    return { color: tier === 0 ? p.crimHi : (tier === 1 ? p.crimMid : p.crimLo), material: 'fabric' };
  }
  if (bx === 6 || by === 6) {
    return { color: tier === 0 ? p.navyHi : (tier === 1 ? p.navyMid : p.navyLo), material: 'fabric' };
  }
  return { color: tier === 0 ? p.forestHi : (tier === 1 ? p.forestMid : p.forestLo), material: 'fabric' };
}

function buildPlaidWearable(opts) {
  const { dyePalette, p } = tartanSwatches(opts);
  const gridMap = new Map();

  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy === 144 && iz <= -1 && (ix <= -20 || ix >= 19)) return;
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Tall folded tartan turtleneck collar (y=148..155) clearing neck and jaw
  for (let y = 148; y <= 155; y += 1) {
    const t = (y - 148) / 7;
    const rx = 11.2 + Math.sin(t * Math.PI) * 1.1;
    const rz = 9.0 + Math.sin(t * Math.PI) * 0.9;
    const steps = 84;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let d = 0; d < 2; d += 1) {
        const px = -0.5 + ca * (rx + d);
        const pz = -2.2 + sa * (rz + d);
        const sw = sampleTartan(px, y, pz, p);
        add(px, y, pz, sw.color, sw.material, 'chest', pz >= 0 ? 'CHEST' : 'BACK');
      }
    }
  }

  // Diamond-pointed handkerchief shoulder shawl (y=118..148) clearing chest/shoulders/arms
  for (let y = 118; y <= 148; y += 1) {
    const drop = (148 - y) / 30;
    const rx = y >= 145 ? 16.0 + (148 - y) * 1.2 : 19.6 + drop * 0.4;
    const rz = y >= 145 ? 9.8 + (148 - y) * 1.0 : 13.8 + drop * 1.4;
    const steps = 128;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Sharp diamond point at front (+Z) and back (-Z), swept high over shoulders (+/-X)
      const sideLift = Math.abs(ca);
      const hemY = 119 + sideLift * 24.0;
      if (y < hemY) continue;
      // Extra clearance over arms so raise/step poses never touch
      const pxCheck = -0.5 + ca * (rx + 1);
      if (y <= 143 && Math.abs(pxCheck) > 15.4 && Math.abs(sa) < 0.72) continue;

      const isFringe = Math.abs(y - hemY) < 1.3 && y < 141 && (i % 2 === 0);
      for (let d = 0; d < 2; d += 1) {
        const px = -0.5 + ca * (rx + d);
        const pz = -1.2 + sa * (rz + d);
        if (y <= 143 && Math.abs(px) > 15.4 && Math.abs(pz + 1.2) < 9.5) continue;
        const sw = isFringe
          ? { color: p.goldLo, material: 'silk' }
          : sampleTartan(px, y, pz, p);
        add(px, y, pz, sw.color, sw.material, 'chest', pz >= 0 ? 'CHEST' : 'BACK');
      }
    }
  }

  // Brass Highland kilt pin mounted diagonally on right front chest fold
  for (let s = -3; s <= 3; s += 1) {
    const px = 4 + s;
    const py = 143 + Math.round(s * 0.45);
    const pz = 12;
    add(px, py, pz, s === 0 ? p.goldHi : p.goldMid, 'brass', 'chest', 'CHEST');
    add(px, py, pz + 1, p.goldHi, 'brass', 'chest', 'CHEST');
  }
  add(6, 144, 13, p.crimHi, 'brass', 'chest', 'CHEST');

  const partMap = new Map();
  for (const v of gridMap.values()) {
    if (!partMap.has(v.bone)) partMap.set(v.bone, []);
    partMap.get(v.bone).push(v);
  }

  return {
    dyePalette,
    voxels: [...gridMap.values()],
    wearable: {
      id: PLAID_ID,
      name: PLAID_ID,
      voxelSizeMeters: PX_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'shawl',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: [...partMap.entries()].map(([bone, voxels]) => ({ bone, voxels })),
    },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dyePalette, voxels, wearable } = buildPlaidWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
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

  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: PX_M,
    materialKeys: PLAID_MATS,
  });
  const mMap = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mMap[v.material] || 1);
  }

  const handle = buildCraftAssetHandle(PLAID_ID, grid, {
    lodLevel,
    id: PLAID_ID,
    entryId: PLAID_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'shawl',
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: PLAID_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
