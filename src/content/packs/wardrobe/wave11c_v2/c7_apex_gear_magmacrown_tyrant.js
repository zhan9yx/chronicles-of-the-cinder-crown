/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_apex_gear_magmacrown_tyrant.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L3): Magmacrown Tyrant Greatcrown.
 * Hollow obsidian volcanic tyrant crown bristling with glowing magma-veined dorsal spikes.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MCT_ID = 'c7_apex_gear_magmacrown_tyrant';
const VS = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['forged_metal', 'emissive_rune', 'scale']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MCT_ID,
  entryId: MCT_ID,
  label: 'Magmacrown Tyrant Crown',
  labelZh: '熔冕暴君烈焰皇冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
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
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const obs = normalizeHexNumber(s.primary, 0x241f24);
  const magma = normalizeHexNumber(s.accent, 0xff6b24);
  const gold = normalizeHexNumber(s.metal, 0xd49635);
  const pal = {
    primary: hexNumberToString(obs),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(magma),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x2a1f1b),
  };
  const g = new VoxelCraftGrid(36, 26, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cObs = makeScaledPaint('ashlar', obs, VS, { blendBase: 0.40 });
  const cMagma = makeScaledPaint('glaze', magma, VS, { blendBase: 0.20 });
  const cGold = makeScaledPaint('metal', gold, VS, { blendBase: 0.24 });
  const cx = 18;
  const cz = 18;

  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const isFront = Math.sin(a) > 0.7;
    const spire = i % 8 === 0 ? (isFront ? 13 : 9) : (i % 4 === 0 ? 5 : 0);
    const maxY = 10 + spire;
    for (let y = 3; y <= maxY; y += 1) {
      const flare = (y - 3) * 0.14;
      const rad = 11.4 + flare;
      for (let d = 0; d < 2; d += 1) {
        const px = Math.round(cx + Math.cos(a) * (rad - d));
        const pz = Math.round(cz + Math.sin(a) * (rad - d));
        if (px < 1 || px >= 35 || pz < 1 || pz >= 35) continue;
        const isLava = (y >= maxY - 2 && spire > 0) || (y === 5 && i % 4 === 0);
        g.set(px, y, pz, isLava ? cMagma(px, y, pz) : (y <= 4 ? cGold(px, y, pz) : cObs(px, y, pz)), isLava ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(MCT_ID, g, {
    lodLevel: lod, id: MCT_ID, entryId: MCT_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'forged_metal', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
