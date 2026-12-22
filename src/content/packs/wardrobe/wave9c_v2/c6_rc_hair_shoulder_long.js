/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_shoulder_long.js
 * Wave-9C V2 Handcrafted Hair: Center-Parted Shoulder-Length Locks (c6_rc_hair_shoulder_long).
 * Feathered tapered silhouette clearing neck/shoulders with tonal root-to-tip shading.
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

const ENTRY_ID = 'c6_rc_hair_shoulder_long';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Center-Parted Shoulder-Length Locks',
  labelZh: '中分及肩披发',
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

function paletteOf(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(src.primary, 0x6b4226);
  const secondary = normalizeHexNumber(src.secondary, 0x93623d);
  return {
    primary: hexNumberToString(primary),
    secondary: hexNumberToString(secondary),
    accent: hexNumberToString(normalizeHexNumber(src.accent, 0x3f2414)),
    metal: hexNumberToString(normalizeHexNumber(src.metal, 0xc8a468)),
    leather: hexNumberToString(scaleLinearHex(primary, 0.55)),
    hex: {
      crownRoot: scaleLinearHex(primary, 0.76),
      body: primary,
      endLight: secondary,
      under: scaleLinearHex(primary, 0.56),
    },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const flatTop = variant !== 'hair.default';
  const pal = paletteOf(opts);

  const cellM = VS;
  const nx = 48;
  const ny = 50;
  const nz = 44;
  const g = new VoxelCraftGrid(nx, ny, nz, { voxelSizeMeters: cellM, materialKeys: MATERIAL_KEYS });
  const k = 1.0;

  const paintRoot = makeScaledPaint('silk', pal.hex.crownRoot, cellM, { blendBase: 0.54 });
  const paintBody = makeScaledPaint('silk', pal.hex.body, cellM, { blendBase: 0.52 });
  const paintLight = makeScaledPaint('silk', pal.hex.endLight, cellM, { blendBase: 0.50 });
  const paintUnder = makeScaledPaint('silk', pal.hex.under, cellM, { blendBase: 0.56 });

  const cx = nx / 2;
  const cz = nz / 2 + 1.5 * k;
  const cy = 28 * k;

  const stamp = (x, y, z, col) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < nx - 2 && iy >= 2 && iy < ny - 2 && iz >= 2 && iz < nz - 2) {
      g.set(ix, iy, iz, col, 1);
    }
  };

  // Crown dome with soft center-part valley
  for (let y = Math.floor(cy - 6 * k); y <= Math.ceil(cy + 15.5 * k); y += 1) {
    for (let z = Math.floor(cz - 16 * k); z <= Math.ceil(cz + 14.5 * k); z += 1) {
      for (let x = Math.floor(cx - 15.8 * k); x <= Math.ceil(cx + 15.8 * k); x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const inner = (dx / (12.1 * k)) ** 2 + (dy / (12.6 * k)) ** 2 + (dz / (12.8 * k)) ** 2;
        const partDip = Math.abs(dx) < 2.2 * k && dy > 6 * k ? (2.2 * k - Math.abs(dx)) * 0.45 : 0;
        const outer = (dx / (14.8 * k)) ** 2 + (dy / ((flatTop ? 14.2 : 15.6) * k - partDip)) ** 2 + (dz / (15.4 * k)) ** 2;
        if (inner < 1.0 || outer > 1.0) continue;
        if (dz > 4.0 * k && dy < 7.2 * k - 0.032 * dx * dx / Math.max(0.4, k)) continue;
        const tone = clamp((dy + 6 * k) / (18 * k), 0, 1);
        stamp(x, y, z, tone > 0.72 ? paintLight(x, y, z) : tone > 0.35 ? paintBody(x, y, z) : paintRoot(x, y, z));
      }
    }
  }

  // Sculpt 18 feathered shoulder-length cascading locks sweeping around occiput and cheeks
  const lockCount = 18;
  for (let li = 0; li < lockCount; li += 1) {
    const frac = li / (lockCount - 1);
    const angle = -Math.PI * 0.72 + frac * Math.PI * 1.44; // behind-ear arc around back
    const isCheek = Math.abs(angle) > Math.PI * 0.52;
    const len = (isCheek ? 21 : 25 + Math.sin(frac * Math.PI) * 5.0) * k;
    const thick = (isCheek ? 2.1 : 2.6) * k;

    for (let s = 0; s <= 30; s += 1) {
      const t = s / 30;
      const flare = 1.0 + t * 0.22 - (t ** 2) * 0.14;
      const baseR = (13.3 + Math.sin(t * Math.PI) * 1.4) * k;
      const lx = cx + Math.sin(angle) * baseR * flare;
      const lz = cz - Math.cos(angle) * baseR * flare + (isCheek ? t * 2.2 * k : -t * 1.8 * k);
      const ly = cy + (1.5 - t * len / Math.max(0.5, k)) * k;
      const rad = Math.max(0.8 * k, thick * (1.0 - (t ** 2.2) * 0.68));
      for (let ox = -3; ox <= 3; ox += 1) {
        for (let oz = -3; oz <= 3; oz += 1) {
          if (ox * ox + oz * oz <= rad * rad) {
            const col = t > 0.68 ? paintLight(lx + ox, ly, lz + oz) : t < 0.25 ? paintRoot(lx + ox, ly, lz + oz) : (oz < 0 ? paintUnder(lx + ox, ly, lz + oz) : paintBody(lx + ox, ly, lz + oz));
            stamp(lx + ox, ly, lz + oz, col);
          }
        }
      }
    }
  }

  // Smooth side-swept cheekbone framing curtains
  for (const sgn of [-1, 1]) {
    for (let u = 0; u <= 22; u += 1) {
      const t = u / 22;
      const sx = cx + sgn * (1.4 + t * 11.4 + Math.sin(t * Math.PI) * 0.9) * k;
      const sy = cy + (9.6 - t * 16.5) * k;
      const sz = cz + (12.0 - t * 5.6) * k;
      const rr = (1.9 - t * 0.65) * k;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          if (ox * ox + oy * oy <= rr * rr + 0.4) {
            stamp(sx + ox, sy + oy, sz, t > 0.6 ? paintLight(sx + ox, sy + oy, sz) : paintBody(sx + ox, sy + oy, sz));
          }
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
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: cellM },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: cellM },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: cellM },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
