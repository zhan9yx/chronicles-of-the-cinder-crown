/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_straight_back_long.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Straight Brushed-Back Glossy Mantle.
 * WP-AC18 clearance-fail fix: widened occiput clearance >= 0.010..0.014m.
 * Includes full 16-field XPBD clothParts (straight_back_long_mantle).
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c7_cloth_hair_straight_back_long';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'straight_back_long_mantle',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.05, -0.15]),
    widthM: 0.23,
    heightM: 0.45,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.006,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.76,
    damping: 0.21,
    windDrag: 0.44,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Straight Brushed-Back Long Hair',
  labelZh: '顺滑背梳长直发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function glossyDye(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const core = normalizeHexNumber(src.primary, 0x161922);
  const gloss = normalizeHexNumber(src.secondary, 0x3b455e);
  return {
    primary: hexNumberToString(core),
    secondary: hexNumberToString(gloss),
    accent: hexNumberToString(scaleLinearHex(core, 0.72)),
    metal: hexNumberToString(normalizeHexNumber(src.metal, 0xc2c8d2)),
    leather: hexNumberToString(scaleLinearHex(core, 0.5)),
    hex: { core, gloss, under: scaleLinearHex(core, 0.62) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const tucked = variant !== 'hair.default';
  const pal = glossyDye(o);

  const g = new VoxelCraftGrid(48, 72, 48, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pUnder = makeScaledPaint('silk', pal.hex.under, VS, { blendBase: 0.56 });
  const pCore = makeScaledPaint('silk', pal.hex.core, VS, { blendBase: 0.50 });
  const pGloss = makeScaledPaint('silk', pal.hex.gloss, VS, { blendBase: 0.42 });

  const cx = 24;
  const cy = 53;
  const cz = 26;

  function put(x, y, z, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 70 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, 1);
  }

  // Smooth brushed-back crown with generous occiput clearance
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.0) ** 2 + (dy / 13.2) ** 2 + (dz / 13.6) ** 2 < 1.0) continue;
        if ((dx / 15.4) ** 2 + (dy / (tucked ? 14.8 : 15.8)) ** 2 + (dz / 16.0) ** 2 > 1.0) continue;
        if (dz > 4.2 && dy < 7.0 - 0.036 * dx * dx) continue;
        const haloBand = Math.abs(dy - 9.0) < 2.2;
        put(x, y, z, haloBand ? pGloss(x, y, z) : (dy < -1 ? pUnder(x, y, z) : pCore(x, y, z)));
      }
    }
  }

  // Long glossy layered straight mantle tapering cleanly toward mid-back
  for (let row = 0; row <= 46; row += 1) {
    const u = row / 46;
    const y = cy - 4 - row;
    const halfW = 14.2 * (1 - 0.34 * (u ** 1.45));
    const glossRow = Math.abs(u - 0.28) < 0.06 || Math.abs(u - 0.62) < 0.05;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const xr = Math.abs(x) / Math.max(1, halfW);
      const zCurve = cz - 14.4 + xr * xr * 5.2 - u * 2.2;
      const col = glossRow ? pGloss(cx + x, y, zCurve) : (u > 0.85 ? pUnder(cx + x, y, zCurve) : pCore(cx + x, y, zCurve));
      put(cx + x, y, zCurve, col);
      put(cx + x, y, zCurve + 1, pUnder(cx + x, y, zCurve + 1));
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT13',
    hairVariant: variant,
    materialId: 'silk',
    clothParts: CLOTH_PARTS,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    clothParts: CLOTH_PARTS,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
