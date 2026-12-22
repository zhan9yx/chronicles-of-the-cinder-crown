/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_mask_half_carved_wood.js
 * Wave-15A V2 Handcrafted Face Accessory (G-OPT1, L3): Half Carved Wood Mask.
 * Sculpted cedarwood upper-face spirit mask with gilt scroll ridge, eye apertures, and continuous braided rear cord.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MASK_KEY = 'c6_rc_mask_half_carved_wood';
const VOX_M = 0.01;
const LAYER_GAP = 0.036;
const WOOD_MATS = Object.freeze(['timber', 'brass', 'silk', 'leather']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MASK_KEY,
  entryId: MASK_KEY,
  label: 'Half Carved Wood Mask',
  labelZh: '半面雕木面具',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: LAYER_GAP,
  clearanceM: LAYER_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['eye.L', 'eye.R', 'rear_cord_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildMaskPalette(opts) {
  const custom = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cedar = normalizeHexNumber(custom.primary, 0x7b4c2e);
  const grain = normalizeHexNumber(custom.secondary, 0x52311d);
  const gilt = normalizeHexNumber(custom.metal, 0xd4a948);
  const cord = normalizeHexNumber(custom.accent, 0x8f2c24);
  const lining = normalizeHexNumber(custom.leather, 0x3b261b);
  return {
    primary: hexNumberToString(cedar),
    secondary: hexNumberToString(grain),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(gilt),
    leather: hexNumberToString(lining),
    tone: { cedar, grain, cedarHi: scaleLinearHex(cedar, 1.2), gilt, cord, lining },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const pal = buildMaskPalette(cfg);

  const grid = new VoxelCraftGrid(32, 22, 30, { voxelSizeMeters: VOX_M, materialKeys: WOOD_MATS });
  const wood = makeScaledPaint('timber', pal.tone.cedar, VOX_M, { blendBase: 0.44 });
  const woodDk = makeScaledPaint('timber', pal.tone.grain, VOX_M, { blendBase: 0.46 });
  const woodHi = makeScaledPaint('timber', pal.tone.cedarHi, VOX_M, { blendBase: 0.40 });
  const gold = makeScaledPaint('metal', pal.tone.gilt, VOX_M, { blendBase: 0.24 });
  const crimson = makeScaledPaint('silk', pal.tone.cord, VOX_M, { blendBase: 0.42 });
  const lining = makeScaledPaint('timber', pal.tone.lining, VOX_M, { blendBase: 0.46 });

  const midX = 16;
  const midY = 10;
  const midZ = 14;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 30 && iy >= 2 && iy < 20 && iz >= 2 && iz < 28) grid.set(ix, iy, iz, col, m);
  };

  // Carved curved cedarwood half-mask faceplate covering forehead, temples, cheeks, and nose bridge
  for (let y = 4; y <= 17; y += 1) {
    const dy = y - midY;
    const yn = dy / 7;
    const arcHalfSpan = 10.6 - Math.abs(yn) * 1.4;
    for (let ix = -11; ix <= 11; ix += 1) {
      if (Math.abs(ix) > arcHalfSpan) continue;
      // Sculpted lower cheek curve: higher on cheeks, dipping over nose bridge
      const lowerEdge = Math.abs(ix) < 3 ? -4.5 + Math.abs(ix) * 0.6 : -3.2 + (Math.abs(ix) - 3) * 0.25;
      if (dy < lowerEdge) continue;
      // Asymmetric sweeping upper brow crest
      const upperEdge = 5.4 + (ix > 0 ? 1.6 * Math.sin((ix / 10) * Math.PI) : 0.7 * Math.cos((ix / 10) * Math.PI));
      if (dy > upperEdge) continue;

      // Almond eye apertures carved cleanly through
      const leftEye = ((ix + 4.3) / 2.4) ** 2 + ((dy - 0.6) / 1.45) ** 2;
      const rightEye = ((ix - 4.3) / 2.4) ** 2 + ((dy - 0.6) / 1.45) ** 2;
      if (leftEye < 1.0 || rightEye < 1.0) continue;

      const xRatio = ix / 11.2;
      const curveZ = midZ + Math.sqrt(Math.max(0.05, 1 - xRatio * xRatio)) * 10.6;
      const noseProtrude = Math.abs(ix) <= 2 && dy <= 2 && dy >= -4 ? (2.2 - Math.abs(ix) * 0.8) : 0;
      for (let t = 0; t < 2; t += 1) {
        const px = midX + ix;
        const pz = curveZ + noseProtrude - t * 1.0;
        const isGilt = Math.abs(dy - (upperEdge - 0.9)) < 1.0 || (Math.abs(ix) <= 1 && dy >= 2 && dy <= 5);
        const isRim = Math.abs(dy - lowerEdge) < 1.0 || Math.abs(Math.abs(ix) - arcHalfSpan) < 1.1;
        const isLining = t === 1 && !isGilt && !isRim;
        const col = isGilt ? gold(px, y, pz) : isRim ? woodDk(px, y, pz) : isLining ? lining(px, y, pz) : (t === 0 && (y + ix) % 3 === 0 ? woodHi(px, y, pz) : wood(px, y, pz));
        stamp(px, y, pz, col, isGilt ? 2 : isLining ? 4 : 1);
      }
    }
  }

  // Continuous braided crimson silk head-tie wrapping around the rear of the head
  const cordSteps = Math.ceil((2 * Math.PI * 12) / 0.35);
  for (let s = 0; s < cordSteps; s += 1) {
    const a = (s / cordSteps) * Math.PI * 2;
    if (Math.sin(a) > 0.32) continue; // Front covered by mask faceplate
    const px = midX + Math.cos(a) * 10.9;
    const pz = midZ + Math.sin(a) * 10.4;
    const wave = Math.sin(a * 8) * 0.45;
    for (let dy = -1; dy <= 1; dy += 1) {
      const py = midY + 1 + dy + wave;
      const isKnot = Math.sin(a) < -0.92 && Math.abs(Math.cos(a)) < 0.25;
      stamp(px, py, pz, isKnot ? gold(px, py, pz) : crimson(px, py, pz), isKnot ? 2 : 3);
      stamp(px, py, pz + (Math.sin(a) < 0 ? 1 : -1), crimson(px, py, pz), 3);
    }
  }

  const handle = buildCraftAssetHandle(MASK_KEY, grid, {
    lodLevel: lod,
    id: MASK_KEY,
    entryId: MASK_KEY,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: LAYER_GAP,
    clearanceM: LAYER_GAP,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'timber',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: WOOD_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
