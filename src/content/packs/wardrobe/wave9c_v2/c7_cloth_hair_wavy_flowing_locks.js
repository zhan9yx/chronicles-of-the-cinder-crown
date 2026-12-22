/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_wavy_flowing_locks.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Asymmetric Cascading Wavy Ringlets.
 * WP-AC18 clearance-fail fix (all 3 tiers): conformed inner cranial shell to HumanoidBodyCage.
 * Includes full 16-field XPBD clothParts (wavy_flowing_locks_drape).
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

const ENTRY_ID = 'c7_cloth_hair_wavy_flowing_locks';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'wavy_flowing_locks_drape',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.07, -0.14]),
    widthM: 0.26,
    heightM: 0.44,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.009,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.64,
    damping: 0.2,
    windDrag: 0.52,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Wavy Flowing Cascade Locks',
  labelZh: '波浪流苏长卷发',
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

function ringletDye(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const main = normalizeHexNumber(d.primary, 0x5f3829);
  const crest = normalizeHexNumber(d.secondary, 0x996045);
  return {
    primary: hexNumberToString(main),
    secondary: hexNumberToString(crest),
    accent: hexNumberToString(scaleLinearHex(main, 0.7)),
    metal: hexNumberToString(normalizeHexNumber(d.metal, 0xd8b468)),
    leather: hexNumberToString(scaleLinearHex(main, 0.56)),
    hex: { main, crest, deep: scaleLinearHex(main, 0.62) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const hatPressed = variant !== 'hair.default';
  const pal = ringletDye(opts);

  const grid = new VoxelCraftGrid(52, 70, 50, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDeep = makeScaledPaint('silk', pal.hex.deep, VS, { blendBase: 0.56 });
  const pMain = makeScaledPaint('silk', pal.hex.main, VS, { blendBase: 0.50 });
  const pCrest = makeScaledPaint('silk', pal.hex.crest, VS, { blendBase: 0.44 });

  const cx = 26;
  const cy = 50;
  const cz = 26;

  function place(x, y, z, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 68 && iz >= 2 && iz < 48) grid.set(ix, iy, iz, col, 1);
  }

  // Wide conformed cranial shell clearing all 3 stature tiers
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 17; z += 1) {
      for (let x = cx - 17; x <= cx + 17; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.4) ** 2 + (dy / 13.4) ** 2 + (dz / 13.6) ** 2 < 1.0) continue;
        const wave = Math.sin(dx * 0.35 + dz * 0.25) * (hatPressed ? 0.3 : 1.0);
        if ((dx / (16.2 + wave * 0.5)) ** 2 + (dy / ((hatPressed ? 15.0 : 16.4) + wave * 0.4)) ** 2 + (dz / (16.4 + wave * 0.5)) ** 2 > 1.0) continue;
        if (dz > 5.0 && dy < 6.4 - 0.03 * dx * dx) continue;
        place(x, y, z, wave > 0.3 ? pCrest(x, y, z) : (dy < -2 ? pDeep(x, y, z) : pMain(x, y, z)));
      }
    }
  }

  // Eleven cascading asymmetric spiral wavy ringlets framing cheeks and sweeping back
  const ringlets = [-13, -10.5, -8, -5.5, -3, 0, 3, 5.5, 8, 10.5, 13];
  for (let i = 0; i < ringlets.length; i += 1) {
    const ox = ringlets[i];
    const phase = i * 0.9;
    const len = 34 + (i % 3) * 4.5 + (ox < 0 ? 2.5 : 0);
    for (let step = 0; step <= 44; step += 1) {
      const u = step / 44;
      const swayX = cx + ox * (1 + u * 0.14) + Math.sin(u * Math.PI * 3.8 + phase) * (1.8 + u * 0.8);
      const swayZ = cz - 14.2 + (Math.abs(ox) / 14) * 5.6 + Math.cos(u * Math.PI * 3.8 + phase) * 1.6 - u * 1.4;
      const wy = cy - 2.0 - u * len;
      const r = Math.max(1.1, 2.7 * (1 - (u ** 2) * 0.52));
      for (let ax = -3; ax <= 3; ax += 1) {
        for (let az = -3; az <= 3; az += 1) {
          if (ax * ax + az * az <= r * r) {
            place(swayX + ax, wy, swayZ + az, az > 0.8 ? pCrest(swayX, wy, swayZ) : (az < -1.0 ? pDeep(swayX, wy, swayZ) : pMain(swayX, wy, swayZ)));
          }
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
