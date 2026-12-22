/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_as_garment_pleated_midnight_tabard_skirt.js
 * Wave-10C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Pleated Midnight Tabard Skirt.
 * Deep midnight pleated scholar skirt with tall open lateral riding slits (>=55% height) and silver rune hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PMT_ID = 'c4_as_garment_pleated_midnight_tabard_skirt';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PMT_ID,
  entryId: PMT_ID,
  label: 'Pleated Midnight Tabard Skirt',
  labelZh: '午夜星纹百褶开衩裙',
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
  coverageMask: Object.freeze(['PELVIS']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function midnightColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const night = normalizeHexNumber(s.primary, 0x1a1c36);
  const silver = normalizeHexNumber(s.metal, 0xc8d2e6);
  const rune = normalizeHexNumber(s.accent, 0x7fd4ff);
  return {
    primary: hexNumberToString(night),
    secondary: hexNumberToString(scaleLinearHex(night, 1.35)),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x282438),
    m: { night, pleat: scaleLinearHex(night, 0.7), silver, rune },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = midnightColors(o);
  const g = new VoxelCraftGrid(42, 72, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cNight = makeScaledPaint('silk', pal.m.night, U, { blendBase: 0.42 });
  const cPleat = makeScaledPaint('silk', pal.m.pleat, U, { blendBase: 0.46 });
  const cSilver = makeScaledPaint('metal', pal.m.silver, U, { blendBase: 0.22 });

  const mx = 21;
  const mz = 19;
  for (let y = 3; y <= 68; y += 1) {
    const t = (68 - y) / 65;
    const rx = 14.4 + t * 4.8;
    const rz = 11.4 + t * 3.8;
    const inSlit = y <= 48; // Tall open side slits across 69% of height
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 2; x <= 40; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (inSlit && Math.abs(dz) <= 4.0 && Math.abs(dx) > rx - 6.0) continue;
        const isHem = y <= 5 || y >= 66;
        const isRune = y === 7 && Math.abs(dx) % 5 === 0 && Math.abs(dz) > 6;
        const isPleat = Math.abs(dx) % 4 === 0 && !isHem;
        g.set(x, y, z, isHem ? cSilver(x, y, z) : (isRune ? pal.m.rune : (isPleat ? cPleat(x, y, z) : cNight(x, y, z))), isHem ? 2 : isRune ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(PMT_ID, g, {
    lodLevel: lod,
    id: PMT_ID,
    entryId: PMT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
