/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hat_feathered_hunter.js
 * Wave-27C Hero Wearable v3 Handcrafted Headwear (L2, mountSlot: hat):
 * Feathered Hunter Hat.
 * Asymmetric pinched olive-felt brim dipping over the brow and upturned on the left,
 * hollow tapered crown with dark fur hatband, brass buckle, and tall crimson feather plume.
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

const HUNTER_ID = 'c6_rc_hat_feathered_hunter';
const CELL_M = 0.01;
const GAP_M = 0.024;
const HUNTER_MATS = Object.freeze(['fabric', 'fur', 'brass', 'feather']);
const SAFE_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HUNTER_ID,
  entryId: HUNTER_ID,
  label: 'Feathered Hunter Hat',
  labelZh: '羽饰猎人毡帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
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
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_PARTS,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hunterPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x2f3e2e);
  const pelt = normalizeHexNumber(s.secondary, 0x4b2f21);
  const plume = normalizeHexNumber(s.accent, 0xc8482f);
  const brass = normalizeHexNumber(s.metal, 0xdca944);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(plume),
    metal: hexNumberToString(brass),
    swatches: [
      moss,
      scaleLinearHex(moss, 0.72),
      scaleLinearHex(moss, 1.24),
      pelt,
      scaleLinearHex(pelt, 0.78),
      scaleLinearHex(pelt, 1.22),
      brass,
      scaleLinearHex(brass, 1.18),
      plume,
      scaleLinearHex(plume, 0.75),
      scaleLinearHex(plume, 1.28),
      scaleLinearHex(plume, 1.44),
    ],
  };
}

function weaveShade(baseHex, x, y, z) {
  const parity = ((x * 3 + y * 5 + z * 7) & 3);
  const scale = parity === 0 ? 0.92 : parity === 1 ? 0.98 : parity === 2 ? 1.03 : 1.09;
  return scaleLinearHex(baseHex, scale);
}

function sculptHunterHat(options) {
  const pal = hunterPalette(options);
  const sw = pal.swatches;
  const cx = -0.5;
  const cz = -1.0;
  const store = new Map();

  const write = (x, y, z, color, material) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    store.set(`${rx},${ry},${rz}`, {
      x: rx,
      y: ry,
      z: rz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Asymmetric pinched wide brim dipping over brow (+Z), upturned on left flank (-X)
  for (let z = -22; z <= 20; z += 1) {
    for (let x = -20; x <= 19; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const outer = (dx / 18.2) ** 2 + (dz / 19.8) ** 2;
      const inner = (dx / 11.6) ** 2 + (dz / 13.9) ** 2;
      if (outer > 1.0 || inner < 1.0) continue;
      const leftCurl = dx < 0 ? Math.min(6.5, (-dx - 9.0) * 0.55) : 0;
      const browDip = dz > 11.0 ? (dz - 11.0) * 0.28 : 0;
      const by = Math.round(175 + Math.max(0, leftCurl) - browDip);
      write(x, by, z, weaveShade(sw[0], x, by, z), 'fabric');
      write(x, by + 1, z, weaveShade(sw[1], x, by + 1, z), 'fabric');
    }
  }

  // Hollow tapered crown with fur hatband & brass buckle (y=175..191)
  for (let y = 175; y <= 191; y += 1) {
    const u = (y - 175) / 16;
    const rx = 13.5 - u * 2.6;
    const rz = 15.7 - u * 2.8;
    const isBand = y >= 177 && y <= 179;
    const isCap = y >= 189;
    for (let z = -18; z <= 16; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOuter = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (qOuter > 1.0) continue;
        if (!isCap) {
          const qInner = (dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2;
          if (qInner < 1.0) continue;
        }
        // Subtle hunter pinch crease along the very top
        if (y === 191 && Math.abs(dx) <= 1.2 && Math.abs(dz) <= 5.5) continue;
        const isBuckle = isBand && dx < -rx * 0.62 && Math.abs(dz) <= 2.1;
        if (isBuckle) {
          write(x, y, z, weaveShade(sw[6], x, y, z), 'brass');
        } else if (isBand) {
          write(x, y, z, weaveShade((x + z) % 2 === 0 ? sw[3] : sw[4], x, y, z), 'fur');
        } else {
          write(x, y, z, weaveShade(isCap ? sw[2] : sw[0], x, y, z), 'fabric');
        }
      }
    }
  }

  // Tall curved crimson-amber tapering feather plume anchored into left hatband
  for (let s = 0; s <= 24; s += 1) {
    const f = s / 24;
    const px = cx - 11.4 - f * 4.0;
    const py = 178.0 + f * 22.0;
    const pz = cz + 1.5 - Math.pow(f, 1.32) * 14.0;
    const halfW = Math.round(1.3 + Math.sin(f * Math.PI) * 1.6);
    for (let k = -halfW; k <= halfW; k += 1) {
      const fx = Math.round(px + (k < 0 ? 0 : 1));
      const fy = Math.round(py);
      const fz = Math.round(pz + k * 0.65);
      const base = f > 0.72 ? sw[11] : (f > 0.35 ? sw[10] : (k < 0 ? sw[9] : sw[8]));
      write(fx, fy, fz, weaveShade(base, fx, fy, fz), 'feather');
    }
    if (s <= 3) {
      write(Math.round(px + 1), Math.round(py), Math.round(pz), sw[7], 'brass');
    }
  }

  return { voxels: Array.from(store.values()), palette: pal };
}

function buildGridFromVoxels(voxels, decimate) {
  const step = decimate ? 2 : 1;
  const placed = new Map();
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const gx = Math.floor(v.x / step);
    const gy = Math.floor(v.y / step);
    const gz = Math.floor(v.z / step);
    const id = `${gx}:${gy}:${gz}`;
    if (placed.has(id)) continue;
    placed.set(id, { gx, gy, gz, color: v.color, material: v.material });
    if (gx < minX) minX = gx;
    if (gx > maxX) maxX = gx;
    if (gy < minY) minY = gy;
    if (gy > maxY) maxY = gy;
    if (gz < minZ) minZ = gz;
    if (gz > maxZ) maxZ = gz;
  }
  const grid = new VoxelCraftGrid(
    maxX - minX + 3,
    maxY - minY + 3,
    maxZ - minZ + 3,
    { voxelSizeMeters: CELL_M * step, materialKeys: HUNTER_MATS },
  );
  for (const p of placed.values()) {
    const matSlot = HUNTER_MATS.indexOf(p.material) + 1;
    grid.set(p.gx - minX + 1, p.gy - minY + 1, p.gz - minZ + 1, p.color, matSlot || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = sculptHunterHat(opts);
  const wearable = {
    id: HUNTER_ID,
    name: HUNTER_ID,
    voxelSizeMeters: CELL_M,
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
  const grid = buildGridFromVoxels(voxels, lodLevel === 1);
  const handle = buildCraftAssetHandle(HUNTER_ID, grid, {
    lodLevel,
    id: HUNTER_ID,
    entryId: HUNTER_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: HUNTER_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
