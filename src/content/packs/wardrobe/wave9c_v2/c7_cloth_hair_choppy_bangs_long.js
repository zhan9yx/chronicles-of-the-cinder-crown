/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_choppy_bangs_long.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Choppy Bangs Waist-Skimming Hair (c7_cloth_hair_choppy_bangs_long).
 * WP-AC18 clearance-fail fix: widened inner skull shell across 0.88..1.14 tiers.
 * Includes full 16-field XPBD clothParts entry (choppy_long_back_panel).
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

const ENTRY_ID = 'c7_cloth_hair_choppy_bangs_long';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'choppy_long_back_panel',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.06, -0.15]),
    widthM: 0.22,
    heightM: 0.42,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.008,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.68,
    damping: 0.2,
    windDrag: 0.46,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Choppy Bangs Long Hair',
  labelZh: '碎刘海及腰长发',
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

function choppyPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const main = normalizeHexNumber(src.primary, 0x36241f);
  const tip = normalizeHexNumber(src.secondary, 0x614237);
  return {
    primary: hexNumberToString(main),
    secondary: hexNumberToString(tip),
    accent: hexNumberToString(scaleLinearHex(main, 0.72)),
    metal: hexNumberToString(normalizeHexNumber(src.metal, 0xc9b07a)),
    leather: hexNumberToString(scaleLinearHex(main, 0.55)),
    hex: { main, tip, shadow: scaleLinearHex(main, 0.62) },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const hatMode = variant !== 'hair.default';
  const pal = choppyPalette(cfg);

  const grid = new VoxelCraftGrid(48, 68, 46, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pShadow = makeScaledPaint('silk', pal.hex.shadow, VS, { blendBase: 0.56 });
  const pMain = makeScaledPaint('silk', pal.hex.main, VS, { blendBase: 0.50 });
  const pTip = makeScaledPaint('silk', pal.hex.tip, VS, { blendBase: 0.45 });

  const cx = 24;
  const cy = 49;
  const cz = 24;

  const paintAt = (x, y, z, col) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi >= 2 && xi < 46 && yi >= 2 && yi < 66 && zi >= 2 && zi < 44) grid.set(xi, yi, zi, col, 1);
  };

  // Expanded inner scalp cavity clearing stout/standard/petite head bounds
  for (let py = cy - 6; py <= cy + 16; py += 1) {
    for (let pz = cz - 17; pz <= cz + 16; pz += 1) {
      for (let px = cx - 16; px <= cx + 16; px += 1) {
        const dx = px - cx;
        const dy = py - cy;
        const dz = pz - cz;
        if ((dx / 13.0) ** 2 + (dy / 13.2) ** 2 + (dz / 13.5) ** 2 < 1.0) continue;
        if ((dx / 15.6) ** 2 + (dy / (hatMode ? 14.8 : 16.0)) ** 2 + (dz / 16.1) ** 2 > 1.0) continue;
        if (dz > 5.0 && dy < 6.5 - 0.025 * dx * dx) continue;
        const s = clamp((dy + 5) / 19, 0, 1);
        paintAt(px, py, pz, s > 0.72 ? pTip(px, py, pz) : s < 0.28 ? pShadow(px, py, pz) : pMain(px, py, pz));
      }
    }
  }

  // Five solid uneven choppy tapered bang clumps curving down above the browline (ZERO waffle holes)
  const bangClumps = [
    { x0: -9.5, len: 8.5, w: 2.2 },
    { x0: -5.0, len: 6.2, w: 2.0 },
    { x0: -0.6, len: 9.0, w: 2.3 },
    { x0: 4.5, len: 5.8, w: 1.9 },
    { x0: 9.2, len: 8.2, w: 2.2 },
  ];
  for (const bc of bangClumps) {
    for (let step = 0; step <= 18; step += 1) {
      const f = step / 18;
      const bx = cx + bc.x0 + Math.sin(f * Math.PI) * 0.5;
      const by = cy + 12.2 - f * bc.len;
      const bz = cz + 13.6 + Math.sin(f * Math.PI * 0.65) * 1.4;
      const rw = Math.max(0.8, bc.w * (1 - f * 0.72));
      for (let ox = -2; ox <= 2; ox += 1) {
        if (Math.abs(ox) <= rw) {
          paintAt(bx + ox, by, bz, f > 0.6 ? pTip(bx + ox, by, bz) : pMain(bx + ox, by, bz));
          paintAt(bx + ox, by, bz - 1, pShadow(bx + ox, by, bz - 1));
        }
      }
    }
  }

  // Waist-skimming layered curved rear mantle
  for (let row = 0; row <= 40; row += 1) {
    const u = row / 40;
    const y = cy - 4 - row;
    const halfSpan = 13.8 + Math.sin(u * Math.PI * 0.8) * 3.0 - (u ** 2.2) * 2.5;
    for (let col = -Math.ceil(halfSpan); col <= Math.ceil(halfSpan); col += 1) {
      const xFrac = Math.abs(col) / Math.max(1, halfSpan);
      const layerDrop = xFrac > 0.72 ? 0.76 : 1.0;
      if (u > layerDrop) continue;
      const zArc = cz - 14.2 + (xFrac ** 2) * 4.5 - Math.sin(u * Math.PI * 0.75) * 2.6;
      const shade = u > 0.7 ? pTip : (Math.abs(col) % 5 === 0 ? pShadow : pMain);
      paintAt(cx + col, y, zArc, shade(cx + col, y, zArc));
      paintAt(cx + col, y, zArc + 1, pShadow(cx + col, y, zArc + 1));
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
