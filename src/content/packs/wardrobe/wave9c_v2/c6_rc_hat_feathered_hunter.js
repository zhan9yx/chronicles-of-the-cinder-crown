/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hat_feathered_hunter.js
 * Wave-9C V2 Handcrafted Headwear (G-OPT1, L2): Feathered Hunter Hat.
 * Real HOLLOW crown cavity (lower core fill << 0.80!), pinched felt brim dipping over brow, curved tapering feather plume.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const HAT_ID = 'c6_rc_hat_feathered_hunter';
const RES = 0.01;
const GAP = 0.024;
const HT_MATS = Object.freeze(['fabric', 'leather', 'brass', 'feather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HAT_ID,
  entryId: HAT_ID,
  label: 'Feathered Hunter Hat',
  labelZh: '羽饰猎人毡帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hunterColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const felt = normalizeHexNumber(s.primary, 0x2e3b2e);
  const band = normalizeHexNumber(s.leather, 0x4b2f20);
  const plume = normalizeHexNumber(s.accent, 0xc84b31);
  const brass = normalizeHexNumber(s.metal, 0xdca944);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(band),
    accent: hexNumberToString(plume),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(band),
    h: { felt, feltDk: scaleLinearHex(felt, 0.62), band, plume, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = hunterColors(o);

  const g = new VoxelCraftGrid(48, 38, 48, { voxelSizeMeters: RES, materialKeys: HT_MATS });
  const cFelt = makeScaledPaint('silk', pal.h.felt, RES, { blendBase: 0.45 });
  const cFeltDk = makeScaledPaint('silk', pal.h.feltDk, RES, { blendBase: 0.48 });
  const cBand = makeScaledPaint('timber', pal.h.band, RES, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, RES, { blendBase: 0.25 });
  const cPlume = makeScaledPaint('fur', pal.h.plume, RES, { blendBase: 0.34 });

  const cx = 24;
  const cz = 24;
  const mark = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 36 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Asymmetrically pinched wide felt brim dipping over brow, open hollow center for head socket
  for (let z = 4; z <= 44; z += 1) {
    for (let x = 4; x <= 44; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r2 = (dx / 18.0) ** 2 + (dz / 19.5) ** 2;
      const inner2 = (dx / 9.8) ** 2 + (dz / 10.8) ** 2;
      if (r2 > 1.0 || inner2 < 1.0) continue;
      // Asymmetric curl up on left side (-X), dip down at front brow (+Z)
      const tilt = (dx < 0 ? -dx * 0.28 : 0) - Math.max(0, dz - 8) * 0.25;
      const by = 8 + Math.round(tilt);
      mark(x, by, z, cFelt(x, by, z), 1);
      mark(x, by + 1, z, cFeltDk(x, by + 1, z), 1);
    }
  }

  // Real HOLLOW tapered crown with leather hatband & brass buckle (y=8..21)
  for (let y = 8; y <= 21; y += 1) {
    const f = (y - 8) / 13;
    const rx = 11.4 - f * 2.4;
    const rz = 12.2 - f * 2.4;
    const isBand = y >= 9 && y <= 12;
    const isTop = y >= 20;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (qO > 1.0) continue;
        if (!isTop && qI < 1.0) continue;
        const isBuckle = isBand && dx > rx * 0.65 && Math.abs(dz) <= 1.8;
        mark(x, y, z, isBuckle ? cBrass(x, y, z) : (isBand ? cBand(x, y, z) : cFelt(x, y, z)), isBuckle ? 3 : (isBand ? 2 : 1));
      }
    }
  }

  // Curved tapering feather plume anchored firmly into right/left leather hatband
  for (let s = 0; s <= 22; s += 1) {
    const f = s / 22;
    const fx = cx - 10.6 - f * 4.2;
    const fy = 11.0 + f * 20.0;
    const fz = cz + 2.0 - (f ** 1.3) * 14.0;
    const w = 1.6 + Math.sin(f * Math.PI) * 1.8;
    for (let k = -Math.ceil(w); k <= Math.ceil(w); k += 1) {
      mark(fx + k * 0.2, fy, fz + k * 0.65, cPlume(fx, fy, fz + k), 4);
      mark(fx + k * 0.2 + 0.8, fy, fz + k * 0.65, cPlume(fx, fy, fz + k), 4);
    }
  }

  const handle = buildCraftAssetHandle(HAT_ID, g, {
    lodLevel: lod,
    id: HAT_ID,
    entryId: HAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: HT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
