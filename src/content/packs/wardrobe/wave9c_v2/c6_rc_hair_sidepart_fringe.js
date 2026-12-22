/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_sidepart_fringe.js
 * Wave-9C V2 Handcrafted Hair: Asymmetric 7:3 Side-Parted Short Fringe (c6_rc_hair_sidepart_fringe).
 * Diagonal fringe sweeping across right brow with tucked ear reveal on the left.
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

const ENTRY_ID = 'c6_rc_hair_sidepart_fringe';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Side-Parted Asymmetric Fringe',
  labelZh: '三七分斜刘海短发',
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

function resolveShortDye(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const main = normalizeHexNumber(d.primary, 0x2e2a2c);
  const hilite = normalizeHexNumber(d.secondary, 0x524c51);
  return {
    primary: hexNumberToString(main),
    secondary: hexNumberToString(hilite),
    accent: hexNumberToString(scaleLinearHex(main, 0.72)),
    metal: hexNumberToString(normalizeHexNumber(d.metal, 0x9aa0a6)),
    leather: hexNumberToString(scaleLinearHex(main, 0.55)),
    hex: { main, hilite, dark: scaleLinearHex(main, 0.66) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const hatPressed = variant !== 'hair.default';
  const pal = resolveShortDye(o);

  const v = VS;
  const sizeX = 42;
  const sizeY = 42;
  const sizeZ = 44;
  const grid = new VoxelCraftGrid(sizeX, sizeY, sizeZ, { voxelSizeMeters: v, materialKeys: MATERIAL_KEYS });
  const s = 1.0;

  const paintDark = makeScaledPaint('silk', pal.hex.dark, v, { blendBase: 0.56 });
  const paintMain = makeScaledPaint('silk', pal.hex.main, v, { blendBase: 0.52 });
  const paintHi = makeScaledPaint('silk', pal.hex.hilite, v, { blendBase: 0.48 });

  const cx = sizeX / 2;
  const cy = 20 * s;
  const cz = sizeZ / 2;

  const place = (x, y, z, col) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < sizeX - 2 && iy >= 2 && iy < sizeY - 2 && iz >= 2 && iz < sizeZ - 2) {
      grid.set(ix, iy, iz, col, 1);
    }
  };

  // Sculpt crisp asymmetric dome higher on the heavy (right/+x) side
  for (let y = Math.floor(cy - 8.5 * s); y <= Math.ceil(cy + 16 * s); y += 1) {
    for (let z = Math.floor(cz - 16 * s); z <= Math.ceil(cz + 15 * s); z += 1) {
      for (let x = Math.floor(cx - 15.5 * s); x <= Math.ceil(cx + 16 * s); x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const inner = (dx / (12.0 * s)) ** 2 + (dy / (12.5 * s)) ** 2 + (dz / (12.6 * s)) ** 2;
        const partLine = -4.2 * s;
        const heavyBoost = dx > partLine ? clamp((dx - partLine) / (10 * s), 0, 1) * (hatPressed ? 0.6 : 1.9) * s : 0;
        const notch = Math.abs(dx - partLine) < 1.2 * s && dy > 7 * s ? 0.9 * s : 0;
        const rxOut = 14.3 * s + (dx > 0 ? 0.9 * s : 0);
        const ryOut = 14.6 * s + heavyBoost - notch;
        const rzOut = 14.9 * s + (dz < 0 ? 0.7 * s : 0);
        const outer = (dx / rxOut) ** 2 + (dy / ryOut) ** 2 + (dz / rzOut) ** 2;
        if (inner < 1.0 || outer > 1.0) continue;

        // Taper nape close to occiput
        if (dy < -4.5 * s && dz < -1 * s && (dx / (12.8 * s)) ** 2 + (dz / (13.4 * s)) ** 2 > 1.08) continue;
        // Reveal left ear on the light side (-X)
        if (dx < -10.5 * s && dy < 1.5 * s && dy > -3.5 * s && dz > -2.5 * s && dz < 4.5 * s) continue;
        // Keep face clear below diagonal brow
        if (dz > 5.0 * s && dy < 5.8 * s - dx * 0.14) continue;

        const shadeT = clamp((dy + 5 * s) / (19 * s), 0, 1);
        place(x, y, z, shadeT > 0.7 ? paintHi(x, y, z) : shadeT < 0.25 ? paintDark(x, y, z) : paintMain(x, y, z));
      }
    }
  }

  // Sweeping solid diagonal 7:3 fringe blade curving from left part across right brow
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const fx = cx + (-4.0 + t * 15.8) * s;
    const fy = cy + (9.2 - t * 6.8 + Math.sin(t * Math.PI) * 1.1) * s;
    const fz = cz + (12.6 - Math.max(0, t - 0.55) * 8.0) * s;
    const hBand = (2.6 - (t ** 1.8) * 1.1) * s;
    for (let oy = -Math.ceil(hBand); oy <= Math.ceil(hBand); oy += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        const col = oy > 0.5 * s ? paintHi(fx, fy + oy, fz + oz) : paintMain(fx, fy + oy, fz + oz);
        place(fx, fy + oy, fz + oz, col);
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
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: v },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: v },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: v },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
