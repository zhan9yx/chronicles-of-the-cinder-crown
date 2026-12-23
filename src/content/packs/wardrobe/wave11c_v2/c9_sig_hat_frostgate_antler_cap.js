/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_hat_frostgate_antler_cap.js
 * Wave-27C Headwear v3 (hat, L2): Frostgate Antler Cap.
 * Plush snow-wolf fur-rimmed northern ranger cap with short rounded ear-flaps,
 * quilted fabric dome, and wide symmetrical branching pale timber antlers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAP_SLUG = 'c9_sig_hat_frostgate_antler_cap';
const METER = 0.01;
const MAT_KEYS = Object.freeze(['fur', 'fabric', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAP_SLUG,
  entryId: CAP_SLUG,
  label: 'Frostgate Antler Cap',
  labelZh: '霜关鹿角毛绒猎帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  mountSlot: 'hat',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: METER,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function offsetColor(base, delta) {
  const rr = Math.min(255, Math.max(0, ((base >> 16) & 255) + delta));
  const gg = Math.min(255, Math.max(0, ((base >> 8) & 255) + delta));
  const bb = Math.min(255, Math.max(0, (base & 255) + delta));
  return (rr << 16) | (gg << 8) | bb;
}

function hashVal(a, b, c) {
  const n = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
  return ((n >>> 0) % 100) / 100;
}

function growBranch(emit, pts, baseColor) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0, r0] = pts[i];
    const [x1, y1, z1, r1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      const rad = r0 + (r1 - r0) * t;
      const ri = Math.round(rad);
      for (let ox = -ri; ox <= ri; ox += 1) {
        for (let oy = -ri; oy <= ri; oy += 1) {
          for (let oz = -ri; oz <= ri; oz += 1) {
            if (Math.hypot(ox, oy, oz) > rad + 0.35) continue;
            const d = Math.round((t - 0.5) * 24) + (oy > 0 ? 10 : -8);
            emit(Math.round(px + ox), Math.round(py + oy), Math.round(pz + oz), offsetColor(baseColor, d), 'timber');
          }
        }
      }
    }
  }
}

function buildAntlerCapVoxels(furHex, hideHex, antlerHex) {
  const out = new Map();
  const cx = -0.5;
  const cz = -1.0;
  const emit = (x, y, z, color, material) => {
    out.set(`${x},${y},${z}`, { x, y, z, color, material, bone: 'head', region: 'HEAD' });
  };

  // Thick plush fur rim encircling brow & temples (y=173..177)
  for (let y = 173; y <= 177; y += 1) {
    const belly = Math.sin(((y - 173) / 4) * Math.PI) * 1.1;
    const rx = 13.0 + belly;
    const rz = 15.0 + belly;
    for (let x = -15; x <= 14; x += 1) {
      for (let z = -17; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rx, dz / rz);
        const dIn = Math.hypot(dx / 11.4, dz / 13.4);
        if (dOut > 1.0 || dIn < 1.0) continue;
        // Slight front dip/raise over eyes
        if (y === 173 && dz > 10 && Math.abs(dx) < 5) continue;
        const puff = Math.round((hashVal(x, y, z) - 0.5) * 22);
        const shade = (y >= 176 ? 10 : -8) + puff;
        emit(x, y, z, offsetColor(furHex, shade), 'fur');
      }
    }
  }

  // Short rounded ear-flaps hanging cleanly outside HeroBody ears (y=167..173)
  for (const dir of [-1, 1]) {
    for (let y = 167; y <= 173; y += 1) {
      const f = (y - 167) / 6;
      const zSpan = Math.round(2.4 + Math.sin(f * Math.PI) * 1.4);
      for (let oz = -zSpan; oz <= zSpan; oz += 1) {
        const fx = Math.round(cx + dir * 12.1);
        const fz = Math.round(cz + oz);
        const outerCol = offsetColor(hideHex, (oz % 2 === 0 ? 8 : -6));
        const innerCol = offsetColor(furHex, Math.round((hashVal(fx, y, fz) - 0.5) * 18));
        emit(fx + dir, y, fz, innerCol, 'fur');
        emit(fx, y, fz, outerCol, 'fabric');
      }
    }
  }

  // Quilted northern ranger fabric dome (y=177..188, hollow cavity over head)
  for (let y = 177; y <= 188; y += 1) {
    const f = (y - 177) / 11;
    const rx = 12.9 - f * f * 5.0;
    const rz = 14.9 - f * f * 5.4;
    const closed = y >= 185;
    for (let x = -14; x <= 13; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rx, dz / rz);
        if (dOut > 1.0) continue;
        const dIn = Math.hypot(dx / (rx - 1.5), dz / (rz - 1.5));
        if (!closed && dIn < 1.0) continue;
        const seam = Math.abs(dx) < 0.8 || Math.abs(dz) < 0.8;
        const grain = Math.round((hashVal(x, y, z) - 0.5) * 12);
        const col = seam ? offsetColor(hideHex, -18 + grain) : offsetColor(hideHex, Math.round(f * 14) + grain);
        emit(x, y, z, col, 'fabric');
      }
    }
  }

  // Symmetrical branching stag antlers (anchored solidly inside fabric/fur collar)
  for (const s of [-1, 1]) {
    // Main sweeping antler beam
    growBranch(emit, [
      [cx + s * 11.2, 179, cz + 0.5, 1.2],
      [cx + s * 14.0, 182, cz + 0.0, 1.1],
      [cx + s * 18.5, 187, cz - 1.0, 0.9],
      [cx + s * 22.5, 194, cz + 0.5, 0.7],
      [cx + s * 21.5, 200, cz + 2.5, 0.45],
    ], antlerHex);
    // Lower brow tine sweeping slightly forward
    growBranch(emit, [
      [cx + s * 14.2, 183, cz + 0.0, 0.85],
      [cx + s * 16.0, 186, cz + 3.8, 0.6],
      [cx + s * 15.2, 190, cz + 5.6, 0.4],
    ], antlerHex);
    // Mid vertical tine
    growBranch(emit, [
      [cx + s * 18.5, 187, cz - 1.0, 0.75],
      [cx + s * 17.8, 193, cz - 0.2, 0.55],
      [cx + s * 16.8, 197, cz + 0.8, 0.35],
    ], antlerHex);
    // Upper rear spur tine
    growBranch(emit, [
      [cx + s * 22.0, 193, cz + 0.2, 0.65],
      [cx + s * 24.0, 197, cz - 2.2, 0.4],
    ], antlerHex);
  }

  return [...out.values()];
}

function voxelsToCraftGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
  for (const v of voxels) {
    if (v.x < bx0) bx0 = v.x;
    if (v.x > bx1) bx1 = v.x;
    if (v.y < by0) by0 = v.y;
    if (v.y > by1) by1 = v.y;
    if (v.z < bz0) bz0 = v.z;
    if (v.z > bz1) bz1 = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.ceil((bx1 - bx0 + 3) / step),
    Math.ceil((by1 - by0 + 3) / step),
    Math.ceil((bz1 - bz0 + 3) / step),
    { voxelSizeMeters: METER * step, materialKeys: MAT_KEYS },
  );
  for (const v of voxels) {
    const mIdx = MAT_KEYS.indexOf(v.material) + 1;
    grid.set(
      Math.floor((v.x - bx0 + 1) / step),
      Math.floor((v.y - by0 + 1) / step),
      Math.floor((v.z - bz0 + 1) / step),
      v.color,
      mIdx,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x564132);
  const fur = normalizeHexNumber(src.secondary, 0xd9d2c5);
  const antler = normalizeHexNumber(src.accent, 0xcfbc9d);
  const dyePalette = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(fur),
    accent: hexNumberToString(antler),
  };

  const voxels = buildAntlerCapVoxels(fur, hide, antler);
  const wearable = {
    id: CAP_SLUG,
    name: CAP_SLUG,
    voxelSizeMeters: METER,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(CAP_SLUG, grid, {
    lodLevel,
    id: CAP_SLUG,
    entryId: CAP_SLUG,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'fur',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: METER },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: METER },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: METER },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
