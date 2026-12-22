/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_wolftail_shag.js
 * Wave-9C V2 Handcrafted Hair: Layered Wolftail Shag (c6_rc_hair_wolftail_shag).
 * Swept cheekbone wisps transitioning into a feathered spiky nape wolftail.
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

const ENTRY_ID = 'c6_rc_hair_wolftail_shag';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'leather']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Layered Wolftail Shag',
  labelZh: '狼尾碎层短发',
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

function wolftailColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const main = normalizeHexNumber(d.primary, 0x20242d);
  const tip = normalizeHexNumber(d.secondary, 0x4b576b);
  return {
    primary: hexNumberToString(main),
    secondary: hexNumberToString(tip),
    accent: hexNumberToString(normalizeHexNumber(d.accent, 0x7a8ca3)),
    metal: hexNumberToString(normalizeHexNumber(d.metal, 0xa8b0ba)),
    leather: hexNumberToString(normalizeHexNumber(d.leather, 0x3b2a22)),
    hex: { main, tip, root: scaleLinearHex(main, 0.68) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const lowProfile = variant !== 'hair.default';
  const pal = wolftailColors(o);

  const g = new VoxelCraftGrid(46, 52, 50, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pRoot = makeScaledPaint('silk', pal.hex.root, VS, { blendBase: 0.56 });
  const pMain = makeScaledPaint('silk', pal.hex.main, VS, { blendBase: 0.50 });
  const pTip = makeScaledPaint('silk', pal.hex.tip, VS, { blendBase: 0.45 });

  const cx = 23;
  const cy = 30;
  const cz = 26;

  function put(x, y, z, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 44 && iy >= 2 && iy < 50 && iz >= 2 && iz < 48) g.set(ix, iy, iz, col, 1);
  }

  // Tight temple crown shell
  for (let y = cy - 7; y <= cy + 16; y += 1) {
    for (let z = cz - 16; z <= cz + 15; z += 1) {
      for (let x = cx - 15; x <= cx + 15; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 12.1) ** 2 + (dy / 12.5) ** 2 + (dz / 12.7) ** 2 < 1.0) continue;
        const ryCap = lowProfile ? 14.3 : 15.8;
        if ((dx / 14.5) ** 2 + (dy / ryCap) ** 2 + (dz / 14.8) ** 2 > 1.0) continue;
        if (dz > 4.6 && dy < 6.0 - 0.03 * dx * dx) continue;
        const shade = clamp((dy + 6) / 20, 0, 1);
        put(x, y, z, shade > 0.72 ? pTip(x, y, z) : shade < 0.25 ? pRoot(x, y, z) : pMain(x, y, z));
      }
    }
  }

  // Seven spiky feathered wolftail plumes flaring outward behind the nape
  for (let s = -3; s <= 3; s += 1) {
    const span = 24 - Math.abs(s) * 2.4;
    for (let step = 0; step <= 26; step += 1) {
      const t = step / 26;
      const sx = cx + s * (2.8 + t * 1.4);
      const sy = cy - 1.5 - t * span;
      const sz = cz - 12.8 - Math.sin(t * Math.PI * 0.7) * 6.5 - (s === 0 ? t * 2.2 : 0);
      const rad = Math.max(0.85, (2.7 - Math.abs(s) * 0.18) * (1 - t ** 1.7));
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (ox * ox + oz * oz <= rad * rad) {
            put(sx + ox, sy, sz + oz, t > 0.62 ? pTip(sx + ox, sy, sz + oz) : t < 0.2 ? pRoot(sx + ox, sy, sz + oz) : pMain(sx + ox, sy, sz + oz));
          }
        }
      }
    }
  }

  // Swept cheekbone shag side-spikes
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= 18; i += 1) {
      const u = i / 18;
      put(cx + dir * (13.4 + u * 1.6), cy + 1.0 - u * 12.5, cz + 5.8 + u * 2.8, u > 0.6 ? pTip(cx, cy, cz) : pMain(cx, cy, cz));
      put(cx + dir * (12.6 + u * 1.3), cy + 0.5 - u * 11.2, cz + 5.2 + u * 2.6, pRoot(cx, cy, cz));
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
