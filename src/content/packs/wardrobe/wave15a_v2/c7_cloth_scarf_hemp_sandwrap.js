/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_scarf_hemp_sandwrap.js
 * Hero Wearable v3 (upper_outfit / outer_top, L3): Hemp Sandwrap Scarf.
 * Sun-bleached coarse hemp desert sandwrap coiled in layered diagonal wraps around the neck
 * and upper chest, pinned with a carved timber toggle and accented with turquoise woven stripes.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SAND_ID = 'c7_cloth_scarf_hemp_sandwrap';
const CELL_M = 0.01;
const SAND_MATS = Object.freeze(['fabric', 'silk', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SAND_ID,
  entryId: SAND_ID,
  label: 'Hemp Sandwrap Scarf',
  labelZh: '粗麻防沙围巾',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'shawl',
  mountSlots: Object.freeze(['shawl']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  materialKeys: SAND_MATS,
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['chest', 'neck']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sandPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hemp = normalizeHexNumber(d.primary, 0xd8c196);
  const dune = normalizeHexNumber(d.secondary, 0xb89668);
  const turq = normalizeHexNumber(d.accent, 0x2c8c8e);
  const wood = normalizeHexNumber(d.leather, 0x5c3c24);

  return {
    publicPal: {
      primary: hexNumberToString(hemp),
      secondary: hexNumberToString(dune),
      accent: hexNumberToString(turq),
      metal: hexNumberToString(wood),
    },
    h: {
      hempHi: scaleLinearHex(hemp, 1.07),
      hempMid: hemp,
      hempLo: scaleLinearHex(hemp, 0.80),
      duneHi: scaleLinearHex(dune, 1.08),
      duneMid: dune,
      duneLo: scaleLinearHex(dune, 0.78),
      turqHi: scaleLinearHex(turq, 1.15),
      turqMid: turq,
      turqLo: scaleLinearHex(turq, 0.74),
      woodHi: scaleLinearHex(wood, 1.18),
      woodMid: wood,
      woodLo: scaleLinearHex(wood, 0.75),
    },
  };
}

function weaveTone(x, y, z, hi, mid, lo) {
  const band = (Math.floor(x / 3) + Math.floor(y / 2) * 2 + Math.floor(z / 3)) % 3;
  if (band === 0) return hi;
  if (band === 1) return mid;
  return lo;
}

function sculptSandwrap(opts) {
  const { publicPal, h } = sandPalette(opts);
  const cells = new Map();

  const emit = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const safeBone = bone === 'neck' ? 'chest' : bone;
    const safeRegion = safeBone === 'chest' ? (iz >= 0 ? 'CHEST' : 'BACK') : region;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: safeBone, region: safeRegion });
  };

  // Multi-coil desert neck cowl wrapping neck (y=148..155) clearing neck and jaw
  for (let y = 148; y <= 155; y += 1) {
    const fy = (y - 148) / 7;
    const swell = Math.sin(fy * Math.PI) * 1.6;
    const rx = 11.4 + swell;
    const rz = 9.4 + swell * 0.8;
    const cnt = 88;
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ripple = Math.sin(a * 3 + fy * 4.2) * 0.55;
      for (let t = 0; t < 2; t += 1) {
        const px = -0.5 + ca * (rx + ripple + t);
        const pz = -2.2 + sa * (rz + ripple + t);
        const isStripe = y === 150 || y === 154;
        const isPin = sa > 0.72 && y >= 149 && y <= 153 && Math.abs(px - 3) <= 2;
        const col = isPin
          ? weaveTone(px, y, pz, h.woodHi, h.woodMid, h.woodLo)
          : (isStripe
            ? weaveTone(px, y, pz, h.turqHi, h.turqMid, h.turqLo)
            : weaveTone(px, y, pz, h.hempHi, h.hempMid, h.hempLo));
        const mat = isPin ? 'timber' : (isStripe ? 'silk' : 'fabric');
        emit(px, y, pz, col, mat, 'neck', 'NECK');
      }
    }
  }

  // Asymmetric diagonal shoulder wrap draping over upper chest and back (y=126..148)
  for (let y = 126; y <= 148; y += 1) {
    const f = (148 - y) / 22;
    const rx = y >= 145 ? 15.8 + (148 - y) * 1.2 : 19.6 + f * 0.8;
    const rz = y >= 145 ? 9.8 + (148 - y) * 0.9 : 12.6 + f * 0.8;
    const cnt = 124;
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Asymmetric nomad drape: longer on right-front chest and left-back shoulder
      const floor = 126 + Math.max(0, (ca * 0.55 - sa * 0.45) * 14.0 + 3.0);
      if (y < floor) continue;
      // Keep armhole areas strictly clear of upper arms (y < 143 and |x| > 15.5)
      const px0 = -0.5 + ca * rx;
      if (y <= 143 && Math.abs(px0) > 15.5 && Math.abs(sa) < 0.72) continue;

      for (let t = 0; t < 2; t += 1) {
        const px = -0.5 + ca * (rx + t);
        const pz = -1.2 + sa * (rz + t);
        if (y <= 143 && Math.abs(px) > 15.5 && Math.abs(pz + 1.2) < 9.5) continue;
        const isStripe = y === 133 || y === 139 || Math.abs(y - floor) < 1.6;
        const useDune = ((Math.floor(a * 4) + Math.floor(y / 3)) % 2) === 0;
        const col = isStripe
          ? weaveTone(px, y, pz, h.turqHi, h.turqMid, h.turqLo)
          : (useDune
            ? weaveTone(px, y, pz, h.duneHi, h.duneMid, h.duneLo)
            : weaveTone(px, y, pz, h.hempHi, h.hempMid, h.hempLo));
        const mat = isStripe ? 'silk' : 'fabric';
        const reg = pz >= 0 ? 'CHEST' : 'BACK';
        emit(px, y, pz, col, mat, 'chest', reg);
      }
    }
  }

  // Carved diagonal timber toggle pin on right chest coil
  for (let d = -3; d <= 3; d += 1) {
    emit(3 + d, 151 + Math.round(d * 0.35), 9, h.woodHi, 'timber', 'neck', 'NECK');
    emit(3 + d, 152 + Math.round(d * 0.35), 9, h.woodMid, 'timber', 'neck', 'NECK');
  }

  // Trailing fringed sandwrap tail draped down left back shoulder (y=105..144)
  for (let y = 105; y <= 144; y += 1) {
    const sway = Math.sin((144 - y) * 0.14) * 1.5;
    const bone = y >= 116 ? 'chest' : 'spine';
    const isFringe = y <= 109;
    for (let dx = -4; dx <= 4; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 1) continue;
      const px = -6 + dx + sway;
      const pz = y >= 116 ? -14 : -13;
      const isBand = y <= 112 || y === 124 || y === 136;
      const col = isBand
        ? weaveTone(px, y, pz, h.turqHi, h.turqMid, h.turqLo)
        : weaveTone(px, y, pz, h.hempHi, h.hempMid, h.hempLo);
      const mat = isBand ? 'silk' : 'fabric';
      emit(px, y, pz, col, mat, bone, 'BACK');
      emit(px, y, pz - 1, col, mat, bone, 'BACK');
    }
  }

  const buckets = new Map();
  for (const v of cells.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }

  return {
    dyePalette: publicPal,
    voxels: [...cells.values()],
    wearable: {
      id: SAND_ID,
      name: SAND_ID,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'shawl',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: _d2FilterSeamParts([...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }))),
    },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dyePalette, voxels, wearable } = sculptSandwrap(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
  let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < mnX) mnX = v.x;
    if (v.y < mnY) mnY = v.y;
    if (v.z < mnZ) mnZ = v.z;
    if (v.x > mxX) mxX = v.x;
    if (v.y > mxY) mxY = v.y;
    if (v.z > mxZ) mxZ = v.z;
  }

  const grid = new VoxelCraftGrid(mxX - mnX + 3, mxY - mnY + 3, mxZ - mnZ + 3, {
    voxelSizeMeters: CELL_M,
    materialKeys: SAND_MATS,
  });
  const matId = { fabric: 1, silk: 2, timber: 3 };
  for (const v of voxels) {
    grid.set(v.x - mnX + 1, v.y - mnY + 1, v.z - mnZ + 1, v.color, matId[v.material] || 1);
  }

  const handle = buildCraftAssetHandle(SAND_ID, grid, {
    lodLevel,
    id: SAND_ID,
    entryId: SAND_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'shawl',
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: SAND_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-20,144,-2","-21,144,-2","19,144,-2","20,144,-1","20,144,-2"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
