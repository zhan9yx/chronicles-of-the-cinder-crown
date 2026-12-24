/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_as_garment_silver_thread_monastic_cowl.js
 * Wave-27C V3 Hero Wearable Headwear (L2): Silver-Thread Monastic Cowl.
 * Open-faced pointed monastic hood with shoulder mantle and silver-thread embroidered border trim.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COWL_ID = 'c4_as_garment_silver_thread_monastic_cowl';
const UNIT_M = 0.01;
const CLEARANCE_M = 0.022;
const MATERIAL_PALETTE = Object.freeze(['fabric', 'silk', 'metal']);
const PRESERVE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COWL_ID,
  entryId: COWL_ID,
  label: 'Silver-Thread Monastic Cowl',
  labelZh: '银线修士风帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEARANCE_M,
  clearanceM: CLEARANCE_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE_REGIONS,
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveIndigoScheme(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x242c47);
  const slateTrim = normalizeHexNumber(src.secondary, 0x3b486f);
  const thread = normalizeHexNumber(src.metal ?? src.accent, 0xd4dbe8);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(slateTrim),
    accent: hexNumberToString(thread),
    metal: hexNumberToString(thread),
    indigoShades: [
      scaleLinearHex(indigo, 0.72),
      scaleLinearHex(indigo, 0.85),
      indigo,
      scaleLinearHex(indigo, 1.14),
      scaleLinearHex(indigo, 1.26),
    ],
    trimShades: [
      scaleLinearHex(slateTrim, 0.84),
      slateTrim,
      scaleLinearHex(slateTrim, 1.18),
    ],
    threadShades: [
      scaleLinearHex(thread, 0.78),
      scaleLinearHex(thread, 0.90),
      thread,
      scaleLinearHex(thread, 1.08),
    ],
  };
}

function shadePick(arr, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  const h = Math.abs((ix * 17 + iy * 31 + iz * 13) % 97);
  return arr[h % arr.length];
}

function assembleMonasticCowlVoxels(scheme) {
  const voxMap = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 146 || iy > 192) return;
    // Clear HeroBody skull ellipsoid and neck/chest core smoothly without slicing hood corners
    if (iy >= 157 && iy <= 183) {
      const sdx = (ix + 0.5) / 11.8;
      const sdz = (iz + 1.0) / 13.8;
      if (sdx * sdx + sdz * sdz < 1.0) return;
    }
    if (iy >= 172 && iy <= 189 && ix >= -15 && ix <= 14 && iz >= -6 && iz <= 2 && Math.abs(ix + 0.5) >= (iy >= 179 ? 6.0 : 9.0)) return;
    if (iy >= 149 && iy <= 156 && ix >= -6 && ix <= 5 && iz >= -8 && iz <= 3) return;
    if (iy <= 148 && ix >= -10 && ix <= 9 && iz >= -8 && iz <= 5) return;
    const bone = 'head';
    const region = 'HEAD';
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Shoulder mantle flaring gently outward above upper chest/neck (y=147..158)
  const cx = -0.5;
  const cz = -1.5;
  for (let y = 147; y <= 158; y += 1) {
    const t = (158 - y) / 11;
    const outerRx = 12.2 + t * 5.2;
    const outerRz = 11.4 + t * 4.4;
    const innerRx = Math.max(8.2, outerRx - 2.6);
    const innerRz = Math.max(7.6, outerRz - 2.6);
    for (let z = -19; z <= 15; z += 1) {
      for (let x = -19; x <= 18; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        const qIn = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;
        // Scalloped front notch for throat drape
        if (dz > 5 && y <= 148 && Math.abs(dx) < 3.0) continue;
        const isHem = y === 147 || (y === 148 && ((x + z) & 1) === 0);
        const isFrontEdge = dz > 4.5 && Math.abs(dx) <= 2.4;
        const isFold = Math.sin(Math.atan2(dz, dx) * 9) > 0.42;
        if (isHem) {
          put(x, y, z, shadePick(scheme.threadShades, x, y, z), 'metal');
        } else if (isFrontEdge) {
          put(x, y, z, shadePick(scheme.trimShades, x, y, z), 'silk');
        } else {
          const col = isFold ? scheme.indigoShades[0] : shadePick(scheme.indigoShades, x, y, z);
          put(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Hollow domed cowl wrapping head completely with wide open front face window (y=157..191)
  for (let y = 157; y <= 191; y += 1) {
    const f = (y - 157) / 34;
    const topT = y > 183 ? (y - 183) / 8 : 0;
    const sweepBack = y > 180 ? -Math.pow((y - 180) / 11, 1.3) * 4.5 : 0;
    const zCtr = -1.0 + sweepBack;
    const outerRx = y <= 183 ? 14.8 - f * 0.4 : 14.4 * (1 - topT * 0.62);
    const outerRz = y <= 183 ? 16.4 - f * 0.4 : 16.0 * (1 - topT * 0.48);
    const innerRx = Math.max(0, outerRx - 2.6);
    const innerRz = Math.max(0, outerRz - 2.6);
    const capSolid = y >= 184;
    for (let z = -26; z <= 17; z += 1) {
      for (let x = -17; x <= 16; x += 1) {
        const dx = x - cx;
        const dz = z - zCtr;
        const qOut = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        if (qOut > 1.0) continue;
        if (!capSolid) {
          const qIn = (dx / Math.max(1, innerRx)) ** 2 + (dz / Math.max(1, innerRz)) ** 2;
          if (qIn < 1.0) continue;
        }
        // Wide open front face window leaving eyes/brow/face clearly visible
        if (z > 1 && y >= 157 && y <= 175 && Math.abs(dx) < 8.8) continue;
        const browEdge = 176 + Math.max(0, (7 - Math.abs(dx)) * 0.5);
        if (z > 8 && y < browEdge && Math.abs(dx) < 9.0) continue;

        const isFaceBorder = z > 0 && y >= 157 && y <= 182 && (
          Math.abs(Math.abs(dx) - 9.4) <= 1.3 || (z > 7 && Math.abs(y - browEdge) <= 1.5 && Math.abs(dx) <= 10.2)
        );
        const isRidge = Math.abs(dx) <= 1.0 && z < -4 && y >= 168;
        const isWeave = (y + x) % 5 === 0 && !isFaceBorder;

        if (isFaceBorder) {
          put(x, y, z, shadePick(scheme.threadShades, x, y, z), 'metal');
        } else if (isRidge) {
          put(x, y, z, shadePick(scheme.trimShades, x, y, z), 'silk');
        } else {
          const col = isWeave ? scheme.indigoShades[1] : shadePick(scheme.indigoShades, x, y, z);
          put(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Sweeping pointed monastic tail behind the crown curving backward and down
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const tz = -11 - t * 14.0;
    const ty = 181 - t * 14.0 + Math.sin(t * Math.PI) * 3.5;
    const radX = Math.max(1.4, 4.6 * (1 - t * 0.70));
    const radY = Math.max(1.4, 3.8 * (1 - t * 0.65));
    for (let dy = -Math.ceil(radY); dy <= Math.ceil(radY); dy += 1) {
      for (let dx = -Math.ceil(radX); dx <= Math.ceil(radX); dx += 1) {
        if ((dx / radX) ** 2 + (dy / radY) ** 2 > 1.0) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(ty + dy);
        const pz = Math.round(tz);
        const isTipThread = s >= 16 || (Math.abs(dx) <= 0.6 && dy > 0);
        put(
          px,
          py,
          pz,
          isTipThread ? shadePick(scheme.threadShades, px, py, pz) : shadePick(scheme.indigoShades, px, py, pz),
          isTipThread ? 'metal' : 'fabric',
        );
      }
    }
  }

  // Silver throat clasp centered at front cowl collar
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy - 1.5) <= 2.1) {
        const px = Math.round(cx + dx);
        const py = 151 + dy;
        const pz = Math.round(10.0 + (Math.hypot(dx, dy - 1.5) < 1.1 ? 1 : 0));
        put(px, py, pz, shadePick(scheme.threadShades, px, py, pz), 'metal');
      }
    }
  }

  return [...voxMap.values()];
}

function buildWearableObject(voxels) {
  const headVox = [];
  const neckVox = [];
  for (const v of voxels) {
    if (v.bone === 'neck') neckVox.push(v);
    else headVox.push(v);
  }
  const wearableParts = [];
  if (headVox.length > 0) wearableParts.push({ bone: 'head', voxels: headVox });
  if (neckVox.length > 0) wearableParts.push({ bone: 'neck', voxels: neckVox });
  return {
    id: COWL_ID,
    name: COWL_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function voxelsToGrid(voxels, lodLevel) {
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
  const step = lodLevel >= 1 ? 2 : 1;
  const dimX = Math.max(4, Math.ceil((maxX - minX + 1) / step) + 2);
  const dimY = Math.max(4, Math.ceil((maxY - minY + 1) / step) + 2);
  const dimZ = Math.max(4, Math.ceil((maxZ - minZ + 1) / step) + 2);
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: UNIT_M * step,
    materialKeys: MATERIAL_PALETTE,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / step) + 1;
    const gy = Math.floor((v.y - minY) / step) + 1;
    const gz = Math.floor((v.z - minZ) / step) + 1;
    const matIdx = Math.max(1, MATERIAL_PALETTE.indexOf(v.material) + 1);
    grid.set(gx, gy, gz, v.color, matIdx);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const scheme = resolveIndigoScheme(o);
  const voxels = assembleMonasticCowlVoxels(scheme);
  const wearable = buildWearableObject(voxels);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const grid = voxelsToGrid(voxels, lodLevel);
  const metaCopy = { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M };
  const handle = buildCraftAssetHandle(COWL_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: COWL_ID,
    entryId: COWL_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEARANCE_M,
    clearanceM: CLEARANCE_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: metaCopy,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATERIAL_PALETTE,
    dyePalette: {
      primary: scheme.primary,
      secondary: scheme.secondary,
      accent: scheme.accent,
      metal: scheme.metal,
    },
    garmentMeta: metaCopy,
    meta: metaCopy,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
