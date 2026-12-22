/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_moonveil_mitre.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT13, L2): Lampborn Moonveil Mitre.
 * Tall hollow peaked silk temple mitre with gilded crescent front emblem and draped veil ribbon.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LMM_ID = 'c11_wdb_lampborn_moonveil_mitre';
const VS = 0.01;
const GAP = 0.028;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'moonveil_lappet',
  socketId: 'head.crown',
  anchorBones: Object.freeze(['head']),
  anchorOffset: Object.freeze([0, 0.02, -0.10]),
  widthM: 0.16,
  heightM: 0.34,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.008,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['head', 'neck']),
  stiffness: 0.44,
  damping: 0.18,
  windDrag: 0.62,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LMM_ID,
  entryId: LMM_ID,
  label: 'Lampborn Moonveil Mitre',
  labelZh: '灯裔月纱高冠礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xeae2d2);
  const gold = normalizeHexNumber(s.metal, 0xd8a842);
  const glow = normalizeHexNumber(s.accent, 0xffe08a);
  const pal = {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x5d452c),
  };
  const g = new VoxelCraftGrid(32, 34, 34, { voxelSizeMeters: VS, materialKeys: MATS });
  const cIvory = makeScaledPaint('silk', ivory, VS, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, VS, { blendBase: 0.22 });
  const cGlow = makeScaledPaint('glaze', glow, VS, { blendBase: 0.22 });
  const cx = 16;
  const cz = 17;

  // Hollow twin-peaked ceremonial mitre (y=2..30)
  for (let y = 2; y <= 30; y += 1) {
    const f = (y - 2) / 28;
    const rx = 12.6 * (1 - f * 0.55);
    const rz = 12.0 * (1 - f * 0.72);
    for (let x = 2; x <= 30; x += 1) {
      for (let z = 3; z <= 31; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(1.5, rx - 2.1)) ** 2 + (dz / Math.max(1.5, rz - 2.1)) ** 2;
        if (out > 1.0 || (y < 24 && inn < 1.0)) continue;
        // Center saddle dip between front & back peaks
        if (y >= 24 && Math.abs(dz) < (y - 23) * 0.9) continue;
        const isBand = y <= 5 || (Math.abs(dx) <= 1.2 && y <= 24);
        const isMoon = y >= 14 && y <= 19 && dz > 4 && Math.abs(dx) <= 3;
        g.set(x, y, z, isMoon ? cGlow(x, y, z) : (isBand ? cGold(x, y, z) : cIvory(x, y, z)), isMoon ? 3 : isBand ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(LMM_ID, g, {
    lodLevel: lod, id: LMM_ID, entryId: LMM_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
