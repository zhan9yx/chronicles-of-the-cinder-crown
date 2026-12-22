/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_belted_long_streamers.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Belted Long Streamers Sash.
 * Broad crimson ceremonial obi belt trailing twin long gold-tipped rear streamers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLS_ID = 'c7_cloth_sash_belted_long_streamers';
const U = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'long_streamer_pair',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0, 0.0, -0.10]),
  widthM: 0.24,
  heightM: 0.56,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 10]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  stiffness: 0.44,
  damping: 0.16,
  windDrag: 0.66,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BLS_ID,
  entryId: BLS_ID,
  label: 'Belted Long Streamers Sash',
  labelZh: '长垂绶带朱绸腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x99262c);
  const gold = normalizeHexNumber(s.metal, 0xd8a842);
  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a241f),
  };
  const g = new VoxelCraftGrid(44, 52, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', crimson, U, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cx = 22;
  const cz = 18;

  for (let y = 38; y <= 49; y += 1) {
    for (let x = 3; x <= 41; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 16.5) ** 2 + (dz / 12.6) ** 2 > 1.0) continue;
        if ((dx / 14.0) ** 2 + (dz / 10.2) ** 2 < 1.0) continue;
        g.set(x, y, z, y === 38 || y === 49 ? cGold(x, y, z) : cCrim(x, y, z), y === 38 || y === 49 ? 2 : 1);
      }
    }
  }
  // Twin long flowing embroidered rear streamers welded to back knot
  for (const dir of [-1, 1]) {
    for (let y = 2; y <= 41; y += 1) {
      const f = (41 - y) / 39;
      const sx = Math.round(cx + dir * (4.0 + f * 4.5));
      for (let ox = -2; ox <= 2; ox += 1) {
        g.set(sx + ox, y, 5, y <= 6 ? cGold(sx + ox, y, 5) : cCrim(sx + ox, y, 5), y <= 6 ? 2 : 1);
        g.set(sx + ox, y, 6, cCrim(sx + ox, y, 6), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(BLS_ID, g, {
    lodLevel: lod, id: BLS_ID, entryId: BLS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
