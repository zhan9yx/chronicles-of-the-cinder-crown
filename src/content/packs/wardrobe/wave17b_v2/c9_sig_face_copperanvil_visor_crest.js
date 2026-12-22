/**
 * @file src/content/packs/wardrobe/wave17b_v2/c9_sig_face_copperanvil_visor_crest.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Copperanvil Forge Visor Crest.
 * Riveted copper-plate smithing brow visor with stepped anvil crest emblem,
 * flared nasal guard, ember-amber inspection slit accents, and dark iron cheek hinges.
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

const VISOR_ID = 'c9_sig_face_copperanvil_visor_crest';
const UNIT_M = 0.01;
const SKIN_GAP = 0.025;
const VISOR_MATS = Object.freeze(['copper', 'iron', 'glass']);
const KEEP_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VISOR_ID,
  entryId: VISOR_ID,
  label: 'Copperanvil Forge Visor Crest',
  labelZh: '铜砧锻炉护目额徽',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SKIN_GAP,
  clearanceM: SKIN_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'copper',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_CLEAR,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildVisorColors(input) {
  const map = input?.dyePalette && typeof input.dyePalette === 'object' ? input.dyePalette : {};
  const copper = normalizeHexNumber(map.primary, 0xb8663b);
  const iron = normalizeHexNumber(map.metal, 0x454a52);
  const ember = normalizeHexNumber(map.accent, 0xf28b2c);
  const patina = scaleLinearHex(copper, 0.72);
  return {
    primary: hexNumberToString(copper),
    secondary: hexNumberToString(patina),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(scaleLinearHex(iron, 0.75)),
    lut: { copper, patina, copHi: scaleLinearHex(copper, 1.24), iron, ember },
  };
}

export function build(options = {}) {
  const args = options && typeof options === 'object' ? options : {};
  const lodPick = args.lod === 1 ? 1 : 0;
  const pal = buildVisorColors(args);

  const g = new VoxelCraftGrid(36, 22, 34, {
    voxelSizeMeters: UNIT_M,
    materialKeys: VISOR_MATS,
  });

  const mCop = makeScaledPaint('metal', pal.lut.copper, UNIT_M, { blendBase: 0.22 });
  const mCopHi = makeScaledPaint('metal', pal.lut.copHi, UNIT_M, { blendBase: 0.16 });
  const mPat = makeScaledPaint('metal', pal.lut.patina, UNIT_M, { blendBase: 0.28 });
  const mIron = makeScaledPaint('metal', pal.lut.iron, UNIT_M, { blendBase: 0.24 });
  const mEmber = makeScaledPaint('glaze', pal.lut.ember, UNIT_M, { blendBase: 0.18 });

  const centerX = 18;
  const centerZ = 16;
  // Wide riveted copper brow visor arc wrapping forward face and temples
  for (let deg = -180; deg <= 180; deg += 1) {
    const theta = (deg * Math.PI) / 180;
    const x = Math.round(centerX + Math.sin(theta) * 13.0);
    const z = Math.round(centerZ + Math.cos(theta) * 12.6);
    const isHinge = Math.abs(deg) >= 82;
    g.set(x, 12, z, isHinge ? mIron(x, 12, z) : mCop(x, 12, z), isHinge ? 2 : 1);
    g.set(x, 13, z, mPat(x, 13, z), 1);
    if (Math.abs(deg) <= 58) {
      g.set(x, 11, z + 1, Math.abs(deg) % 16 < 4 ? mEmber(x, 11, z + 1) : mIron(x, 11, z + 1), Math.abs(deg) % 16 < 4 ? 3 : 2);
      g.set(x, 14, z, mCopHi(x, 14, z), 1);
    }
  }

  // Forward-jutting stepped anvil crest emblem above brow center
  const crestZ = centerZ + 14;
  for (let y = 13; y <= 18; y += 1) {
    const halfW = y >= 17 ? 3 : y === 16 ? 2 : 1;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const bright = y === 18 || Math.abs(dx) === halfW;
      g.set(centerX + dx, y, crestZ, bright ? mCopHi(centerX + dx, y, crestZ) : mCop(centerX + dx, y, crestZ), 1);
    }
  }
  g.set(centerX, 15, crestZ + 1, mEmber(centerX, 15, crestZ + 1), 3);

  // Flared central nasal bridge guard descending between eyes
  for (let y = 6; y <= 12; y += 1) {
    const half = y <= 7 ? 1 : 0;
    for (let dx = -half; dx <= half; dx += 1) {
      g.set(centerX + dx, y, centerZ + 13, y === 6 ? mCopHi(centerX + dx, y, centerZ + 13) : mIron(centerX + dx, y, centerZ + 13), y === 6 ? 1 : 2);
    }
  }

  const out = buildCraftAssetHandle(VISOR_ID, g, {
    lodLevel: lodPick,
    id: VISOR_ID,
    entryId: VISOR_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: SKIN_GAP,
    clearanceM: SKIN_GAP,
    optTier: 'G-OPT1',
    materialId: 'copper',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...out,
    grid: g,
    materialKeys: VISOR_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
