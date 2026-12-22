/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_horn_twin_buckle_trim.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Twin-Buckle Horn Trim Harness.
 * Symmetric forged-iron and tanned-hide chin-to-temple trim frame bearing twin square
 * brass buckles on both cheeks and carved antler-tip keeper hooks.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const TRIM_ID = 'c6_rc_horn_twin_buckle_trim';
const CELL_M = 0.01;
const GAP_M = 0.024;
const TRIM_MATS = Object.freeze(['leather', 'iron', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TRIM_ID,
  entryId: TRIM_ID,
  label: 'Twin-Buckle Horn Trim Harness',
  labelZh: '双扣骨角饰带',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeTrimPalette(spec) {
  const incoming = spec?.dyePalette && typeof spec.dyePalette === 'object' ? spec.dyePalette : {};
  const russet = normalizeHexNumber(incoming.leather, 0x6b3f24);
  const iron = normalizeHexNumber(incoming.metal, 0x5d646b);
  const brass = normalizeHexNumber(incoming.accent, 0xd4a442);
  const horn = normalizeHexNumber(incoming.secondary, 0xd9cbb0);
  return {
    primary: hexNumberToString(russet),
    secondary: hexNumberToString(horn),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(scaleLinearHex(russet, 0.72)),
    sw: { russet, russetLo: scaleLinearHex(russet, 0.68), iron, brass, horn },
  };
}

export function build(options = {}) {
  const raw = options && typeof options === 'object' ? options : {};
  const lodTag = raw.lod === 1 ? 1 : 0;
  const pal = makeTrimPalette(raw);

  const vox = new VoxelCraftGrid(36, 22, 34, {
    voxelSizeMeters: CELL_M,
    materialKeys: TRIM_MATS,
  });

  const cHide = makeScaledPaint('fur', pal.sw.russet, CELL_M, { blendBase: 0.25 });
  const cHideLo = makeScaledPaint('fur', pal.sw.russetLo, CELL_M, { blendBase: 0.30 });
  const cIron = makeScaledPaint('metal', pal.sw.iron, CELL_M, { blendBase: 0.22 });
  const cBrass = makeScaledPaint('metal', pal.sw.brass, CELL_M, { blendBase: 0.16 });
  const cHorn = makeScaledPaint('plaster', pal.sw.horn, CELL_M, { blendBase: 0.24 });

  const cx = 18;
  const cz = 16;
  // Twin horizontal lower-cheek leather strap encircling rear cranium and jawline
  for (let a = -180; a <= 180; a += 1) {
    const rad = (a * Math.PI) / 180;
    const x = Math.round(cx + Math.sin(rad) * 13.0);
    const z = Math.round(cz + Math.cos(rad) * 12.8);
    vox.set(x, 6, z, cHide(x, 6, z), 1);
    vox.set(x, 7, z, Math.abs(a) > 120 ? cHideLo(x, 7, z) : cHide(x, 7, z), 1);
    if (Math.abs(a) === 90 || Math.abs(a) === 46) {
      vox.set(x, 8, z, cIron(x, 8, z), 2);
    }
  }

  // Twin vertical temple risers up to brow horns + forged square buckles
  for (const side of [-1, 1]) {
    const bx = cx + side * 12;
    const bz = cz + 5;
    for (let y = 6; y <= 16; y += 1) {
      vox.set(bx, y, bz, y % 3 === 0 ? cHideLo(bx, y, bz) : cHide(bx, y, bz), 1);
      vox.set(bx, y, bz - 1, cHide(bx, y, bz - 1), 1);
    }
    // Forged square brass-tongued buckle frame on both cheeks
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const border = Math.abs(dy) === 2 || Math.abs(dz) === 2;
        if (border) {
          vox.set(bx + side, 10 + dy, bz + dz, cIron(bx + side, 10 + dy, bz + dz), 2);
        } else if (dy === 0 && dz <= 0) {
          vox.set(bx + side, 10 + dy, bz + dz, cBrass(bx + side, 10 + dy, bz + dz), 3);
        }
      }
    }
    // Carved bone keeper horn-tip rising at top of each riser
    for (let k = 0; k <= 3; k += 1) {
      vox.set(bx + side, 15 + k, bz - k, cHorn(bx + side, 15 + k, bz - k), 1);
    }
  }

  const h = buildCraftAssetHandle(TRIM_ID, vox, {
    lodLevel: lodTag,
    id: TRIM_ID,
    entryId: TRIM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...h,
    grid: vox,
    materialKeys: TRIM_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
