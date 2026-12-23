/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_horn_twin_buckle_trim.js
 * Wave-27C Hero Wearable v3 (L2, face_accessory/mask): Twin-Buckle Horn Trim Harness.
 * Symmetric tanned-hide jaw-to-brow harness joined by twin vertical cheek risers,
 * forged square iron buckles with brass tongues, and carved horn-tip keeper cuffs.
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

const TRIM_ID = 'c6_rc_horn_twin_buckle_trim';
const CELL_M = 0.01;
const GAP_M = 0.024;
const TRIM_MATS = Object.freeze(['fabric', 'iron', 'brass', 'plaster']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TRIM_ID,
  entryId: TRIM_ID,
  label: 'Twin-Buckle Horn Trim Harness',
  labelZh: '双扣角饰绑带',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveTrimPalette(raw) {
  const src = raw?.dyePalette && typeof raw.dyePalette === 'object' ? raw.dyePalette : {};
  const russet = normalizeHexNumber(src.primary, 0x704226);
  const horn = normalizeHexNumber(src.secondary, 0xdcd0b6);
  const brass = normalizeHexNumber(src.accent, 0xd4a442);
  const iron = normalizeHexNumber(src.metal, 0x5c636b);
  return {
    primary: hexNumberToString(russet),
    secondary: hexNumberToString(horn),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    sw: {
      hideHi: scaleLinearHex(russet, 1.22),
      hideMid: russet,
      hideLo: scaleLinearHex(russet, 0.72),
      hideDeep: scaleLinearHex(russet, 0.56),
      ironHi: scaleLinearHex(iron, 1.28),
      ironMid: iron,
      ironLo: scaleLinearHex(iron, 0.70),
      brassHi: scaleLinearHex(brass, 1.22),
      brassMid: brass,
      brassLo: scaleLinearHex(brass, 0.76),
      hornHi: scaleLinearHex(horn, 1.08),
      hornMid: horn,
      hornLo: scaleLinearHex(horn, 0.76),
    },
  };
}

function addEllipticalBand(store, cx, cz, rx, rz, yBase, height, paintFn) {
  const steps = 200;
  for (let s = 0; s < steps; s += 1) {
    const a = (s / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.sin(a) * rx);
    const z = Math.round(cz + Math.cos(a) * rz);
    for (let dy = 0; dy < height; dy += 1) {
      const y = yBase + dy;
      const [col, mat] = paintFn(s, a, x, y, z, dy);
      store.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: 'head', region: 'HEAD' });
    }
  }
}

function assembleHarnessVoxels(sw) {
  const store = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Upper brow strap connecting twin horn cuffs cleanly (guarantees single component)
  addEllipticalBand(store, cx, cz, 11.7, 13.5, 174, 2, (s, a, x, y, z, dy) => {
    if (s % 16 === 0 && dy === 1) return [sw.brassHi, 'brass'];
    if (s % 8 === 0) return [sw.ironHi, 'iron'];
    return [dy === 1 ? sw.hideHi : sw.hideMid, 'fabric'];
  });

  // Lower rear-to-jaw harness strap (open under nose? No, wraps chin/jawline cleanly outside maxZ=9)
  addEllipticalBand(store, cx, cz, 11.6, 13.2, 163, 2, (s, a, x, y, z, dy) => {
    if (Math.abs(Math.sin(a)) > 0.92 && dy === 0) return [sw.ironMid, 'iron'];
    if (s % 12 === 0 && dy === 1) return [sw.brassMid, 'brass'];
    return [dy === 0 ? sw.hideLo : sw.hideMid, 'fabric'];
  });

  // Twin vertical cheek risers, square forged buckles, and antler-tip horn cuffs
  for (const side of [-1, 1]) {
    const rx = side > 0 ? 11 : -12;
    const rz = 2;

    // Vertical strap linking lower strap (y=163) to upper brow strap (y=175)
    for (let y = 163; y <= 176; y += 1) {
      const shade = y % 3 === 0 ? sw.hideLo : (y % 3 === 1 ? sw.hideMid : sw.hideHi);
      put(rx, y, rz, shade, 'fabric');
      put(rx, y, rz - 1, sw.hideDeep, 'fabric');
      put(rx, y, rz + 1, shade, 'fabric');
    }

    // Twin horizontal anchor brackets joining riser seamlessly into upper & lower bands
    for (let dz = -2; dz <= 1; dz += 1) {
      put(rx, 164, rz + dz, sw.ironMid, 'iron');
      put(rx, 174, rz + dz, sw.ironMid, 'iron');
    }

    // Prominent forged square iron buckle with brass center prong on both cheeks
    const by = 168;
    const bx = rx + side;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const isEdge = Math.abs(dy) === 2 || Math.abs(dz) === 2;
        if (isEdge) {
          put(bx, by + dy, rz + dz, (dy === 2 || dz === 2) ? sw.ironHi : sw.ironLo, 'iron');
        } else if (dy === 0) {
          put(bx, by + dy, rz + dz, dz === 0 ? sw.brassHi : sw.brassMid, 'brass');
        } else if (dz === 0) {
          put(bx, by + dy, rz + dz, sw.hideDeep, 'fabric');
        }
      }
    }

    // Second smaller upper temple buckle collar holding the carved horn keeper
    const ty = 175;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 1; dz += 1) {
        const border = Math.abs(dy) === 1 || dz === -2 || dz === 1;
        put(bx, ty + dy, rz + dz, border ? sw.brassHi : sw.ironMid, border ? 'brass' : 'iron');
      }
    }

    // Twin carved plaster horn-tip keeper spurs curving upward & slightly backward
    for (let k = 0; k <= 8; k += 1) {
      const f = k / 8;
      const hx = bx + side * Math.round(f * 3.4);
      const hy = ty + 1 + k;
      const hz = rz - Math.round(f * 3.8);
      const isRing = k === 2 || k === 5;
      const thick = k <= 4 ? 1 : 0;
      for (let dx = -thick; dx <= thick; dx += 1) {
        for (let dz = -thick; dz <= thick; dz += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          if (isRing) {
            put(hx + dx, hy, hz + dz, k === 2 ? sw.brassLo : sw.ironHi, k === 2 ? 'brass' : 'iron');
          } else {
            put(hx + dx, hy, hz + dz, dz > 0 ? sw.hornHi : (dx * side < 0 ? sw.hornLo : sw.hornMid), 'plaster');
          }
        }
      }
    }
  }

  return [...store.values()];
}

function voxelsToGrid(voxels, skipOdd) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const vox = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: CELL_M,
    materialKeys: TRIM_MATS,
  });
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    if (skipOdd && (i % 2 === 1)) continue;
    const mi = TRIM_MATS.indexOf(v.material) + 1;
    vox.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return vox;
}

export function buildVisual(options = {}) {
  const raw = options && typeof options === 'object' ? options : {};
  const pal = resolveTrimPalette(raw);
  const voxels = assembleHarnessVoxels(pal.sw);

  const wearable = {
    id: TRIM_ID,
    name: TRIM_ID,
    voxelSizeMeters: CELL_M,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (raw.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = raw.lodLevel ?? raw.lod ?? 0;
  const grid = voxelsToGrid(voxels, lodLevel >= 1);
  const h = buildCraftAssetHandle(TRIM_ID, grid, {
    lodLevel,
    id: TRIM_ID,
    entryId: TRIM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...h,
    wearable,
    grid,
    materialKeys: TRIM_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
