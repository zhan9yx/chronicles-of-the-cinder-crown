/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_hem_bias_leather_tasset.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Tasset (G-OPT12, L3): Bias-Cut Leather Tasset.
 * Asymmetric bias-cut buckled duelist leather hip tassets with open lateral slits >= 55% height.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLT_ID = 'c7_cloth_hem_bias_leather_tasset';
const U = 0.01;
const CLR = 0.038;
const MATS = Object.freeze(['leather', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BLT_ID,
  entryId: BLT_ID,
  label: 'Bias-Cut Leather Tasset',
  labelZh: '斜裁铆扣皮质裙甲',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x593a28);
  const dark = normalizeHexNumber(s.secondary, 0x2e211a);
  const brass = normalizeHexNumber(s.metal, 0xc79a44);
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(dark),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(44, 38, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, U, { blendBase: 0.42 });
  const cDark = makeScaledPaint('timber', dark, U, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.24 });
  const cx = 22;
  const cz = 18;

  for (let y = 3; y <= 35; y += 1) {
    const rx = 14.5 + (35 - y) * 0.14;
    const rz = 11.4 + (35 - y) * 0.10;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Slanted bias hem: dips lower on the left-front and right-rear
        const biasFloor = 3 + Math.round((dx + 14) * 0.22 * (dz >= 0 ? 1 : -0.6));
        if (y < Math.max(3, biasFloor)) continue;
        if (y <= 27 && Math.abs(dx) > rx - 6.0 && Math.abs(dz) < 5.0) continue;
        const isBelt = y >= 31;
        const isBuckle = isBelt && dz > 8 && Math.abs(dx) <= 2;
        const isStitch = y === biasFloor + 1 || (isBelt && Math.abs(dx) % 5 === 0);
        g.set(x, y, z, isBuckle ? cBrass(x, y, z) : (isStitch ? cBrass(x, y, z) : (isBelt ? cDark(x, y, z) : cHide(x, y, z))), isBuckle || isStitch ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(BLT_ID, g, {
    lodLevel: lod,
    id: BLT_ID,
    entryId: BLT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT12',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
