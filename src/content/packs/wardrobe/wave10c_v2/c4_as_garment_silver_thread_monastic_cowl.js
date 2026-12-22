/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_as_garment_silver_thread_monastic_cowl.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Silver-Thread Monastic Cowl.
 * Open-faced pointed monastic hood & shoulder cowl embroidered with silver-thread geometric face trim.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SMC_ID = 'c4_as_garment_silver_thread_monastic_cowl';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'forged_metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SMC_ID,
  entryId: SMC_ID,
  label: 'Silver-Thread Monastic Cowl',
  labelZh: '银线修士风帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cowlPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const cloth = normalizeHexNumber(s.primary, 0x262b40);
  const silver = normalizeHexNumber(s.metal, 0xd4dbe8);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(scaleLinearHex(cloth, 0.68)),
    accent: hexNumberToString(silver),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x3a2a1e),
    c: { cloth, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = cowlPalette(o);
  const g = new VoxelCraftGrid(34, 34, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cCloth = makeScaledPaint('silk', pal.c.cloth, U, { blendBase: 0.42 });
  const cSilver = makeScaledPaint('metal', pal.c.silver, U, { blendBase: 0.22 });

  const cx = 17;
  const cz = 18;
  // Hollow draped monastic hood sloping backward to a pointed tail (y=4..30)
  for (let y = 4; y <= 30; y += 1) {
    const f = (y - 4) / 26;
    const zShift = f > 0.55 ? -(f - 0.55) * 14.0 : 0;
    const rx = f < 0.2 ? 13.8 - f * 8.0 : 12.6 - Math.max(0, f - 0.55) * 10.0;
    const rz = f < 0.2 ? 12.8 - f * 6.0 : 12.6 - Math.max(0, f - 0.55) * 8.0;
    for (let z = 2; z <= 35; z += 1) {
      for (let x = 2; x <= 32; x += 1) {
        const dx = x - cx;
        const dz = z - (cz + zShift);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (y < 28 && (dx / Math.max(2, rx - 2.2)) ** 2 + (dz / Math.max(2, rz - 2.2)) ** 2 < 1.0) continue;
        // Wide open front face window leaving head/face fully visible
        if (dz > 2 && y >= 7 && y <= 23 && Math.abs(dx) < 8.4) continue;
        const isFaceBorder = dz > 1 && y >= 6 && y <= 24 && Math.abs(Math.abs(dx) - 9.0) <= 1.1;
        const isHem = y === 4 || y === 5;
        g.set(x, y, z, isFaceBorder || isHem ? cSilver(x, y, z) : cCloth(x, y, z), isFaceBorder || isHem ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(SMC_ID, g, {
    lodLevel: lod,
    id: SMC_ID,
    entryId: SMC_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
