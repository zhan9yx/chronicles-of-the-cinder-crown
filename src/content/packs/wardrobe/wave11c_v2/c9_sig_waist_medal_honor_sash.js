/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_medal_honor_sash.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Medal Honor Sash.
 * Royal ceremonial crimson-and-gold honor sash hung with a row of hanging bronze-and-ruby war medals.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MHS_ID = 'c9_sig_waist_medal_honor_sash';
const U = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'medal_honor_drape',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0, 0.0, 0.10]),
  widthM: 0.24,
  heightM: 0.22,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  stiffness: 0.56,
  damping: 0.22,
  windDrag: 0.42,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MHS_ID,
  entryId: MHS_ID,
  label: 'Medal Honor Sash',
  labelZh: '勋章荣誉礼仪腰带',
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
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const royal = normalizeHexNumber(s.primary, 0x7d1e2b);
  const gold = normalizeHexNumber(s.metal, 0xdba942);
  const ruby = normalizeHexNumber(s.accent, 0xe83b4f);
  const pal = {
    primary: hexNumberToString(royal),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(ruby),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a241e),
  };
  const g = new VoxelCraftGrid(48, 26, 44, { voxelSizeMeters: U, materialKeys: MATS });
  const cRoyal = makeScaledPaint('silk', royal, U, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cRuby = makeScaledPaint('glaze', ruby, U, { blendBase: 0.20 });
  const cx = 24;
  const cz = 22;

  for (let y = 12; y <= 23; y += 1) {
    for (let x = 2; x <= 46; x += 1) {
      for (let z = 2; z <= 42; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.4) ** 2 + (dz / 15.8) ** 2 > 1.0) continue;
        if ((dx / 16.0) ** 2 + (dz / 13.2) ** 2 < 1.0) continue;
        g.set(x, y, z, y === 12 || y === 23 ? cGold(x, y, z) : cRoyal(x, y, z), y === 12 || y === 23 ? 2 : 1);
      }
    }
  }
  // Row of 5 hanging bronze-and-ruby war medals welded across the front apron
  for (const offset of [-10, -5, 0, 5, 10]) {
    const mx = cx + offset;
    for (let y = 3; y <= 14; y += 1) {
      const isDisc = y <= 8;
      const hw = isDisc ? 2 : 1;
      for (let ox = -hw; ox <= hw; ox += 1) {
        const isGem = isDisc && ox === 0 && y === 5;
        g.set(mx + ox, y, 37, isGem ? cRuby(mx + ox, y, 37) : (isDisc ? cGold(mx + ox, y, 37) : cRoyal(mx + ox, y, 37)), isGem ? 3 : (isDisc ? 2 : 1));
        g.set(mx + ox, y, 36, cRoyal(mx + ox, y, 36), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(MHS_ID, g, {
    lodLevel: lod, id: MHS_ID, entryId: MHS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
