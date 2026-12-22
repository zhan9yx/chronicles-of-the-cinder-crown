/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_dawnstar_ritualskirt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Lampborn Dawnstar Ritual Skirt.
 * Luminous ivory-and-gold tiered temple ritual skirt with radiant rune borders and deep side slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LDR_ID = 'c11_wdb_lampborn_dawnstar_ritualskirt';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LDR_ID,
  entryId: LDR_ID,
  label: 'Lampborn Dawnstar Ritual Skirt',
  labelZh: '灯裔晨星祭礼开衩裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xe8dfd0);
  const gold = normalizeHexNumber(s.metal, 0xd9a841);
  const glow = normalizeHexNumber(s.accent, 0xffd773);
  const pal = {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x6e5134),
  };
  const g = new VoxelCraftGrid(52, 62, 46, { voxelSizeMeters: U, materialKeys: MATS });
  const cIvory = makeScaledPaint('silk', ivory, U, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.24 });
  const cGlow = makeScaledPaint('glaze', glow, U, { blendBase: 0.22 });

  const cx = 26;
  const cz = 23;
  for (let y = 3; y <= 59; y += 1) {
    const f = (59 - y) / 56;
    const tierStep = y < 22 ? 2.6 : (y < 40 ? 1.2 : 0);
    const rx = 14.2 + f * 6.5 + tierStep;
    const rz = 11.2 + f * 5.0 + tierStep * 0.8;
    for (let z = 3; z <= 43; z += 1) {
      for (let x = 2; x <= 50; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        if (y <= 38 && Math.abs(dx) > rx - 6.6 && Math.abs(dz) < 5.6) continue;
        const isStar = y >= 10 && y <= 14 && (Math.abs(dx) % 6 === 0);
        const isGoldBand = y === 22 || y === 40 || y >= 55 || y <= 5;
        const col = isStar ? cGlow(x, y, z) : (isGoldBand ? cGold(x, y, z) : cIvory(x, y, z));
        g.set(x, y, z, col, isStar ? 3 : isGoldBand ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(LDR_ID, g, {
    lodLevel: lod,
    id: LDR_ID,
    entryId: LDR_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
