/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_sash_knight_shoulder_baldric.js
 * Hero Wearable v3 (upper_outfit / outer_top, L3): Knight Shoulder Baldric.
 * Ceremonial scarlet-and-ivory diagonal shoulder baldric with gilded brass heraldic crest boss,
 * woven waist sword-belt, front buckle, and swallowtail banner streamer hanging at the right hip.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BALDRIC_ID = 'c7_cloth_sash_knight_shoulder_baldric';
const V_M = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BALDRIC_ID,
  entryId: BALDRIC_ID,
  label: 'Knight Shoulder Baldric',
  labelZh: '骑士肩带绶带',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'shawl',
  mountSlots: Object.freeze(['shawl']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  materialKeys: MATS,
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['spine', 'chest']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeBaldricTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x8e1e29);
  const ivory = normalizeHexNumber(dp.secondary, 0xe8dec8);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xd8ab44);
  const umber = normalizeHexNumber(dp.leather, 0x4a2f20);

  return {
    dyePalette: {
      primary: hexNumberToString(crimson),
      secondary: hexNumberToString(ivory),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(brass),
    },
    t: {
      crimHi: scaleLinearHex(crimson, 1.15),
      crimMid: crimson,
      crimLo: scaleLinearHex(crimson, 0.70),
      ivoryHi: scaleLinearHex(ivory, 1.04),
      ivoryMid: ivory,
      ivoryLo: scaleLinearHex(ivory, 0.84),
      brassHi: scaleLinearHex(brass, 1.16),
      brassMid: brass,
      brassLo: scaleLinearHex(brass, 0.72),
      beltHi: scaleLinearHex(umber, 1.22),
      beltMid: umber,
      beltLo: scaleLinearHex(umber, 0.76),
    },
  };
}

function cellPick(x, y, z, c0, c1, c2) {
  const v = ((Math.floor(x / 2) * 31) ^ (Math.floor(y / 3) * 17) ^ (Math.floor(z / 2) * 13)) & 3;
  return v === 0 ? c0 : (v === 1 ? c1 : c2);
}

function generateBaldricVoxels(opts) {
  const { dyePalette, t } = makeBaldricTones(opts);
  const store = new Map();

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Horizontal sword-belt around waist on spine (y=99..104), clearing spine x=[-16,15], z=[-10,8]
  const beltSteps = 120;
  for (let i = 0; i < beltSteps; i += 1) {
    const ang = (i / beltSteps) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = 18.2;
    const rz = 11.4;
    for (let y = 99; y <= 104; y += 1) {
      for (let layer = 0; layer < 2; layer += 1) {
        const px = -0.5 + ca * (rx + layer * 0.9);
        const pz = -1.0 + sa * (rz + layer * 0.9);
        const isFrontBuckle = sa > 0.85 && Math.abs(ca) < 0.22;
        const isBorder = y === 99 || y === 104;
        const isGold = isFrontBuckle || isBorder;
        const col = isGold
          ? cellPick(px, y, pz, t.brassHi, t.brassMid, t.brassLo)
          : cellPick(px, y, pz, t.beltHi, t.beltMid, t.beltLo);
        const mat = isGold ? 'brass' : 'fabric';
        const reg = pz >= 0 ? 'ABDOMEN' : 'BACK';
        record(px, y, pz, col, mat, 'spine', reg);
      }
    }
  }

  // Diagonal scarlet-and-ivory baldric sash sweeping front and back from left shoulder to right hip
  for (let pass = 0; pass < 2; pass += 1) {
    const frontFace = pass === 0;
    const zSign = frontFace ? 1 : -1;
    for (let s = 0; s <= 110; s += 1) {
      const u = s / 110;
      const sx = -12.5 + u * 29.0;
      const sy = 146.0 - u * 44.0;
      const nx = Math.max(-0.92, Math.min(0.92, (sx + 0.5) / 20.5));
      const baseZ = -1.0 + zSign * Math.sqrt(Math.max(0.08, 1 - nx * nx)) * (sy >= 116 ? 13.0 : 11.8);
      const bone = sy >= 116 ? 'chest' : 'spine';
      const region = frontFace ? (sy >= 116 ? 'CHEST' : 'ABDOMEN') : 'BACK';

      for (let w = -3; w <= 3; w += 1) {
        const px = sx + w * 0.52;
        const py = sy + w * 0.68;
        const isEdge = Math.abs(w) === 3;
        const isIvory = Math.abs(w) === 1;
        const col = isEdge
          ? cellPick(px, py, baseZ, t.brassHi, t.brassMid, t.brassLo)
          : (isIvory
            ? cellPick(px, py, baseZ, t.ivoryHi, t.ivoryMid, t.ivoryLo)
            : cellPick(px, py, baseZ, t.crimHi, t.crimMid, t.crimLo));
        const mat = isEdge ? 'brass' : 'silk';
        record(px, py, baseZ, col, mat, bone, region);
        record(px, py, baseZ + zSign, col, mat, bone, region);
      }
    }
  }

  // Left-shoulder gilded brass heraldic crest boss bridging front and back sashes
  for (let z = -13; z <= 10; z += 1) {
    for (let x = -15; x <= -9; x += 1) {
      const zNorm = (z + 1.5) / 12.5;
      const yTop = Math.round(149.8 - zNorm * zNorm * 4.5);
      const isEmblem = Math.abs(x + 12) <= 1 && Math.abs(z + 1) <= 3;
      const isRim = x === -15 || x === -9;
      const col = isEmblem || isRim
        ? cellPick(x, yTop, z, t.brassHi, t.brassMid, t.brassLo)
        : cellPick(x, yTop, z, t.crimHi, t.crimMid, t.crimLo);
      const mat = isEmblem || isRim ? 'brass' : 'silk';
      record(x, yTop, z, col, mat, 'chest', z >= 0 ? 'CHEST' : 'BACK');
      record(x, yTop + 1, z, col, mat, 'chest', z >= 0 ? 'CHEST' : 'BACK');
    }
  }

  // Swallowtail heraldic banner streamer hanging cleanly outside right hip (x=19..21, y=82..102)
  for (let y = 82; y <= 102; y += 1) {
    const f = (102 - y) / 20;
    const xBase = 19 + (f > 0.5 ? 1 : 0);
    for (let dz = -4; dz <= 4; dz += 1) {
      if (y < 88 && Math.abs(dz) < (88 - y) * 0.65) continue;
      for (let dx = 0; dx <= 1; dx += 1) {
        const px = xBase + dx;
        const pz = -1 + dz;
        const isTrim = Math.abs(dz) === 4 || y <= 88;
        const isCenter = Math.abs(dz) <= 1 && y > 88;
        const col = isTrim
          ? cellPick(px, y, pz, t.brassHi, t.brassMid, t.brassLo)
          : (isCenter
            ? cellPick(px, y, pz, t.ivoryHi, t.ivoryMid, t.ivoryLo)
            : cellPick(px, y, pz, t.crimHi, t.crimMid, t.crimLo));
        record(px, y, pz, col, isTrim ? 'brass' : 'silk', 'spine', 'ABDOMEN');
      }
    }
  }

  const partGroups = new Map();
  for (const v of store.values()) {
    if (!partGroups.has(v.bone)) partGroups.set(v.bone, []);
    partGroups.get(v.bone).push(v);
  }
  const wearableParts = [...partGroups.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    dyePalette,
    voxels: [...store.values()],
    wearable: {
      id: BALDRIC_ID,
      name: BALDRIC_ID,
      voxelSizeMeters: V_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'shawl',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dyePalette, voxels, wearable } = generateBaldricVoxels(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }

  const g = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, { voxelSizeMeters: V_M, materialKeys: MATS });
  const mMap = { fabric: 1, silk: 2, brass: 3 };
  for (const v of voxels) {
    g.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mMap[v.material] || 1);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const handle = buildCraftAssetHandle(BALDRIC_ID, g, {
    lodLevel,
    id: BALDRIC_ID,
    entryId: BALDRIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'shawl',
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
