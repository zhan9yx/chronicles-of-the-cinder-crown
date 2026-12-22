/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_plumevine_hunthat.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L2): Lizardfolk Plumevine Hunthat.
 * Hollow woven marsh-vine hunter cap crowned by a tall sweeping fan of teal-gold feathers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LPH_ID = 'c11_wdb_lizardfolk_plumevine_hunthat';
const U = 0.01;
const OFF = 0.028;
const MATS = Object.freeze(['fabric', 'feather', 'bone']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LPH_ID,
  entryId: LPH_ID,
  label: 'Lizardfolk Plumevine Hunthat',
  labelZh: '蜥蜴人羽藤猎冠',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const vine = normalizeHexNumber(s.primary, 0x4f6b3a);
  const plume = normalizeHexNumber(s.secondary, 0x2c8c84);
  const bone = normalizeHexNumber(s.accent, 0xe2d8be);
  const pal = {
    primary: hexNumberToString(vine),
    secondary: hexNumberToString(plume),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(0x8a7d65),
    leather: hexNumberToString(0x4b3827),
  };
  const g = new VoxelCraftGrid(32, 28, 34, { voxelSizeMeters: U, materialKeys: MATS });
  const cVine = makeScaledPaint('thatch', vine, U, { blendBase: 0.38 });
  const cPlume = makeScaledPaint('feather', plume, U, { blendBase: 0.32 });
  const cBone = makeScaledPaint('glaze', bone, U, { blendBase: 0.28 });
  const cx = 16;
  const cz = 17;

  // Hollow braided vine circlet cap (y=2..11)
  for (let y = 2; y <= 11; y += 1) {
    const r = y >= 10 ? 10.6 : 12.6;
    for (let x = 2; x <= 30; x += 1) {
      for (let z = 3; z <= 31; z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r || (y < 10 && d < r - 2.2)) continue;
        const isBoneBead = y === 5 && (Math.abs(x - cx) % 4 === 0);
        g.set(x, y, z, isBoneBead ? cBone(x, y, z) : cVine(x, y, z), isBoneBead ? 3 : 1);
      }
    }
  }
  // Sweeping marsh-bird crest plume along centerline
  for (let k = 0; k < 14; k += 1) {
    const py = 10 + k;
    const pz = cz + 5 - k * 1.1;
    const width = k < 8 ? 1 : 0;
    for (let ox = -width; ox <= width; ox += 1) {
      for (let dz = -2; dz <= 1; dz += 1) {
        const gz = Math.round(pz + dz);
        if (gz >= 1 && gz < 33 && py < 27) g.set(cx + ox, py, gz, k >= 11 ? cBone(cx + ox, py, gz) : cPlume(cx + ox, py, gz), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(LPH_ID, g, {
    lodLevel: lod, id: LPH_ID, entryId: LPH_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
