/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_hat_dawncrest_gilded_shako.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L2): Dawncrest Gilded Shako.
 * Tall hollow royal guard cylindrical shako with curved patent peak, gold braid, and upright plume.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DGS_ID = 'c9_sig_hat_dawncrest_gilded_shako';
const U = 0.01;
const OFF = 0.028;
const MATS = Object.freeze(['fabric', 'brass', 'feather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DGS_ID,
  entryId: DGS_ID,
  label: 'Dawncrest Gilded Shako',
  labelZh: '晨徽鎏金高筒礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1e2c48);
  const gold = normalizeHexNumber(s.metal, 0xd9a841);
  const plume = normalizeHexNumber(s.accent, 0xc93b3b);
  const pal = {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(plume),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x1f1c1a),
  };
  const g = new VoxelCraftGrid(32, 34, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', navy, U, { blendBase: 0.40 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cPlume = makeScaledPaint('feather', plume, U, { blendBase: 0.34 });
  const cx = 16;
  const cz = 16;

  // Hollow flared cylindrical shako body (y=3..23)
  for (let y = 3; y <= 23; y += 1) {
    const r = 10.6 + ((y - 3) / 20) * 1.4;
    for (let x = 2; x <= 30; x += 1) {
      for (let z = 2; z <= 30; z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r || (y < 21 && d < r - 2.2)) continue;
        const isGold = y <= 5 || y >= 21 || (y === 12 && z > cz + 8 && Math.abs(x - cx) <= 3);
        g.set(x, y, z, isGold ? cGold(x, y, z) : cNavy(x, y, z), isGold ? 2 : 1);
      }
    }
  }
  // Curved forward visor bill (y=3..4, z>26)
  for (let x = cx - 8; x <= cx + 8; x += 1) {
    for (let z = cz + 9; z <= cz + 15; z += 1) {
      if ((x - cx) ** 2 / 64 + (z - (cz + 9)) ** 2 / 36 <= 1.0) g.set(x, 3, z, cNavy(x, 3, z), 1);
    }
  }
  // Upright crimson front plume
  for (let py = 22; py <= 32; py += 1) {
    for (let ox = -1; ox <= 1; ox += 1) g.set(cx + ox, py, cz + 10, cPlume(cx + ox, py, cz + 10), 3);
  }

  const handle = buildCraftAssetHandle(DGS_ID, g, {
    lodLevel: lod, id: DGS_ID, entryId: DGS_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
