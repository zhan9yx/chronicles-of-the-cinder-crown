/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_woodpin_updo.js
 * Wave-9C V2 Handcrafted Hair: Figure-Eight Woodpin Updo (c6_rc_hair_woodpin_updo).
 * Folded chignon pierced solidly by a carved timber hairpin with visible finials.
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

const ENTRY_ID = 'c6_rc_hair_woodpin_updo';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'timber', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Figure-Eight Woodpin Updo',
  labelZh: '木簪挽发髻',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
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
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveUpdoPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hair = normalizeHexNumber(d.primary, 0x2a1f24);
  const sheen = normalizeHexNumber(d.secondary, 0x4d3a42);
  const wood = normalizeHexNumber(d.accent, 0x8d5832);
  const finial = normalizeHexNumber(d.metal, 0xd8b15c);
  return {
    primary: hexNumberToString(hair),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(wood),
    metal: hexNumberToString(finial),
    leather: hexNumberToString(scaleLinearHex(hair, 0.6)),
    hex: { hair, sheen, wood, finial, deep: scaleLinearHex(hair, 0.68) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const flatMode = variant !== 'hair.default';
  const pal = resolveUpdoPalette(opts);

  const grid = new VoxelCraftGrid(52, 46, 52, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDeep = makeScaledPaint('silk', pal.hex.deep, VS, { blendBase: 0.54 });
  const pHair = makeScaledPaint('silk', pal.hex.hair, VS, { blendBase: 0.50 });
  const pSheen = makeScaledPaint('silk', pal.hex.sheen, VS, { blendBase: 0.46 });
  const pWood = makeScaledPaint('timber', pal.hex.wood, VS, { blendBase: 0.44 });
  const pFinial = makeScaledPaint('metal', pal.hex.finial, VS, { blendBase: 0.30 });

  const cx = 26;
  const cy = 20;
  const cz = 28;

  const setV = (x, y, z, col, mat = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 44 && iz >= 2 && iz < 50) grid.set(ix, iy, iz, col, mat);
  };

  // Clean undercut nape and softly swept crown
  for (let y = cy - 5; y <= cy + 15; y += 1) {
    for (let z = cz - 16; z <= cz + 15; z += 1) {
      for (let x = cx - 15; x <= cx + 15; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 12.1) ** 2 + (dy / 12.5) ** 2 + (dz / 12.7) ** 2 < 1.0) continue;
        if ((dx / 14.5) ** 2 + (dy / (flatMode ? 14.0 : 14.9)) ** 2 + (dz / 14.9) ** 2 > 1.0) continue;
        if (dz > 4.4 && dy < 6.0 - 0.036 * dx * dx) continue;
        const t = clamp((dy + 4) / 18, 0, 1);
        setV(x, y, z, t > 0.7 ? pSheen(x, y, z) : t < 0.28 ? pDeep(x, y, z) : pHair(x, y, z), 1);
      }
    }
  }

  // Folded figure-eight chignon anchored firmly against the back of the crown
  const chY = cy + (flatMode ? 2.5 : 4.2);
  const chZ = cz - 15.6;
  for (let a = 0; a < 96; a += 1) {
    const u = (a / 96) * Math.PI * 2;
    const fx = cx + Math.sin(u) * (flatMode ? 5.2 : 8.2);
    const fy = chY + Math.sin(2 * u) * (flatMode ? 2.4 : 4.4);
    const fz = chZ + Math.cos(u) * 2.2 + 1.8;
    const rad = flatMode ? 2.1 : 3.0;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oy = -3; oy <= 3; oy += 1) {
        for (let oz = -3; oz <= 3; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= rad * rad) {
            setV(fx + ox, fy + oy, fz + oz, oy > 1 ? pSheen(fx + ox, fy + oy, fz + oz) : pHair(fx + ox, fy + oy, fz + oz), 1);
          }
        }
      }
    }
  }

  // Carved diagonal timber hairpin piercing cleanly through the chignon core
  const pinLen = flatMode ? 12 : 16;
  for (let p = -pinLen; p <= pinLen; p += 1) {
    const px = cx + p * 0.92;
    const py = chY + p * 0.34;
    const pz = chZ + 1.5;
    const isTip = Math.abs(p) >= pinLen - 2;
    const r = p > pinLen - 3 ? 1.5 : 0.9;
    for (let oy = -1; oy <= 1; oy += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        if (oy * oy + oz * oz <= r * r + 0.2) {
          setV(px, py + oy, pz + oz, isTip ? pFinial(px, py, pz) : pWood(px, py, pz), isTip ? 3 : 2);
        }
      }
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
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
