/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_gloamcrystal_shadehat.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT13, L2): Drow Gloamcrystal Shadehat.
 * Wide sweeping shadow-brim drow hat with hollow crown, hanging silk veil panel, and violet crystal cluster.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DGS_ID = 'c11_wdb_drow_gloamcrystal_shadehat';
const U = 0.01;
const OFF = 0.028;
const MATS = Object.freeze(['silk', 'glass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'gloam_veil_panel',
  socketId: 'head.crown',
  anchorBones: Object.freeze(['head']),
  anchorOffset: Object.freeze([0, 0.04, -0.08]),
  widthM: 0.24,
  heightM: 0.28,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.008,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['head', 'neck']),
  stiffness: 0.38,
  damping: 0.16,
  windDrag: 0.65,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DGS_ID,
  entryId: DGS_ID,
  label: 'Drow Gloamcrystal Shadehat',
  labelZh: '卓尔幽晶宽檐遮阳帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silk = normalizeHexNumber(s.primary, 0x1d1629);
  const violet = normalizeHexNumber(s.secondary, 0x62398c);
  const glow = normalizeHexNumber(s.accent, 0xb87aff);
  const pal = {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(0xbec8d8),
    leather: hexNumberToString(0x21192a),
  };
  const g = new VoxelCraftGrid(44, 24, 44, { voxelSizeMeters: U, materialKeys: MATS });
  const cSilk = makeScaledPaint('silk', silk, U, { blendBase: 0.44 });
  const cViolet = makeScaledPaint('silk', violet, U, { blendBase: 0.36 });
  const cGlow = makeScaledPaint('glaze', glow, U, { blendBase: 0.22 });
  const cx = 22;
  const cz = 22;

  // Sweeping hollow shade brim (y=3..7)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = 20.0 - (y - 3) * 0.8;
    for (let x = 1; x <= 43; x += 1) {
      for (let z = 1; z <= 43; z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut || d < 10.6) continue;
        if (y === 3 || d > rOut - 1.5) g.set(x, y, z, d > rOut - 1.5 ? cViolet(x, y, z) : cSilk(x, y, z), 1);
      }
    }
  }
  // Pointed hollow crown cone (y=3..20)
  for (let y = 3; y <= 20; y += 1) {
    const f = (y - 3) / 17;
    const r = Math.max(2.0, 12.6 * (1 - f * 0.82));
    for (let x = 8; x <= 36; x += 1) {
      for (let z = 8; z <= 36; z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r || (y < 18 && d < r - 2.0)) continue;
        const isCrystal = y >= 15 || (y === 6 && Math.abs(x - cx) <= 2 && z > cz + 9);
        g.set(x, y, z, isCrystal ? cGlow(x, y, z) : (y === 7 ? cViolet(x, y, z) : cSilk(x, y, z)), isCrystal ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DGS_ID, g, {
    lodLevel: lod, id: DGS_ID, entryId: DGS_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
