/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_lower_wrapped_puttee_artisan_trousers.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT1, L2): Wrapped Puttee Artisan Trousers.
 * Reinforced double-knee canvas patches, diagonally layered cloth puttee wraps, buttoned fly, closed crotch gusset.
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

const PUTTEE_ID = 'c5_wrd_lower_wrapped_puttee_artisan_trousers';
const SZ = 0.01;
const GAP_M = 0.022;
const P_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE_M = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PUTTEE_ID,
  entryId: PUTTEE_ID,
  label: 'Wrapped Puttee Artisan Trousers',
  labelZh: '绑腿工匠粗布长裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SZ,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE_M,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function putteeSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0x5c5346);
  const wrap = normalizeHexNumber(s.secondary, 0x8f826a);
  const patch = normalizeHexNumber(s.leather, 0x453528);
  const brass = normalizeHexNumber(s.metal, 0xc39947);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(wrap),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(patch),
    raw: { linen, wrap, patch, brass, wrapDk: scaleLinearHex(wrap, 0.72) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = putteeSwatches(o);

  const g = new VoxelCraftGrid(50, 90, 42, { voxelSizeMeters: SZ, materialKeys: P_MATS });
  const cLinen = makeScaledPaint('silk', pal.raw.linen, SZ, { blendBase: 0.46 });
  const cWrap = makeScaledPaint('silk', pal.raw.wrap, SZ, { blendBase: 0.42 });
  const cWrapDk = makeScaledPaint('silk', pal.raw.wrapDk, SZ, { blendBase: 0.46 });
  const cPatch = makeScaledPaint('timber', pal.raw.patch, SZ, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, SZ, { blendBase: 0.25 });

  const cx = 25;
  const cz = 21;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 48 && iy >= 2 && iy < 88 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Workwear hip yoke tapering gently to upper thighs with buttoned fly (y=65..84)
  for (let y = 65; y <= 84; y += 1) {
    const lowTap = y < 70 ? (70 - y) / 5 : 0;
    const rx = 18.6 - lowTap * 1.1;
    const rz = 14.8 - lowTap * 1.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const btn = dz > 0 && Math.abs(dx) <= 1.2 && y >= 72 && y <= 82 && y % 4 === 0;
        stamp(x, y, z + (btn ? 1 : 0), btn ? cBrass(x, y, z) : cLinen(x, y, z), btn ? 3 : 1);
      }
    }
  }

  // Work trousers legs with reinforced knee patches, diagonal puttee wraps & smooth Y-bifurcation
  for (const sgn of [-1, 1]) {
    const lx = cx + sgn * 8.8;
    for (let y = 6; y <= 70; y += 1) {
      const f = (70 - y) / 64;
      const hipJoin = y > 63 ? (y - 63) / 7 : 0;
      const rxOuter = 8.4 - f * 2.8 + hipJoin * 0.7;
      const rxInner = Math.max(4.6, 6.7 - f * 2.0 - hipJoin * 0.6);
      const rz = 8.6 - f * 2.8 + hipJoin * 2.8;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - Math.max(rxOuter, rxInner) - 1); x <= Math.ceil(lx + Math.max(rxOuter, rxInner) + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          const innerSide = sgn * dx < 0;
          const rxUse = innerSide ? rxInner : rxOuter;
          if (Math.hypot(dx / rxUse, dz / rz) > 1.0) continue;
          if (Math.hypot(dx / Math.max(1.8, rxUse - 2.1), dz / Math.max(1.8, rz - 2.1)) < 1.0) continue;
          if (y >= 66 && innerSide && Math.hypot((x - cx) / 2.2, dz / 10.5) < 1.0) continue;

          // Reinforced double-knee canvas patches
          const onKnee = y >= 33 && y <= 44 && dz > rz * 0.45 && Math.abs(dx) <= 4.2;
          // Diagonal puttee wraps from ankle to mid-shin (y=6..28)
          const onPuttee = y <= 28;
          if (onPuttee) {
            const stripe = ((y + Math.floor(Math.atan2(dz, dx) * 2.0)) % 4 === 0);
            stamp(x, y, z, stripe ? cWrapDk(x, y, z) : cWrap(x, y, z), 1);
          } else if (onKnee) {
            stamp(x, y, z + 1, cPatch(x, y, z), 2);
          } else {
            stamp(x, y, z, cLinen(x, y, z), 1);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(PUTTEE_ID, g, {
    lodLevel: lod,
    id: PUTTEE_ID,
    entryId: PUTTEE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: P_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
