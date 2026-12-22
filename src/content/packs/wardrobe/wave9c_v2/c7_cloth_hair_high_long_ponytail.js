/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_long_ponytail.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Sweeping High Long Ponytail (c7_cloth_hair_high_long_ponytail).
 * WP-AC18 clearance-fail fix: widened inner skull cavity across 0.88..1.14 tiers.
 * Includes full 16-field XPBD clothParts entry (high_long_ponytail_stream).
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

const ENTRY_ID = 'c7_cloth_hair_high_long_ponytail';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'high_long_ponytail_stream',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, 0.05, -0.15]),
    widthM: 0.11,
    heightM: 0.44,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 11]),
    thicknessM: 0.007,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.7,
    damping: 0.16,
    windDrag: 0.5,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'High Sweeping Long Ponytail',
  labelZh: '高扎飘逸长马尾',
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

function resolveDye(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const base = normalizeHexNumber(d.primary, 0x1d222b);
  const hilite = normalizeHexNumber(d.secondary, 0x3b485b);
  const clasp = normalizeHexNumber(d.metal, 0xd9b35c);
  const cloth = normalizeHexNumber(d.accent, 0x993a32);
  return {
    primary: hexNumberToString(base),
    secondary: hexNumberToString(hilite),
    accent: hexNumberToString(cloth),
    metal: hexNumberToString(clasp),
    leather: hexNumberToString(scaleLinearHex(base, 0.55)),
    hex: { base, hilite, clasp, cloth, shadow: scaleLinearHex(base, 0.68) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const lowMode = variant !== 'hair.default';
  const pal = resolveDye(o);

  const g = new VoxelCraftGrid(44, 70, 58, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pShadow = makeScaledPaint('silk', pal.hex.shadow, VS, { blendBase: 0.55 });
  const pBase = makeScaledPaint('silk', pal.hex.base, VS, { blendBase: 0.50 });
  const pHi = makeScaledPaint('silk', pal.hex.hilite, VS, { blendBase: 0.44 });
  const pClasp = makeScaledPaint('metal', pal.hex.clasp, VS, { blendBase: 0.28 });
  const pCloth = makeScaledPaint('silk', pal.hex.cloth, VS, { blendBase: 0.40 });

  const cx = 22;
  const cy = 48;
  const cz = 34;

  const setP = (x, y, z, c, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 68 && iz >= 2 && iz < 56) g.set(ix, iy, iz, c, m);
  };

  // Expanded cranial cavity clearing all 3 stature tiers cleanly
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.0) ** 2 + (dy / 13.2) ** 2 + (dz / 13.4) ** 2 < 1.0) continue;
        if ((dx / 15.6) ** 2 + (dy / (lowMode ? 14.8 : 15.8)) ** 2 + (dz / 15.9) ** 2 > 1.0) continue;
        if (dz > 4.8 && dy < 6.6 - 0.036 * dx * dx) continue;
        const shade = clamp((dy + 6) / 20, 0, 1);
        setP(x, y, z, shade > 0.7 ? pHi(x, y, z) : shade < 0.26 ? pShadow(x, y, z) : pBase(x, y, z), 1);
      }
    }
  }

  // Wrapped metal-and-cloth clasp cuff at high occiput
  const cY = cy + (lowMode ? 3.5 : 10.5);
  const cZ = cz - 14.6;
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    for (let w = -2; w <= 2; w += 1) {
      const m = Math.abs(w) <= 1 ? 2 : 3;
      setP(cx + Math.cos(ang) * 4.0, cY + Math.sin(ang) * 3.8, cZ + w, m === 2 ? pClasp(cx, cY, cZ) : pCloth(cx, cY, cZ), m);
    }
    setP(cx + Math.cos(ang) * 2.5, cY + Math.sin(ang) * 2.3, cZ + 1, pShadow(cx, cY, cZ), 1);
  }

  // Long sweeping S-curve dynamic tail flowing far clear of shoulders
  const steps = lowMode ? 48 : 96;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const tx = cx + Math.sin(u * Math.PI * 2.4) * 1.6;
    const ty = cY + Math.sin(Math.min(1, u * 3.0) * Math.PI * 0.5) * 4.8 - (u ** 1.25) * (lowMode ? 24 : 50);
    const tz = cZ - Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 11.5 - u * 3.8 + Math.sin(u * Math.PI * 2.0) * 2.2;
    const rx = Math.max(0.9, (3.8 + Math.sin(u * Math.PI * 0.6) * 2.0) * (1 - u ** 1.8));
    const rz = Math.max(0.8, (3.1 + Math.sin(u * Math.PI * 0.6) * 1.4) * (1 - u ** 1.8));
    for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox += 1) {
      for (let oz = -Math.ceil(rz); oz <= Math.ceil(rz); oz += 1) {
        if ((ox / rx) ** 2 + (oz / rz) ** 2 <= 1.0) {
          setP(tx + ox, ty, tz + oz, oz > 0.5 ? pHi(tx + ox, ty, tz + oz) : (u > 0.72 ? pShadow(tx + ox, ty, tz + oz) : pBase(tx + ox, ty, tz + oz)), 1);
        }
      }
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
