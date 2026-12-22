/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_swordsman_topknot.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Martial Swordsman Topknot (c7_cloth_hair_high_swordsman_topknot).
 * WP-AC18 clearance-fail fix: widened inner skull cavity across 0.88..1.14 tiers.
 * Includes full 16-field XPBD clothParts entry (swordsman_topknot_ribbons).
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

const ENTRY_ID = 'c7_cloth_hair_high_swordsman_topknot';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'swordsman_topknot_ribbons',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, 0.14, -0.08]),
    widthM: 0.09,
    heightM: 0.34,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 9]),
    thicknessM: 0.005,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine']),
    stiffness: 0.74,
    damping: 0.17,
    windDrag: 0.48,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Swordsman Guan Topknot',
  labelZh: '侠客束冠高发髻',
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

function guanPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hair = normalizeHexNumber(src.primary, 0x1a191e);
  const sheen = normalizeHexNumber(src.secondary, 0x3b3842);
  const ribbon = normalizeHexNumber(src.accent, 0xa82e2a);
  const guan = normalizeHexNumber(src.metal, 0xdbb456);
  return {
    primary: hexNumberToString(hair),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(guan),
    leather: hexNumberToString(scaleLinearHex(hair, 0.55)),
    hex: { hair, sheen, ribbon, guan, dark: scaleLinearHex(hair, 0.65) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowCap = variant !== 'hair.default';
  const pal = guanPalette(opts);

  const g = new VoxelCraftGrid(44, 62, 54, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pDark = makeScaledPaint('silk', pal.hex.dark, VS, { blendBase: 0.56 });
  const pHair = makeScaledPaint('silk', pal.hex.hair, VS, { blendBase: 0.50 });
  const pSheen = makeScaledPaint('silk', pal.hex.sheen, VS, { blendBase: 0.45 });
  const pRib = makeScaledPaint('silk', pal.hex.ribbon, VS, { blendBase: 0.38 });
  const pGuan = makeScaledPaint('metal', pal.hex.guan, VS, { blendBase: 0.28 });

  const cx = 22;
  const cy = 26;
  const cz = 32;

  function v(x, y, z, col, m = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 60 && iz >= 2 && iz < 52) g.set(ix, iy, iz, col, m);
  }

  // Enlarged inner scalp cavity with slicked-back tension grooves
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.0) ** 2 + (dy / 13.2) ** 2 + (dz / 13.4) ** 2 < 1.0) continue;
        if ((dx / 15.5) ** 2 + (dy / (lowCap ? 14.8 : 15.7)) ** 2 + (dz / 15.8) ** 2 > 1.0) continue;
        if (dz > 4.4 && dy < 6.8 - 0.036 * dx * dx) continue;
        const shade = clamp((dy + 6) / 20, 0, 1);
        v(x, y, z, shade > 0.72 ? pSheen(x, y, z) : shade < 0.26 ? pDark(x, y, z) : pHair(x, y, z), 1);
      }
    }
  }

  // Vertical martial topknot bound by a sculpted brass guan crown band
  const knotBaseY = cy + (lowCap ? 12 : 14);
  const knotH = lowCap ? 5 : 14;
  for (let ky = 0; ky <= knotH; ky += 1) {
    const u = ky / Math.max(1, knotH);
    const r = (4.8 + Math.sin(u * Math.PI) * 1.4 - u * 0.8);
    const isGuanBand = ky >= 1 && ky <= 4;
    for (let a = 0; a < 32; a += 1) {
      const phi = (a / 32) * Math.PI * 2;
      for (let dr = 0; dr <= r; dr += 1) {
        if (isGuanBand && dr > r - 1.2) {
          v(cx + Math.cos(phi) * dr, knotBaseY + ky, cz - 1.5 + Math.sin(phi) * dr, pGuan(cx, knotBaseY + ky, cz), 2);
        } else {
          v(cx + Math.cos(phi) * dr, knotBaseY + ky, cz - 1.5 + Math.sin(phi) * dr, ky > knotH - 3 ? pSheen(cx, knotBaseY + ky, cz) : pHair(cx, knotBaseY + ky, cz), 1);
        }
      }
    }
  }

  // Twin crimson headband ribbons knotted directly into rear guan band and trailing backward
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 40; i += 1) {
      const t = i / 40;
      const rx = cx + sgn * (2.2 + t * 5.2 + Math.sin(t * Math.PI * 2.0) * 1.4);
      const ry = knotBaseY + 2.5 - (t ** 1.15) * (lowCap ? 14 : 26);
      const rz = cz - 5.2 - Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.5) * 14.5 - t * 3.8;
      for (let ox = -1; ox <= 1; ox += 1) {
        v(rx + ox * 0.7, ry, rz, pRib(rx, ry, rz), 3);
      }
    }
  }

  // Solid hairline connector band between guan knot and rear nape
  for (let py = knotBaseY; py >= cy + 8; py -= 1) {
    for (let px = -3; px <= 3; px += 1) {
      v(cx + px, py, cz - 12.2 - (knotBaseY - py) * 0.25, pRib(cx + px, py, cz - 12), 3);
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
