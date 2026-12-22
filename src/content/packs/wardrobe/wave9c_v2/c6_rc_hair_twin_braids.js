/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_twin_braids.js
 * Wave-9C V2 Handcrafted Hair: Middle-Part Twin Braids (c6_rc_hair_twin_braids).
 * Two rhythmic 3-strand interwoven braids anchored into temple roots with finials.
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

const ENTRY_ID = 'c6_rc_hair_twin_braids';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Middle-Part Twin Braids',
  labelZh: '中分双麻花辫',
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

function resolveBraidColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const base = normalizeHexNumber(d.primary, 0x9e6f3f);
  const light = normalizeHexNumber(d.secondary, 0xc89a60);
  const ribbon = normalizeHexNumber(d.accent, 0xb84038);
  const clasp = normalizeHexNumber(d.metal, 0xe0b65a);
  return {
    primary: hexNumberToString(base),
    secondary: hexNumberToString(light),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(clasp),
    leather: hexNumberToString(scaleLinearHex(base, 0.55)),
    hex: { base, light, ribbon, clasp, dark: scaleLinearHex(base, 0.68) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const underHat = variant !== 'hair.default';
  const pal = resolveBraidColors(opts);

  const g = new VoxelCraftGrid(48, 56, 44, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDark = makeScaledPaint('silk', pal.hex.dark, VS, { blendBase: 0.54 });
  const pBase = makeScaledPaint('silk', pal.hex.base, VS, { blendBase: 0.50 });
  const pLight = makeScaledPaint('silk', pal.hex.light, VS, { blendBase: 0.48 });
  const pRib = makeScaledPaint('silk', pal.hex.ribbon, VS, { blendBase: 0.40 });
  const pClasp = makeScaledPaint('metal', pal.hex.clasp, VS, { blendBase: 0.30 });

  const cx = 24;
  const cy = 36;
  const cz = 22;

  function put(x, y, z, col, m = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 54 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  }

  // Smooth center-parted crown hugging the cranial curve
  for (let y = cy - 6; y <= cy + 15; y += 1) {
    for (let z = cz - 16; z <= cz + 15; z += 1) {
      for (let x = cx - 15; x <= cx + 15; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const rIn = (dx / 12.1) ** 2 + (dy / 12.6) ** 2 + (dz / 12.8) ** 2;
        const partGroove = Math.abs(dx) < 1.6 && dy > 6 ? 1.1 : 0;
        const rOut = (dx / 14.6) ** 2 + (dy / ((underHat ? 14.0 : 15.1) - partGroove)) ** 2 + (dz / 15.1) ** 2;
        if (rIn < 1.0 || rOut > 1.0) continue;
        if (dz > 4.6 && dy < 6.4 - 0.036 * dx * dx) continue;
        const shade = clamp((dy + 5) / 18, 0, 1);
        put(x, y, z, shade > 0.72 ? pLight(x, y, z) : shade < 0.3 ? pDark(x, y, z) : pBase(x, y, z), 1);
      }
    }
  }

  // Symmetric interwoven 3-strand braids hanging down past cheeks and collar
  for (const side of [-1, 1]) {
    const steps = 68;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const rootX = cx + side * (12.8 + Math.sin(t * Math.PI * 0.6) * 2.1 + t * 0.8);
      const rootY = cy - 1.5 - t * 29.0;
      const rootZ = cz - 2.4 + t * 7.8;

      if (t > 0.86 && t < 0.93) {
        // Tied crimson ribbon band & brass bead anchoring tuft directly
        for (let a = 0; a < 20; a += 1) {
          const ang = (a / 20) * Math.PI * 2;
          const isBrass = Math.abs(t - 0.895) < 0.015;
          put(rootX + Math.cos(ang) * 2.4, rootY, rootZ + Math.sin(ang) * 2.2, isBrass ? pClasp(rootX, rootY, rootZ) : pRib(rootX, rootY, rootZ), isBrass ? 3 : 2);
        }
      }

      // Three braided strands oscillating 120deg out of phase
      const pinch = t > 0.88 ? 0.55 : 1.0;
      for (let st = 0; st < 3; st += 1) {
        const ph = t * Math.PI * 10.5 + (st * Math.PI * 2) / 3;
        const sx = rootX + Math.cos(ph) * 1.45 * pinch;
        const sz = rootZ + Math.sin(ph) * 1.35 * pinch;
        const colFn = st === 0 ? pLight : st === 1 ? pBase : pDark;
        for (let ox = -1; ox <= 1; ox += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oz * oz <= 1.5) put(sx + ox, rootY, sz + oz, colFn(sx + ox, rootY, sz + oz), 1);
          }
        }
      }
      // Solid center core so zero 1-voxel gaps appear between braid twists
      put(rootX, rootY, rootZ, pDark(rootX, rootY, rootZ), 1);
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
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
