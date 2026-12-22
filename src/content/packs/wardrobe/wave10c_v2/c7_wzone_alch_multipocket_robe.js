/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_alch_multipocket_robe.js
 * Wave-10C V2 Handcrafted Upper Outfit Split Robe (G-OPT12, L3): Alchemist Multipocket Robe.
 * Olive-sage apothecary coat-robe with welded reagent pockets, leather chest harness, real open lateral skirt slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AMR_ID = 'c7_wzone_alch_multipocket_robe';
const U = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['fabric', 'leather', 'brass', 'glass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AMR_ID,
  entryId: AMR_ID,
  label: 'Alchemist Multipocket Robe',
  labelZh: '炼金多袋开衩实验袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function alchPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const coat = normalizeHexNumber(s.primary, 0x4b5c4a);
  const leather = normalizeHexNumber(s.leather, 0x543823);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(coat),
    secondary: hexNumberToString(leather),
    accent: hexNumberToString(0x6bd4b8),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
    a: { coat, leather, brass, vial: 0x6bd4b8 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = alchPalette(o);
  const g = new VoxelCraftGrid(62, 86, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cCoat = makeScaledPaint('silk', pal.a.coat, U, { blendBase: 0.44 });
  const cLeather = makeScaledPaint('timber', pal.a.leather, U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.a.brass, U, { blendBase: 0.24 });

  const mx = 31;
  const mz = 19;
  for (let y = 5; y <= 81; y += 1) {
    const inSkirt = y <= 40;
    const f = inSkirt ? (40 - y) / 35 : (y - 40) / 41;
    const rx = inSkirt ? 16.0 + f * 3.8 : 16.2 + Math.sin(f * Math.PI * 0.85) * 1.4;
    const rz = inSkirt ? 12.6 + f * 2.8 : 12.6 + Math.sin(f * Math.PI * 0.8) * 1.0;
    const inSlit = y <= 31;
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 11; x <= 51; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (inSlit && Math.abs(dz) <= 4.0 && Math.abs(dx) > rx - 6.0) continue;
        if (y >= 77 && Math.hypot(dx, dz) < 7.2) continue;
        const isBelt = y >= 40 && y <= 43;
        const isBuckle = isBelt && dz > 10 && Math.abs(dx) <= 2.4;
        const isPocket = dz > 9 && ((y >= 54 && y <= 63 && Math.abs(dx) >= 4 && Math.abs(dx) <= 10) || (y >= 22 && y <= 32 && Math.abs(dx) >= 5 && Math.abs(dx) <= 11));
        const isVial = dz > 10 && y >= 59 && y <= 64 && (dx === 7 || dx === -7);
        const col = isVial ? pal.a.vial : (isBuckle ? cBrass(x, y, z) : (isBelt || isPocket ? cLeather(x, y, z) : cCoat(x, y, z)));
        const mat = isVial ? 4 : isBuckle ? 3 : (isBelt || isPocket ? 2 : 1);
        g.set(x, y, z, col, mat);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 16; k += 1) {
      const sx = mx + s * (15.0 + k * 0.85);
      const sy = 73.0 - k * 1.0;
      const rr = 6.0 - k * 0.06;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(mz + dz), k >= 14 ? cLeather(sx, sy + dy, mz + dz) : cCoat(sx, sy + dy, mz + dz), k >= 14 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(AMR_ID, g, {
    lodLevel: lod,
    id: AMR_ID,
    entryId: AMR_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B'],
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'spine', 'chest', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
