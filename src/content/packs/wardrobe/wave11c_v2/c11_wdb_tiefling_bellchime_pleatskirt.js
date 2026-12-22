/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_tiefling_bellchime_pleatskirt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Tiefling Bellchime Pleat Skirt.
 * Crimson-and-ebony accordion-pleated skirt trimmed with tiny suspended brass chimes and hip slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TBP_ID = 'c11_wdb_tiefling_bellchime_pleatskirt';
const STEP = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TBP_ID,
  entryId: TBP_ID,
  label: 'Tiefling Bellchime Pleat Skirt',
  labelZh: '提夫林铃铎百褶裙',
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
  voxelSizeMeters: STEP,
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function applyPleatSkirtBody(g, cx, cz, cCrimson, cEbony, cBrass) {
  for (let y = 5; y <= 46; y += 1) {
    const t = (46 - y) / 41;
    for (let i = 0; i < 96; i += 1) {
      const a = (i / 96) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (y <= 28 && Math.abs(ca) > 0.86) continue;
      const pleat = Math.sin(a * 16) * 0.9 * t;
      const rx = 14.0 + Math.pow(t, 1.05) * 8.2 + pleat;
      const rz = 11.2 + Math.pow(t, 1.05) * 6.5 + pleat;
      for (let d = 0; d < 2; d += 1) {
        const px = Math.round(cx + ca * (rx - d * 1.1));
        const pz = Math.round(cz + sa * (rz - d * 1.1));
        if (px < 1 || px >= 53 || pz < 1 || pz >= 45) continue;
        const isChime = y <= 7 && i % 6 === 0;
        const isTrim = y >= 42 || y <= 8;
        const col = isChime ? cBrass(px, y, pz) : (isTrim ? cEbony(px, y, pz) : (Math.floor(i / 4) % 2 === 0 ? cCrimson(px, y, pz) : cEbony(px, y, pz)));
        g.set(px, y, pz, col, isChime ? 2 : 1);
      }
    }
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const palIn = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(palIn.primary, 0x7d1e32);
  const ebony = normalizeHexNumber(palIn.secondary, 0x1e1820);
  const brass = normalizeHexNumber(palIn.metal, 0xd8aa47);
  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ebony),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x2a1f1e),
  };
  const g = new VoxelCraftGrid(54, 50, 46, { voxelSizeMeters: STEP, materialKeys: MATS });
  applyPleatSkirtBody(
    g,
    27,
    23,
    makeScaledPaint('silk', crimson, STEP, { blendBase: 0.36 }),
    makeScaledPaint('silk', ebony, STEP, { blendBase: 0.44 }),
    makeScaledPaint('metal', brass, STEP, { blendBase: 0.22 }),
  );
  const handle = buildCraftAssetHandle(TBP_ID, g, {
    lodLevel: lod,
    id: TBP_ID,
    entryId: TBP_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
