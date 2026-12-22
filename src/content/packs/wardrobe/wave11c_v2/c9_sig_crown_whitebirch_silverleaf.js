/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_crown_whitebirch_silverleaf.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L2): Whitebirch Silverleaf Crown.
 * Open filigree birch-twig and hammered silver-leaf royal woodland circlet.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WBS_ID = 'c9_sig_crown_whitebirch_silverleaf';
const VS = 0.01;
const GAP = 0.028;
const MATS = Object.freeze(['forged_metal', 'timber', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WBS_ID,
  entryId: WBS_ID,
  label: 'Whitebirch Silverleaf Crown',
  labelZh: '白桦银叶王冠',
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
  voxelSizeMeters: VS,
  materialId: 'forged_metal',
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
  const birch = normalizeHexNumber(s.secondary, 0xe8e3d6);
  const silver = normalizeHexNumber(s.metal, 0xd4dfeb);
  const dew = normalizeHexNumber(s.accent, 0x9cf2de);
  const pal = {
    primary: hexNumberToString(silver),
    secondary: hexNumberToString(birch),
    accent: hexNumberToString(dew),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x52453a),
  };
  const g = new VoxelCraftGrid(32, 20, 32, { voxelSizeMeters: VS, materialKeys: MATS });
  const cBirch = makeScaledPaint('timber', birch, VS, { blendBase: 0.36 });
  const cSilver = makeScaledPaint('metal', silver, VS, { blendBase: 0.22 });
  const cDew = makeScaledPaint('glaze', dew, VS, { blendBase: 0.20 });
  const cx = 16;
  const cz = 16;

  // Delicate intertwined silver-and-birch open circlet band (y=2..6)
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const waveY = 4 + Math.round(Math.sin(a * 4) * 1.2);
    const px = Math.round(cx + Math.cos(a) * 11.4);
    const pz = Math.round(cz + Math.sin(a) * 11.4);
    for (let y = 3; y <= waveY + 1; y += 1) {
      g.set(px, y, pz, y === 3 ? cBirch(px, y, pz) : cSilver(px, y, pz), y === 3 ? 2 : 1);
    }
    // Delicate upright silver leaf crests around brow
    if (i % 8 === 0 && Math.sin(a) > -0.6) {
      const h = Math.sin(a) > 0.7 ? 11 : 8;
      for (let ly = 5; ly <= 5 + h; ly += 1) {
        g.set(px, ly, pz, ly === 5 + h ? cDew(px, ly, pz) : cSilver(px, ly, pz), ly === 5 + h ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(WBS_ID, g, {
    lodLevel: lod, id: WBS_ID, entryId: WBS_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'forged_metal', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
