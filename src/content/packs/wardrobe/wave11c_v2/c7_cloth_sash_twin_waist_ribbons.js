/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_twin_waist_ribbons.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Twin Waist Ribbons Sash.
 * Slim braided teal-silk waist belt tied with twin fluttering side-hip bow ribbons.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TWR_ID = 'c7_cloth_sash_twin_waist_ribbons';
const U = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'twin_ribbon_pair',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0.16, 0.0, 0.0]),
  widthM: 0.14,
  heightM: 0.36,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.008,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
  stiffness: 0.38,
  damping: 0.15,
  windDrag: 0.72,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TWR_ID,
  entryId: TWR_ID,
  label: 'Twin Waist Ribbons Sash',
  labelZh: '双翼结彩绸腰带',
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
  const teal = normalizeHexNumber(s.primary, 0x2a7a80);
  const cream = normalizeHexNumber(s.secondary, 0xe8dfc8);
  const gold = normalizeHexNumber(s.metal, 0xd8b25c);
  const pal = {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a2e24),
  };
  const g = new VoxelCraftGrid(54, 34, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cTeal = makeScaledPaint('silk', teal, U, { blendBase: 0.36 });
  const cCream = makeScaledPaint('silk', cream, U, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cx = 27;
  const cz = 18;

  for (let y = 24; y <= 31; y += 1) {
    for (let x = 8; x <= 46; x += 1) {
      for (let z = 4; z <= 32; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 16.5) ** 2 + (dz / 12.6) ** 2 > 1.0) continue;
        if ((dx / 14.2) ** 2 + (dz / 10.4) ** 2 < 1.0) continue;
        g.set(x, y, z, y === 24 || y === 31 ? cGold(x, y, z) : cTeal(x, y, z), y === 24 || y === 31 ? 2 : 1);
      }
    }
  }
  // Bilateral flaring side-hip bow loops & hanging ribbon tails
  for (const side of [-1, 1]) {
    for (let y = 3; y <= 28; y += 1) {
      const sway = Math.round(Math.sin((28 - y) * 0.25) * 2.2);
      const rx = cx + side * (17 + (y < 24 ? (24 - y) * 0.16 : 0)) + side * sway;
      for (let oz = -2; oz <= 2; oz += 1) {
        const gx = Math.round(rx);
        if (gx >= 1 && gx < 53) g.set(gx, y, cz + oz, y <= 6 ? cGold(gx, y, cz + oz) : (Math.abs(oz) === 2 ? cCream(gx, y, cz + oz) : cTeal(gx, y, cz + oz)), y <= 6 ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(TWR_ID, g, {
    lodLevel: lod, id: TWR_ID, entryId: TWR_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
