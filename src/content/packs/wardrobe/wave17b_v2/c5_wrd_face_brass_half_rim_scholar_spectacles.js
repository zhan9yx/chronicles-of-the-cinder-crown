/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_face_brass_half_rim_scholar_spectacles.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Fine-Chained Brass Half-Rim Scholar Spectacles.
 * Delicate brass half-moon lens rims, crisp pale glass lenses, nose bridge, and slender ear-temple arms.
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

const SP_ID = 'c5_wrd_face_brass_half_rim_scholar_spectacles';
const U = 0.01;
const OFF = 0.022;
const SP_MATS = Object.freeze(['brass', 'glass', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SP_ID,
  entryId: SP_ID,
  label: 'Fine-Chained Brass Half-Rim Scholar Spectacles',
  labelZh: '细链黄铜半框学者眼镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function scholarPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xd9ad4e);
  const lens = normalizeHexNumber(s.accent, 0xc7e6f0);
  const chain = scaleLinearHex(brass, 0.72);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(chain),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(brass, 0.55)),
    s: { brass, lens, chain },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = scholarPalette(o);

  const g = new VoxelCraftGrid(32, 16, 30, { voxelSizeMeters: U, materialKeys: SP_MATS });
  const cBr = makeScaledPaint('metal', pal.s.brass, U, { blendBase: 0.22 });
  const cLens = makeScaledPaint('glaze', pal.s.lens, U, { blendBase: 0.14 });
  const cCh = makeScaledPaint('metal', pal.s.chain, U, { blendBase: 0.28 });

  const cx = 16;
  const fz = 26;
  // Twin half-rim brass scholar spectacles with arched top brow bar & translucent lenses
  for (const sgn of [-1, 1]) {
    const ox = cx + sgn * 5;
    for (let dx = -3; dx <= 3; dx += 1) {
      g.set(ox + dx, 11, fz, cBr(ox + dx, 11, fz), 1);
      for (let y = 8; y <= 10; y += 1) {
        if (Math.abs(dx) <= 2 && !(y === 8 && Math.abs(dx) === 2)) {
          g.set(ox + dx, y, fz, cLens(ox + dx, y, fz), 2);
        }
      }
    }
    // Delicate temple arm & fine draped scholar chain looping downward
    for (let z = 12; z <= fz; z += 1) {
      g.set(cx + sgn * 10, 11, z, cBr(cx + sgn * 10, 11, z), 1);
    }
    g.set(cx + sgn * 9, 11, fz, cBr(cx + sgn * 9, 11, fz), 1);
    g.set(cx + sgn * 10, 10, 12, cCh(cx + sgn * 10, 10, 12), 3);
    g.set(cx + sgn * 10, 9, 12, cCh(cx + sgn * 10, 9, 12), 3);
  }
  // Central arched nose bridge
  for (let dx = -2; dx <= 2; dx += 1) {
    g.set(cx + dx, 11, fz, cBr(cx + dx, 11, fz), 1);
  }
  // Continuous rear neck chain keeping single connected component
  for (let x = cx - 10; x <= cx + 10; x += 1) {
    const sag = Math.round((1 - ((x - cx) / 10) ** 2) * 3);
    g.set(x, 8 - sag, 11, cCh(x, 8 - sag, 11), 3);
  }

  const h = buildCraftAssetHandle(SP_ID, g, {
    lodLevel: lod,
    id: SP_ID,
    entryId: SP_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...h, grid: g, materialKeys: SP_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
