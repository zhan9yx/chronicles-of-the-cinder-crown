/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_farm_straw_sunhat.js
 * Wave-27C Headwear v3 (hat, L2): Woven Straw Sunhat.
 * Broad gently arching golden thatch brim, shallow hollow flat-top crown,
 * teal silk ribbon band with rear knotted bow tails, and a tucked foliage sprig.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_wzone_farm_straw_sunhat';
const VOXEL_M = 0.01;
const MATS = Object.freeze(['thatch', 'silk', 'foliage']);
const HEAD_CX = -0.5;
const HEAD_CZ = -1.0;

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Woven Straw Sunhat',
  labelZh: '农田宽边草帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  mountSlot: 'hat',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'thatch',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(baseHex, delta) {
  const r = Math.max(0, Math.min(255, ((baseHex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function buildSunhatPalette(opts) {
  const p = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const straw = normalizeHexNumber(p.primary, 0xd8b86a);
  const ribbon = normalizeHexNumber(p.secondary, 0x2a6d7b);
  const leaf = normalizeHexNumber(p.accent, 0x5c8b47);
  return {
    primary: hexNumberToString(straw),
    secondary: hexNumberToString(ribbon),
    accent: hexNumberToString(leaf),
    raw: { straw, ribbon, leaf },
  };
}

function weaveNoise(x, y, z) {
  const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return h - Math.floor(h);
}

function generateSunhatVoxels(raw) {
  const map = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Broad gently arched golden thatch brim (y=174..176 outer slope, hollow inner cavity clear of head)
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const ex = dx / 12.0;
      const ez = dz / 14.0;
      const eInner = Math.hypot(ex, ez);
      const rOuter = Math.hypot(dx / 23.2, dz / 24.0);
      if (eInner < 0.99 || rOuter > 1.0) continue;

      const x = Math.round(HEAD_CX + dx);
      const z = Math.round(HEAD_CZ + dz);
      const radial = Math.max(0, Math.min(1, (rOuter - 0.48) / 0.52));
      const wave = Math.sin(Math.atan2(dz, dx) * 6) * 0.45 * radial;
      const by = Math.round(176 - radial * 2.1 + wave);
      const ringDark = Math.round(Math.hypot(dx, dz)) % 3 === 0;
      const weaveCheck = ((Math.abs(x) + Math.abs(z)) & 1) === 0;
      const tone = (ringDark ? -14 : 6) + (weaveCheck ? 4 : -6) + Math.round((weaveNoise(x, by, z) - 0.5) * 12);
      const col = shadeHex(raw.straw, tone);

      put(x, by, z, col, 'thatch');
      if (rOuter > 0.91 || eInner < 1.12) {
        put(x, by + 1, z, shadeHex(raw.straw, tone + 8), 'thatch');
      } else {
        put(x, by + 1, z, shadeHex(raw.straw, tone + 3), 'thatch');
      }
      // Subtle stitched dark-gold edge trim
      if (rOuter > 0.955) {
        put(x, by, z, shadeHex(raw.straw, -32), 'thatch');
      }
    }
  }

  // Hollow woven crown wrapping cleanly outside head bounds (y=176..187)
  for (let y = 176; y <= 187; y += 1) {
    const t = (y - 176) / 11;
    const rx = 13.4 - t * 1.4;
    const rz = 15.4 - t * 1.5;
    const isBand = y >= 178 && y <= 180;
    const isTop = y >= 186;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const dOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (dOut > 1.0) continue;
        const dIn = (dx / (rx - 1.5)) ** 2 + (dz / (rz - 1.5)) ** 2;
        if (!isTop && dIn < 1.0) continue;
        // Indent crown center slightly like a classic flat-top farmer hat
        if (isTop && y === 187 && dOut < 0.42) continue;

        const x = Math.round(HEAD_CX + dx);
        const z = Math.round(HEAD_CZ + dz);
        const n = Math.round((weaveNoise(x, y, z) - 0.5) * 14);
        if (isBand) {
          const silkTone = (y === 179 ? 10 : -8) + n;
          put(x, y, z, shadeHex(raw.ribbon, silkTone), 'silk');
        } else {
          const stripe = y % 2 === 0 ? 7 : -9;
          const sunFade = isTop ? 12 : 0;
          put(x, y, z, shadeHex(raw.straw, stripe + sunFade + n), 'thatch');
        }
      }
    }
  }

  // Knotted teal silk bow and short hanging tails on rear of crown (z=-15..-19)
  const knotZ = -16;
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oy = 178; oy <= 180; oy += 1) {
      put(ox, oy, knotZ, shadeHex(raw.ribbon, oy === 179 ? 18 : -10), 'silk');
    }
  }
  for (const dir of [-1, 1]) {
    for (let s = 2; s <= 5; s += 1) {
      put(dir * s, 179 + (s >= 4 ? 1 : 0), knotZ - 1, shadeHex(raw.ribbon, 12 - s * 2), 'silk');
      put(dir * s, 178, knotZ - 1, shadeHex(raw.ribbon, -12), 'silk');
    }
    for (let d = 1; d <= 5; d += 1) {
      const tx = dir * (1 + Math.floor(d * 0.45));
      const ty = 178 - d;
      const tz = knotZ - 1 - (d >= 3 ? 1 : 0);
      put(tx, ty, tz, shadeHex(raw.ribbon, 6 - d * 3), 'silk');
      put(tx, ty, tz + 1, shadeHex(raw.ribbon, -8 - d * 2), 'silk');
    }
  }

  // Small botanical herb/wheat sprig tucked into the right side of the teal ribbon
  const sprigPts = [
    [11, 179, -2], [12, 180, -3], [12, 181, -4], [12, 182, -5],
    [13, 183, -6], [13, 184, -7], [13, 182, -4], [12, 183, -4],
    [12, 180, 0], [12, 181, 1], [12, 182, 2],
  ];
  sprigPts.forEach(([sx, sy, sz], i) => {
    const col = i < 8 ? shadeHex(raw.leaf, (i % 3) * 10 - 6) : shadeHex(raw.straw, 22 - i * 2);
    put(sx, sy, sz, col, i < 8 ? 'foliage' : 'thatch');
  });

  return [...map.values()];
}

function buildWearableSpec(voxels) {
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function voxelsToGrid(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 1;
  const step = lodLevel >= 1 ? 2 : 1;
  const sx = Math.ceil((maxX - minX + 1 + pad * 2) / step);
  const sy = Math.ceil((maxY - minY + 1 + pad * 2) / step);
  const sz = Math.ceil((maxZ - minZ + 1 + pad * 2) / step);
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * step,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX + pad) / step);
    const gy = Math.floor((v.y - minY + pad) / step);
    const gz = Math.floor((v.z - minZ + pad) / step);
    const matIdx = MATS.indexOf(v.material) + 1;
    grid.set(gx, gy, gz, v.color, matIdx > 0 ? matIdx : 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = buildSunhatPalette(opts);
  const voxels = generateSunhatVoxels(pal.raw);
  const wearable = buildWearableSpec(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'thatch',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
