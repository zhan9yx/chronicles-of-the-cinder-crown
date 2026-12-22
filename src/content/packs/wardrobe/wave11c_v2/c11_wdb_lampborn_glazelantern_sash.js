/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_glazelantern_sash.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Lampborn Glazelantern Sash.
 * Closed continuous silk sash carrying a glowing miniature amber glaze lantern on the left hip.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LGS_ID = 'c11_wdb_lampborn_glazelantern_sash';
const U = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'glaze', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'glazelantern_sash_tail',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([-0.14, 0.0, 0.0]),
  widthM: 0.14,
  heightM: 0.34,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L']),
  stiffness: 0.54,
  damping: 0.22,
  windDrag: 0.50,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LGS_ID,
  entryId: LGS_ID,
  label: 'Lampborn Glazelantern Sash',
  labelZh: '灯裔琉璃灯笼腰绶',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silk = normalizeHexNumber(s.primary, 0x3b4d63);
  const gold = normalizeHexNumber(s.metal, 0xd9a841);
  const glow = normalizeHexNumber(s.accent, 0xffd066);
  const pal = {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x523a26),
  };
  const g = new VoxelCraftGrid(52, 26, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cSilk = makeScaledPaint('silk', silk, U, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.24 });
  const cGlow = makeScaledPaint('glaze', glow, U, { blendBase: 0.20 });
  const cx = 24;
  const cz = 19;

  for (let y = 13; y <= 23; y += 1) {
    for (let x = 4; x <= 44; x += 1) {
      for (let z = 4; z <= 34; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 16.5) ** 2 + (dz / 12.6) ** 2 > 1.0) continue;
        if ((dx / 14.0) ** 2 + (dz / 10.2) ** 2 < 1.0) continue;
        g.set(x, y, z, y === 13 || y === 23 ? cGold(x, y, z) : cSilk(x, y, z), y === 13 || y === 23 ? 2 : 1);
      }
    }
  }
  // Welded hanging miniature glaze lantern on left hip (x=40..46, y=2..14)
  for (let y = 2; y <= 14; y += 1) {
    const isCap = y >= 12 || y <= 4;
    const rad = isCap ? 2.5 : 3.2;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oz = -3; oz <= 3; oz += 1) {
        if (Math.hypot(ox, oz) > rad) continue;
        g.set(42 + ox, y, cz + oz, isCap ? cGold(42 + ox, y, cz + oz) : cGlow(42 + ox, y, cz + oz), isCap ? 2 : 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(LGS_ID, g, {
    lodLevel: lod, id: LGS_ID, entryId: LGS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
