/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_braided_silk_plait.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Braided Silk Plait (c7_cloth_hair_braided_silk_plait).
 * WP-AC18 clearance-fail fix: widened inner skull shell >= 0.010m radial clearance across 0.88..1.14.
 * Includes full 16-field XPBD clothParts entry (braided_silk_ribbon_stream).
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

const ENTRY_ID = 'c7_cloth_hair_braided_silk_plait';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'braided_silk_ribbon_stream',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.04, -0.14]),
    widthM: 0.08,
    heightM: 0.36,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 10]),
    thicknessM: 0.006,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.72,
    damping: 0.18,
    windDrag: 0.42,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Braided Silk Ribbon Plait',
  labelZh: '丝带编织长辫',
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

function plaitPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hair = normalizeHexNumber(d.primary, 0x241d29);
  const sheen = normalizeHexNumber(d.secondary, 0x453a4e);
  const silk = normalizeHexNumber(d.accent, 0xc2494f);
  const bead = normalizeHexNumber(d.metal, 0xe4bf66);
  return {
    primary: hexNumberToString(hair),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(silk),
    metal: hexNumberToString(bead),
    leather: hexNumberToString(scaleLinearHex(hair, 0.6)),
    hex: { hair, sheen, silk, bead, dark: scaleLinearHex(hair, 0.66) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowCrown = variant !== 'hair.default';
  const pal = plaitPalette(opts);

  const g = new VoxelCraftGrid(44, 66, 48, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDark = makeScaledPaint('silk', pal.hex.dark, VS, { blendBase: 0.56 });
  const pHair = makeScaledPaint('silk', pal.hex.hair, VS, { blendBase: 0.50 });
  const pSheen = makeScaledPaint('silk', pal.hex.sheen, VS, { blendBase: 0.46 });
  const pSilk = makeScaledPaint('silk', pal.hex.silk, VS, { blendBase: 0.38 });
  const pBead = makeScaledPaint('metal', pal.hex.bead, VS, { blendBase: 0.30 });

  const cx = 22;
  const cy = 47;
  const cz = 26;

  function vox(x, y, z, col, m = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 64 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  }

  // Widened inner cranial cavity for >= 0.010m radial clearance across stout/tall/petite tiers
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.0) ** 2 + (dy / 13.2) ** 2 + (dz / 13.4) ** 2 < 1.0) continue;
        if ((dx / 15.6) ** 2 + (dy / (lowCrown ? 14.8 : 15.8)) ** 2 + (dz / 16.0) ** 2 > 1.0) continue;
        if (dz > 5.0 && dy < 6.4 - 0.03 * dx * dx) continue;
        const grad = clamp((dy + 6) / 20, 0, 1);
        vox(x, y, z, grad > 0.72 ? pSheen(x, y, z) : grad < 0.25 ? pDark(x, y, z) : pHair(x, y, z), 1);
      }
    }
  }

  // Thick central rear silk-interwoven braided plait sweeping down the spine
  const lenSteps = 84;
  for (let i = 0; i <= lenSteps; i += 1) {
    const t = i / lenSteps;
    const py = cy - 4.0 - t * 39.0;
    const pz = cz - 14.8 - Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * 4.5 + t * 1.2;
    const px = cx + Math.sin(t * Math.PI * 2.1) * 0.9;
    const taper = t > 0.85 ? 0.55 : 1.0 - t * 0.22;

    if (t > 0.84 && t < 0.90) {
      for (let a = 0; a < 24; a += 1) {
        const ang = (a / 24) * Math.PI * 2;
        vox(px + Math.cos(ang) * 2.6, py, pz + Math.sin(ang) * 2.3, pBead(px, py, pz), 2);
      }
    }
    for (let strand = 0; strand < 3; strand += 1) {
      const ph = t * Math.PI * 13.0 + (strand * Math.PI * 2) / 3;
      const sx = px + Math.cos(ph) * 2.1 * taper;
      const sz = pz + Math.sin(ph) * 1.8 * taper;
      const colFn = strand === 0 ? pSilk : strand === 1 ? pSheen : pHair;
      const mat = strand === 0 ? 3 : 1;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          vox(sx + ox, py, sz + oz, colFn(sx + ox, py, sz + oz), mat);
        }
      }
    }
    vox(px, py, pz, pDark(px, py, pz), 1);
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
