/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_farm_straw_sunhat.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Woven Straw Sunhat.
 * Broad flat golden straw brim with teal cloth ribbon band and shallow ventilated woven crown, hollow head cavity.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FSH_ID = 'c7_wzone_farm_straw_sunhat';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'timber']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FSH_ID,
  entryId: FSH_ID,
  label: 'Woven Straw Sunhat',
  labelZh: '农田宽边草帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function strawPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const straw = normalizeHexNumber(s.primary, 0xd4b96e);
  const ribbon = normalizeHexNumber(s.secondary, 0x2d6b78);
  return {
    primary: hexNumberToString(straw),
    secondary: hexNumberToString(ribbon),
    accent: hexNumberToString(scaleLinearHex(straw, 0.72)),
    metal: hexNumberToString(0x887444),
    leather: hexNumberToString(0x6b472b),
    s: { straw, weave: scaleLinearHex(straw, 0.80), ribbon },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = strawPalette(o);
  const g = new VoxelCraftGrid(48, 18, 48, { voxelSizeMeters: U, materialKeys: MATS });
  const cStraw = makeScaledPaint('timber', pal.s.straw, U, { blendBase: 0.40 });
  const cWeave = makeScaledPaint('timber', pal.s.weave, U, { blendBase: 0.46 });
  const cRibbon = makeScaledPaint('silk', pal.s.ribbon, U, { blendBase: 0.36 });

  const cx = 24;
  const cz = 24;
  // Very wide flat golden sunhat brim (radius 22cm) with hollow head hole
  for (let z = 1; z <= 46; z += 1) {
    for (let x = 1; x <= 46; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d > 22.0 || d < 10.6) continue;
      const ring = Math.round(d) % 3 === 0;
      g.set(x, 4, z, ring ? cWeave(x, 4, z) : cStraw(x, 4, z), 2);
      g.set(x, 5, z, ring ? cWeave(x, 5, z) : cStraw(x, 5, z), 2);
    }
  }
  // Shallow hollow flat-top woven straw crown (y=4..14)
  for (let y = 4; y <= 14; y += 1) {
    const f = (y - 4) / 10;
    const rx = 12.6 - f * 1.6;
    const rz = 12.6 - f * 1.6;
    const isRibbon = y >= 6 && y <= 8;
    for (let z = 9; z <= 39; z += 1) {
      for (let x = 9; x <= 39; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (y < 13 && (dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2 < 1.0) continue;
        g.set(x, y, z, isRibbon ? cRibbon(x, y, z) : (y % 2 === 0 ? cStraw(x, y, z) : cWeave(x, y, z)), isRibbon ? 1 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(FSH_ID, g, {
    lodLevel: lod,
    id: FSH_ID,
    entryId: FSH_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
