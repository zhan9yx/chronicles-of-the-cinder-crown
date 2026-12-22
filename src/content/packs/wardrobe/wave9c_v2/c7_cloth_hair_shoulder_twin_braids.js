/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_shoulder_twin_braids.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Forward-Draping Shoulder Twin Braids.
 * WP-AC18 clearance-fail fix: widened temple cavity for 0.88..1.14 tiers.
 * Includes full 16-field XPBD clothParts (shoulder_twin_braid_tails).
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

const ENTRY_ID = 'c7_cloth_hair_shoulder_twin_braids';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'shoulder_twin_braid_tails',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.08, 0.04]),
    widthM: 0.24,
    heightM: 0.34,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 9]),
    thicknessM: 0.007,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'shoulder.L', 'shoulder.R']),
    stiffness: 0.72,
    damping: 0.19,
    windDrag: 0.4,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Shoulder Forward Twin Braids',
  labelZh: '肩前双股麻花辫',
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

function resolveColorSet(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tone = normalizeHexNumber(src.primary, 0x875633);
  const bright = normalizeHexNumber(src.secondary, 0xb8814d);
  const cuff = normalizeHexNumber(src.accent, 0x3b6e68);
  const bead = normalizeHexNumber(src.metal, 0xd8b662);
  return {
    primary: hexNumberToString(tone),
    secondary: hexNumberToString(bright),
    accent: hexNumberToString(cuff),
    metal: hexNumberToString(bead),
    leather: hexNumberToString(scaleLinearHex(tone, 0.56)),
    hex: { tone, bright, cuff, bead, deep: scaleLinearHex(tone, 0.65) },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const lowHat = variant !== 'hair.default';
  const pal = resolveColorSet(cfg);

  const grid = new VoxelCraftGrid(50, 62, 50, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDeep = makeScaledPaint('silk', pal.hex.deep, VS, { blendBase: 0.55 });
  const pTone = makeScaledPaint('silk', pal.hex.tone, VS, { blendBase: 0.50 });
  const pBright = makeScaledPaint('silk', pal.hex.bright, VS, { blendBase: 0.45 });
  const pCuff = makeScaledPaint('silk', pal.hex.cuff, VS, { blendBase: 0.42 });
  const pBead = makeScaledPaint('metal', pal.hex.bead, VS, { blendBase: 0.30 });

  const cx = 25;
  const cy = 42;
  const cz = 22;

  const stamp = (x, y, z, col, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 48 && iy >= 2 && iy < 60 && iz >= 2 && iz < 48) grid.set(ix, iy, iz, col, m);
  };

  // Expanded temple & crown cavity clearing stout/tall/petite bounds cleanly
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 17; z += 1) {
      for (let x = cx - 17; x <= cx + 17; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.2) ** 2 + (dy / 13.2) ** 2 + (dz / 13.4) ** 2 < 1.0) continue;
        if ((dx / 15.8) ** 2 + (dy / (lowHat ? 14.9 : 15.9)) ** 2 + (dz / 16.0) ** 2 > 1.0) continue;
        if (dz > 5.0 && dy < 6.4 - 0.03 * dx * dx) continue;
        const grad = clamp((dy + 5) / 18, 0, 1);
        stamp(x, y, z, grad > 0.7 ? pBright(x, y, z) : grad < 0.25 ? pDeep(x, y, z) : pTone(x, y, z), 1);
      }
    }
  }

  // Twin forward-draping braids sweeping past ears forward over collarbone
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 78; k += 1) {
      const f = k / 78;
      const bx = cx + sgn * (13.6 + Math.sin(f * Math.PI * 0.75) * 1.9 - f * 1.4);
      const by = cy - 2.0 - f * 35.0;
      const bz = cz - 2.8 + Math.pow(f, 0.85) * 16.5;
      const wrap = f > 0.78 && f < 0.87;
      if (wrap) {
        for (let a = 0; a < 22; a += 1) {
          const ang = (a / 22) * Math.PI * 2;
          const isBead = Math.abs(f - 0.825) < 0.015;
          stamp(bx + Math.cos(ang) * 2.5, by, bz + Math.sin(ang) * 2.5, isBead ? pBead(bx, by, bz) : pCuff(bx, by, bz), isBead ? 3 : 2);
        }
      }
      const amp = f > 0.84 ? 0.55 : 1.0;
      for (let q = 0; q < 2; q += 1) {
        const theta = f * Math.PI * 14.0 + q * Math.PI;
        const sx = bx + Math.cos(theta) * 1.8 * amp;
        const sz = bz + Math.sin(theta) * 1.7 * amp;
        for (let ox = -1; ox <= 1; ox += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oz * oz <= 1.2) stamp(sx + ox, by, sz + oz, q === 0 ? pBright(sx, by, sz) : pTone(sx, by, sz), 1);
          }
        }
      }
      stamp(bx, by, bz, pDeep(bx, by, bz), 1);
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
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
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    clothParts: CLOTH_PARTS,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
