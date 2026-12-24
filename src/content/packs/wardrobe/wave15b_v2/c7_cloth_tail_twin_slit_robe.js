/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_tail_twin_slit_robe.js
 * Hero Wearable v3 Lower Outfit (L2, outer_bottom): Twin-Slit Ceremonial Robe Skirt.
 * Indigo-slate ceremonial lower robe with full-length scalloped front & rear split panels,
 * frosted forged-metal slit piping, vertical slate stole stripe, and clasped midnight sash.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_ID = 'c7_cloth_tail_twin_slit_robe';
const CELL_M = 0.01;
const ROBE_MATS = Object.freeze(['silk', 'fabric', 'forged_metal']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Twin-Slit Ceremonial Robe Skirt',
  labelZh: '双开衩仪典长袍裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  voxelSizeMeters: CELL_M,
  materialId: 'silk',
  expectedConnectedComponents: 1,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  occludesBodyRegions: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cssColor(n) {
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0');
}

function blockPick(x, y, z, arr) {
  const bx = x >> 1;
  const by = y >> 1;
  const bz = z >> 1;
  return arr[((bx * 5 + by * 11 + bz * 17) & 0x7fffffff) % arr.length];
}

function makeRobeColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(dp.primary, 0x2d3f66);
  const frost = normalizeHexNumber(dp.secondary, 0xc5cedb);
  const slate = normalizeHexNumber(dp.accent, 0x4b6491);
  const sash = normalizeHexNumber(dp.leather, 0x262f42);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(frost),
    accent: hexNumberToString(slate),
    metal: hexNumberToString(frost),
    leather: hexNumberToString(sash),
    indigo: [scaleLinearHex(indigo, 0.68), scaleLinearHex(indigo, 0.85), indigo, scaleLinearHex(indigo, 1.18)],
    slate: [scaleLinearHex(slate, 0.82), slate, scaleLinearHex(slate, 1.18)],
    frost: [scaleLinearHex(frost, 0.82), frost, scaleLinearHex(frost, 1.10)],
    sash: [scaleLinearHex(sash, 0.78), sash, scaleLinearHex(sash, 1.24)],
  };
}

function constructRobeWearable(opts) {
  const pal = makeRobeColors(opts);
  const store = new Map();
  const CANON_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const emit = (x, y, z, col, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: col & 0xffffff, material, bone, region: CANON_REGION[bone] || region });
  };

  // Midnight waist sash with forged-metal clasp & trim (pelvis y=88..99)
  for (let y = 88; y <= 99; y += 1) {
    const rx = y >= 94 ? 20.8 : 22.0 + (94 - y) * 0.25;
    const rz = y >= 94 ? 12.8 : 13.4 + (94 - y) * 0.65;
    for (let i = 0; i < 180; i += 1) {
      const ang = (i / 180) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let w = 0; w < 2; w += 1) {
        const px = -0.5 + ca * (rx - w * 1.0);
        const pz = -0.9 + sa * (rz - w * 1.0);
        const isClasp = sa > 0.75 && Math.abs(px + 0.5) <= 2.4 && y >= 91 && y <= 97;
        const isEdge = y === 88 || y === 99;
        if (isClasp || isEdge) {
          emit(px, y, pz, blockPick(px, y, pz, pal.frost), 'forged_metal', 'pelvis', 'robe_clasp');
        } else {
          emit(px, y, pz, blockPick(px, y, pz, pal.sash), 'fabric', 'pelvis', 'robe_sash');
        }
      }
    }
  }

  // Twin-slit ankle-grazing front & rear ceremonial robe panels (y=20..87)
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? -1 : 0;
    const xOuterBase = side < 0 ? -20 : 19;
    for (let y = 20; y <= 87; y += 1) {
      const t = (87 - y) / 67;
      const bone = y >= 45 ? (side < 0 ? 'thigh.L' : 'thigh.R') : (side < 0 ? 'shin.L' : 'shin.R');
      const expand = Math.round(t * 4.0);
      const xStart = side < 0 ? xOuterBase - expand : xInner;
      const xEnd = side < 0 ? xInner : xOuterBase + expand;

      // Front panel (drapes outside thigh/shin anterior face with subtle flare)
      const zFront = Math.round(12.8 + t * 1.2 - (y < 45 ? (45 - y) * 0.08 : 0));
      // Rear panel (drapes outside glute/calf posterior face)
      const zBack = Math.round(-12.4 - t * 2.8);

      for (let x = xStart; x <= xEnd; x += 1) {
        const atOuterEdge = side < 0 ? (x <= xStart + 1) : (x >= xEnd - 1);
        const atMidSlit = y <= 76 && (side < 0 ? x >= -2 : x <= 1);
        const isScallopFront = y < 24 && Math.abs(x + 0.5) > 12;
        const isFrontStole = Math.abs(x + 0.5) <= 4.2;
        const isHemBand = y <= 24 || (y >= 26 && y <= 27 && ((x >> 1) % 2 === 0));

        if (!isScallopFront) {
          let mat = 'silk';
          let col = blockPick(x, y, zFront, pal.indigo);
          if (atOuterEdge || atMidSlit || isHemBand) {
            mat = 'forged_metal';
            col = blockPick(x, y, zFront, pal.frost);
          } else if (isFrontStole) {
            mat = 'silk';
            col = blockPick(x, y, zFront, pal.slate);
          }
          emit(x, y, zFront, col, mat, bone, 'front_robe');
          emit(x, y, zFront - 1, blockPick(x, y, zFront - 1, pal.sash), 'fabric', bone, 'front_lining');
        }

        let bMat = 'silk';
        let bCol = blockPick(x, y, zBack, pal.indigo);
        if (atOuterEdge || atMidSlit || y <= 23) {
          bMat = 'forged_metal';
          bCol = blockPick(x, y, zBack, pal.frost);
        } else if (Math.abs(x + 0.5) <= 2.5) {
          bMat = 'silk';
          bCol = blockPick(x, y, zBack, pal.slate);
        }
        emit(x, y, zBack, bCol, bMat, bone, 'rear_robe');
        emit(x, y, zBack + 1, blockPick(x, y, zBack + 1, pal.sash), 'fabric', bone, 'rear_lining');
      }

      // Close lateral seam above slit start (y=77..87) to keep solid hip join
      if (y >= 77) {
        const px = side < 0 ? xStart : xEnd;
        for (let z = zBack; z <= zFront; z += 1) {
          const isSlitRim = y === 77 || y === 78;
          emit(px, y, z, blockPick(px, y, z, isSlitRim ? pal.frost : pal.indigo), isSlitRim ? 'forged_metal' : 'silk', bone, 'hip_seam');
          emit(px - side, y, z, blockPick(px - side, y, z, pal.sash), 'fabric', bone, 'hip_seam_in');
        }
      }
    }
  }

  const partsMap = new Map();
  for (const v of store.values()) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  const wearable = {
    id: ROBE_ID,
    name: 'Twin-Slit Ceremonial Robe Skirt',
    voxelSizeMeters: CELL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...partsMap.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...store.values()] };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = constructRobeWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, { voxelSizeMeters: CELL_M, materialKeys: ROBE_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mIdx = Math.max(1, ROBE_MATS.indexOf(v.material) + 1);
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mIdx);
  }
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
