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
const MATS = Object.freeze(['leather', 'brass']);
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
  const g = new VoxelCraftGrid(48, 38, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, U, { blendBase: 0.42 });
  const cDark = makeScaledPaint('timber', dark, U, { blendBase: 0.46 });
  const cTrim = makeScaledPaint('timber', 0x8d522f, U, { blendBase: 0.38 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.24 });
  const cx = 24;
  const cz = 21;

  for (let y = 3; y <= 35; y += 1) {
    const pleatWave = 0.22 * Math.sin(y * 0.25);
    const rx = 16.0 + (35 - y) * 0.14 + pleatWave;
    const rz = 13.6 + (35 - y) * 0.12 + pleatWave;
    for (let z = 2; z <= 40; z += 1) {
      for (let x = 2; x <= 46; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Slanted bias hem: dips lower on the left-front and right-rear with smooth curve
        const biasFloor = 3 + Math.round((dx + 14) * 0.21 * (dz >= 0 ? 1 : -0.58) + Math.sin(dx * 0.22) * 0.45);
        const effFloor = Math.max(3, biasFloor);
        if (y < effFloor) continue;
        // Softened tapered side slit openings (replacing abrupt square cut)
        if (y <= 28 && Math.abs(dx) > rx - 6.0) {
          const t = Math.max(0, (y - 3) / 25);
          const slitHalfZ = 5.0 * (1 - t * t * 0.78);
          if (Math.abs(dz) < slitHalfZ) continue;
        }
        const isBelt = y >= 31;
        const isBuckle = isBelt && dz > 8 && Math.abs(dx) <= 2;
        const isVerticalStrap = !isBelt && (Math.abs(Math.abs(dx) - 7) <= 1) && dz > 4;
        const isRivet = isVerticalStrap && (y === 28 || y === 21 || y === 14);
        const isStitch = y === effFloor + 1 || (isBelt && Math.abs(dx) % 5 === 0);
        const isBiasTrim = y === effFloor || y === effFloor + 2 || (isBelt && (y === 31 || y === 35));
        const col = (isBuckle || isStitch || isRivet)
          ? cBrass(x, y, z)
          : (isBelt ? (isBiasTrim ? cTrim(x, y, z) : cDark(x, y, z))
            : (isVerticalStrap ? cDark(x, y, z)
              : (isBiasTrim ? cTrim(x, y, z) : cHide(x, y, z))));
        g.set(x, y, z, col, (isBuckle || isStitch || isRivet) ? 2 : 1);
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
